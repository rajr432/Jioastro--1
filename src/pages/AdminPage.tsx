import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Mail, Settings, Shield, Users } from 'lucide-react';
import {
  getAdminContactMessages,
  getAdminUsersList,
  getCmsAnnouncements,
  saveCmsAnnouncement,
} from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CmsAnnouncement } from '../types/astro';
import { SEOHead } from '../components/SEOHead';

interface AdminUserRow {
  uid: string;
  fullName: string;
  email: string;
  preferredLanguage: string;
  createdAt: string;
}

interface AdminContactRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const AdminPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [cmsList, setCmsList] = useState<CmsAnnouncement[]>([]);
  const [contacts, setContacts] = useState<AdminContactRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedKey, setSavedKey] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.isAdmin) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    Promise.all([
      getCmsAnnouncements(),
      getAdminUsersList(),
      getAdminContactMessages(),
    ])
      .then(([cms, userRows, contactRows]) => {
        if (cancelled) return;
        setCmsList(cms);
        setUsers(userRows);
        setContacts(contactRows);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load admin records.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.isAdmin]);

  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg surface-panel rounded-2xl p-8 text-center space-y-4">
        <Shield className="mx-auto h-10 w-10 text-amber-300" />
        <h1 className="font-display text-2xl font-bold text-white">
          {lang === 'hi' ? 'एडमिन पहुंच आवश्यक' : 'Admin Access Required'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'एडमिन डैशबोर्ड देखने के लिए अधिकृत Google एडमिन खाते से साइन इन करें।'
            : 'Please sign in with an authorized Google Admin account to access Cloud Firestore records.'}
        </p>
        <Link to="/auth" className="btn-gold">
          {lang === 'hi' ? 'साइन इन पर जाएं' : 'Go to Sign In'}
        </Link>
      </div>
    );
  }

  const handleSaveCms = async (item: CmsAnnouncement) => {
    setError('');
    try {
      await saveCmsAnnouncement(item);
      setSavedKey(item.key);
      setTimeout(() => setSavedKey(''), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save CMS announcement.');
    }
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="Admin Console"
        description="Manage JioAstro Firebase users, Firestore CMS announcements, astrology services, and contact inquiries."
        path="/admin"
      />

      <div>
        <h1 className="font-display text-3xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'JioAstro एडमिन डैशबोर्ड' : 'JioAstro Admin Console'}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {lang === 'hi'
            ? 'Cloud Firestore उपयोगकर्ता, सामग्री और संपर्क संदेश प्रबंधन'
            : 'Live Cloud Firestore management for registered users, homepage CMS announcements, and inquiries.'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="surface-panel rounded-2xl p-8 flex items-center justify-center gap-2 text-sm text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
          {lang === 'hi' ? 'Firestore डेटा लोड हो रहा है...' : 'Loading live Firestore admin data...'}
        </div>
      ) : (
        <>
          {/* Registered Firebase Users */}
          <section className="surface-panel rounded-2xl p-6 space-y-4 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
              <Users className="h-4 w-4" />
              {lang === 'hi' ? 'पंजीकृत उपयोगकर्ता' : 'Registered Users'} ({users.length})
            </h2>
            {users.length === 0 ? (
              <p className="text-sm text-slate-400">
                {lang === 'hi' ? 'अभी कोई उपयोगकर्ता रिकॉर्ड नहीं है।' : 'No registered users recorded yet.'}
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-400/20 text-xs text-slate-400">
                    <th className="pb-2.5">{lang === 'hi' ? 'नाम' : 'Name'}</th>
                    <th className="pb-2.5">{lang === 'hi' ? 'ईमेल' : 'Email'}</th>
                    <th className="pb-2.5">{lang === 'hi' ? 'भाषा' : 'Language'}</th>
                    <th className="pb-2.5 text-right">{lang === 'hi' ? 'तिथि' : 'Joined'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-400/10">
                  {users.map((u) => (
                    <tr key={u.uid}>
                      <td className="py-3 font-medium text-white">{u.fullName}</td>
                      <td className="py-3 text-slate-300">{u.email}</td>
                      <td className="py-3 uppercase text-xs font-mono text-amber-200">
                        {u.preferredLanguage}
                      </td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* CMS & Services Manager */}
          <section className="surface-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              {lang === 'hi' ? 'सामग्री और सेवा नियंत्रण' : 'Firestore CMS Announcements'}
            </h2>

            <div className="space-y-4">
              {cmsList.map((item) => (
                <div key={item.key} className="surface-subtle rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs text-amber-300">{item.key}</span>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isActive}
                        onChange={(e) =>
                          setCmsList((prev) =>
                            prev.map((x) =>
                              x.key === item.key ? { ...x, isActive: e.target.checked } : x
                            )
                          )
                        }
                      />
                      {lang === 'hi' ? 'सक्रिय' : 'Active'}
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      className="input-cosmic text-xs"
                      value={item.titleEn}
                      onChange={(e) =>
                        setCmsList((prev) =>
                          prev.map((x) =>
                            x.key === item.key ? { ...x, titleEn: e.target.value } : x
                          )
                        )
                      }
                      placeholder="English Title"
                    />
                    <input
                      type="text"
                      className="input-cosmic text-xs"
                      value={item.titleHi}
                      onChange={(e) =>
                        setCmsList((prev) =>
                          prev.map((x) =>
                            x.key === item.key ? { ...x, titleHi: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Hindi Title"
                    />
                    <input
                      type="text"
                      className="input-cosmic text-xs"
                      value={item.bodyEn}
                      onChange={(e) =>
                        setCmsList((prev) =>
                          prev.map((x) =>
                            x.key === item.key ? { ...x, bodyEn: e.target.value } : x
                          )
                        )
                      }
                      placeholder="English Body"
                    />
                    <input
                      type="text"
                      className="input-cosmic text-xs"
                      value={item.bodyHi}
                      onChange={(e) =>
                        setCmsList((prev) =>
                          prev.map((x) =>
                            x.key === item.key ? { ...x, bodyHi: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Hindi Body"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSaveCms(item)}
                      className="btn-gold !py-1.5 !px-4 text-xs"
                    >
                      {lang === 'hi' ? 'सहेजें' : 'Save to Firestore'}
                    </button>
                    {savedKey === item.key && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lang === 'hi' ? 'अपडेट हो गया' : 'Saved'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Contact Messages */}
          <section className="surface-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {lang === 'hi' ? 'संपर्क संदेश' : 'Contact Inquiries'} ({contacts.length})
            </h2>
            {contacts.length === 0 ? (
              <p className="text-sm text-slate-400">
                {lang === 'hi'
                  ? 'अभी तक कोई संपर्क संदेश प्राप्त नहीं हुआ है।'
                  : 'No contact submissions received yet.'}
              </p>
            ) : (
              <div className="divide-y divide-amber-400/15">
                {contacts.map((c) => (
                  <div key={c.id} className="py-3 space-y-1">
                    <p className="text-sm font-semibold text-white">
                      {c.subject} · <span className="text-amber-200 font-normal">{c.name}</span> (
                      {c.email})
                    </p>
                    <p className="text-xs text-slate-300">{c.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
