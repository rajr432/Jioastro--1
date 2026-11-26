import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const TEXT_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const RATE_PER_MIN_INR = 101;

interface ServerConsultationSession {
  id: string;
  consultantType: 'ai' | 'astrologer';
  consultantId: string;
  consultantName: string;
  minutes: number;
  ratePerMin: number;
  amountInr: number;
  paymentMethod: 'cashfree' | 'upi' | 'card' | 'wallet';
  paymentRef: string;
  orderId?: string;
  birthSummary: {
    name: string;
    dob: string;
    birthTime: string;
    location: string;
    lagna: string;
    moonRashi: string;
    sunRashi: string;
    nakshatra: string;
    planetsSummary: string;
  };
  startedAt: number;
  expiresAt: number;
  messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>;
}

interface PendingCashfreeOrder {
  orderId: string;
  paymentSessionId: string;
  consultantType: 'ai' | 'astrologer';
  consultantId: string;
  consultantName: string;
  minutes: number;
  amountInr: number;
  birthSummary: ServerConsultationSession['birthSummary'];
  extendSessionId?: string;
  cashfreeConfigured: boolean;
  status: 'PENDING' | 'PAID';
  unlockedSessionId?: string;
  createdAt: number;
}

const activeSessions = new Map<string, ServerConsultationSession>();
const pendingOrders = new Map<string, PendingCashfreeOrder>();
const guestContactMessages: Array<{
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}> = [];

function getRemainingSeconds(session: ServerConsultationSession): number {
  return Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000));
}

function getCashfreeConfig() {
  const clientId = (process.env.CASHFREE_CLIENT_ID || process.env.CASHFREE_APP_ID || '')
    .replace(/\s+/g, '');
  const clientSecret = (process.env.CASHFREE_CLIENT_SECRET || process.env.CASHFREE_SECRET_KEY || '')
    .replace(/\s+/g, '');
  const explicitEnv = process.env.CASHFREE_ENV?.trim().toLowerCase();

  const keyType: 'production_key' | 'sandbox_key' | 'custom_key' | 'missing' = !clientSecret
    ? 'missing'
    : clientSecret.startsWith('cfsk_ma_prod_')
      ? 'production_key'
      : clientSecret.startsWith('cfsk_ma_test_')
        ? 'sandbox_key'
        : 'custom_key';

  const envMode: 'sandbox' | 'production' =
    keyType === 'production_key'
      ? 'production'
      : keyType === 'sandbox_key'
        ? 'sandbox'
        : explicitEnv === 'production'
          ? 'production'
          : 'sandbox';

  const baseUrl =
    envMode === 'production'
      ? 'https://api.cashfree.com/pg'
      : 'https://sandbox.cashfree.com/pg';
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    envMode,
    keyType,
    baseUrl,
  };
}

function sanitizeBirthSummary(raw: Record<string, unknown> | undefined) {
  if (!raw || typeof raw.name !== 'string' || !raw.name.trim()) {
    return null;
  }
  return {
    name: String(raw.name).trim().slice(0, 120),
    dob: String(raw.dob || ''),
    birthTime: String(raw.birthTime || ''),
    location: String(raw.location || ''),
    lagna: String(raw.lagna || ''),
    moonRashi: String(raw.moonRashi || ''),
    sunRashi: String(raw.sunRashi || ''),
    nakshatra: String(raw.nakshatra || ''),
    planetsSummary: String(raw.planetsSummary || ''),
  };
}

