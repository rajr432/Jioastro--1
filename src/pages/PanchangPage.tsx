import React, { useMemo, useState } from 'react';
import { CalendarDays, Moon, Sunrise, Sunset } from 'lucide-react';
import { CITIES } from '../lib/astrology/cities';
import { calculatePanchang } from '../lib/astrology/vedicEngine';
import { useLanguage } from '../contexts/LanguageContext';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

const OBSERVATORY_IMG = '/src/assets/images/panchang_observatory_1795711351458.jpg';

export const PanchangPage: React.FC = () => {
  const { lang } = useLanguage();
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [cityName, setCityName] = useState('New Delhi');
  const [imgFailed, setImgFailed] = useState(false);

  const city = CITIES.find((c) => c.name === cityName) || CITIES[0];
  const panchang = useMemo(
    () => calculatePanchang(dateStr, city.name, city.latitude, city.longitude, city.timezoneOffset),
    [dateStr, city]
  );

  const cards = [
    {
      labelEn: 'Tithi & Paksha',
      labelHi: 'तिथि और पक्ष',
      val:
        lang === 'hi'
          ? `${panchang.tithiNameHi} · ${panchang.pakshaHi}`
          : `${panchang.tithiNameEn} · ${panchang.pakshaEn}`,
    },
    {
      labelEn: 'Nakshatra',
      labelHi: 'नक्षत्र',
      val: `${lang === 'hi' ? panchang.nakshatraNameHi : panchang.nakshatraNameEn} (Pada ${panchang.nakshatraPada})`,
    },
    {
      labelEn: 'Nitya Yoga',
      labelHi: 'नित्य योग',
      val: lang === 'hi' ? panchang.yogaNameHi : panchang.yogaNameEn,
    },
    {
      labelEn: 'Karana',
      labelHi: 'करण',
      val: lang === 'hi' ? panchang.karanaNameHi : panchang.karanaNameEn,
    },
    {
      labelEn: 'Moon Rashi',
      labelHi: 'चंद्र राशि',
      val: lang === 'hi' ? panchang.moonRashiHi : panchang.moonRashiEn,
    },
    {
      labelEn: 'Abhijit Muhurat',
      labelHi: 'अभिजीत मुहूर्त',
      val: panchang.abhijitMuhurat,
    },
    {
      labelEn: 'Rahu Kaal (Caution Window)',
      labelHi: 'राहुकाल',
      val: panchang.rahuKaal,
    },
    {
      labelEn: 'Vara (Day Lord)',
      labelHi: 'वार (स्वामी)',
      val: `${lang === 'hi' ? panchang.varaHi : panchang.varaEn} · ${panchang.varaLord}`,
    },
  ];

  return (
    <div className="space-y-8">
      <SEOHead
        title="Daily Hindu Panchang – Tithi, Nakshatra, Yoga & Karana"
        description="Accurate daily astronomical Panchang with Tithi, Nakshatra, Yoga, Karana, Sunrise, Sunset, Rahu Kaal and Abhijit Muhurat."
        path="/panchang"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'वैदिक दैनिक पंचांग' : 'Daily Vedic Panchang'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            {lang === 'hi'
              ? 'सूर्योदय आधारित तिथि, नक्षत्र, योग, करण और मुहूर्त गणना'
              : 'Sunrise-anchored Tithi, Nakshatra, Yoga, Karana, and Muhurat timings.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="date"
            className="input-cosmic !w-auto tabular-nums"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            aria-label="Select Panchang Date"
          />
          <select
            className="input-cosmic !w-auto"
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
            aria-label="Select Panchang City"
          >
            {CITIES.map((c) => (
              <option key={c.name} value={c.name} className="bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Observatory Banner + Sun/Moon Metrics */}
      <div className="surface-panel overflow-hidden rounded-3xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-950">
          {!imgFailed ? (
            <img
              src={OBSERVATORY_IMG}
              alt="Ancient Indian astronomical observatory under twilight sky"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-purple-950 to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 text-xs text-slate-200">
            {city.name} · <span className="font-mono tabular-nums">{city.latitude.toFixed(2)}°N, {city.longitude.toFixed(2)}°E</span>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex items-center gap-3.5">
              <Sunrise className="h-7 w-7 text-amber-300 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">{lang === 'hi' ? 'सूर्योदय' : 'Sunrise'}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-white">{panchang.sunrise}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <Sunset className="h-7 w-7 text-amber-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">{lang === 'hi' ? 'सूर्यास्त' : 'Sunset'}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-white">{panchang.sunset}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <Moon className="h-7 w-7 text-purple-300 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">{lang === 'hi' ? 'चंद्र कला' : 'Moon Illumination'}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-white">
                  {panchang.moonIlluminationPct}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.labelEn} className="surface-panel rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarDays className="h-3.5 w-3.5 text-amber-300" />
              {lang === 'hi' ? c.labelHi : c.labelEn}
            </div>
            <p className="font-display text-lg font-bold text-amber-200 tabular-nums">{c.val}</p>
          </div>
        ))}
      </div>

      <DisclaimerBanner />
    </div>
  );
};
