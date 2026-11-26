interface CfEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

export const onRequestGet = async (context: { env: CfEnv }) => {
  return new Response(
    JSON.stringify({
      ok: true,
      brand: 'JioAstro',
      domain: 'https://jioastro.org',
      geminiConfigured: Boolean(context.env.GEMINI_API_KEY),
      model: context.env.GEMINI_MODEL || 'gemini-4-hydrogen',
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    }
  );
};
