interface CfEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface ReportRequestBody {
  reportType: 'life' | 'career' | 'marriage' | 'finance' | 'compatibility';
  language: 'en' | 'hi';
  chartSummary: string;
}

export const onRequestPost = async (context: { request: Request; env: CfEnv }) => {
  try {
    const body = (await context.request.json()) as ReportRequestBody;
    if (!body?.chartSummary || !body?.reportType) {
      return new Response(JSON.stringify({ error: 'Missing reportType or chartSummary.' }), {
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
    const langText = body.language === 'hi' ? 'Hindi (Devanagari)' : 'English';
    const prompt = `Generate a structured JioAstro Vedic Astrology ${body.reportType.toUpperCase()} Report in ${langText} based STRICTLY on these astronomically computed placements:

${body.chartSummary.slice(0, 4000)}

Format cleanly with Markdown headings:
1. Core Cosmic Signature
2. Key Planetary Influences & House Strengths
3. Opportunities & Growth Themes (Next 12 Months)
4. Practical Guidance & Gentle Vedic Reflections
5. Informational & Entertainment Notice`;

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': context.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!resp.ok) {
      throw new Error(`Gemini API HTTP ${resp.status}`);
    }

    const data = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const report = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    if (!report) {
      throw new Error('Empty report from Gemini API.');
    }

    return new Response(JSON.stringify({ report, model }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Report generation failed.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
