import React from 'react';
import { Link } from 'react-router-dom';
import { RASHIS } from '../lib/astrology/constants';
import { useLanguage } from '../contexts/LanguageContext';
import { ZodiacIcon } from '../components/ZodiacIcon';
import { SEOHead } from '../components/SEOHead';

export const ZodiacListPage: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <div className="space-y-8">
      <SEOHead
        title="12 Vedic Zodiac Signs (Rashis)"
        description="Explore all 12 Vedic Rashis from Mesha (Aries) to Meena (Pisces) with ruling planets, elements, mantras, and traits."
        path="/zodiac"
      />

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'बारह वैदिक राशियाँ' : 'The 12 Vedic Zodiac Signs (Rashis)'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'प्रत्येक राशि के स्वामी ग्रह, तत्व, मंत्र और गुण जानने के लिए क्लिक करें।'
            : 'Select any Rashi to explore its ruling Graha, element, Vedic mantra, strengths, and live transit pulse.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {RASHIS.map((r) => (
          <Link
            key={r.slug}
            to={`/zodiac/${r.slug}`}
            className="surface-panel group rounded-2xl p-5 flex items-start gap-4 transition hover:border-amber-400/50"
          >
            <ZodiacIcon symbol={r.symbol} />
            <div className="space-y-1.5 min-w-0">
              <h2 className="font-display text-lg font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? r.nameHi : `${r.vedicEn} (${r.westernEn})`}
              </h2>
              <p className="text-xs text-slate-400">
                {lang === 'hi' ? `${r.elementHi} · स्वामी ${r.rulerHi}` : `${r.elementEn} · Ruler ${r.rulerEn}`}
              </p>
              <p className="text-xs text-slate-300 line-clamp-2">
                {lang === 'hi' ? r.traitsHi : r.traitsEn}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
