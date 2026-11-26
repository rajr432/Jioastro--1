import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import { deleteChart, getChatSessions, getSavedCharts, getSavedReports } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ChatSession, KundliData, SavedReport } from '../types/astro';
import { SEOHead } from '../components/SEOHead';

export const DashboardPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [charts, setCharts] = useState<KundliData[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [savedProfile, setSavedProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFullName(user?.fullName || '');
    Promise.all([
      getSavedCharts(user?.id),
      getChatSessions(user?.id),
      getSavedReports(user?.id),
    ]).then(([c, ch, r]) => {
      setCharts(c);
      setChats(ch);
      setReports(r);
      setLoading(false);
    });
  }, [user]);

  const handleDeleteChart = async (id?: string) => {
    if (!id) return;
    await deleteChart(id, user?.id);
    setCharts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    await updateProfile(fullName.trim());
    setSavedProfile(true);
    setTimeout(() => setSavedProfile(false), 2500);
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="User Dashboard"
        description="Manage your JioAstro saved birth charts, AI Astrologer chat history, and personalized Vedic reports."
        path="/dashboard"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'व्यक्तिगत डैशबोर्ड' : 'Personal Astrology Dashboard'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {user
              ? `${user.fullName} · ${user.email}`
              : lang === 'hi'
                ? 'स्थानीय सहेजे गए चार्ट और रिपोर्ट्स'
                : 'Viewing locally saved charts and history · Sign in for cloud sync'}
          </p>
        </div>
        <Link to="/kundli" className="btn-gold !py-2 !px-4 text-xs">
          {lang === 'hi' ? '+ नई कुंडली बनाएं' : '+ New Kundli'}
        </Link>
      </div>

      {/* Profile Management */}
      {user && (
        <form
          onSubmit={handleSaveProfile}
          className="surface-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'प्रोफ़ाइल नाम' : 'Display Name'}
            </label>
            <input
              type="text"
              className="input-cosmic"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-royal !py-2.5 text-xs">
            {savedProfile ? <Check className="h-4 w-4 text-emerald-300" /> : null}
            {savedProfile
              ? lang === 'hi'
                ? 'सहेजा गया'
                : 'Saved'
              : lang === 'hi'
                ? 'प्रोफ़ाइल अपडेट करें'
                : 'Update Profile'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="surface-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          {lang === 'hi' ? 'डेटा लोड हो रहा है...' : 'Loading your saved records...'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Saved Kundlis */}
          <section className="surface-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-amber-200">
              {lang === 'hi' ? 'सहेजी गई कुंडलियाँ' : 'Saved Birth Charts'} ({charts.length})
            </h2>
            {charts.length === 0 ? (
              <p className="text-sm text-slate-400">
                {lang === 'hi' ? 'कोई कुंडली सहेजी नहीं गई है।' : 'No birth charts saved yet.'}
              </p>
            ) : (
              <div className="divide-y divide-amber-400/15">
                {charts.map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{c.input.name}</p>
                      <p className="text-xs font-mono tabular-nums text-slate-400">
                        {c.input.dob} · {c.input.locationName} · {c.lagnaEn.split(' ')[0]} ·{' '}
                        {c.janmaNakshatraEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteChart(c.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-950/50 hover:text-red-300 cursor-pointer"
                      aria-label={`Delete ${c.input.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Chat Sessions */}
          <section className="surface-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-amber-200">
                {lang === 'hi' ? 'AI चैट इतिहास' : 'AI Chat History'} ({chats.length})
              </h2>
              <Link to="/ai-astrologer" className="text-xs text-amber-300 hover:underline">
                {lang === 'hi' ? 'खोलें →' : 'Open Chat →'}
              </Link>
            </div>
            {chats.length === 0 ? (
              <p className="text-sm text-slate-400">
                {lang === 'hi' ? 'अभी कोई चैट इतिहास नहीं है।' : 'No chat consultations saved yet.'}
              </p>
            ) : (
              <div className="divide-y divide-amber-400/15">
                {chats.map((ch) => (
                  <div key={ch.id} className="py-3">
                    <p className="font-medium text-white text-sm">{ch.title}</p>
                    <p className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
                      {ch.messages.length} messages · {new Date(ch.updatedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Reports */}
          <section className="surface-panel rounded-2xl p-6 space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-amber-200">
                {lang === 'hi' ? 'सहेजी गई AI रिपोर्ट्स' : 'Saved AI Reports'} ({reports.length})
              </h2>
              <Link to="/reports" className="text-xs text-amber-300 hover:underline">
                {lang === 'hi' ? 'नई रिपोर्ट →' : 'New Report →'}
              </Link>
            </div>
            {reports.length === 0 ? (
              <p className="text-sm text-slate-400">
                {lang === 'hi'
                  ? 'अभी कोई AI रिपोर्ट सहेजी नहीं गई है।'
                  : 'Generate a personalized report to see it archived here.'}
              </p>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <details key={r.id} className="surface-subtle rounded-xl p-4">
                    <summary className="cursor-pointer font-semibold text-sm text-white">
                      {r.chartName} · {r.reportType.toUpperCase()} ({r.language.toUpperCase()}) ·{' '}
                      <span className="font-mono text-xs text-slate-400">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </summary>
                    <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                      {r.content}
                    </p>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
