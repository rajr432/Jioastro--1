import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { load } from '@cashfreepayments/cashfree-js';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  askAiAstrologer,
  createCashfreeOrder,
  getApiHealth,
  getSessionStatus,
  sendAstrologerRoomMessage,
  verifyCashfreeOrder,
} from '../lib/api';
import {
  buildWhatsAppRechargeUrl,
  CONSULTANTS,
  MINUTE_PACKAGES,
  RATE_PER_MIN_INR,
  WHATSAPP_DISPLAY_NUMBER,
} from '../lib/astrology/astrologers';
import { calculateKundli } from '../lib/astrology/vedicEngine';
import { getSavedCharts, saveChart, saveChatSession } from '../lib/storage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  AstrologerProfile,
  BirthInput,
  CashfreeCreateOrderResult,
  ChatMessage,
  ConsultationSession,
  KundliData,
} from '../types/astro';
import { BirthDetailsForm } from '../components/BirthDetailsForm';
import { CountdownTimer, formatCountdown } from '../components/CountdownTimer';
import { NorthIndianChart } from '../components/NorthIndianChart';
import { SEOHead } from '../components/SEOHead';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

const AI_EMBLEM = '/src/assets/images/ai_astrologer_emblem_1795711350685.jpg';

type ConsultationStep = 1 | 2 | 3 | 4;

