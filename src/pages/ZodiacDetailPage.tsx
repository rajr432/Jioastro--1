import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { RASHIS } from '../lib/astrology/constants';
import { getTransitHoroscope } from '../lib/astrology/horoscopeData';
import { useLanguage } from '../contexts/LanguageContext';
import { ZodiacIcon } from '../components/ZodiacIcon';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

export const ZodiacDetailPage: React.FC = () => {
  const { sign } = useParams<{ sign: string }>();
  const { lang } = useLanguage();
  const rashi = RASHIS.find((r) => r.slug === sign?.toLowerCase()) || RASHIS[0];
  const daily = getTransitHoroscope(rashi.slug, 'daily');

  return (
    <div className="space-y-8">
      <SEOHead
        title={`${rashi.vedicEn} (${rashi.westernEn}) Zodiac Sign`}
        description={`Vedic profile for ${rashi.vedicEn} (${rashi.westernEn}): ruling planet ${rashi.rulerEn}, element ${rashi.elementEn}, mantra, strengths, and daily transit guidance.`}
        path={`/zodiac/${rashi.slug}`}
      />

      <Link to="/zodiac" className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        {lang === 'hi' ? 'सभी राशियाँ' : 'All 12 Rashis'}
      </Link>

      <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-amber-400/15 pb-6">
          <ZodiacIcon symbol={rashi.symbol} size="lg" />
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold gold-gradient-text">
              {lang === 'hi' ? rashi.nameHi : `${rashi.vedicEn} (${rashi.westernEn})`}
            </h1>
            <p className="text-xs text-slate-300">
              {lang === 'hi' ? `तत्व: ${rashi.elementHi}` : `Element: ${rashi.elementEn}`} ·{' '}
              {lang === 'hi' ? `स्वामी: ${rashi.rulerHi}` : `Ruler: ${rashi.rulerEn}`} ·{' '}
              {lang === 'hi' ? `गुण: ${rashi.qualityHi}` : `Quality: ${rashi.qualityEn}`} ·{' '}
              {rashi.dates}
            </p>
            <p className="text-sm leading-relaxed text-slate-200 pt-1">
              {lang === 'hi' ? rashi.traitsHi : rashi.traitsEn}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h2 className="text-xs font-semibold text-amber-200 mb-2">
              {lang === 'hi' ? 'मुख्य शक्तियां' : 'Key Strengths'}
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {(lang === 'hi' ? rashi.strengthsHi : rashi.strengthsEn).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-amber-200 mb-2">
              {lang === 'hi' ? 'सचेत रहने के बिंदु' : 'Growth Areas'}
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {(lang === 'hi' ? rashi.challengesHi : rashi.challengesEn).map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <h2 className="text-xs font-semibold text-amber-200">
              {lang === 'hi' ? 'शुभ तत्व व मंत्र' : 'Lucky Attributes & Mantra'}
            </h2>
            <p className="text-slate-300">
              {lang === 'hi' ? 'रंग:' : 'Colors:'}{' '}
              <span className="text-white">
                {(lang === 'hi' ? rashi.luckyColorsHi : rashi.luckyColorsEn).join(', ')}
              </span>
            </p>
            <p className="text-slate-300 font-mono tabular-nums">
              {lang === 'hi' ? 'शुभ अंक:' : 'Numbers:'}{' '}
              <span className="text-white">{rashi.luckyNumbers.join(', ')}</span>
            </p>
            <p className="text-amber-200 font-medium pt-1">{rashi.mantra}</p>
          </div>
        </div>

        <div className="border-t border-amber-400/15 pt-5 space-y-2">
          <h2 className="font-display text-lg font-bold text-white">
            {lang === 'hi' ? 'आज का गोचर संदेश' : 'Today’s Transit Guidance'}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {lang === 'hi' ? daily.summaryHi : daily.summaryEn}
          </p>
        </div>

        <div className="border-t border-amber-400/15 pt-5 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-slate-400">
            {lang === 'hi' ? 'अनुकूल राशियाँ:' : 'Harmonious Signs:'}
          </span>
          {rashi.compatibleSlugs.map((slug) => {
            const match = RASHIS.find((x) => x.slug === slug)!;
            return (
              <Link
                key={slug}
                to={`/zodiac/${slug}`}
                className="text-amber-300 hover:underline font-medium"
              >
                {match.symbol} {lang === 'hi' ? match.nameHi.split(' ')[0] : match.westernEn}
              </Link>
            );
          })}
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
};
