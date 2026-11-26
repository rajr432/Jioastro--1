import {
  CashfreeCreateOrderResult,
  ConsultantType,
  ConsultationSession,
  KundliData,
  Language,
  PaymentMethod,
} from '../types/astro';

export function buildKundliContext(chart: KundliData | null) {
  if (!chart) return null;
  const planetsSummary = chart.planets
    .map(
      (p) =>
        `${p.nameEn}: ${p.rashiEn} ${p.formattedDegree} (House ${p.house}, ${p.nakshatraEn} Pada ${p.pada}${p.isRetrograde ? ', Retrograde' : ''})`
    )
    .join('; ');

  return {
    name: chart.input.name,
    dob: chart.input.dob,
    birthTime: chart.input.birthTime,
    location: chart.input.locationName,
    lagna: chart.lagnaEn,
    moonRashi: chart.moonRashiEn,
    sunRashi: chart.sunRashiEn,
    nakshatra: `${chart.janmaNakshatraEn} (Pada ${chart.janmaNakshatraPada}, Lord: ${chart.janmaNakshatraLord})`,
    planetsSummary,
  };
}

export async function createCashfreeOrder(params: {
  consultantType: ConsultantType;
  consultantId: string;
  consultantName: string;
  minutes: number;
  chart?: KundliData | null;
  customerPhone?: string;
  customerEmail?: string;
  extendSessionId?: string;
}): Promise<CashfreeCreateOrderResult> {
  const resp = await fetch('/api/payments/cashfree/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consultantType: params.consultantType,
      consultantId: params.consultantId,
      consultantName: params.consultantName,
      minutes: params.minutes,
      birthSummary: params.chart ? buildKundliContext(params.chart) : undefined,
      customerPhone: params.customerPhone,
      customerEmail: params.customerEmail,
      extendSessionId: params.extendSessionId,
    }),
  });

  const data = (await resp.json()) as Partial<CashfreeCreateOrderResult> & { error?: string };
  if (!resp.ok || !data.orderId || !data.paymentSessionId) {
    throw new Error(data.error || `Unable to create Cashfree payment order (${resp.status})`);
  }

  return data as CashfreeCreateOrderResult;
}

export async function verifyCashfreeOrder(params: {
  orderId: string;
  sandboxConfirm?: boolean;
}): Promise<ConsultationSession> {
  const resp = await fetch('/api/payments/cashfree/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = (await resp.json()) as {
    paid?: boolean;
    session?: ConsultationSession;
    error?: string;
  };
  if (!resp.ok || !data.paid || !data.session) {
    throw new Error(data.error || `Cashfree payment verification failed (${resp.status})`);
  }
  return data.session;
}

export async function createPaidSession(params: {
  consultantType: ConsultantType;
  consultantId: string;
  consultantName: string;
  minutes: number;
  paymentMethod: PaymentMethod;
  chart: KundliData;
}): Promise<ConsultationSession> {
  const resp = await fetch('/api/sessions/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consultantType: params.consultantType,
      consultantId: params.consultantId,
      consultantName: params.consultantName,
      minutes: params.minutes,
      paymentMethod: params.paymentMethod,
      birthSummary: buildKundliContext(params.chart),
    }),
  });

  const data = (await resp.json()) as { session?: ConsultationSession; error?: string };
  if (!resp.ok || !data.session) {
    throw new Error(data.error || `Could not create paid session (${resp.status})`);
  }
  return data.session;
}

export async function getSessionStatus(sessionId: string): Promise<ConsultationSession> {
  const resp = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`);
  const data = (await resp.json()) as { session?: ConsultationSession; error?: string };
  if (!resp.ok || !data.session) {
    throw new Error(data.error || `Session status unavailable (${resp.status})`);
  }
  return data.session;
}

export async function extendPaidSession(
  sessionId: string,
  extraMinutes: number
): Promise<ConsultationSession> {
  const resp = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/extend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ extraMinutes }),
  });
  const data = (await resp.json()) as { session?: ConsultationSession; error?: string };
  if (!resp.ok || !data.session) {
    throw new Error(data.error || `Could not extend session (${resp.status})`);
  }
  return data.session;
}

export async function askAiAstrologer(params: {
  sessionId: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  language: Language;
  chart: KundliData | null;
}): Promise<{ reply: string; remainingSeconds: number }> {
  const resp = await fetch('/api/ai-astrologer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: params.sessionId,
      messages: params.messages,
      language: params.language,
      kundliContext: buildKundliContext(params.chart),
    }),
  });

  const data = (await resp.json()) as {
    reply?: string;
    remainingSeconds?: number;
    expired?: boolean;
    error?: string;
  };

  if (!resp.ok) {
    const err = new Error(data.error || `Server error (${resp.status})`) as Error & {
      expired?: boolean;
    };
    err.expired = Boolean(data.expired);
    throw err;
  }

  if (!data.reply) {
    throw new Error('Empty response received from Gemini AI Astrologer.');
  }

  return {
    reply: data.reply,
    remainingSeconds: data.remainingSeconds ?? 0,
  };
}

export async function sendAstrologerRoomMessage(params: {
  sessionId: string;
  message: string;
  language: Language;
}): Promise<{ reply: string; remainingSeconds: number }> {
  const resp = await fetch('/api/astrologer-message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await resp.json()) as {
    reply?: string;
    remainingSeconds?: number;
    expired?: boolean;
    error?: string;
  };

  if (!resp.ok) {
    const err = new Error(data.error || `Server error (${resp.status})`) as Error & {
      expired?: boolean;
    };
    err.expired = Boolean(data.expired);
    throw err;
  }

  return {
    reply: data.reply || '',
    remainingSeconds: data.remainingSeconds ?? 0,
  };
}

export async function generateAiReport(params: {
  reportType: 'life' | 'career' | 'marriage' | 'finance' | 'compatibility';
  language: Language;
  chart: KundliData;
}): Promise<{ report: string }> {
  const ctx = buildKundliContext(params.chart)!;
  const chartSummary = `Name: ${ctx.name} | DOB: ${ctx.dob} ${ctx.birthTime} (${ctx.location})
Lagna: ${ctx.lagna} | Moon: ${ctx.moonRashi} | Sun: ${ctx.sunRashi} | Nakshatra: ${ctx.nakshatra}
Planets: ${ctx.planetsSummary}`;

  const resp = await fetch('/api/ai-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      reportType: params.reportType,
      language: params.language,
      chartSummary,
    }),
  });

  const data = (await resp.json()) as { report?: string; error?: string };
  if (!resp.ok || !data.report) {
    throw new Error(data.error || `Server error (${resp.status})`);
  }

  return { report: data.report };
}

export async function getApiHealth(): Promise<{
  geminiConfigured: boolean;
  firebaseConfigured: boolean;
  cashfreeConfigured?: boolean;
  cashfreeEnv?: 'sandbox' | 'production';
  ratePerMinInr?: number;
}> {
  try {
    const resp = await fetch('/api/health');
    if (resp.ok) {
      return (await resp.json()) as {
        geminiConfigured: boolean;
        firebaseConfigured: boolean;
        cashfreeConfigured?: boolean;
        cashfreeEnv?: 'sandbox' | 'production';
        ratePerMinInr?: number;
      };
    }
  } catch {
    // ignore network error
  }
  return {
    geminiConfigured: false,
    firebaseConfigured: true,
    cashfreeConfigured: false,
    cashfreeEnv: 'sandbox',
    ratePerMinInr: 101,
  };
}
