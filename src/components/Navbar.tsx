import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const primaryLinks = [
    { to: '/kundli', label: t('navKundli') },
    { to: '/matching', label: t('navMatching') },
    { to: '/panchang', label: t('navPanchang') },
    { to: '/astrologers', label: t('navAstrologers') },
    { to: '/ai-astrologer', label: t('navAi') },
  ];

  const secondaryLinks = [
    { to: '/horoscope', label: t('navHoroscope') },
    { to: '/life-astrology', label: t('navLife') },
    { to: '/reports', label: t('navReports') },
    { to: '/zodiac', label: t('navZodiac') },
    { to: '/about', label: lang === 'hi' ? 'हमारे बारे में' : 'About' },
    { to: '/contact', label: lang === 'hi' ? 'संपर्क' : 'Contact' },
  ];

  return (
    <div className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-lg">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-amber-400/15">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5">
          {/* Zone 1: Single-line Wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-wide gold-gradient-text whitespace-nowrap shrink-0"
          >
            JioAstro
          </Link>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {primaryLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                    isActive
                      ? 'text-amber-300 border-amber-400'
                      : 'text-slate-300 border-transparent hover:text-amber-200 hover:border-amber-400/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <Link to="/dashboard" className="hidden sm:inline-flex btn-royal !py-2 !px-4 text-xs">
                {t('navDashboard')}
              </Link>
            ) : (
              <Link to="/auth" className="hidden sm:inline-flex btn-gold !py-2 !px-4 text-xs">
                {t('navLogin')}
              </Link>
            )}

            <button
              type="button"
              className="lg:hidden rounded-lg border border-amber-400/25 p-2 text-amber-200 cursor-pointer"
              onClick={() => setOpen(!open)}
              aria-label="Toggle Menu"
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Bar (Desktop) */}
      <div className="hidden lg:block border-b border-amber-400/10 bg-slate-950/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 text-xs">
          <nav className="flex items-center gap-5 text-slate-400" aria-label="Explore Navigation">
            {secondaryLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-amber-300 font-medium' : 'hover:text-slate-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user?.isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-amber-300 font-semibold' : 'text-amber-300/80 hover:text-amber-200'
                  }`
                }
              >
                {t('navAdmin')}
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <div
              className="inline-flex items-center rounded-lg border border-amber-400/20 bg-slate-900/90 p-0.5"
              role="group"
              aria-label="Language Selector"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'hi' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            {user && (
              <button
                type="button"
                onClick={signOut}
                className="text-slate-400 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('navLogout')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {open && (
        <div className="lg:hidden border-b border-amber-400/20 bg-slate-950/95 px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[...primaryLinks, ...secondaryLinks].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-purple-950/80 text-amber-300 border border-amber-400/35'
                      : 'bg-slate-900/70 text-slate-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-amber-400/15">
            <div className="inline-flex rounded-lg border border-amber-400/20 bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  lang === 'en' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  lang === 'hi' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                हिंदी
              </button>
            </div>

            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="btn-royal !py-2 !px-3.5 text-xs"
                  >
                    {t('navDashboard')}
                  </Link>
                  {user.isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="btn-royal !py-2 !px-3.5 text-xs"
                    >
                      {t('navAdmin')}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setOpen(false);
                    }}
                    className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
                  >
                    {t('navLogout')}
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="btn-gold !py-2 !px-4 text-xs"
                >
                  {t('navLogin')}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
