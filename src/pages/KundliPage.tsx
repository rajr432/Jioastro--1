import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkCheck, CheckCircle2 } from 'lucide-react';
import { BirthDetailsForm } from '../components/BirthDetailsForm';
import { NorthIndianChart } from '../components/NorthIndianChart';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { SEOHead } from '../components/SEOHead';
import { calculateKundli } from '../lib/astrology/vedicEngine';
import { saveChart } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { BirthInput, KundliData } from '../types/astro';

export const KundliPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [kundli, setKundli] = useState<KundliData>(() =>
    calculateKundli({
      name: 'Arjun Sharma',
      dob: '1995-08-15',
      birthTime: '07:42',
      locationName: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezoneOffset: 5.5,
    })
  );
  const [savedMsg, setSavedMsg] = useState('');

  const handleGenerate = (input: BirthInput) => {
    const result = calculateKundli(input);
    setKundli(result);
    setSavedMsg('');
  };

  const handleSave = async () => {
    await saveChart(kundli, user?.id);
    setSavedMsg(
      lang === 'hi'
        ? 'कुंडली आपके डैशबोर्ड में सहेजी गई।'
        : 'Kundli saved to your Dashboard.'
    );
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="Free Vedic Kundli Generator"
        description="Generate your accurate astronomical Vedic Janma Kundli with Lahiri Ayanamsa, Lagna, Chandra Rashi, Nakshatra, and 9 planetary positions."
        path="/kundli"
      />

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
          {lang === 'hi' ? 'वैदिक जन्म कुंडली निर्माण' : 'Vedic Janma Kundli Generator'}
        </h1>
        <p className="text-sm text-slate-300">
          {lang === 'hi'
            ? 'सटीक खगोलीय गणना (लाहिड़ी अयनांश) द्वारा लग्न, राशि, नक्षत्र और नवग्रह स्थिति'
            : 'Computed via astronomical ephemeris (Lahiri Sidereal Ayanamsa) for authentic Lagna, Rashi, and Nakshatra placements.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 surface-panel rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-amber-200">
            {lang === 'hi' ? 'जन्म विवरण दर्ज करें' : 'Birth Details'}
          </h2>
          <BirthDetailsForm initialValue={kundli.input} onSubmit={handleGenerate} />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="surface-panel rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/15 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">{kundli.input.name}</h2>
                <p className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
                  {kundli.input.dob} · {kundli.input.birthTime} · {kundli.input.locationName} · Ayanamsa{' '}
                  {kundli.ayanamsaDeg.toFixed(2)}°
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleSave} className="btn-royal !py-2 !px-3.5 text-xs">
                  <BookmarkCheck className="h-4 w-4" />
                  {lang === 'hi' ? 'कुंडली सहेजें' : 'Save Kundli'}
                </button>
                <Link to="/ai-astrologer" className="btn-gold !py-2 !px-3.5 text-xs">
                  {lang === 'hi' ? 'AI से पूछें' : 'Ask AI'}
                </Link>
              </div>
            </div>

            {savedMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/40 px-4 py-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {savedMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-amber-400/15 pb-5">
              <div>
                <span className="text-xs text-slate-400">{lang === 'hi' ? 'लग्न' : 'Lagna'}</span>
                <p className="font-semibold text-amber-200 text-sm mt-0.5">
                  {lang === 'hi' ? kundli.lagnaHi : kundli.lagnaEn}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400">{lang === 'hi' ? 'चंद्र राशि' : 'Moon Rashi'}</span>
                <p className="font-semibold text-amber-200 text-sm mt-0.5">
                  {lang === 'hi' ? kundli.moonRashiHi : kundli.moonRashiEn}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400">{lang === 'hi' ? 'सूर्य राशि' : 'Sun Rashi'}</span>
                <p className="font-semibold text-amber-200 text-sm mt-0.5">
                  {lang === 'hi' ? kundli.sunRashiHi : kundli.sunRashiEn}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400">{lang === 'hi' ? 'जन्म नक्षत्र' : 'Nakshatra'}</span>
                <p className="font-semibold text-amber-200 text-sm mt-0.5">
                  {lang === 'hi' ? kundli.janmaNakshatraHi : kundli.janmaNakshatraEn} · P
                  {kundli.janmaNakshatraPada}
                </p>
              </div>
            </div>

            <NorthIndianChart kundli={kundli} />

            <p className="text-xs leading-relaxed text-slate-300 pt-2 border-t border-amber-400/15">
              <strong className="text-amber-200">
                {lang === 'hi' ? 'मांगलिक स्थिति: ' : 'Manglik Check: '}
              </strong>
              {lang === 'hi' ? kundli.manglikReasonHi : kundli.manglikReasonEn}
            </p>
          </div>

          <div className="surface-panel rounded-2xl p-6 overflow-x-auto">
            <h3 className="mb-4 font-display text-lg font-bold text-amber-200">
              {lang === 'hi' ? 'नवग्रह स्थिति तालिका' : 'Navagraha Planetary Positions'}
            </h3>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-amber-400/20 text-xs text-slate-400">
                  <th className="pb-2.5">{lang === 'hi' ? 'ग्रह' : 'Planet'}</th>
                  <th className="pb-2.5">{lang === 'hi' ? 'राशि' : 'Rashi'}</th>
                  <th className="pb-2.5">{lang === 'hi' ? 'अंश' : 'Degree'}</th>
                  <th className="pb-2.5">{lang === 'hi' ? 'नक्षत्र (पद)' : 'Nakshatra'}</th>
                  <th className="pb-2.5 text-right">{lang === 'hi' ? 'भाव' : 'House'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-400/10">
                {kundli.planets.map((p) => (
                  <tr key={p.id} className="hover:bg-purple-950/30">
                    <td className="py-2.5 font-medium text-white">
                      {p.symbol} {lang === 'hi' ? p.nameHi : p.nameEn}{' '}
                      {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' && (
                        <span className="ml-1 text-[11px] font-mono text-amber-300">(R)</span>
                      )}
                    </td>
                    <td className="py-2.5 text-amber-200">{lang === 'hi' ? p.rashiHi : p.rashiEn}</td>
                    <td className="py-2.5 font-mono text-xs tabular-nums text-slate-300">
                      {p.formattedDegree}
                    </td>
                    <td className="py-2.5 text-slate-200">
                      {lang === 'hi' ? p.nakshatraHi : p.nakshatraEn} · P{p.pada}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-300">
                      {p.house}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  );
};
