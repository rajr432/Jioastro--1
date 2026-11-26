import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CmsAnnouncement, ChatSession, KundliData, SavedReport } from '../types/astro';
import { calculateKundli } from './astrology/vedicEngine';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

const CHARTS_KEY = 'jioastro_charts';
const CHATS_KEY = 'jioastro_chats';
const REPORTS_KEY = 'jioastro_reports';
const CMS_KEY = 'jioastro_cms';

const DEFAULT_DEMO_CHARTS: KundliData[] = [
  {
    ...calculateKundli({
      name: 'Arjun Sharma (Sample)',
      dob: '1995-08-15',
      birthTime: '07:42',
      locationName: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezoneOffset: 5.5,
    }),
    id: 'sample-arjun-1995',
  },
];

const DEFAULT_CMS: CmsAnnouncement[] = [
  {
    key: 'daily_blessing',
    titleEn: 'Sidereal Transit & Panchang Watch',
    titleHi: 'विशेष ग्रह गोचर सूचना',
    bodyEn:
      'Explore real-time Lahiri Sidereal Panchang and planetary transits computed directly for your city.',
    bodyHi: 'अपने शहर के अनुसार सटीक लाहिड़ी पंचांग और ग्रह गोचर देखें।',
    isActive: true,
  },
  {
    key: 'service_ai',
    titleEn: 'Live Gemini AI & Vedic Acharyas (₹101/min)',
    titleHi: 'लाइव Gemini AI और वैदिक आचार्य (₹101/मिनट)',
    bodyEn: 'Enter your birth details, select minutes with Cashfree Checkout, and consult live.',
    bodyHi: 'जन्म विवरण दर्ज करें, Cashfree से समय चुनें और तुरंत लाइव परामर्श प्राप्त करें।',
    isActive: true,
  },
];

