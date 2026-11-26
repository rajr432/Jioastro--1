import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();

  return (
    <footer className="relative z-10 mt-16 border-t border-amber-400/15 bg-slate-950/90">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-2.5">
            <span className="font-display text-xl font-bold gold-gradient-text">JioAstro</span>
            <p className="text-xs leading-relaxed text-slate-400">{t('tagline')}</p>
            <p className="text-xs text-amber-300/80">https://jioastro.org</p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'प्रमुख सेवाएं' : 'Core Astrology'}
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link to="/kundli" className="hover:text-amber-200">
                  {t('navKundli')}
                </Link>
              </li>
              <li>
                <Link to="/matching" className="hover:text-amber-200">
                  {t('navMatching')}
                </Link>
              </li>
              <li>
                <Link to="/panchang" className="hover:text-amber-200">
                  {t('navPanchang')}
                </Link>
              </li>
              <li>
                <Link to="/horoscope" className="hover:text-amber-200">
                  {t('navHoroscope')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'AI और जीवन' : 'AI & Life Insights'}
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link to="/astrologers" className="hover:text-amber-200">
                  {t('navAstrologers')} (₹101/min)
                </Link>
              </li>
              <li>
                <Link to="/ai-astrologer" className="hover:text-amber-200">
                  {t('navAi')}
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-amber-200">
                  {t('navReports')}
                </Link>
              </li>
              <li>
                <Link to="/life-astrology" className="hover:text-amber-200">
                  {t('navLife')}
                </Link>
              </li>
              <li>
                <Link to="/zodiac" className="hover:text-amber-200">
                  {t('navZodiac')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'संस्थान व सहायता' : 'Company & Support'}
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <a
                  href="https://wa.me/919696823482?text=Namaste%20JioAstro!%20I%20want%20to%20recharge%20my%20astrologer%20chat%20wallet%20(%E2%82%B9101%2Fmin)."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-emerald-200"
                >
                  {lang === 'hi' ? 'WhatsApp रिचार्ज (+91 9696823482)' : 'WhatsApp Recharge (+91 9696823482)'}
                </a>
              </li>
              <li>
                <Link to="/about" className="hover:text-amber-200">
                  {lang === 'hi' ? 'हमारे बारे में' : 'About Us'}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-amber-200">
                  {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-amber-200">
                  {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-amber-200">
                  {lang === 'hi' ? 'नियम व शर्तें' : 'Terms & Conditions'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-amber-400/15 pt-6 text-center text-xs text-slate-400 space-y-2">
          <p>{t('disclaimerShort')}</p>
          <p>© {new Date().getFullYear()} JioAstro · jioastro.org</p>
        </div>
      </div>
    </footer>
  );
};
