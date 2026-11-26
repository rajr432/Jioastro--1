import React, { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { BirthDetailsForm } from '../components/BirthDetailsForm';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { SEOHead } from '../components/SEOHead';
import { calculateKundli } from '../lib/astrology/vedicEngine';
import { calculateAshtakoot } from '../lib/astrology/ashtakoot';
import { useLanguage } from '../contexts/LanguageContext';
import { BirthInput, CompatibilityResult } from '../types/astro';

export const MatchingPage: React.FC = () => {
  const { lang } = useLanguage();
  const [partnerAInput, setPartnerAInput] = useState<BirthInput>({
    name: 'Aarav',
    dob: '1994-03-21',
    birthTime: '09:15',
    locationName: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    timezoneOffset: 5.5,
  });
  const [partnerBInput, setPartnerBInput] = useState<BirthInput>({
    name: 'Ananya',
    dob: '1996-11-08',
    birthTime: '18:20',
    locationName: 'Pune',
    latitude: 18.5204,
    longitude: 73.8567,
    timezoneOffset: 5.5,
  });
  const [result, setResult] = useState<CompatibilityResult>(() =>
    calculateAshtakoot(calculateKundli(partnerAInput), calculateKundli(partnerBInput))
  );

  const runMatch = (a: BirthInput, b: BirthInput) => {
    setResult(calculateAshtakoot(calculateKundli(a), calculateKundli(b)));
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="Kundli Matching & Ashtakoot Guna Milan"
        description="Free 36-point Vedic Ashtakoot Kundli matching and Manglik Dosha compatibility analysis on JioAstro."
        path="/matching"
      />

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'कुंडली मिलान (अष्टकूट गुण मिलान)' : 'Kundli Matching & Ashtakoot Milan'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'दोनों जातकों की वास्तविक चंद्र राशि और जन्म नक्षत्र पर आधारित 36 गुण मिलान'
            : 'Authentic 36-point Guna Milan computed from both partners’ astronomical Moon Rashis & Nakshatras.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="surface-panel rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-amber-200">
            {lang === 'hi' ? 'वर / साथी 1 विवरण' : 'Partner 1 Details'}
          </h2>
          <BirthDetailsForm
            initialValue={partnerAInput}
            submitLabel={lang === 'hi' ? 'साथी 1 अपडेट करें' : 'Update Partner 1 & Match'}
            onSubmit={(inp) => {
              setPartnerAInput(inp);
              runMatch(inp, partnerBInput);
            }}
          />
        </div>

        <div className="surface-panel rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-amber-200">
            {lang === 'hi' ? 'वधू / साथी 2 विवरण' : 'Partner 2 Details'}
          </h2>
          <BirthDetailsForm
            initialValue={partnerBInput}
            submitLabel={lang === 'hi' ? 'साथी 2 अपडेट करें' : 'Update Partner 2 & Match'}
            onSubmit={(inp) => {
              setPartnerBInput(inp);
              runMatch(partnerAInput, inp);
            }}
          />
        </div>
      </div>

      <div className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-amber-400/15 pb-6">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <HeartHandshake className="h-4 w-4" />
              {result.partnerA.input.name} · {result.partnerB.input.name}
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              {lang === 'hi' ? result.verdictHi : result.verdictEn}
            </h2>
            <p className="text-xs text-slate-300">
              {result.partnerA.moonRashiEn} ({result.partnerA.janmaNakshatraEn}) ↔{' '}
              {result.partnerB.moonRashiEn} ({result.partnerB.janmaNakshatraEn})
            </p>
          </div>

          <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-2 border-amber-400 bg-slate-950/90">
            <span className="font-display text-3xl font-bold tabular-nums text-amber-300">
              {result.totalScore}
            </span>
            <span className="text-xs font-mono text-slate-300">
              / 36 {lang === 'hi' ? 'गुण' : 'Gunas'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {result.kootas.map((k) => (
            <div key={k.nameEn} className="surface-subtle rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">
                  {lang === 'hi' ? k.nameHi : k.nameEn}
                </span>
                <span className="font-mono font-bold tabular-nums text-amber-300">
                  {k.obtainedPoints} / {k.maxPoints}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                {lang === 'hi' ? k.descriptionHi : k.descriptionEn}
              </p>
            </div>
          ))}
        </div>

        <p className="pt-2 border-t border-amber-400/15 text-sm text-slate-200">
          <strong className="text-amber-200">
            {lang === 'hi' ? 'मांगलिक विश्लेषण: ' : 'Manglik Analysis: '}
          </strong>
          {lang === 'hi' ? result.manglikSummaryHi : result.manglikSummaryEn}
        </p>
      </div>

      <DisclaimerBanner />
    </div>
  );
};