export const AiAstrologerPage: React.FC = () => {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialConsultantId = searchParams.get('consultant') || CONSULTANTS[0].id;
  const [step, setStep] = useState<ConsultationStep>(1);
  const [savedCharts, setSavedCharts] = useState<KundliData[]>([]);
  const [activeChart, setActiveChart] = useState<KundliData | null>(null);

  const [selectedConsultantId, setSelectedConsultantId] = useState<string>(
    CONSULTANTS.some((c) => c.id === initialConsultantId)
      ? initialConsultantId
      : CONSULTANTS[0].id
  );
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>(user?.email || '');
  const [cashfreeConfigured, setCashfreeConfigured] = useState<boolean>(false);
  const [cashfreeEnv, setCashfreeEnv] = useState<'sandbox' | 'production'>('sandbox');

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [sandboxOrder, setSandboxOrder] = useState<CashfreeCreateOrderResult | null>(null);

  const [session, setSession] = useState<ConsultationSession | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [sessionEnded, setSessionEnded] = useState<boolean>(false);
  const [showChartModal, setShowChartModal] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [extending, setExtending] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getSavedCharts(user?.id).then(setSavedCharts);
  }, [user?.id]);

  useEffect(() => {
    if (user?.email && !customerEmail) {
      setCustomerEmail(user.email);
    }
  }, [user?.email, customerEmail]);

  useEffect(() => {
    getApiHealth().then((health) => {
      setCashfreeConfigured(Boolean(health.cashfreeConfigured));
      if (health.cashfreeEnv) setCashfreeEnv(health.cashfreeEnv);
    });
  }, []);

  useEffect(() => {
    const paramId = searchParams.get('consultant');
    if (paramId && CONSULTANTS.some((c) => c.id === paramId)) {
      setSelectedConsultantId(paramId);
    }
  }, [searchParams]);

  const activateUnlockedSession = useCallback(
    (unlocked: ConsultationSession, chartOverride?: KundliData | null, isExtension = false) => {
      const targetChart = chartOverride || activeChart;
      setSession(unlocked);
      setRemainingSeconds(unlocked.remainingSeconds);
      setSessionEnded(unlocked.remainingSeconds <= 0);
      setSandboxOrder(null);
      setStep(4);

      if (!isExtension) {
        const isAi = unlocked.consultantType === 'ai';
        const chartName = targetChart?.input.name || 'Native';
        const lagnaTxt = targetChart
          ? lang === 'hi'
            ? targetChart.lagnaHi
            : targetChart.lagnaEn
          : 'Verified Chart';
        const moonTxt = targetChart
          ? lang === 'hi'
            ? targetChart.moonRashiHi
            : targetChart.moonRashiEn
          : '';
        const nakTxt = targetChart
          ? lang === 'hi'
            ? targetChart.janmaNakshatraHi
            : targetChart.janmaNakshatraEn
          : '';

        setMessages([
          {
            id: `welcome-${Date.now()}`,
            role: 'assistant',
            timestamp: new Date().toISOString(),
            content: isAi
              ? lang === 'hi'
                ? `नमस्ते ${chartName} जी! Cashfree भुगतान (${unlocked.paymentRef}) सत्यापित हो गया है। आपका ${unlocked.minutes} मिनट का लाइव Gemini AI ज्योतिष परामर्श प्रारंभ हो चुका है।\n\nआपकी कुंडली: ${lagnaTxt} लग्न · ${moonTxt} चंद्र राशि · ${nakTxt} नक्षत्र।\n\nअपना पहला प्रश्न पूछें — करियर, विवाह, धन या जीवन पथ के बारे में कुछ भी पूछ सकते हैं।`
                : `Namaste ${chartName}! Your Cashfree payment (${unlocked.paymentRef}) is verified and your ${unlocked.minutes}-minute live Gemini AI Vedic consultation is now unlocked.\n\nVerified Kundli: ${lagnaTxt} Lagna${moonTxt ? ` · ${moonTxt} Moon` : ''}${nakTxt ? ` · ${nakTxt} Nakshatra` : ''}.\n\nAsk your first question below about career, marriage, finance, or upcoming planetary themes.`
              : lang === 'hi'
                ? `नमस्ते ${chartName} जी! Cashfree भुगतान (${unlocked.paymentRef}) सत्यापित है। आपकी बुकिंग ID ${unlocked.id} (${unlocked.minutes} मिनट · ₹${unlocked.amountInr}) ${unlocked.consultantName} के साथ सक्रिय है।\n\nआप यहाँ अपने प्रश्न लिख सकते हैं और सीधे लाइव परामर्श के लिए नीचे दिए गए WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) बटन से जुड़ सकते हैं।`
                : `Namaste ${chartName}! Your Cashfree payment (${unlocked.paymentRef}) is verified. Booking ${unlocked.id} (${unlocked.minutes} min · ₹${unlocked.amountInr}) with ${unlocked.consultantName} is active.\n\nLog your questions here or click the WhatsApp (${WHATSAPP_DISPLAY_NUMBER}) button below to connect immediately with your pre-attached Kundli.`,
          },
        ]);
      }
    },
    [activeChart, lang]
  );

  // Restore chart if returning from Cashfree redirect
  useEffect(() => {
    if (activeChart) return;
    try {
      const stored = sessionStorage.getItem('jioastro_cf_chart');
      if (stored) {
        const parsed = JSON.parse(stored) as KundliData;
        if (parsed?.input?.name) {
          setActiveChart(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [activeChart]);

  // Handle Cashfree return_url redirect (?cf_order_id=...)
  useEffect(() => {
    const cfOrderId = searchParams.get('cf_order_id');
    if (!cfOrderId) return;

    let cancelled = false;
    setPaying(true);
    setPayError('');

    let restoredChart = activeChart;
    if (!restoredChart) {
      try {
        const stored = sessionStorage.getItem('jioastro_cf_chart');
        if (stored) {
          restoredChart = JSON.parse(stored) as KundliData;
          setActiveChart(restoredChart);
        }
      } catch {
        // ignore storage errors
      }
    }

    verifyCashfreeOrder({ orderId: cfOrderId })
      .then((verifiedSession) => {
        if (cancelled) return;
        try {
          sessionStorage.removeItem('jioastro_cf_chart');
        } catch {
          // ignore
        }
        const cleaned = new URLSearchParams(searchParams);
        cleaned.delete('cf_order_id');
        setSearchParams(cleaned, { replace: true });
        activateUnlockedSession(verifiedSession, restoredChart, false);
      })
      .catch((err) => {
        if (cancelled) return;
        setPayError(
          err instanceof Error ? err.message : 'Unable to verify Cashfree return payment.'
        );
      })
      .finally(() => {
        if (!cancelled) setPaying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, setSearchParams, activateUnlockedSession, activeChart]);

  // Keep lightweight remainingSeconds mirror for placeholder text
  useEffect(() => {
    if (!session) return;
    const sync = () => {
      const secs = Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000));
      setRemainingSeconds(secs);
    };
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [session]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const consultant: AstrologerProfile =
    CONSULTANTS.find((c) => c.id === selectedConsultantId) || CONSULTANTS[0];

  const totalAmountInr = selectedMinutes * RATE_PER_MIN_INR;
  const isExpired = Boolean(session && (sessionEnded || remainingSeconds <= 0));

  const handleSessionExpire = useCallback(() => {
    setRemainingSeconds(0);
    setSessionEnded(true);
    setSession((prev) => (prev ? { ...prev, remainingSeconds: 0, isExpired: true } : prev));
  }, []);

  const handleBirthSubmit = async (birthInput: BirthInput) => {
    const computed = calculateKundli(birthInput);
    const saved = await saveChart(computed, user?.id);
    setActiveChart(saved);
    const updated = await getSavedCharts(user?.id);
    setSavedCharts(updated);
    setStep(2);
  };

  const handleSelectExistingChart = (chart: KundliData) => {
    setActiveChart(chart);
    setStep(2);
  };

  const launchCashfreeCheckout = async (order: CashfreeCreateOrderResult, isExtension = false) => {
    if (!order.cashfreeConfigured) {
      // Cashfree credentials not yet set in server Secrets -> open clean Sandbox Test Checkout modal
      setSandboxOrder(order);
      return;
    }

    if (activeChart) {
      try {
        sessionStorage.setItem('jioastro_cf_chart', JSON.stringify(activeChart));
      } catch {
        // ignore quota errors
      }
    }

    const cashfree = await load({ mode: order.cashfreeEnv });
    const result = await cashfree.checkout({
      paymentSessionId: order.paymentSessionId,
      redirectTarget: '_modal',
    });

    if (result?.error) {
      throw new Error(
        result.error.message || 'Cashfree payment was cancelled or failed.'
      );
    }

    if (result?.redirect) {
      return;
    }

    // Verify completed order strictly on the server before unlocking chat
    const verifiedSession = await verifyCashfreeOrder({ orderId: order.orderId });
    try {
      sessionStorage.removeItem('jioastro_cf_chart');
    } catch {
      // ignore
    }
    activateUnlockedSession(verifiedSession, activeChart, isExtension);
  };

  const handleStartCashfreeCheckout = async () => {
    if (!activeChart || paying) return;
    setPayError('');
    setPaying(true);

    try {
      const order = await createCashfreeOrder({
        consultantType: consultant.type,
        consultantId: consultant.id,
        consultantName: lang === 'hi' ? consultant.nameHi : consultant.nameEn,
        minutes: selectedMinutes,
        chart: activeChart,
        customerPhone,
        customerEmail,
      });

      await launchCashfreeCheckout(order, false);
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : 'Unable to process Cashfree payment.'
      );
    } finally {
      setPaying(false);
    }
  };

  const handleSandboxOrderConfirm = async () => {
    if (!sandboxOrder || paying) return;
    setPayError('');
    setPaying(true);
    try {
      const isExtension = Boolean(session && step === 4);
      const verifiedSession = await verifyCashfreeOrder({
        orderId: sandboxOrder.orderId,
        sandboxConfirm: true,
      });
      activateUnlockedSession(verifiedSession, activeChart, isExtension);
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : 'Sandbox payment verification failed.'
      );
    } finally {
      setPaying(false);
    }
  };

  const handleExtendWithCashfree = async (extraMinutes: number) => {
    if (!session || extending) return;
    setExtending(true);
    setChatError('');
    try {
      const order = await createCashfreeOrder({
        consultantType: session.consultantType,
        consultantId: session.consultantId,
        consultantName: session.consultantName,
        minutes: extraMinutes,
        chart: activeChart,
        customerPhone,
        customerEmail,
        extendSessionId: session.id,
      });
      await launchCashfreeCheckout(order, true);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to extend minutes via Cashfree.');
    } finally {
      setExtending(false);
    }
  };

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || sending || !session || isExpired) return;

    setChatError('');
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!promptText) setInput('');
    setSending(true);

    try {
      let replyText = '';
      let serverRemaining = remainingSeconds;

      if (consultant.type === 'ai') {
        const res = await askAiAstrologer({
          sessionId: session.id,
          messages: nextMessages
            .filter((m) => !m.id.startsWith('welcome-'))
            .map((m) => ({ role: m.role, content: m.content })),
          language: lang,
          chart: activeChart,
        });
        replyText = res.reply;
        serverRemaining = res.remainingSeconds;
      } else {
        const res = await sendAstrologerRoomMessage({
          sessionId: session.id,
          message: text,
          language: lang,
        });
        replyText = res.reply;
        serverRemaining = res.remainingSeconds;
      }

      setRemainingSeconds(serverRemaining);
      if (serverRemaining <= 0) {
        handleSessionExpire();
      }

      const assistantMsg: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...nextMessages, assistantMsg];
      setMessages(finalMessages);

      await saveChatSession(
        {
          id: session.id,
          title: `${activeChart?.input.name || 'Chart'} · ${consultant.nameEn}`,
          chartId: activeChart?.id,
          messages: finalMessages,
          updatedAt: new Date().toISOString(),
        },
        user?.id
      );
    } catch (err) {
      const typed = err as Error & { expired?: boolean };
      if (typed.expired) {
        handleSessionExpire();
        const latest = await getSessionStatus(session.id).catch(() => null);
        if (latest) setSession(latest);
      }
      setChatError(
        typed.message ||
          (lang === 'hi' ? 'संदेश भेजने में त्रुटि हुई।' : 'Unable to send message right now.')
      );
    } finally {
      setSending(false);
    }
  };

  const whatsappUrl = buildWhatsAppRechargeUrl({
    userName: user?.fullName || activeChart?.input.name,
    consultantName: consultant.nameEn,
    minutes: selectedMinutes,
    amountInr: totalAmountInr,
    sessionId: session?.id,
    chart: activeChart,
    purpose: session ? 'live_chat' : 'recharge',
  });

  const starterQuestions =
    lang === 'hi'
      ? [
          'मेरी कुंडली के अनुसार करियर और आर्थिक उन्नति कब और किस दिशा में होगी?',
          'मेरा 7वां भाव विवाह और साझेदारी के बारे में क्या संकेत देता है?',
          'मेरी चंद्र राशि व जन्म नक्षत्र के अनुसार मेरी मुख्य शक्ति क्या है?',
        ]
      : [
          'What does my 10th house say about my career and financial growth?',
          'What do my 7th house and Venus placement indicate for relationships?',
          'Explain my Moon Rashi and Janma Nakshatra strengths in detail.',
        ];

  const stepsMeta = [
    { num: 1, en: 'Birth Details', hi: 'जन्म विवरण' },
    { num: 2, en: 'Select Duration', hi: 'अवधि चुनें' },
    { num: 3, en: 'Cashfree Pay', hi: 'Cashfree भुगतान' },
    { num: 4, en: 'Timed Chat', hi: 'लाइव चैट' },
  ];

  return (
    <div className="space-y-8">
      <SEOHead
        title="AI Astrologer & Cashfree Timed Consultation (₹101/min)"
        description="Submit your birth details, select consultation duration (10, 20, 30 mins) at ₹101/min, pay securely with Cashfree Payment Gateway, and unlock timed Gemini AI or Vedic Astrologer chat."
        path="/ai-astrologer"
      />

      {/* Header + 4-Step Progress Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl overflow-hidden border border-amber-400/35 shrink-0 bg-purple-950">
            {!imgFailed ? (
              <img
                src={AI_EMBLEM}
                alt="Acharya Jyoti sacred geometry emblem"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-amber-300">
                <Sparkles className="h-6 w-6" />
              </div>
            )}
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold gold-gradient-text">
              {lang === 'hi'
                ? 'लाइव AI एवं ज्योतिषी परामर्श (₹101/मिनट)'
                : 'Live AI & Astrologer Consultation (₹101/min)'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'hi'
                ? `जन्म विवरण → समय चुनें (₹${RATE_PER_MIN_INR}/मि) → Cashfree भुगतान → लाइव काउंटडाउन चैट`
                : `Birth Details → Select Duration (₹${RATE_PER_MIN_INR}/min) → Cashfree Checkout → Timed Live Chat`}
            </p>
          </div>
        </div>

        <ol className="flex flex-wrap items-center gap-2 text-xs">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <li
                key={s.num}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium border ${
                  active
                    ? 'border-amber-400 bg-amber-400 text-slate-950 font-semibold'
                    : done
                      ? 'border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
                      : 'border-amber-400/15 bg-slate-950/60 text-slate-400'
                }`}
              >
                <span className="font-mono">{s.num}.</span>
                <span>{lang === 'hi' ? s.hi : s.en}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* STEP 1: BIRTH DETAILS */}
      {step === 1 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 surface-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-amber-200">
              {lang === 'hi'
                ? 'चरण 1: अपना जन्म विवरण दर्ज करें'
                : 'Step 1: Enter Your Birth Details'}
            </h2>
            <p className="text-xs text-slate-400">
              {lang === 'hi'
                ? 'आपकी कुंडली की सटीक खगोलीय गणना के बाद आप मिनट चुनकर Cashfree से भुगतान कर पाएंगे।'
                : 'Your exact Lagna, Rashi, Nakshatra, and planetary houses are computed before selecting duration & paying via Cashfree.'}
            </p>
            <BirthDetailsForm
              initialValue={activeChart?.input}
              submitLabel={
                lang === 'hi' ? 'कुंडली बनाएं और आगे बढ़ें' : 'Calculate Kundli & Continue'
              }
              onSubmit={handleBirthSubmit}
            />
          </div>

          <div className="lg:col-span-5 surface-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              {lang === 'hi' ? 'या सहेजी गई कुंडली चुनें' : 'Or Choose a Saved Birth Chart'}
            </h3>
            {savedCharts.length === 0 ? (
              <p className="text-xs text-slate-400">
                {lang === 'hi'
                  ? 'अभी कोई कुंडली सहेजी नहीं गई है। बाईं ओर जन्म विवरण भरें।'
                  : 'No saved charts yet. Enter your birth details on the left.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {savedCharts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectExistingChart(c)}
                    className="w-full surface-subtle rounded-xl p-4 text-left transition hover:border-amber-400/50 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{c.input.name}</span>
                      <span className="text-xs font-medium text-amber-300">
                        {lang === 'hi' ? 'चुनें →' : 'Select →'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-mono tabular-nums text-slate-400">
                      {c.input.dob} · {c.input.birthTime} · {c.input.locationName}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {c.lagnaEn.split(' ')[0]} · {c.moonRashiEn.split(' ')[0]} ·{' '}
                      {c.janmaNakshatraEn}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: SELECT ASTROLOGER & DURATION */}
      {step === 2 && activeChart && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 surface-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-amber-400/15 pb-3">
              <h2 className="font-display text-xl font-bold text-amber-200">
                {lang === 'hi'
                  ? 'चरण 2: ज्योतिषी और समय (मिनट) चुनें'
                  : 'Step 2: Choose Astrologer & Duration'}
              </h2>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs text-slate-400 hover:text-amber-200 underline cursor-pointer"
              >
                {lang === 'hi' ? 'जन्म विवरण बदलें' : 'Edit Birth Details'}
              </button>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'परामर्शदाता चुनें (₹101/मिनट)' : 'Select Consultant (₹101/min)'}
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {CONSULTANTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedConsultantId(c.id)}
                    className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      selectedConsultantId === c.id
                        ? 'border-amber-400 bg-purple-900/55'
                        : 'border-amber-400/15 bg-slate-950/70 hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {lang === 'hi' ? c.nameHi : c.nameEn}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-amber-300">
                        ₹{c.ratePerMinInr}/min
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {lang === 'hi' ? c.titleHi : c.titleEn} ·{' '}
                      {lang === 'hi' ? c.languagesHi : c.languagesEn}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-amber-400/15">
              <label className="block text-xs font-semibold text-amber-200">
                {lang === 'hi'
                  ? 'बातचीत का समय (मिनट) चुनें — ₹101/मिनट'
                  : 'Select Consultation Duration (₹101/min)'}
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MINUTE_PACKAGES.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setSelectedMinutes(mins)}
                    className={`rounded-xl border py-3 px-3 text-center transition cursor-pointer ${
                      selectedMinutes === mins
                        ? 'border-amber-400 bg-amber-400 text-slate-950 font-bold'
                        : 'border-amber-400/20 bg-slate-950/75 text-slate-200 hover:border-amber-400/50'
                    }`}
                  >
                    <div className="font-mono text-base tabular-nums">{mins} mins</div>
                    <div className="font-mono text-xs tabular-nums opacity-85">
                      ₹{(mins * RATE_PER_MIN_INR).toLocaleString('en-IN')}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <label className="text-xs text-slate-300 whitespace-nowrap">
                  {lang === 'hi' ? 'कस्टम मिनट (1–120):' : 'Custom minutes (1–120):'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  className="input-cosmic !w-28 font-mono tabular-nums"
                  value={selectedMinutes}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(120, Math.floor(Number(e.target.value) || 1)));
                    setSelectedMinutes(val);
                  }}
                />
                <span className="font-mono text-sm font-semibold tabular-nums text-amber-300">
                  = ₹{totalAmountInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button type="button" onClick={() => setStep(3)} className="btn-gold w-full py-3">
              {lang === 'hi'
                ? `Cashfree भुगतान पर आगे बढ़ें (₹${totalAmountInr.toLocaleString('en-IN')})`
                : `Proceed to Cashfree Payment (₹${totalAmountInr.toLocaleString('en-IN')})`}
            </button>
          </div>

          <div className="lg:col-span-5 surface-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              {activeChart.input.name} · {lang === 'hi' ? 'सत्यापित कुंडली' : 'Verified Kundli'}
            </h3>
            <p className="text-xs font-mono tabular-nums text-slate-400">
              {activeChart.input.dob} · {activeChart.input.birthTime} ·{' '}
              {activeChart.input.locationName}
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs border-y border-amber-400/15 py-3">
              <div>
                <span className="text-slate-400">Lagna</span>
                <p className="font-semibold text-amber-200">{activeChart.lagnaEn}</p>
              </div>
              <div>
                <span className="text-slate-400">Moon Rashi</span>
                <p className="font-semibold text-amber-200">{activeChart.moonRashiEn}</p>
              </div>
              <div>
                <span className="text-slate-400">Sun Rashi</span>
                <p className="font-semibold text-amber-200">{activeChart.sunRashiEn}</p>
              </div>
              <div>
                <span className="text-slate-400">Nakshatra</span>
                <p className="font-semibold text-amber-200">
                  {activeChart.janmaNakshatraEn} (P{activeChart.janmaNakshatraPada})
                </p>
              </div>
            </div>
            <NorthIndianChart kundli={activeChart} />
          </div>
        </div>
      )}

      {/* STEP 3: CASHFREE PAYMENT GATEWAY & WHATSAPP RECHARGE */}
      {step === 3 && activeChart && (
        <div className="mx-auto max-w-2xl surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-amber-400/15 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-amber-200">
                {lang === 'hi'
                  ? 'चरण 3: Cashfree पेमेंट गेटवे'
                  : 'Step 3: Cashfree Payment Gateway'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {cashfreeConfigured
                  ? `Cashfree PG (${cashfreeEnv === 'production' ? 'Live' : 'Sandbox'}) · UPI, Cards, NetBanking & Wallets`
                  : lang === 'hi'
                    ? 'Cashfree सैंडबॉक्स टेस्ट चेकआउट मोड (लाइव कुंजी के लिए .env में Cashfree Keys जोड़ें)'
                    : 'Cashfree Sandbox Test Checkout active (add CASHFREE_CLIENT_ID & SECRET for live gateway)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-xs text-slate-400 hover:text-amber-200 underline cursor-pointer"
            >
              {lang === 'hi' ? 'मिनट बदलें' : 'Change Duration'}
            </button>
          </div>

          <div className="surface-subtle rounded-2xl p-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'hi' ? 'जातक' : 'Native'}</span>
              <span className="font-medium text-white">
                {activeChart.input.name} ({activeChart.input.dob} · {activeChart.input.birthTime})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'hi' ? 'ज्योतिषी' : 'Consultant'}</span>
              <span className="font-medium text-white">
                {lang === 'hi' ? consultant.nameHi : consultant.nameEn}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'hi' ? 'दर' : 'Rate'}</span>
              <span className="font-mono tabular-nums text-slate-200">
                ₹{RATE_PER_MIN_INR} / min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'hi' ? 'अवधि' : 'Duration'}</span>
              <span className="font-mono tabular-nums text-slate-200">{selectedMinutes} minutes</span>
            </div>
            <div className="flex justify-between border-t border-amber-400/15 pt-2.5 text-base font-bold">
              <span className="text-amber-200">{lang === 'hi' ? 'कुल देय राशि' : 'Total Payable'}</span>
              <span className="font-mono tabular-nums text-amber-300">
                ₹{totalAmountInr.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Optional Customer Contact for Cashfree Order Receipt */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'मोबाइल नंबर (Cashfree रसीद)' : 'Mobile Number (Cashfree Receipt)'}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile number"
                className="input-cosmic font-mono tabular-nums"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-amber-200">
                {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (Optional Receipt)'}
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="input-cosmic"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>

          {payError && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200"
            >
              {payError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleStartCashfreeCheckout}
              disabled={paying}
              className="btn-gold w-full py-3.5 text-sm"
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {paying
                ? lang === 'hi'
                  ? 'Cashfree चेकआउट खुल रहा है...'
                  : 'Opening Cashfree Checkout...'
                : lang === 'hi'
                  ? `Cashfree से ₹${totalAmountInr.toLocaleString('en-IN')} भुगतान करें (${selectedMinutes} मिनट)`
                  : `Pay ₹${totalAmountInr.toLocaleString('en-IN')} via Cashfree & Unlock Chat`}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>
                {lang === 'hi'
                  ? 'सर्वर-सत्यापित Cashfree चेकआउट · भुगतान के बाद ही चैट अनलॉक होगी'
                  : 'Server-verified Cashfree PG v2023-08-01 · Chat unlocks strictly after verification'}
              </span>
            </div>

            <div className="pt-3 border-t border-amber-400/15 space-y-2 text-center">
              <p className="text-xs text-slate-400">
                {lang === 'hi'
                  ? `ज्योतिषी वॉलेट रिचार्ज या सीधे WhatsApp पर भुगतान के लिए:`
                  : `Prefer Astrologer WhatsApp Recharge? Redirect directly to ${WHATSAPP_DISPLAY_NUMBER}:`}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-royal w-full py-3 text-xs"
              >
                <PhoneCall className="h-4 w-4" />
                {lang === 'hi'
                  ? `WhatsApp (9696823482) पर ₹${totalAmountInr.toLocaleString('en-IN')} रिचार्ज करें`
                  : `Astrologer Recharge via WhatsApp (9696823482)`}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: ACTIVE TIMED CHAT CONSULTATION */}
      {step === 4 && session && (
        <div className="space-y-4">
          {/* Active Session Header + CountdownTimer */}
          <div className="surface-panel rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="font-semibold text-white">{session.consultantName}</span>
                <span>·</span>
                <span className="font-mono text-amber-200">{session.id}</span>
                <span>·</span>
                <span className="font-mono tabular-nums text-slate-400">
                  {session.minutes} min (₹{session.amountInr.toLocaleString('en-IN')})
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {activeChart?.input.name || session.birthSummary?.name || 'Native'} ·{' '}
                {(activeChart?.lagnaEn || session.birthSummary?.lagna || 'Verified').split(' ')[0]} Lagna ·{' '}
                {(activeChart?.moonRashiEn || session.birthSummary?.moonRashi || 'Moon').split(' ')[0]} Moon ·{' '}
                {activeChart?.janmaNakshatraEn || session.birthSummary?.nakshatra || 'Nakshatra'} ·{' '}
                <span className="font-mono text-slate-300">{session.paymentRef}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeChart && (
                <button
                  type="button"
                  onClick={() => setShowChartModal(!showChartModal)}
                  className="btn-royal !py-2 !px-3 text-xs"
                >
                  {showChartModal
                    ? lang === 'hi'
                      ? 'कुंडली छुपाएं'
                      : 'Hide Chart'
                    : lang === 'hi'
                      ? 'कुंडली देखें'
                      : 'View Kundli'}
                </button>
              )}

              <CountdownTimer
                expiresAt={session.expiresAt}
                totalMinutes={session.minutes}
                onExpire={handleSessionExpire}
                lang={lang}
              />
            </div>
          </div>

          {showChartModal && activeChart && (
            <div className="surface-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <NorthIndianChart kundli={activeChart} />
              <div className="space-y-2 text-xs">
                <h3 className="font-display text-lg font-bold text-amber-200">
                  {activeChart.input.name} · Planetary Summary
                </h3>
                <div className="divide-y divide-amber-400/10">
                  {activeChart.planets.map((p) => (
                    <div key={p.id} className="py-1.5 flex justify-between font-mono tabular-nums">
                      <span className="text-slate-200">
                        {p.symbol} {p.id}
                      </span>
                      <span className="text-amber-200">
                        {p.rashiEn} {p.formattedDegree} · H{p.house}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Chat Container */}
          <div className="surface-panel rounded-2xl flex flex-col min-h-[460px] max-h-[620px]">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-amber-400 text-slate-950 font-medium'
                        : 'surface-subtle text-slate-100'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {messages.length <= 1 && !isExpired && consultant.type === 'ai' && (
                <div className="flex flex-col gap-2 max-w-lg pt-2">
                  <span className="text-xs text-slate-400">
                    {lang === 'hi' ? 'त्वरित प्रश्न:' : 'Suggested questions:'}
                  </span>
                  {starterQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="rounded-xl border border-amber-400/20 bg-slate-950/75 px-4 py-2 text-left text-xs text-slate-200 hover:border-amber-400/50 hover:text-amber-200 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-amber-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {lang === 'hi'
                    ? 'Gemini AI आपकी कुंडली का विश्लेषण कर रहा है...'
                    : 'Gemini AI is reading your planetary placements...'}
                </div>
              )}

              {chatError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{chatError}</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Forced Session End Overlay OR Active Input */}
            {isExpired ? (
              <div className="border-t border-red-400/35 bg-red-950/35 p-5 space-y-3 text-center">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-red-200">
                  <Lock className="h-4 w-4" />
                  {lang === 'hi'
                    ? 'आपका चुना गया समय समाप्त हो गया है। सत्र पुनः खोलने के लिए Cashfree से समय जोड़ें।'
                    : 'Time ran out — your session has ended. Top up via Cashfree (₹101/min) to resume.'}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    disabled={extending}
                    onClick={() => handleExtendWithCashfree(10)}
                    className="btn-gold !py-2 !px-4 text-xs"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    +10 min · ₹{(10 * RATE_PER_MIN_INR).toLocaleString('en-IN')}
                  </button>
                  <button
                    type="button"
                    disabled={extending}
                    onClick={() => handleExtendWithCashfree(20)}
                    className="btn-gold !py-2 !px-4 text-xs"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    +20 min · ₹{(20 * RATE_PER_MIN_INR).toLocaleString('en-IN')}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-royal !py-2 !px-4 text-xs"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'WhatsApp रिचार्ज (9696823482)' : 'Recharge on WhatsApp'}
                  </a>
                </div>
              </div>
            ) : (
              <div className="border-t border-amber-400/15 p-3 space-y-2">
                {consultant.type === 'astrologer' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-purple-950/50 px-3.5 py-2 text-xs">
                    <span className="text-slate-200">
                      {lang === 'hi'
                        ? `लाइव ज्योतिषी से सीधे WhatsApp पर जुड़ें:`
                        : `Connect directly with ${consultant.nameEn} on WhatsApp:`}
                    </span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-amber-300 underline hover:text-amber-200"
                    >
                      WhatsApp {WHATSAPP_DISPLAY_NUMBER} →
                    </a>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    className="input-cosmic flex-1"
                    placeholder={
                      lang === 'hi'
                        ? `अपना प्रश्न पूछें (${formatCountdown(remainingSeconds)} शेष)...`
                        : `Ask your question (${formatCountdown(remainingSeconds)} remaining)...`
                    }
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={sending || isExpired}
                  />
                  <button
                    type="submit"
                    disabled={sending || isExpired || !input.trim()}
                    className="btn-gold !px-4"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">{lang === 'hi' ? 'भेजें' : 'Send'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cashfree Sandbox Test Checkout Modal (Shown when live Cashfree API secrets are not yet set) */}
      {sandboxOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cashfree Sandbox Checkout"
        >
          <div className="surface-panel w-full max-w-md rounded-3xl p-6 space-y-5 border border-amber-400/35">
            <div className="flex items-center justify-between border-b border-amber-400/15 pb-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                  Cashfree Payments · Sandbox Mode
                </p>
                <h3 className="font-display text-lg font-bold text-white">
                  JioAstro Consultation Checkout
                </h3>
              </div>
              <span className="font-mono text-lg font-bold tabular-nums text-amber-300">
                ₹{sandboxOrder.amountInr.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="surface-subtle rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID</span>
                <span className="font-mono text-slate-200">{sandboxOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Session Token</span>
                <span className="font-mono text-slate-300 truncate max-w-[180px]">
                  {sandboxOrder.paymentSessionId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Purchased Duration</span>
                <span className="font-mono text-amber-200">{sandboxOrder.minutes} minutes</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {lang === 'hi'
                ? 'Cashfree सर्वर कुंजी (.env) अभी सेट नहीं हैं। लाइव चेकआउट के लिए Settings > Secrets में CASHFREE_CLIENT_ID और CASHFREE_CLIENT_SECRET जोड़ें, या सैंडबॉक्स भुगतान स्वीकृत करें:'
                : 'Live Cashfree server credentials are not configured yet. Authorize this Cashfree Sandbox test payment to verify the order and start your countdown timer:'}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSandboxOrder(null)}
                disabled={paying}
                className="btn-royal flex-1 text-xs"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSandboxOrderConfirm}
                disabled={paying}
                className="btn-gold flex-1 text-xs"
              >
                {paying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {lang === 'hi'
                  ? `₹${sandboxOrder.amountInr} सैंडबॉक्स भुगतान सफल करें`
                  : `Authorize ₹${sandboxOrder.amountInr}`}
              </button>
            </div>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
};
