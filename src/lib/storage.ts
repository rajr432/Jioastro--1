import { CmsAnnouncement, ChatSession, KundliData, SavedReport } from '../types/astro';
import { calculateKundli } from './astrology/vedicEngine';
import { supabase } from './supabase';

const CHARTS_KEY = 'jioastro_charts';
const CHATS_KEY = 'jioastro_chats';
const REPORTS_KEY = 'jioastro_reports';
const CMS_KEY = 'jioastro_cms';
const CONTACT_KEY = 'jioastro_contacts';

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
    titleEn: 'AI Jyotish Consultation Active',
    titleHi: 'AI ज्योतिष परामर्श सक्रिय',
    bodyEn: 'Attach any saved Kundli inside AI Astrologer for chart-grounded guidance.',
    bodyHi: 'सटीक मार्गदर्शन के लिए AI ज्योतिषी चैट में अपनी कुंडली संलग्न करें।',
    isActive: true,
  },
];

export async function getSavedCharts(userId?: string): Promise<KundliData[]> {
  if (supabase && userId && !userId.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('birth_charts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data.map((row) => ({ ...(row.chart_payload as KundliData), id: row.id }));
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
  if (supabase && userId && !userId.startsWith('demo-')) {
    const { data, error } = await supabase
      .from('birth_charts')
      .insert({
        user_id: userId,
        name: chart.input.name,
        dob: chart.input.dob,
        birth_time: chart.input.birthTime,
        location_name: chart.input.locationName,
        latitude: chart.input.latitude,
        longitude: chart.input.longitude,
        timezone_offset: chart.input.timezoneOffset,
        lagna_rashi: chart.lagnaEn,
        moon_rashi: chart.moonRashiEn,
        nakshatra: chart.janmaNakshatraEn,
        chart_payload: chart,
      })
      .select()
      .single();
    if (!error && data) {
      return { ...chart, id: data.id };
    }
  }

  const existing = await getSavedCharts();
  const saved: KundliData = {
    ...chart,
    id: chart.id || `chart-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(
    CHARTS_KEY,
    JSON.stringify([saved, ...existing.filter((c) => c.id !== saved.id)])
  );
  return saved;
}

export async function deleteChart(id: string, userId?: string): Promise<void> {
  if (supabase && userId && !userId.startsWith('demo-')) {
    await supabase.from('birth_charts').delete().eq('id', id).eq('user_id', userId);
  }
  const existing = await getSavedCharts();
  localStorage.setItem(CHARTS_KEY, JSON.stringify(existing.filter((c) => c.id !== id)));
}

export async function getChatSessions(userId?: string): Promise<ChatSession[]> {
  if (supabase && userId && !userId.startsWith('demo-')) {
    const { data } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (data) {
      return data.map((r) => ({
        id: r.id,
        title: r.title,
        chartId: r.chart_id,
        messages: r.messages,
        updatedAt: r.updated_at,
      }));
    }
  }
  const raw = localStorage.getItem(CHATS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveChatSession(session: ChatSession, userId?: string): Promise<void> {
  if (supabase && userId && !userId.startsWith('demo-')) {
    await supabase.from('chat_sessions').upsert({
      id: session.id,
      user_id: userId,
      title: session.title,
      chart_id: session.chartId || null,
      messages: session.messages,
      updated_at: new Date().toISOString(),
    });
  }
  const existing = await getChatSessions();
  const filtered = existing.filter((s) => s.id !== session.id);
  localStorage.setItem(CHATS_KEY, JSON.stringify([session, ...filtered].slice(0, 20)));
}

export async function getSavedReports(userId?: string): Promise<SavedReport[]> {
  if (supabase && userId && !userId.startsWith('demo-')) {
    const { data } = await supabase
      .from('ai_reports')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) {
      return data.map((r) => ({
        id: r.id,
        chartName: r.chart_name,
        reportType: r.report_type,
        language: r.language,
        content: r.content,
        createdAt: r.created_at,
      }));
    }
  }
  const raw = localStorage.getItem(REPORTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveReport(
  report: Omit<SavedReport, 'id' | 'createdAt'>,
  userId?: string
): Promise<SavedReport> {
  const newReport: SavedReport = {
    ...report,
    id: `rep-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  if (supabase && userId && !userId.startsWith('demo-')) {
    const { data } = await supabase
      .from('ai_reports')
      .insert({
        user_id: userId,
        chart_name: report.chartName,
        report_type: report.reportType,
        language: report.language,
        content: report.content,
      })
      .select()
      .single();
    if (data) newReport.id = data.id;
  }
  const existing = await getSavedReports();
  localStorage.setItem(REPORTS_KEY, JSON.stringify([newReport, ...existing]));
  return newReport;
}

export async function getCmsAnnouncements(): Promise<CmsAnnouncement[]> {
  if (supabase) {
    const { data } = await supabase.from('cms_content').select('*');
    if (data && data.length > 0) {
      return data.map((r) => ({
        key: r.key,
        titleEn: r.title_en,
        titleHi: r.title_hi,
        bodyEn: r.body_en,
        bodyHi: r.body_hi,
        isActive: r.is_active,
      }));
    }
  }
  const raw = localStorage.getItem(CMS_KEY);
  if (!raw) {
    localStorage.setItem(CMS_KEY, JSON.stringify(DEFAULT_CMS));
    return DEFAULT_CMS;
  }
  return JSON.parse(raw);
}

export async function saveCmsAnnouncement(item: CmsAnnouncement): Promise<void> {
  if (supabase) {
    await supabase.from('cms_content').upsert({
      key: item.key,
      title_en: item.titleEn,
      title_hi: item.titleHi,
      body_en: item.bodyEn,
      body_hi: item.bodyHi,
      is_active: item.isActive,
      updated_at: new Date().toISOString(),
    });
  }
  const all = await getCmsAnnouncements();
  const updated = all.some((a) => a.key === item.key)
    ? all.map((a) => (a.key === item.key ? item : a))
    : [...all, item];
  localStorage.setItem(CMS_KEY, JSON.stringify(updated));
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (supabase) {
    await supabase.from('contact_messages').insert(payload);
  }
  const existing = JSON.parse(localStorage.getItem(CONTACT_KEY) || '[]');
  localStorage.setItem(
    CONTACT_KEY,
    JSON.stringify([{ ...payload, id: Date.now(), createdAt: new Date().toISOString() }, ...existing])
  );
}

export function getDemoContacts(): Array<{
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}> {
  return JSON.parse(localStorage.getItem(CONTACT_KEY) || '[]');
}
