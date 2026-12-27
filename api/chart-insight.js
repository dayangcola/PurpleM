import { requestJSON, setCorsHeaders } from './_shared/aiGateway.js';

function buildFallbackInsight(mode, palaceName, coreArchetype) {
  if (mode === 'palace') {
    return {
      title: `${palaceName || 'Palace'} — Unfiltered`,
      headline: 'What you call coincidence here is actually a recurring pattern.',
      body: 'The stars seated in this house reveal where you hold the highest quiet expectations—and where you tend to over-correct when things feel uncertain.',
      keyLesson: 'Stop negotiating with standards you already outgrew.',
      source: 'fallback',
    };
  }

  return {
    title: coreArchetype || 'The Sovereign',
    truths: [
      {
        label: 'CORE PATTERN',
        text: 'You appear composed long after your mind has already moved three steps ahead.',
      },
      {
        label: 'HIDDEN TENSION',
        text: 'You want to be understood effortlessly, yet you rarely hand anyone the full map.',
      },
      {
        label: 'TURNING POINT',
        text: 'Your best chapters begin the moment you stop waiting for permission to leave stagnant rooms.',
      },
    ],
    source: 'fallback',
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { mode = 'onboarding', chartSummary = '', palaceName = '', palaceDetail = '', coreArchetype = '' } = req.body || {};

  try {
    if (mode === 'palace') {
      const ai = await requestJSON({
        systemPrompt: `Analyze one specific Zi Wei Dou Shu palace for this user. Return STRICT JSON only:
{
  "title": "Short editorial title",
  "headline": "One sharp 1-sentence thesis (max 16 words)",
  "body": "2-3 piercing sentences translating the stars in this palace into modern psychology (max 65 words)",
  "keyLesson": "1 memorable closing takeaway (max 14 words)"
}`,
        userPrompt: `Palace: ${palaceName}\nPalace Detail: ${palaceDetail}\n\nFull Chart Context:\n${chartSummary}`,
      });
      if (ai && ai.headline && ai.body) {
        return res.status(200).json({ ...ai, source: 'ai' });
      }
      return res.status(200).json(buildFallbackInsight(mode, palaceName, coreArchetype));
    }

    const ai = await requestJSON({
      systemPrompt: `Generate 3 uncanny, psychologically piercing "Aha Moment" truths for a user seeing their Zi Wei Dou Shu chart for the first time.
Return STRICT JSON only:
{
  "title": "Archetype subtitle (2-4 words)",
  "truths": [
    { "label": "CORE PATTERN", "text": "max 20 words" },
    { "label": "HIDDEN TENSION", "text": "max 20 words" },
    { "label": "TURNING POINT", "text": "max 20 words" }
  ]
}`,
      userPrompt: `Core Archetype: ${coreArchetype}\n\nZi Wei Chart:\n${chartSummary}`,
    });

    if (ai && Array.isArray(ai.truths) && ai.truths.length > 0) {
      return res.status(200).json({ ...ai, source: 'ai' });
    }
    return res.status(200).json(buildFallbackInsight(mode, palaceName, coreArchetype));
  } catch (error) {
    console.error('chart-insight fallback:', error.message);
    return res.status(200).json(buildFallbackInsight(mode, palaceName, coreArchetype));
  }
}
