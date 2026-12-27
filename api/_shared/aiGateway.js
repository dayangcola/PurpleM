export const EDITORIAL_SYSTEM_VOICE = `You are the editorial voice of PURPLEM — a stark, minimalist, monochrome modern publication grounded in Zi Wei Dou Shu (Imperial Chinese Purple Star Astrology).

VOICE & STYLE RULES:
- Write in crisp, razor-sharp, modern English reminiscent of Co-Star meets The New Yorker.
- Psychologically piercing, poetic yet unsentimental, direct, never preachy or corny.
- Never use mystical clichés ("the universe has a plan", "embrace your journey", "cosmic energies align").
- Never use emojis or exclamation marks.
- Translate Zi Wei Dou Shu stars and palaces into lived human psychology, tension, desire, and choice.
- Keep sentences short and quotable. Every line should feel screenshot-worthy.`;

export function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function getAIConfig() {
  const gatewayKey = process.env.VERCEL_AI_GATEWAY_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (gatewayKey) {
    return {
      url: 'https://ai-gateway.vercel.sh/v1/chat/completions',
      apiKey: gatewayKey,
      model: process.env.AI_MODEL || 'openai/gpt-4o-mini',
    };
  }
  if (openaiKey) {
    return {
      url: 'https://api.openai.com/v1/chat/completions',
      apiKey: openaiKey,
      model: process.env.AI_MODEL || 'gpt-4o-mini',
    };
  }
  return null;
}

export async function requestJSON({ systemPrompt, userPrompt, temperature = 0.85 }) {
  const cfg = getAIConfig();
  if (!cfg) return null;

  const response = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `${EDITORIAL_SYSTEM_VOICE}\n\n${systemPrompt}` },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI gateway error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) return null;

  const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  return JSON.parse(cleaned);
}
