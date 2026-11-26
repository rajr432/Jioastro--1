interface CfEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface ChatRequestBody {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  language: 'en' | 'hi';
  kundliContext?: {
    name: string;
    dob: string;
    birthTime: string;
    location: string;
    lagna: string;
    moonRashi: string;
    sunRashi: string;
    nakshatra: string;
    planetsSummary: string;
  } | null;
}

export const onRequestPost = async (context: { request: Request; env: CfEnv }) => {
  try {
    const body = (await context.request.json()) as ChatRequestBody;
    if (!body?.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages array is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!context.env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured in Cloudflare Pages environment secrets.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const model = context.env.GEMINI_MODEL || 'gemini-4-hydrogen';
    const langInstruction =
      body.language === 'hi'
        ? 'Respond warmly and clearly in Hindi (Devanagari script), weaving authentic Jyotish terms with accessible guidance.'
        : 'Respond warmly and clearly in English, weaving authentic Sanskrit Jyotish terms (Lagna, Rashi, Nakshatra, Bhava, Dasha) with practical, grounded guidance.';

    const chartBlock = body.kundliContext
      ? `VERIFIED ASTRONOMICAL KUNDLI DATA (Lahiri Sidereal Ayanamsa — DO NOT ALTER OR INVENT POSITIONS):
- Native: ${body.kundliContext.name}
- Birth Date & Time: ${body.kundliContext.dob} at ${body.kundliContext.birthTime} (${body.kundliContext.location})
- Lagna (Ascendant): ${body.kundliContext.lagna}
- Chandra Rashi (Moon Sign): ${body.kundliContext.moonRashi}
- Surya Rashi (Sun Sign): ${body.kundliContext.sunRashi}
- Janma Nakshatra: ${body.kundliContext.nakshatra}
- Planetary Positions: ${body.kundliContext.planetsSummary}`
      : 'No birth chart attached.';

    const systemInstruction = `You are Acharya Jyoti, the AI Vedic Astrologer for JioAstro (https://jioastro.org).
${langInstruction}
Never invent planetary positions. Rely strictly on the verified data below. Include a gentle reminder that astrology is for informational and entertainment purposes.

${chartBlock}`;

    const contents = body.messages.slice(-12).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 2000) }],
    }));

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': context.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
        }),
      }
    );

    if (!resp.ok) {
      throw new Error(`Gemini API HTTP ${resp.status}`);
    }

    const data = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    if (!reply) {
      throw new Error('Empty response from Gemini API.');
    }

    return new Response(JSON.stringify({ reply, model }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Failed to reach AI Astrologer service.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
