# JioAstro Firestore Security Specification

## 1. Data Invariants
1. **Owner-Isolated Private Records**: Every document in `/users/{userId}`, `/users/{userId}/charts/{chartId}`, `/users/{userId}/chatSessions/{sessionId}`, and `/users/{userId}/reports/{reportId}` belongs strictly to `userId == request.auth.uid`, and subcollections enforce parent user existence via `exists(/databases/$(database)/documents/users/$(userId))`.
2. **Verified Identity & Zero Self-Assigned Roles**: All standard writes require `request.auth != null && request.auth.token.email_verified == true`. Users cannot add `role`, `isAdmin`, or write to `/admins/{uid}`. Admin privileges belong exclusively to verified `usaa0218@gmail.com` or UIDs listed in `/admins/{uid}`.
3. **Strict Key & Size Enforcement**: Every create enforces exact `hasAll` + `hasOnly` key allowlists, regex-guarded IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars), bounded strings/arrays, and server timestamp checks (`request.time`).
4. **PII Isolation**: `/users/{userId}` and `/contactMessages/{messageId}` are never publicly readable or blanket-readable by other signed-in users.
5. **Action-Based Updates & Immutability**: User profile updates allow only `['fullName', 'preferredLanguage', 'updatedAt']` while locking `uid`, `email`, and `createdAt`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-User Profile Read**: Signed-in User B tries `get(/users/userA)`.
2. **Self-Admin Escalation**: User A creates `/users/userA` with `{ isAdmin: true }`.
3. **Shadow Field Injection**: User A writes `/users/userA/charts/c1` with extra field `verifiedBadge: true`.
4. **Unverified Email Bypass**: User A with `email_verified: false` attempts chart creation.
5. **Admin Email Spoof**: User with `email: 'usaa0218@gmail.com'` and `email_verified: false` writes `/cmsAnnouncements/banner`.
6. **Owner Spoofing**: User A attempts to create `/users/userA/charts/c2` with `userId: 'userB'`.
7. **ID Poisoning**: User A writes `/users/userA/charts/invalid$id*1234` or >128 char ID.
8. **Timestamp Forgery**: User A sets `createdAt: '2020-01-01'` instead of `request.time`.
9. **Immutable Email Mutation**: User A updates `/users/userA` trying to change `email` or `uid`.
10. **Non-Admin CMS Tampering**: Regular User A attempts write to `/cmsAnnouncements/daily_blessing`.
11. **Contact PII Scraping**: Regular User A attempts `list` on `/contactMessages`.
12. **Unbounded Array Poisoning**: User A submits 200 items in `chatSessions.messages` (>60 max).
