import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, PhoneCall, Star } from 'lucide-react';
import {
  buildWhatsAppRechargeUrl,
  CONSULTANTS,
  MINUTE_PACKAGES,
  RATE_PER_MIN_INR,
  WHATSAPP_DISPLAY_NUMBER,
} from '../lib/astrology/astrologers';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

type FilterType = 'all' | 'ai' | 'astrologer';

export const AstrologersPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterType>('all');
  const [rechargeMinutes, setRechargeMinutes] = useState<number>(10);

  const filtered = useMemo(() => {
    if (filter === 'all') return CONSULTANTS;
    return CONSULTANTS.filter((c) => c.type === filter);
  }, [filter]);

  const rechargeAmount = rechargeMinutes * RATE_PER_MIN_INR;
  const globalWhatsAppUrl = buildWhatsAppRechargeUrl({
    userName: user?.fullName,
    minutes: rechargeMinutes,
    amountInr: rechargeAmount,
    purpose: 'recharge',
  });

  return (
    <div className="space-y-8">
      <SEOHead
        title="Consult Vedic & AI Astrologers – ₹101/min"
        description="Talk with JioAstro's real Gemini AI Astrologer or verified Vedic Astrologers at ₹101/min. Instant WhatsApp wallet recharge on 9696823482."
        path="/astrologers"
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-amber-300">
            {lang === 'hi'
              ? `JioAstro परामर्श · ₹${RATE_PER_MIN_INR}/मिनट · सत्यापित वैदिक व AI ज्योतिषी`
              : `JioAstro Consultations · ₹${RATE_PER_MIN_INR}/min · Verified Vedic & AI Astrologers`}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold gold-gradient-text">
            {lang === 'hi' ? 'ज्योतिषी एवं AI परामर्श केंद्र' : 'Consult Vedic & AI Astrologers'}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {lang === 'hi'
              ? `अपनी जन्म कुंडली के अनुसार ₹${RATE_PER_MIN_INR} प्रति मिनट पर सटीक परामर्श लें। वॉलेट रिचार्ज के लिए सीधे WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) पर जुड़ें।`
              : `Enter your birth details, select your consultation minutes at ₹${RATE_PER_MIN_INR}/min, and chat live with Gemini AI or our Vedic Acharyas.`}
          </p>
        </div>

        {/* Filter Controls */}
        <div
          className="inline-flex rounded-xl border border-amber-400/20 bg-slate-950 p-1 self-start"
          role="group"
          aria-label="Filter Consultants"
        >
          {(
            [
              { key: 'all', en: 'All', hi: 'सभी' },
              { key: 'ai', en: 'AI Astrologer', hi: 'AI ज्योतिषी' },
              { key: 'astrologer', en: 'Vedic Acharyas', hi: 'वैदिक आचार्य' },
            ] as Array<{ key: FilterType; en: string; hi: string }>
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                filter === item.key
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'hi' ? item.hi : item.en}
            </button>
          ))}
        </div>
      </div>

      {/* Astrologer Wallet Recharge via WhatsApp 9696823482 */}
      <section className="surface-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-xl font-bold text-white">
            {lang === 'hi'
              ? `ज्योतिषी चैट वॉलेट रिचार्ज (₹${RATE_PER_MIN_INR}/मिनट)`
              : `Astrologer Chat Wallet Recharge (₹${RATE_PER_MIN_INR}/min)`}
          </h2>
          <p className="text-sm text-slate-300">
            {lang === 'hi'
              ? `जितने मिनट बात करनी हो चुनें और तुरंत WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) पर रिचार्ज पूरा करें।`
              : `Select your preferred talk-time minutes below and redirect directly to WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) for instant astrologer recharge.`}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {MINUTE_PACKAGES.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setRechargeMinutes(mins)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-mono tabular-nums transition cursor-pointer whitespace-nowrap shrink-0 ${
                  rechargeMinutes === mins
                    ? 'border-amber-400 bg-amber-400 text-slate-950 font-bold'
                    : 'border-amber-400/20 bg-slate-950/75 text-slate-200 hover:border-amber-400/50'
                }`}
              >
                {mins} min · ₹{mins * RATE_PER_MIN_INR}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="surface-subtle rounded-xl px-4 py-2.5 text-right">
            <span className="block text-[11px] text-slate-400">
              {lang === 'hi' ? 'चयनित पैक' : 'Selected Pack'}
            </span>
            <span className="font-mono text-lg font-bold tabular-nums text-amber-300">
              {rechargeMinutes} min · ₹{rechargeAmount}
            </span>
          </div>

          <a
            href={globalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold !py-3 !px-5"
          >
            <PhoneCall className="h-4 w-4" />
            {lang === 'hi' ? 'WhatsApp रिचार्ज (9696823482)' : 'Recharge on WhatsApp'}
          </a>
        </div>
      </section>

      {/* Consultants Directory Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((c) => {
          const waHref = buildWhatsAppRechargeUrl({
            userName: user?.fullName,
            consultantName: c.nameEn,
            minutes: rechargeMinutes,
            amountInr: rechargeAmount,
            purpose: 'recharge',
          });

          return (
            <article
              key={c.id}
              className="surface-panel rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-purple-950/90 font-display text-lg font-bold text-amber-200">
                    {c.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl font-bold text-white">
                      {lang === 'hi' ? c.nameHi : c.nameEn}
                    </h2>
                    <p className="text-xs text-amber-300/90 mt-0.5">
                      {lang === 'hi' ? c.titleHi : c.titleEn}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums flex flex-wrap items-center gap-x-2">
                      <span className="inline-flex items-center gap-1 text-amber-200">
                        <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                        {c.rating}
                      </span>
                      <span>·</span>
                      <span>
                        {c.experienceYears} {lang === 'hi' ? 'वर्ष अनुभव' : 'yrs exp'}
                      </span>
                      <span>·</span>
                      <span>{c.consultationsCount}</span>
                      <span>·</span>
                      <span className="text-emerald-300 font-semibold">
                        ₹{c.ratePerMinInr}/min
                      </span>
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  {lang === 'hi' ? c.bioHi : c.bioEn}
                </p>

                <div className="text-xs text-slate-400 space-y-1 border-t border-amber-400/15 pt-3">
                  <p>
                    <span className="text-slate-200 font-medium">
                      {lang === 'hi' ? 'विशेषज्ञता:' : 'Specialties:'}
                    </span>{' '}
                    {(lang === 'hi' ? c.specialtiesHi : c.specialtiesEn).join(' · ')}
                  </p>
                  <p>
                    <span className="text-slate-200 font-medium">
                      {lang === 'hi' ? 'भाषाएं:' : 'Languages:'}
                    </span>{' '}
                    {lang === 'hi' ? c.languagesHi : c.languagesEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/ai-astrologer?consultant=${encodeURIComponent(c.id)}`}
                  className="btn-gold flex-1 text-xs"
                >
                  <MessageCircle className="h-4 w-4" />
                  {lang === 'hi'
                    ? `चैट शुरू करें (₹${c.ratePerMinInr}/मि)`
                    : `Start Timed Chat (₹${c.ratePerMinInr}/min)`}
                </Link>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal text-xs"
                >
                  {lang === 'hi' ? 'WhatsApp रिचार्ज' : 'WhatsApp Recharge'}
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <DisclaimerBanner />
    </div>
  );
};
