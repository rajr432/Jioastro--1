import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Settings, Shield, Users } from 'lucide-react';
import { getCmsAnnouncements, getDemoContacts, saveCmsAnnouncement } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CmsAnnouncement } from '../types/astro';
import { SEOHead } from '../components/SEOHead';

interface DemoUserRow {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  status: 'active' | 'suspended';
}

export const AdminPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [cmsList, setCmsList] = useState<CmsAnnouncement[]>([]);
  const [contacts, setContacts] = useState<
    Array<{ id: number; name: string; email: string; subject: string; message: string; createdAt: string }>
  >([]);
  const [users, setUsers] = useState<DemoUserRow[]>([
    { id: 'u1', name: 'Arjun Sharma', email: 'arjun.sharma@jioastro.org', role: 'member', status: 'active' },
    { id: 'u2', name: 'Priya Verma', email: 'priya.verma@jioastro.org', role: 'member', status: 'active' },
    { id: 'u3', name: 'JioAstro Admin', email: 'admin@jioastro.org', role: 'admin', status: 'active' },
  ]);
  const [savedKey, setSavedKey] = useState('');

  useEffect(() => {
    getCmsAnnouncements().then(setCmsList);
    setContacts(getDemoContacts());
  }, []);

  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg surface-panel rounded-2xl p-8 text-center space-y-4">
        <Shield className="mx-auto h-10 w-10 text-amber-300" />
        <h1 className="font-display text-2xl font-bold text-white">
          {lang === 'hi' ? 'एडमिन पहुंच आवश्यक' : 'Admin Access Required'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'एडमिन डैशबोर्ड देखने के लिए एडमिन खाते या डेमो एडमिन से लॉगिन करें।'
            : 'Please sign in with an admin account or use Demo Admin on the sign-in page.'}
        </p>
        <Link to="/auth" className="btn-gold">
          {lang === 'hi' ? 'साइन इन पर जाएं' : 'Go to Sign In'}
        </Link>
      </div>
    );
  }

  const handleToggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
      )
    );
  };

  const handleSaveCms = async (item: CmsAnnouncement) => {
    await saveCmsAnnouncement(item);
    setSavedKey(item.key);
    setTimeout(() => setSavedKey(''), 2000);
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="Admin Console"
        description="Manage JioAstro users, CMS announcements, astrology services, and contact inquiries."
        path="/admin"
      />

      <div>
        <h1 className="font-display text-3xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'JioAstro एडमिन डैशबोर्ड' : 'JioAstro Admin Console'}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {lang === 'hi'
            ? 'उपयोगकर्ता, सामग्री और सेवा प्रबंधन'
            : 'Manage platform users, homepage announcements, services, and user inquiries.'}
        </p>
      </div>

      {/* User Management */}
      <section className="surface-panel rounded-2xl p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
          <Users className="h-4 w-4" />
          {lang === 'hi' ? 'उपयोगकर्ता प्रबंधन' : 'User Management'}
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-amber-400/20 text-xs text-slate-400">
              <th className="pb-2.5">{lang === 'hi' ? 'नाम' : 'Name'}</th>
              <th className="pb-2.5">{lang === 'hi' ? 'ईमेल' : 'Email'}</th>
              <th className="pb-2.5">{lang === 'hi' ? 'भूमिका' : 'Role'}</th>
              <th className="pb-2.5">{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
              <th className="pb-2.5 text-right">{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-400/10">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 font-medium text-white">{u.name}</td>
                <td className="py-3 text-slate-300">{u.email}</td>
                <td className="py-3 capitalize text-amber-200">{u.role}</td>
                <td className="py-3">
                  <span
                    className={
                      u.status === 'active' ? 'text-emerald-300 text-xs' : 'text-red-300 text-xs'
                    }
                  >
                    {u.status === 'active' ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="py-3 text-right">
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleUserStatus(u.id)}
                      className="btn-royal !py-1 !px-3 text-xs"
                    >
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* CMS & Services Manager */}
      <section className="surface-panel rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-amber-200 flex items-center gap-2">
          <Settings className="h-4 w-4" />
          {lang === 'hi' ? 'सामग्री और सेवा नियंत्रण' : 'Content & Service Controls'}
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
                  {lang === 'hi' ? 'सहेजें' : 'Save Changes'}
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
                  {c.subject} · <span className="text-amber-200 font-normal">{c.name}</span> ({c.email})
                </p>
                <p className="text-xs text-slate-300">{c.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