function sanitizeDocId(raw: string | undefined, prefix: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function getSavedCharts(userId?: string): Promise<KundliData[]> {
  if (userId) {
    const path = `users/${userId}/charts`;
    try {
      const q = query(collection(db, path), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => {
        const data = d.data();
        const payload = data.chartPayload as KundliData;
        return {
          ...payload,
          id: d.id,
          createdAt: toIsoString(data.createdAt),
        };
      });
      return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  const raw = localStorage.getItem(CHARTS_KEY);
  if (!raw) {
    localStorage.setItem(CHARTS_KEY, JSON.stringify(DEFAULT_DEMO_CHARTS));
    return DEFAULT_DEMO_CHARTS;
  }
  return JSON.parse(raw);
}

export async function saveChart(chart: KundliData, userId?: string): Promise<KundliData> {
  const chartId = sanitizeDocId(chart.id, 'chart');

  if (userId) {
    const path = `users/${userId}/charts/${chartId}`;
    const chartRef = doc(db, 'users', userId, 'charts', chartId);
    const mutableFields = {
      name: (chart.input.name.trim() || 'Birth Chart').slice(0, 120),
      dob: chart.input.dob.slice(0, 20),
      birthTime: chart.input.birthTime.slice(0, 10),
      locationName: (chart.input.locationName.trim() || 'India').slice(0, 120),
      latitude: Number(chart.input.latitude),
      longitude: Number(chart.input.longitude),
      timezoneOffset: Number(chart.input.timezoneOffset),
      lagnaEn: chart.lagnaEn.slice(0, 80),
      moonRashiEn: chart.moonRashiEn.slice(0, 80),
      janmaNakshatraEn: chart.janmaNakshatraEn.slice(0, 80),
      chartPayload: JSON.parse(JSON.stringify(chart)),
    };
    try {
      const existingSnap = await getDoc(chartRef);
      if (existingSnap.exists()) {
        await updateDoc(chartRef, mutableFields);
      } else {
        await setDoc(chartRef, {
          id: chartId,
          userId,
          ...mutableFields,
          createdAt: serverTimestamp(),
        });
      }
      return { ...chart, id: chartId, createdAt: new Date().toISOString() };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = await getSavedCharts();
  const saved: KundliData = {
    ...chart,
    id: chartId,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(
    CHARTS_KEY,
    JSON.stringify([saved, ...existing.filter((c) => c.id !== saved.id)])
  );
  return saved;
}

export async function deleteChart(id: string, userId?: string): Promise<void> {
  if (userId) {
    const safeId = sanitizeDocId(id, 'chart');
    const path = `users/${userId}/charts/${safeId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'charts', safeId));
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }

  const existing = await getSavedCharts();
  localStorage.setItem(CHARTS_KEY, JSON.stringify(existing.filter((c) => c.id !== id)));
}

export async function getChatSessions(userId?: string): Promise<ChatSession[]> {
  if (userId) {
    const path = `users/${userId}/chatSessions`;
    try {
      const q = query(collection(db, path), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || 'Consultation'),
          chartId: typeof data.chartId === 'string' ? data.chartId : undefined,
          messages: Array.isArray(data.messages) ? data.messages : [],
          updatedAt: toIsoString(data.updatedAt),
        } as ChatSession;
      });
      return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  const raw = localStorage.getItem(CHATS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveChatSession(session: ChatSession, userId?: string): Promise<void> {
  const sessionId = sanitizeDocId(session.id, 'chat');
  const trimmedMessages = session.messages.slice(-60).map((m) => ({
    id: String(m.id).slice(0, 64),
    role: m.role === 'user' ? 'user' : 'assistant',
    content: String(m.content).slice(0, 4000),
    timestamp: String(m.timestamp),
  }));

  if (userId) {
    const path = `users/${userId}/chatSessions/${sessionId}`;
    const sessionRef = doc(db, 'users', userId, 'chatSessions', sessionId);
    const mutableFields: Record<string, unknown> = {
      title: (session.title.trim() || 'Astrology Consultation').slice(0, 180),
      messages: trimmedMessages,
      updatedAt: serverTimestamp(),
    };
    if (session.chartId) {
      mutableFields.chartId = sanitizeDocId(session.chartId, 'chart');
    }
    try {
      const existingSnap = await getDoc(sessionRef);
      if (existingSnap.exists()) {
        await updateDoc(sessionRef, mutableFields);
      } else {
        await setDoc(sessionRef, {
          id: sessionId,
          userId,
          ...mutableFields,
        });
      }
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = await getChatSessions();
  const filtered = existing.filter((s) => s.id !== sessionId);
  localStorage.setItem(
    CHATS_KEY,
    JSON.stringify([{ ...session, id: sessionId, messages: trimmedMessages }, ...filtered].slice(0, 20))
  );
}

export async function getSavedReports(userId?: string): Promise<SavedReport[]> {
  if (userId) {
    const path = `users/${userId}/reports`;
    try {
      const q = query(collection(db, path), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          chartName: String(data.chartName || ''),
          reportType: data.reportType as SavedReport['reportType'],
          language: data.language === 'hi' ? 'hi' : 'en',
          content: String(data.content || ''),
          createdAt: toIsoString(data.createdAt),
        } as SavedReport;
      });
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  const raw = localStorage.getItem(REPORTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveReport(
  report: Omit<SavedReport, 'id' | 'createdAt'>,
  userId?: string
): Promise<SavedReport> {
  const reportId = sanitizeDocId(undefined, 'rep');
  const newReport: SavedReport = {
    ...report,
    id: reportId,
    createdAt: new Date().toISOString(),
  };

  if (userId) {
    const path = `users/${userId}/reports/${reportId}`;
    try {
      await setDoc(doc(db, 'users', userId, 'reports', reportId), {
        id: reportId,
        userId,
        chartName: report.chartName.trim().slice(0, 120),
        reportType: report.reportType,
        language: report.language,
        content: report.content.slice(0, 25000),
        createdAt: serverTimestamp(),
      });
      return newReport;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  const existing = await getSavedReports();
  localStorage.setItem(REPORTS_KEY, JSON.stringify([newReport, ...existing]));
  return newReport;
}

export async function getCmsAnnouncements(): Promise<CmsAnnouncement[]> {
  try {
    const snap = await getDocs(collection(db, 'cmsAnnouncements'));
    if (!snap.empty) {
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          key: d.id,
          titleEn: String(data.titleEn || ''),
          titleHi: String(data.titleHi || ''),
          bodyEn: String(data.bodyEn || ''),
          bodyHi: String(data.bodyHi || ''),
          isActive: Boolean(data.isActive),
        };
      });
    }
  } catch {
    // Fall back to defaults if collection has no entries yet
  }

  const raw = localStorage.getItem(CMS_KEY);
  if (!raw) {
    localStorage.setItem(CMS_KEY, JSON.stringify(DEFAULT_CMS));
    return DEFAULT_CMS;
  }
  return JSON.parse(raw);
}

export async function saveCmsAnnouncement(item: CmsAnnouncement): Promise<void> {
  const key = sanitizeDocId(item.key, 'cms');
  const path = `cmsAnnouncements/${key}`;
  const cmsRef = doc(db, 'cmsAnnouncements', key);
  const mutableFields = {
    titleEn: (item.titleEn.trim() || 'Announcement').slice(0, 160),
    titleHi: (item.titleHi.trim() || 'सूचना').slice(0, 160),
    bodyEn: (item.bodyEn.trim() || 'Details').slice(0, 600),
    bodyHi: (item.bodyHi.trim() || 'विवरण').slice(0, 600),
    isActive: Boolean(item.isActive),
    updatedAt: serverTimestamp(),
  };
  try {
    const existingSnap = await getDoc(cmsRef);
    if (existingSnap.exists()) {
      await updateDoc(cmsRef, mutableFields);
    } else {
      await setDoc(cmsRef, {
        key,
        ...mutableFields,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function submitContactMessage(
  payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  },
  userId?: string
): Promise<void> {
  if (userId) {
    const id = sanitizeDocId(undefined, 'msg');
    const path = `contactMessages/${id}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        id,
        userId,
        name: payload.name.trim().slice(0, 120),
        email: payload.email.trim().slice(0, 120),
        subject: payload.subject.trim().slice(0, 180),
        message: payload.message.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  const resp = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!resp.ok) {
    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Could not submit message.');
  }
}

export async function getAdminUsersList(): Promise<
  Array<{
    uid: string;
    fullName: string;
    email: string;
    preferredLanguage: string;
    createdAt: string;
  }>
> {
  const path = 'users';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        fullName: String(data.fullName || 'User'),
        email: String(data.email || ''),
        preferredLanguage: String(data.preferredLanguage || 'en'),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getAdminContactMessages(): Promise<
  Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }>
> {
  const path = 'contactMessages';
  let firestoreMsgs: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }> = [];

  try {
    const snap = await getDocs(collection(db, path));
    firestoreMsgs = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        subject: String(data.subject || ''),
        message: String(data.message || ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }

  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) {
      const resp = await fetch('/api/contact', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          messages?: Array<{
            id: string;
            name: string;
            email: string;
            subject: string;
            message: string;
            createdAt: string;
          }>;
        };
        if (Array.isArray(data.messages)) {
          firestoreMsgs = [...data.messages, ...firestoreMsgs];
        }
      }
    }
  } catch {
    // ignore guest server fetch if offline
  }

  return firestoreMsgs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
