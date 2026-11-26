import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { UserProfile } from '../types/astro';

const BOOTSTRAP_ADMIN_EMAIL = 'usaa0218@gmail.com';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isFirebaseReady: boolean;
  signInWithGoogle: () => Promise<{ error?: string }>;
  updateProfile: (fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const syncInFlight = new Map<string, Promise<UserProfile>>();

async function syncFirebaseUserInner(fbUser: User): Promise<UserProfile> {
  const userPath = `users/${fbUser.uid}`;
  const userRef = doc(db, 'users', fbUser.uid);
  const rawName =
    (fbUser.displayName || '').trim() ||
    (fbUser.email?.split('@')[0] || '').trim() ||
    'Cosmic Seeker';
  const safeName = rawName.slice(0, 120);
  const safeEmail = (fbUser.email || '').trim().slice(0, 120);

  let preferredLanguage: 'en' | 'hi' = 'en';
  let resolvedName = safeName;
  let docExists = false;

  try {
    let snap;
    try {
      snap = await getDocFromServer(userRef);
    } catch (serverErr) {
      const code = (serverErr as { code?: string })?.code;
      if (code === 'unavailable') {
        snap = await getDoc(userRef);
      } else {
        throw serverErr;
      }
    }

    if (snap.exists()) {
      docExists = true;
      const data = snap.data();
      if (typeof data.fullName === 'string' && data.fullName.trim()) {
        resolvedName = data.fullName.trim().slice(0, 120);
      }
      preferredLanguage = data.preferredLanguage === 'hi' ? 'hi' : 'en';
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (!docExists && fbUser.emailVerified && safeEmail) {
    try {
      await setDoc(userRef, {
        uid: fbUser.uid,
        email: safeEmail,
        fullName: safeName,
        preferredLanguage: 'en',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        const retrySnap = await getDocFromServer(userRef);
        if (retrySnap.exists()) {
          const data = retrySnap.data();
          if (typeof data.fullName === 'string' && data.fullName.trim()) {
            resolvedName = data.fullName.trim().slice(0, 120);
          }
          preferredLanguage = data.preferredLanguage === 'hi' ? 'hi' : 'en';
        } else {
          handleFirestoreError(err, OperationType.CREATE, userPath);
        }
      } catch {
        handleFirestoreError(err, OperationType.CREATE, userPath);
      }
    }
  }

  let isAdmin =
    Boolean(fbUser.emailVerified) &&
    fbUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

  if (!isAdmin && fbUser.emailVerified) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      if (adminSnap.exists()) {
        isAdmin = true;
      }
    } catch {
      // Non-admin user does not have admin doc
    }
  }

  return {
    id: fbUser.uid,
    email: safeEmail,
    fullName: resolvedName,
    preferredLanguage,
    isAdmin,
  };
}

function syncFirebaseUser(fbUser: User): Promise<UserProfile> {
  const existing = syncInFlight.get(fbUser.uid);
  if (existing) return existing;

  const promise = syncFirebaseUserInner(fbUser).finally(() => {
    syncInFlight.delete(fbUser.uid);
  });
  syncInFlight.set(fbUser.uid, promise);
  return promise;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await syncFirebaseUser(fbUser);
        setUser(profile);
      } catch (err) {
        console.error('Failed to sync Firebase profile:', err);
        setUser({
          id: fbUser.uid,
          email: fbUser.email || '',
          fullName: fbUser.displayName || 'Cosmic Seeker',
          preferredLanguage: 'en',
          isAdmin:
            Boolean(fbUser.emailVerified) &&
            fbUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL,
        });
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        const profile = await syncFirebaseUser(cred.user);
        setUser(profile);
      }
      return {};
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      return { error: msg };
    }
  };

  const updateProfile = async (fullName: string) => {
    if (!user) return;
    const cleanName = fullName.trim().slice(0, 120);
    if (!cleanName) return;
    const path = `users/${user.id}`;
    try {
      await updateDoc(doc(db, 'users', user.id), {
        fullName: cleanName,
        updatedAt: serverTimestamp(),
      });
      setUser({ ...user, fullName: cleanName });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseReady: true,
        signInWithGoogle,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