function fulfillPaidOrder(
  order: PendingCashfreeOrder,
  paymentRef: string
): ServerConsultationSession | null {
  if (order.unlockedSessionId) {
    return activeSessions.get(order.unlockedSessionId) || null;
  }

  if (order.extendSessionId) {
    const existing = activeSessions.get(order.extendSessionId);
    if (!existing) return null;
    const baseTime = Math.max(Date.now(), existing.expiresAt);
    existing.expiresAt = baseTime + order.minutes * 60 * 1000;
    existing.minutes += order.minutes;
    existing.amountInr += order.amountInr;
    existing.paymentRef = paymentRef;
    order.status = 'PAID';
    order.unlockedSessionId = existing.id;
    return existing;
  }

  const now = Date.now();
  const id = `JIO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const session: ServerConsultationSession = {
    id,
    consultantType: order.consultantType,
    consultantId: order.consultantId,
    consultantName: order.consultantName,
    minutes: order.minutes,
    ratePerMin: RATE_PER_MIN_INR,
    amountInr: order.amountInr,
    paymentMethod: 'cashfree',
    paymentRef,
    orderId: order.orderId,
    birthSummary: order.birthSummary,
    startedAt: now,
    expiresAt: now + order.minutes * 60 * 1000,
    messages: [],
  };

  activeSessions.set(id, session);
  order.status = 'PAID';
  order.unlockedSessionId = id;
  return session;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateTextWithFallback(
  ai: GoogleGenAI,
  contents: unknown,
  systemInstruction: string
): Promise<{ text: string; model: string }> {
  let lastError: unknown;
  for (const model of TEXT_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: { systemInstruction },
      });
      const text = response.text?.trim();
      if (text) {
        return { text, model };
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Failed to generate Gemini response.');
}

async function startServer() {
  const app = express();
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );

  app.get('/api/health', (_req, res) => {
    const geminiConfigured = Boolean(getGeminiClient());
    const firebaseConfigured = fs.existsSync(
      path.resolve(__dirname, 'firebase-applet-config.json')
    );
    const cf = getCashfreeConfig();
    res.json({
      ok: true,
      brand: 'JioAstro',
      domain: 'https://jioastro.org',
      geminiConfigured,
      firebaseConfigured,
      cashfreeConfigured: cf.configured,
      cashfreeEnv: cf.envMode,
      cashfreeKeyType: cf.keyType,
      ratePerMinInr: RATE_PER_MIN_INR,
      whatsappRechargeNumber: '919696823482',
      model: MODEL_NAME,
    });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof subject !== 'string' ||
      !subject.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      res.status(400).json({ error: 'All contact fields are required.' });
      return;
    }

    const entry = {
      id: `MSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 120),
      subject: subject.trim().slice(0, 180),
      message: message.trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    guestContactMessages.unshift(entry);
    if (guestContactMessages.length > 100) {
      guestContactMessages.length = 100;
    }
    res.status(201).json({ ok: true, id: entry.id });
  });

  app.get('/api/contact', async (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ error: 'Authorization Bearer token required.' });
      return;
    }

    try {
      const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      if (!cfg.apiKey) {
        res.status(503).json({ error: 'Firebase config unavailable.' });
        return;
      }

      const lookupResp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: token }),
        }
      );
      const lookupData = (await lookupResp.json()) as {
        users?: Array<{ email?: string; emailVerified?: boolean }>;
      };
      const caller = lookupData.users?.[0];
      if (
        !lookupResp.ok ||
        !caller?.emailVerified ||
        caller.email?.toLowerCase() !== 'usaa0218@gmail.com'
      ) {
        res.status(403).json({ error: 'Admin verification required.' });
        return;
      }

      res.json({ messages: guestContactMessages });
    } catch {
      res.status(401).json({ error: 'Invalid authentication token.' });
    }
  });

  // Cashfree PG v2023-08-01: Create payment order (server enforces ₹101/min pricing)
  app.post('/api/payments/cashfree/create-order', async (req, res) => {
    try {
      const {
        consultantType,
        consultantId,
        consultantName,
        minutes,
        birthSummary,
        customerPhone,
        customerEmail,
        extendSessionId,
      } = req.body ?? {};

      const parsedMinutes = Number(minutes);
      if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 180) {
        res.status(400).json({ error: 'Minutes must be a whole number between 1 and 180.' });
        return;
      }

      if (consultantType !== 'ai' && consultantType !== 'astrologer') {
        res.status(400).json({ error: 'Invalid consultantType.' });
        return;
      }

      let safeBirth = sanitizeBirthSummary(birthSummary);
      if (extendSessionId) {
        const existing = activeSessions.get(String(extendSessionId));
        if (!existing) {
          res.status(404).json({ error: 'Session to extend was not found.' });
          return;
        }
        safeBirth = existing.birthSummary;
      }

      if (!safeBirth) {
        res.status(400).json({ error: 'Complete birth details are required before payment.' });
        return;
      }

      const amountInr = parsedMinutes * RATE_PER_MIN_INR;
      const orderId = `JIO_CF_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
      const cf = getCashfreeConfig();

      const cleanedPhone = String(customerPhone || '').replace(/\D/g, '').slice(-10);
      const safePhone = cleanedPhone.length === 10 ? cleanedPhone : '9999999999';
      const safeEmail =
        typeof customerEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
          ? customerEmail.trim().slice(0, 120)
          : 'consultation@jioastro.org';

      const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
      const safeProto = rawProto === 'http' ? 'http' : 'https';
      const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || 'jioastro.org').split(',')[0].trim();
      const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(rawHost) ? rawHost : 'jioastro.org';
      let origin = `${safeProto}://${safeHost}`;
      const cleanedAppUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
      if (cleanedAppUrl && /^https?:\/\/[a-zA-Z0-9.-]+(:\d+)?$/.test(cleanedAppUrl)) {
        origin = cleanedAppUrl;
      }
      if (cf.envMode === 'production' && (origin.startsWith('http://') || origin.includes('localhost') || origin.includes('127.0.0.1'))) {
        origin = cleanedAppUrl.startsWith('https://') ? cleanedAppUrl : 'https://jioastro.org';
      }
      const returnUrl = `${origin}/ai-astrologer?cf_order_id={order_id}`;

      if (cf.configured) {
        const cfResp = await fetch(`${cf.baseUrl}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-version': '2023-08-01',
            'x-client-id': cf.clientId,
            'x-client-secret': cf.clientSecret,
          },
          body: JSON.stringify({
            order_id: orderId,
            order_amount: Number(amountInr.toFixed(2)),
            order_currency: 'INR',
            customer_details: {
              customer_id: `cust_${crypto.randomBytes(4).toString('hex')}`,
              customer_name: safeBirth.name,
              customer_email: safeEmail,
              customer_phone: safePhone,
            },
            order_meta: {
              return_url: returnUrl,
            },
            order_note: `JioAstro ${parsedMinutes}-min consultation (${consultantName || consultantId})`,
          }),
        });

        const cfData = (await cfResp.json()) as {
          order_id?: string;
          payment_session_id?: string;
          message?: string;
        };

        if (!cfResp.ok || !cfData.payment_session_id) {
          const isAuthFail =
            cfResp.status === 401 ||
            String(cfData.message || '').toLowerCase().includes('authentication');
          res.status(502).json({
            error: isAuthFail
              ? `Cashfree authentication failed on ${cf.envMode} API. Please verify CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET in Settings → Secrets (with no extra spaces).`
              : cfData.message || `Cashfree order creation failed (${cfResp.status}).`,
          });
          return;
        }

        const order: PendingCashfreeOrder = {
          orderId: cfData.order_id || orderId,
          paymentSessionId: cfData.payment_session_id,
          consultantType,
          consultantId: String(consultantId || 'acharya-jyoti-ai'),
          consultantName: String(consultantName || 'Acharya Jyoti (Gemini AI)'),
          minutes: parsedMinutes,
          amountInr,
          birthSummary: safeBirth,
          extendSessionId: extendSessionId ? String(extendSessionId) : undefined,
          cashfreeConfigured: true,
          status: 'PENDING',
          createdAt: Date.now(),
        };
        pendingOrders.set(order.orderId, order);

        res.status(201).json({
          orderId: order.orderId,
          paymentSessionId: order.paymentSessionId,
          amountInr: order.amountInr,
          minutes: order.minutes,
          cashfreeEnv: cf.envMode,
          cashfreeConfigured: true,
        });
        return;
      }

      // Cashfree credentials not yet set in Secrets -> Preview Sandbox Test Checkout mode
      const testSessionId = `session_sandbox_${crypto.randomBytes(8).toString('hex')}`;
      const order: PendingCashfreeOrder = {
        orderId,
        paymentSessionId: testSessionId,
        consultantType,
        consultantId: String(consultantId || 'acharya-jyoti-ai'),
        consultantName: String(consultantName || 'Acharya Jyoti (Gemini AI)'),
        minutes: parsedMinutes,
        amountInr,
        birthSummary: safeBirth,
        extendSessionId: extendSessionId ? String(extendSessionId) : undefined,
        cashfreeConfigured: false,
        status: 'PENDING',
        createdAt: Date.now(),
      };
      pendingOrders.set(order.orderId, order);

      res.status(201).json({
        orderId: order.orderId,
        paymentSessionId: order.paymentSessionId,
        amountInr: order.amountInr,
        minutes: order.minutes,
        cashfreeEnv: 'sandbox',
        cashfreeConfigured: false,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to initiate Cashfree order.',
      });
    }
  });

  // Cashfree PG v2023-08-01: Verify order payment server-side and unlock timed chat session
  app.post('/api/payments/cashfree/verify', async (req, res) => {
    try {
      const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
      if (!orderId) {
        res.status(400).json({ error: 'orderId is required.' });
        return;
      }

      const order = pendingOrders.get(orderId);
      if (!order) {
        res.status(404).json({ error: 'Payment order not found or expired.' });
        return;
      }

      if (order.status === 'PAID' && order.unlockedSessionId) {
        const existingSession = activeSessions.get(order.unlockedSessionId);
        if (existingSession) {
          const remainingSeconds = getRemainingSeconds(existingSession);
          res.json({
            paid: true,
            session: {
              ...existingSession,
              remainingSeconds,
              isExpired: remainingSeconds <= 0,
            },
          });
          return;
        }
      }

      const cf = getCashfreeConfig();
      let paymentRef = `CF-${order.orderId}`;

      if (cf.configured || order.cashfreeConfigured) {
        if (!cf.configured) {
          res.status(503).json({ error: 'Cashfree server credentials are unavailable.' });
          return;
        }

        const [orderResp, paymentsResp] = await Promise.all([
          fetch(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
            headers: {
              'x-api-version': '2023-08-01',
              'x-client-id': cf.clientId,
              'x-client-secret': cf.clientSecret,
            },
          }),
          fetch(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
            headers: {
              'x-api-version': '2023-08-01',
              'x-client-id': cf.clientId,
              'x-client-secret': cf.clientSecret,
            },
          }),
        ]);

        const orderData = (await orderResp.json()) as {
          order_status?: string;
          order_amount?: number;
          message?: string;
        };
        const paymentsData = (await paymentsResp.json()) as
          | Array<{ payment_status?: string; cf_payment_id?: string | number; payment_amount?: number }>
          | { message?: string };

        const successPayment = Array.isArray(paymentsData)
          ? paymentsData.find(
              (p) => p.payment_status === 'SUCCESS' && Number(p.payment_amount || 0) >= order.amountInr
            )
          : undefined;

        const isPaid =
          orderResp.ok &&
          (orderData.order_status === 'PAID' || Boolean(successPayment)) &&
          Number(orderData.order_amount ?? 0) >= order.amountInr;

        if (!isPaid) {
          res.status(402).json({
            paid: false,
            status: orderData.order_status || 'ACTIVE',
            error:
              orderData.message ||
              'Cashfree payment is not completed yet. Complete payment to unlock your session.',
          });
          return;
        }

        if (successPayment?.cf_payment_id) {
          paymentRef = `CF-${successPayment.cf_payment_id}`;
        }
      } else {
        // Preview sandbox test completion only when Cashfree keys are unconfigured
        if (req.body?.sandboxConfirm !== true) {
          res.status(402).json({
            paid: false,
            error: 'Please complete the Cashfree sandbox checkout confirmation.',
          });
          return;
        }
        paymentRef = `CF-SANDBOX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      }

      const session = fulfillPaidOrder(order, paymentRef);
      if (!session) {
        res.status(404).json({ error: 'Target consultation session could not be activated.' });
        return;
      }

      const remainingSeconds = getRemainingSeconds(session);
      res.json({
        paid: true,
        session: {
          ...session,
          remainingSeconds,
          isExpired: remainingSeconds <= 0,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to verify Cashfree payment.',
      });
    }
  });

  // Cashfree Webhook endpoint with HMAC-SHA256 signature verification
  app.post('/api/payments/cashfree/webhook', (req, res) => {
    const cf = getCashfreeConfig();
    if (!cf.configured) {
      res.status(503).json({ error: 'Cashfree credentials not configured.' });
      return;
    }

    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const rawBody = (req as express.Request & { rawBody?: Buffer }).rawBody;

    if (
      typeof signature !== 'string' ||
      typeof timestamp !== 'string' ||
      !rawBody
    ) {
      res.status(400).json({ error: 'Missing webhook signature headers.' });
      return;
    }

    const payloadToSign = timestamp + rawBody.toString('utf8');
    const expectedSig = crypto
      .createHmac('sha256', cf.clientSecret)
      .update(payloadToSign)
      .digest('base64');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(401).json({ error: 'Invalid Cashfree webhook signature.' });
      return;
    }

    const eventData = req.body?.data;
    const orderId = eventData?.order?.order_id;
    const paymentStatus = eventData?.payment?.payment_status;
    const cfPaymentId = eventData?.payment?.cf_payment_id;
    const paymentAmount = Number(eventData?.payment?.payment_amount || 0);

    if (typeof orderId === 'string' && paymentStatus === 'SUCCESS') {
      const order = pendingOrders.get(orderId);
      if (order && paymentAmount >= order.amountInr) {
        fulfillPaidOrder(order, cfPaymentId ? `CF-${cfPaymentId}` : `CF-${orderId}`);
      }
    }

    res.json({ received: true });
  });

  // Legacy direct session creation (blocked whenever Cashfree keys are configured)
  app.post('/api/sessions/create', (req, res) => {
    if (getCashfreeConfig().configured) {
      res.status(403).json({
        error: 'Cashfree Payment Gateway is enabled. Complete Cashfree payment to unlock chat.',
      });
      return;
    }

    const {
      consultantType,
      consultantId,
      consultantName,
      minutes,
      paymentMethod,
      birthSummary,
    } = req.body ?? {};

    const parsedMinutes = Number(minutes);
    if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 180) {
      res.status(400).json({ error: 'Minutes must be a whole number between 1 and 180.' });
      return;
    }

    if (consultantType !== 'ai' && consultantType !== 'astrologer') {
      res.status(400).json({ error: 'Invalid consultantType.' });
      return;
    }

    const safeBirth = sanitizeBirthSummary(birthSummary);
    if (!safeBirth) {
      res.status(400).json({ error: 'Complete birth details are required before payment.' });
      return;
    }

    const allowedMethods = ['cashfree', 'upi', 'card', 'wallet'];
    const method = allowedMethods.includes(paymentMethod) ? paymentMethod : 'cashfree';

    const now = Date.now();
    const amountInr = parsedMinutes * RATE_PER_MIN_INR;
    const id = `JIO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const paymentRef = `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

    const session: ServerConsultationSession = {
      id,
      consultantType,
      consultantId: String(consultantId || 'acharya-jyoti-ai'),
      consultantName: String(consultantName || 'Acharya Jyoti (Gemini AI)'),
      minutes: parsedMinutes,
      ratePerMin: RATE_PER_MIN_INR,
      amountInr,
      paymentMethod: method,
      paymentRef,
      birthSummary: safeBirth,
      startedAt: now,
      expiresAt: now + parsedMinutes * 60 * 1000,
      messages: [],
    };

    activeSessions.set(id, session);

    res.status(201).json({
      session: {
        ...session,
        remainingSeconds: getRemainingSeconds(session),
        isExpired: false,
      },
    });
  });

  app.get('/api/sessions/:id', (req, res) => {
    const session = activeSessions.get(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Consultation session not found.' });
      return;
    }
    const remainingSeconds = getRemainingSeconds(session);
    res.json({
      session: {
        ...session,
        remainingSeconds,
        isExpired: remainingSeconds <= 0,
      },
    });
  });

  app.post('/api/sessions/:id/extend', (req, res) => {
    if (getCashfreeConfig().configured) {
      res.status(403).json({
        error: 'Cashfree Payment Gateway is enabled. Complete Cashfree payment to extend minutes.',
      });
      return;
    }
    const session = activeSessions.get(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Consultation session not found.' });
      return;
    }
    const extraMinutes = Number(req.body?.extraMinutes);
    if (!Number.isInteger(extraMinutes) || extraMinutes < 1 || extraMinutes > 180) {
      res.status(400).json({ error: 'extraMinutes must be between 1 and 180.' });
      return;
    }

    const baseTime = Math.max(Date.now(), session.expiresAt);
    session.expiresAt = baseTime + extraMinutes * 60 * 1000;
    session.minutes += extraMinutes;
    session.amountInr += extraMinutes * RATE_PER_MIN_INR;

    res.json({
      session: {
        ...session,
        remainingSeconds: getRemainingSeconds(session),
        isExpired: false,
      },
    });
  });

  // Human Astrologer timed consultation message logger
  app.post('/api/astrologer-message', (req, res) => {
    const { sessionId, message, language } = req.body ?? {};
    if (typeof sessionId !== 'string' || !sessionId) {
      res.status(400).json({ error: 'sessionId is required.' });
      return;
    }
    const session = activeSessions.get(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Consultation session not found. Please start a paid session.' });
      return;
    }
    const remainingSeconds = getRemainingSeconds(session);
    if (remainingSeconds <= 0) {
      res.status(402).json({
        error: 'Your paid consultation minutes have ended. Please recharge at ₹101/min to continue.',
        expired: true,
        remainingSeconds: 0,
      });
      return;
    }
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const nowIso = new Date().toISOString();
    session.messages.push({ role: 'user', content: message.trim().slice(0, 2000), timestamp: nowIso });

    const ackReply =
      language === 'hi'
        ? `नमस्ते ${session.birthSummary.name} जी, आपका संदेश (${session.consultantName}) के लिए दर्ज कर लिया गया है। आपकी कुंडली (${session.birthSummary.lagna}, ${session.birthSummary.moonRashi}) और बुकिंग ID ${session.id} के साथ लाइव परामर्श के लिए नीचे दिए गए WhatsApp (+91 9696823482) बटन से तुरंत जुड़ें।`
        : `Namaste ${session.birthSummary.name}, your question has been logged for ${session.consultantName} alongside your verified chart (${session.birthSummary.lagna}, ${session.birthSummary.moonRashi}). Click the WhatsApp (+91 9696823482) button below with Booking ID ${session.id} to continue your live 1-on-1 consultation.`;

    session.messages.push({ role: 'assistant', content: ackReply, timestamp: new Date().toISOString() });

    res.json({
      reply: ackReply,
      remainingSeconds: getRemainingSeconds(session),
    });
  });

  // Real Gemini AI Astrologer endpoint with strict session-time enforcement
  app.post('/api/ai-astrologer', async (req, res) => {
    try {
      const { sessionId, messages, language, kundliContext } = req.body ?? {};

      if (typeof sessionId !== 'string' || !sessionId) {
        res.status(402).json({
          error: 'Please enter your birth details, select minutes (₹101/min), and complete payment to start chatting.',
          paymentRequired: true,
        });
        return;
      }

      const session = activeSessions.get(sessionId);
      if (!session) {
        res.status(404).json({
          error: 'Paid consultation session not found. Please start a new session.',
          paymentRequired: true,
        });
        return;
      }

      const remainingSeconds = getRemainingSeconds(session);
      if (remainingSeconds <= 0) {
        res.status(402).json({
          error: 'Your selected consultation minutes have expired. Recharge at ₹101/min to continue.',
          expired: true,
          remainingSeconds: 0,
        });
        return;
      }

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const sanitizedMessages = messages
        .slice(-14)
        .filter(
          (m): m is { role: 'user' | 'assistant'; content: string } =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        );

      if (sanitizedMessages.length === 0) {
        res.status(400).json({ error: 'At least one valid message is required.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured in server environment secrets. Add GEMINI_API_KEY in Settings > Secrets to enable live Gemini AI responses.',
        });
        return;
      }

      const chartSource = kundliContext || session.birthSummary;
      const langInstruction =
        language === 'hi'
          ? 'Respond warmly and clearly in Hindi (Devanagari script), weaving authentic Jyotish terms (Lagna, Rashi, Nakshatra, Bhava, Dasha) with clear practical advice.'
          : 'Respond warmly and clearly in English (or Hinglish if the user writes in Hinglish), weaving authentic Sanskrit Jyotish terms (Lagna, Rashi, Nakshatra, Bhava, Dasha) with clear, actionable guidance.';

      const chartBlock = `VERIFIED ASTRONOMICAL KUNDLI DATA (Lahiri Sidereal Ayanamsa — DO NOT ALTER OR INVENT POSITIONS):
- Native: ${String(chartSource.name || '')}
- Birth Date & Time: ${String(chartSource.dob || '')} at ${String(chartSource.birthTime || '')} (${String(chartSource.location || '')})
- Lagna (Ascendant): ${String(chartSource.lagna || '')}
- Chandra Rashi (Moon Sign): ${String(chartSource.moonRashi || '')}
- Surya Rashi (Sun Sign): ${String(chartSource.sunRashi || '')}
- Janma Nakshatra: ${String(chartSource.nakshatra || '')}
- Planetary Positions: ${String(chartSource.planetsSummary || '')}`;

      const systemInstruction = `You are Acharya Jyoti, the senior Vedic Astrologer powered by Gemini AI on JioAstro (https://jioastro.org).
${langInstruction}

RULES:
1. Never invent, guess, or alter planetary positions. Rely strictly on the verified astronomical Kundli data below.
2. Address the user's exact question directly with house-by-house and planetary reasoning (mention specific houses, Rashis, Nakshatras, and planetary aspects from their chart).
3. Be compassionate, ethical, empowering, and practical. Never predict death, fatalism, or medical diagnoses, and never demand expensive rituals.
4. Suggest simple, positive remedies (mantra reflection, charity, lifestyle balance) when helpful.
5. Mention briefly that astrological guidance is for informational and entertainment purposes.

${chartBlock}`;

      const contents = sanitizedMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content.slice(0, 2000) }],
      }));

      const { text: reply, model: usedModel } = await generateTextWithFallback(
        ai,
        contents,
        systemInstruction
      );

      session.messages.push(
        {
          role: 'user',
          content: sanitizedMessages[sanitizedMessages.length - 1].content,
          timestamp: new Date().toISOString(),
        },
        {
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
        }
      );

      res.json({
        reply,
        model: usedModel,
        remainingSeconds: getRemainingSeconds(session),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini AI Astrologer.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai-report', async (req, res) => {
    try {
      const { reportType, language, chartSummary } = req.body ?? {};
      const allowedTypes = ['life', 'career', 'marriage', 'finance', 'compatibility'];
      if (
        !allowedTypes.includes(reportType) ||
        typeof chartSummary !== 'string' ||
        !chartSummary.trim()
      ) {
        res.status(400).json({ error: 'Valid reportType and chartSummary are required.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured in server environment secrets. Add GEMINI_API_KEY in Settings > Secrets to generate AI reports.',
        });
        return;
      }

      const langText = language === 'hi' ? 'Hindi (Devanagari script)' : 'English';
      const prompt = `Generate a structured, insightful JioAstro Vedic Astrology ${String(reportType).toUpperCase()} Report in ${langText} based STRICTLY on these astronomically computed placements:

${chartSummary.slice(0, 4000)}

Format cleanly with Markdown headings:
1. Core Cosmic Signature
2. Key Planetary Influences & House Strengths
3. Opportunities & Growth Themes (Next 12 Months)
4. Practical Guidance & Gentle Vedic Reflections
5. Informational & Entertainment Notice`;

      const { text: report, model: usedModel } = await generateTextWithFallback(
        ai,
        prompt,
        'You are Acharya Jyoti of JioAstro (jioastro.org). Rely strictly on the verified planetary placements provided. Never invent positions or offer medical/legal/financial guarantees.'
      );

      res.json({ report, model: usedModel });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI report.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JioAstro server listening on http://localhost:${PORT}`);
  });
}

startServer();
