import { requestJSON, setCorsHeaders } from './_shared/aiGateway.js';

function buildFallbackBond(personA, personB, baseline) {
  return {
    archetype: baseline?.archetype || 'Magnetic Friction',
    verdict: `${personA.name} brings deliberate gravity; ${personB.name} shifts the temperature of every room. Neither of you forgets the other easily.`,
    scores: baseline?.scores || { chemistry: 84, communication: 76, ambition: 81, tension: 68 },
    whereYouClick: [
      'You read each other’s silences accurately without needing constant reassurance.',
      'Both of you respect competence and private loyalty over loud gestures.',
      'Shared curiosity turns ordinary nights into three-hour conversations.',
    ],
    whereYouClash: [
      'Pride enters the room before vulnerability does when either of you feels misread.',
      'One of you wants an immediate decision while the other needs distance to think.',
    ],
    advice: 'Name what you actually want five minutes earlier than feels comfortable.',
    source: 'fallback',
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { personA, personB, baseline } = req.body || {};
  if (!personA?.chartSummary || !personB?.chartSummary) {
    return res.status(400).json({ error: 'Both chart summaries are required' });
  }

  try {
    const ai = await requestJSON({
      systemPrompt: `You are analyzing Zi Wei Dou Shu synastry (compatibility) between two people.
Return STRICT JSON only:
{
  "archetype": "2-3 word editorial relationship label (e.g. 'Magnetic Friction', 'Velvet & Steel')",
  "verdict": "2 crisp sentences capturing the core emotional & karmic dynamic (max 36 words)",
  "scores": { "chemistry": 0-100, "communication": 0-100, "ambition": 0-100, "tension": 0-100 },
  "whereYouClick": ["3 concise, razor-sharp insights (max 16 words each)"],
  "whereYouClash": ["2 honest, unsentimental friction points (max 16 words each)"],
  "advice": "1 sharp closing rule for this bond (max 16 words)"
}`,
      userPrompt: `Person A (${personA.name}):\n${personA.chartSummary}\n\nPerson B (${personB.name}):\n${personB.chartSummary}\n\nBaseline Signals: ${JSON.stringify(baseline || {})}`,
    });

    if (ai && ai.archetype && ai.verdict) {
      return res.status(200).json({ ...ai, source: 'ai' });
    }
    return res.status(200).json(buildFallbackBond(personA, personB, baseline));
  } catch (error) {
    console.error('bond api fallback:', error.message);
    return res.status(200).json(buildFallbackBond(personA, personB, baseline));
  }
}
