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
  paymentMethod: 'upi' | 'card' | 'wallet';
  paymentRef: string;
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

const activeSessions = new Map<string, ServerConsultationSession>();

function getRemainingSeconds(session: ServerConsultationSession): number {
  return Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000));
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
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const geminiConfigured = Boolean(getGeminiClient());
    const supabaseConfigured = Boolean(
      process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY
    );
    res.json({
      ok: true,
      brand: 'JioAstro',
      domain: 'https://jioastro.org',
      geminiConfigured,
      supabaseConfigured,
      ratePerMinInr: RATE_PER_MIN_INR,
      whatsappRechargeNumber: '919696823482',
      model: MODEL_NAME,
    });
  });

  // Create a paid timed consultation session (₹101/min strictly computed on server)
  app.post('/api/sessions/create', (req, res) => {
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

    if (!birthSummary || typeof birthSummary.name !== 'string' || !birthSummary.name.trim()) {
      res.status(400).json({ error: 'Complete birth details are required before payment.' });
      return;
    }

    const allowedMethods = ['upi', 'card', 'wallet'];
    const method = allowedMethods.includes(paymentMethod) ? paymentMethod : 'upi';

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
      birthSummary: {
        name: String(birthSummary.name).slice(0, 120),
        dob: String(birthSummary.dob || ''),
        birthTime: String(birthSummary.birthTime || ''),
        location: String(birthSummary.location || ''),
        lagna: String(birthSummary.lagna || ''),
        moonRashi: String(birthSummary.moonRashi || ''),
        sunRashi: String(birthSummary.sunRashi || ''),
        nakshatra: String(birthSummary.nakshatra || ''),
        planetsSummary: String(birthSummary.planetsSummary || ''),
      },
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
