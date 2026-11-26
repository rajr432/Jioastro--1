import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Compass,
  FileText,
  HeartHandshake,
  MessageCircle,
  Stars,
  Users,
} from 'lucide-react';
import { RASHIS } from '../lib/astrology/constants';
import {
  CONSULTANTS,
  RATE_PER_MIN_INR,
  WHATSAPP_DISPLAY_NUMBER,
  buildWhatsAppRechargeUrl,
} from '../lib/astrology/astrologers';
import { calculatePanchang, getCurrentTransits } from '../lib/astrology/vedicEngine';
import { getTransitHoroscope } from '../lib/astrology/horoscopeData';
import { getCmsAnnouncements } from '../lib/storage';
import { CmsAnnouncement } from '../types/astro';
import { useLanguage } from '../contexts/LanguageContext';
import { ZodiacIcon } from '../components/ZodiacIcon';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

const HERO_IMG = '/src/assets/images/hero_celestial_mandala_1795711349945.jpg';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState('aries');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [announcements, setAnnouncements] = useState<CmsAnnouncement[]>([]);

  useEffect(() => {
    getCmsAnnouncements().then((items) => setAnnouncements(items.filter((a) => a.isActive)));
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const panchang = useMemo(
    () => calculatePanchang(todayStr, 'New Delhi', 28.6139, 77.209, 5.5),
    [todayStr]
  );
  const transits = useMemo(() => getCurrentTransits(), []);
  const selectedHoroscope = useMemo(
    () => getTransitHoroscope(selectedSlug, 'daily'),
    [selectedSlug]
  );
  const selectedRashi = RASHIS.find((r) => r.slug === selectedSlug)!;

  return (
    <div className="space-y-16">
      <SEOHead
        title="AI Vedic Astrology, Kundli & Panchang"
        description="JioAstro (jioastro.org) brings astronomical Vedic Kundli, Ashtakoot Matching, Daily Panchang, and Gemini AI Astrologer guidance."
        path="/"
      />

      {/* Hero Section */}
      <section className="surface-panel overflow-hidden rounded-3xl">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-amber-300/90">
              {lang === 'hi'
                ? 'जियोएस्ट्रो · लाहिड़ी अयनांश खगोलशास्त्र · Gemini AI'
                : 'JioAstro · Lahiri Sidereal Ephemeris · Gemini AI'}
            </p>

            <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl gold-gradient-text max-w-2xl">
              {t('heroTitle')}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300">
              {t('heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/kundli" className="btn-gold">
                {t('ctaKundli')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/ai-astrologer" className="btn-royal">
                <Bot className="h-4 w-4" />
                {t('ctaAi')}
              </Link>
              <Link to="/astrologers" className="text-xs font-semibold text-amber-300 hover:text-amber-200 px-2 py-2">
                {lang === 'hi' ? 'वैदिक ज्योतिषी देखें →' : 'Browse Vedic Acharyas →'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full bg-slate-950">
            {!heroImgFailed ? (
              <img
                src={HERO_IMG}
                alt="JioAstro golden celestial astrolabe and zodiac constellations"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-950 to-slate-950 p-8">
                <ZodiacIcon symbol="☉" size="lg" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B19] via-[#070B19]/40 to-transparent lg:bg-gradient-to-r lg:from-[#0D132B]/80 lg:via-transparent" />
          </div>
        </div>

        {/* Full-width Panchang & Transit Telemetry Strip below Hero Split */}
        <div className="border-t border-amber-400/15 bg-slate-950/75 px-6 py-5 sm:px-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <span className="text-xs text-slate-400">
                {lang === 'hi' ? 'आज का वार (नई दिल्ली)' : "Today's Vara · Delhi"}
              </span>
              <p className="mt-0.5 font-semibold text-amber-200">
                {lang === 'hi' ? panchang.varaHi : panchang.varaEn}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">{lang === 'hi' ? 'तिथि व पक्ष' : 'Tithi & Paksha'}</span>
              <p className="mt-0.5 font-semibold text-white">
                {lang === 'hi' ? panchang.tithiNameHi : panchang.tithiNameEn} ·{' '}
                <span className="text-slate-300 font-normal">
                  {lang === 'hi' ? panchang.pakshaHi : panchang.pakshaEn}
                </span>
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">{lang === 'hi' ? 'नक्षत्र' : 'Nakshatra'}</span>
              <p className="mt-0.5 font-semibold text-white">
                {lang === 'hi' ? panchang.nakshatraNameHi : panchang.nakshatraNameEn} ·{' '}
                <span className="font-mono tabular-nums text-amber-300">P{panchang.nakshatraPada}</span>
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-400">{lang === 'hi' ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset'}</span>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-amber-200">
                  {panchang.sunrise} / {panchang.sunset}
                </p>
              </div>
              <Link to="/panchang" className="text-xs font-medium text-amber-300 hover:underline whitespace-nowrap shrink-0">
                {lang === 'hi' ? 'पंचांग →' : 'Panchang →'}
              </Link>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-amber-400/10 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-300">
            <span className="text-slate-400">
              {lang === 'hi' ? 'वर्तमान लाहिड़ी गोचर:' : 'Live Sidereal Transits:'}
            </span>
            {transits.map((tr) => (
              <span key={tr.id} className="tabular-nums">
                {tr.symbol} {tr.id} <strong className="text-amber-200 font-medium">{lang === 'hi' ? tr.rashiHi.split(' ')[0] : tr.rashiEn}</strong>{' '}
                <span className="font-mono text-slate-400">{tr.degree}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Active Admin CMS Announcement if present */}
      {announcements.length > 0 && (
        <section className="border-y border-amber-400/15 py-4 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
          <div>
            <span className="font-semibold text-amber-200">
              {lang === 'hi' ? announcements[0].titleHi : announcements[0].titleEn}
            </span>
            <span className="mx-2 text-slate-500">·</span>
            <span className="text-slate-300">
              {lang === 'hi' ? announcements[0].bodyHi : announcements[0].bodyEn}
            </span>
          </div>
          <Link to="/kundli" className="text-xs font-semibold text-amber-300 hover:underline whitespace-nowrap shrink-0">
            {lang === 'hi' ? 'कुंडली देखें →' : 'Explore Charts →'}
          </Link>
        </section>
      )}

      {/* Services Asymmetric Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold gold-gradient-text">
              {lang === 'hi' ? 'संपूर्ण वैदिक ज्योतिष सेवाएं' : 'Vedic & AI Astrology Suite'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {lang === 'hi'
                ? 'वास्तविक खगोलीय गणना और पारंपरिक ज्योतिष सिद्धांतों से संचालित।'
                : 'Built on real astronomical ephemeris math and classical Jyotish methodology.'}
            </p>
          </div>
          <Link to="/zodiac" className="text-xs font-semibold text-amber-300 hover:underline whitespace-nowrap shrink-0">
            {lang === 'hi' ? 'सभी 12 राशियाँ देखें →' : 'Browse All 12 Rashis →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Primary Feature 1: Wide */}
          <Link
            to="/kundli"
            className="surface-panel group rounded-2xl p-6 lg:col-span-2 flex flex-col justify-between transition hover:border-amber-400/50"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-300">01 · {lang === 'hi' ? 'जन्म कुंडली' : 'Birth Chart'}</span>
                <Compass className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-2xl font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? 'वैदिक जन्म कुंडली निर्माण' : 'Vedic Janma Kundli & Lagna Chart'}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                {lang === 'hi'
                  ? 'सटीक लाहिड़ी अयनांश के साथ लग्न, चंद्र राशि, नक्षत्र, पद, नवग्रह डिग्री और उत्तर भारतीय डायमंड कुंडली चार्ट।'
                  : 'True sidereal Ascendant (Lagna), Moon Rashi, Nakshatra Pada, 9-Graha longitudes, retrograde status, and North Indian SVG Diamond chart.'}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              {lang === 'hi' ? 'कुंडली बनाएं' : 'Generate Kundli'} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Feature 2 */}
          <Link
            to="/ai-astrologer"
            className="surface-panel group rounded-2xl p-6 flex flex-col justify-between transition hover:border-amber-400/50"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-300 tabular-nums">
                  02 · Gemini AI · ₹{RATE_PER_MIN_INR}/min
                </span>
                <Bot className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? 'आचार्य ज्योति AI व वैदिक परामर्श' : 'Timed AI & Vedic Astrologer Chat'}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {lang === 'hi'
                  ? 'पहले जन्म विवरण दें, मिनट चुनें, भुगतान करें और उतने ही मिनट लाइव AI या आचार्य से बात करें।'
                  : 'Enter birth details, select minutes at ₹101/min, pay, and consult Gemini AI or a Vedic Acharya for your exact paid duration.'}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              {lang === 'hi' ? 'सत्र शुरू करें' : 'Start Timed Session'} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Feature 3 */}
          <Link
            to="/matching"
            className="surface-panel group rounded-2xl p-6 flex flex-col justify-between transition hover:border-amber-400/50"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-300">03 · {lang === 'hi' ? 'गुण मिलान' : '36 Gunas'}</span>
                <HeartHandshake className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? 'अष्टकूट कुंडली मिलान' : 'Ashtakoot Kundli Matching'}
              </h3>
              <p className="text-sm text-slate-300">
                {lang === 'hi'
                  ? 'वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट, नाड़ी और मांगलिक जांच।'
                  : 'Complete 36-point Guna Milan across all 8 Kootas plus Lagna Manglik check.'}
              </p>
            </div>
          </Link>

          {/* Feature 4 */}
          <Link
            to="/life-astrology"
            className="surface-panel group rounded-2xl p-6 flex flex-col justify-between transition hover:border-amber-400/50"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-300">04 · {lang === 'hi' ? 'जीवन क्षेत्र' : 'Life Houses'}</span>
                <Stars className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? 'प्रेम, विवाह, करियर व वित्त' : 'Love, Marriage, Career & Finance'}
              </h3>
              <p className="text-sm text-slate-300">
                {lang === 'hi'
                  ? 'पंचम, सप्तम, दशम, चतुर्थ व एकादश भावों का स्पष्ट विश्लेषण।'
                  : 'Dedicated chart analysis for relationships, education, career, and wealth.'}
              </p>
            </div>
          </Link>

          {/* Feature 5 */}
          <Link
            to="/reports"
            className="surface-panel group rounded-2xl p-6 flex flex-col justify-between transition hover:border-amber-400/50"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-300">05 · {lang === 'hi' ? 'AI रिपोर्ट्स' : 'Reports'}</span>
                <FileText className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-200">
                {lang === 'hi' ? 'AI व्यक्तिगत ज्योतिष रिपोर्ट' : 'AI Personalized Reports'}
              </h3>
              <p className="text-sm text-slate-300">
                {lang === 'hi'
                  ? 'डाउनलोड और सेव करने योग्य विस्तृत जीवन, करियर व विवाह रिपोर्ट।'
                  : 'Generate, save, and download structured Vedic reports in English or Hindi.'}
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* AI & Human Astrologer Consultation Directory Preview */}
      <section className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-400/15 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-amber-300 tabular-nums">
              {lang === 'hi'
                ? `₹${RATE_PER_MIN_INR} प्रति मिनट · 100% सटीक समय आधारित चैट`
                : `₹${RATE_PER_MIN_INR}/min · Real Timed Consultation`}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold gold-gradient-text flex items-center gap-2.5">
              <Users className="h-6 w-6 text-amber-300" />
              {lang === 'hi' ? 'AI ज्योतिषी और अनुभवी वैदिक आचार्य' : 'Consult Gemini AI & Vedic Acharyas'}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              {lang === 'hi'
                ? 'चरण 1: जन्म विवरण दर्ज करें → चरण 2: मिनट चुनें (₹101/मिनट) → चरण 3: भुगतान या WhatsApp रिचार्ज करें → चरण 4: तय समय तक लाइव बात करें।'
                : 'Step 1: Enter Birth Details → Step 2: Select Minutes (₹101/min) → Step 3: Pay or Recharge via WhatsApp → Step 4: Chat strictly for your paid duration.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildWhatsAppRechargeUrl({ minutes: 10, purpose: 'recharge' })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/70 transition"
            >
              <MessageCircle className="h-4 w-4" />
              {lang === 'hi'
                ? `WhatsApp रिचार्ज (${WHATSAPP_DISPLAY_NUMBER})`
                : `WhatsApp Recharge (${WHATSAPP_DISPLAY_NUMBER})`}
            </a>
            <Link to="/astrologers" className="btn-gold !py-2.5 !px-4 text-xs">
              {lang === 'hi' ? 'सभी ज्योतिषी देखें' : 'View All Astrologers'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CONSULTANTS.slice(0, 3).map((c) => (
            <div
              key={c.id}
              className="surface-subtle rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full border border-amber-400/40 bg-purple-950/80 flex items-center justify-center font-display text-sm font-bold text-amber-200 shrink-0">
                      {c.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-white truncate">
                        {lang === 'hi' ? c.nameHi : c.nameEn}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">
                        {lang === 'hi' ? c.titleHi : c.titleEn}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums text-amber-300 shrink-0">
                    ₹{c.ratePerMinInr}/m
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {lang === 'hi' ? c.bioHi : c.bioEn}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-amber-400/10 text-xs">
                <span className="text-slate-400 tabular-nums">★ {c.rating} · {c.experienceYears}y</span>
                <Link
                  to={`/ai-astrologer?consultant=${c.id}`}
                  className="font-semibold text-amber-300 hover:underline inline-flex items-center gap-1"
                >
                  {lang === 'hi' ? 'चैट शुरू करें' : 'Book & Chat'} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Daily Horoscope Pulse */}
      <section className="surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold gold-gradient-text">
              {lang === 'hi' ? 'दैनिक राशिफल झलक' : 'Daily Horoscope Pulse'}
            </h2>
            <p className="text-sm text-slate-400">
              {lang === 'hi'
                ? 'आज के ग्रह गोचर पर आधारित अपनी राशि चुनें'
                : 'Select a zodiac sign for today’s transit-calculated guidance'}
            </p>
          </div>
          <Link to="/horoscope" className="btn-royal !py-2 !px-4 text-xs">
            <CalendarDays className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'साप्ताहिक व मासिक देखें' : 'Weekly & Monthly Horoscopes'}
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {RASHIS.map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => setSelectedSlug(r.slug)}
              className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition cursor-pointer ${
                selectedSlug === r.slug
                  ? 'border-amber-400 bg-purple-900/60 text-amber-200'
                  : 'border-amber-400/15 bg-slate-950/60 text-slate-300 hover:border-amber-400/40'
              }`}
            >
              <span className="text-xl">{r.symbol}</span>
              <span className="mt-1 text-[11px] font-medium truncate w-full">
                {lang === 'hi' ? r.nameHi.split(' ')[0] : r.westernEn}
              </span>
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-amber-400/15 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <ZodiacIcon symbol={selectedRashi.symbol} size="lg" />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="font-display text-xl font-bold text-white">
                {lang === 'hi'
                  ? selectedRashi.nameHi
                  : `${selectedRashi.vedicEn} (${selectedRashi.westernEn})`}
              </h3>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono tabular-nums text-emerald-300">
                {lang === 'hi' ? 'शुभता सूचकांक' : 'Alignment'} {selectedHoroscope.score}%
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-400">{selectedRashi.dates}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-200">
              {lang === 'hi' ? selectedHoroscope.summaryHi : selectedHoroscope.summaryEn}
            </p>
            <Link
              to={`/zodiac/${selectedRashi.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
            >
              {lang === 'hi' ? 'राशि विवरण पढ़ें' : 'Explore Full Sign Profile'} →
            </Link>
          </div>
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  );
};
