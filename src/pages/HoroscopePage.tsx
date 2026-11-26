import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RASHIS } from '../lib/astrology/constants';
import { getTransitHoroscope, HoroscopePeriod } from '../lib/astrology/horoscopeData';
import { useLanguage } from '../contexts/LanguageContext';
import { ZodiacIcon } from '../components/ZodiacIcon';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export const HoroscopePage: React.FC = () => {
  const { lang } = useLanguage();
  const [period, setPeriod] = useState<HoroscopePeriod>('daily');
  const [activeSlug, setActiveSlug] = useState('aries');

  const activeRashi = RASHIS.find((r) => r.slug === activeSlug)!;
  const reading = getTransitHoroscope(activeSlug, period);

  return (
    <div className="space-y-8">
      <SEOHead
        title="Daily, Weekly & Monthly Horoscope"
        description="Read transit-calculated Daily, Weekly, and Monthly Vedic horoscopes for all 12 zodiac signs in English and Hindi."
        path="/horoscope"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'दैनिक, साप्ताहिक और मासिक राशिफल' : 'Daily, Weekly & Monthly Horoscope'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {lang === 'hi'
              ? 'वर्तमान सूर्य, चंद्र और गुरु गोचर के आधार पर गणना'
              : 'Calculated from live sidereal Sun, Moon, and Jupiter planetary transits.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-amber-400/25 bg-slate-950 p-1">
          {(['daily', 'weekly', 'monthly'] as HoroscopePeriod[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition cursor-pointer whitespace-nowrap shrink-0 ${
                period === p ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'hi'
                ? p === 'daily'
                  ? 'दैनिक'
                  : p === 'weekly'
                    ? 'साप्ताहिक'
                    : 'मासिक'
                : p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-12">
        {RASHIS.map((r) => (
          <button
            key={r.slug}
            type="button"
            onClick={() => setActiveSlug(r.slug)}
            className={`flex flex-col items-center rounded-xl border p-3 transition cursor-pointer ${
              activeSlug === r.slug
                ? 'border-amber-400 bg-purple-900/60 text-amber-200'
                : 'border-amber-400/15 bg-slate-950/60 text-slate-300 hover:border-amber-400/40'
            }`}
          >
            <span className="text-2xl">{r.symbol}</span>
            <span className="mt-1 text-xs font-medium">
              {lang === 'hi' ? r.nameHi.split(' ')[0] : r.westernEn}
            </span>
          </button>
        ))}
      </div>

      <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-400/15 pb-5">
          <div className="flex items-center gap-4">
            <ZodiacIcon symbol={activeRashi.symbol} size="lg" />
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {lang === 'hi'
                  ? activeRashi.nameHi
                  : `${activeRashi.vedicEn} / ${activeRashi.westernEn}`}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {lang === 'hi' ? `स्वामी: ${activeRashi.rulerHi}` : `Ruler: ${activeRashi.rulerEn}`} ·{' '}
                {activeRashi.dates} ·{' '}
                <span className="font-mono tabular-nums text-emerald-300">
                  {reading.score}% {lang === 'hi' ? 'अनुकूलता' : 'Alignment'}
                </span>
              </p>
            </div>
          </div>

          <Link to={`/zodiac/${activeRashi.slug}`} className="btn-royal !py-2 !px-4 text-xs">
            {lang === 'hi' ? 'राशि की पूरी जानकारी' : 'Full Zodiac Profile'}
          </Link>
        </div>

        <p className="text-base leading-relaxed text-slate-100">
          {lang === 'hi' ? reading.summaryHi : reading.summaryEn}
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-2 border-t border-amber-400/15">
          <div className="py-2">
            <h3 className="font-semibold text-pink-300 mb-1.5">
              {lang === 'hi' ? 'प्रेम व संबंध' : 'Love & Relationships'}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {lang === 'hi' ? reading.loveHi : reading.loveEn}
            </p>
          </div>
          <div className="py-2">
            <h3 className="font-semibold text-amber-200 mb-1.5">
              {lang === 'hi' ? 'करियर व धन' : 'Career & Finance'}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {lang === 'hi' ? reading.careerHi : reading.careerEn}
            </p>
          </div>
          <div className="py-2">
            <h3 className="font-semibold text-emerald-300 mb-1.5">
              {lang === 'hi' ? 'स्वास्थ्य व शांति' : 'Wellness & Balance'}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {lang === 'hi' ? reading.wellnessHi : reading.wellnessEn}
            </p>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
};
