import { requestJSON, setCorsHeaders } from './_shared/aiGateway.js';

function buildFallbackDaily(chartSummary, coreArchetype, date) {
  return {
    date,
    headline: 'Stop rehearsing conversations that have not happened yet.',
    subline: `Your ${coreArchetype || 'chart'} wants certainty today, but clarity only arrives after the first honest move.`,
    dos: [
      'Leave one message unanswered until you actually know what you want',
      'Finish the quiet task you have been avoiding since Tuesday',
      'Notice who makes your shoulders drop when they walk in',
    ],
    donts: [
      'Over-explain a boundary that only needs one sentence',
      'Confuse urgency with importance',
      'Perform composure when you are already exhausted',
    ],
    areas: [
      { key: 'Self', status: 'Sharp', note: 'Your instincts are faster than your excuses today.' },
      { key: 'Love', status: 'Magnetic', note: 'Say the quiet part once instead of hinting three times.' },
      { key: 'Work', status: 'Focused', note: 'Cut one unnecessary obligation before noon.' },
      { key: 'Money', status: 'Deliberate', note: 'Pay for time, not for temporary distraction.' },
      { key: 'Mind', status: 'Restless', note: 'Step away from noise; your best decision arrives in silence.' },
    ],
    source: 'fallback',
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { chartSummary = '', coreArchetype = '', date = new Date().toISOString().slice(0, 10) } = req.body || {};

  try {
    const ai = await requestJSON({
      systemPrompt: `Return STRICT JSON only with keys:
{
  "headline": "One stark, quotable sentence (max 14 words) for today",
  "subline": "One sharp 1-sentence psychological observation tying their Zi Wei chart to today (max 24 words)",
  "dos": ["3 short, concrete modern actions (max 10 words each)"],
  "donts": ["3 short, sharp modern warnings (max 10 words each)"],
  "areas": [
    { "key": "Self", "status": "1 word", "note": "max 14 words" },
    { "key": "Love", "status": "1 word", "note": "max 14 words" },
    { "key": "Work", "status": "1 word", "note": "max 14 words" },
    { "key": "Money", "status": "1 word", "note": "max 14 words" },
    { "key": "Mind", "status": "1 word", "note": "max 14 words" }
  ]
}`,
      userPrompt: `Date: ${date}\nCore Archetype: ${coreArchetype}\n\nZi Wei Chart:\n${chartSummary}`,
    });

    if (ai && ai.headline && Array.isArray(ai.dos) && Array.isArray(ai.donts)) {
      return res.status(200).json({ ...ai, date, source: 'ai' });
    }
    return res.status(200).json(buildFallbackDaily(chartSummary, coreArchetype, date));
  } catch (error) {
    console.error('daily api fallback:', error.message);
    return res.status(200).json(buildFallbackDaily(chartSummary, coreArchetype, date));
  }
}
