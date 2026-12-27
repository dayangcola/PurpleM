import { EDITORIAL_SYSTEM_VOICE, getAIConfig, setCorsHeaders } from './_shared/aiGateway.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { question = '', history = [], chartSummary = '' } = req.body || {};
  if (!question.trim()) {
    return res.status(400).json({ error: 'Question is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  const sendEvent = (obj) => {
    res.write(`data: ${JSON.stringify(obj)}\n\n`);
  };

  const cfg = getAIConfig();
  if (!cfg) {
    sendEvent({
      type: 'chunk',
      content:
        'Your chart points to a clean truth here: stop asking for external certainty before you commit to your own standard.\n\nNotice what drains you versus what sharpens you—the pattern in your Life and Inner World palaces already gave you the answer weeks ago.',
    });
    sendEvent({ type: 'done' });
    return res.end();
  }

  const messages = [
    {
      role: 'system',
      content: `${EDITORIAL_SYSTEM_VOICE}

You are answering a personal question using the user's real Zi Wei Dou Shu natal chart below.
Rules:
- Ground your answer in 1-2 specific palaces or stars from their chart, translated naturally into modern English.
- Keep it concise (2-3 tight paragraphs, under 160 words).
- End with one razor-sharp question or concrete next move.

USER ZI WEI CHART:
${chartSummary}`,
    },
    ...history.slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || ''),
    })),
    { role: 'user', content: question },
  ];

  try {
    const upstream = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.8,
        max_tokens: 500,
        stream: true,
        messages,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      throw new Error(`Upstream failed: ${upstream.status}`);
    }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let streamed = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            streamed = true;
            sendEvent({ type: 'chunk', content: delta });
          }
        } catch {
          // ignore partial JSON chunks
        }
      }
    }

    if (!streamed) {
      // Automatic non-streaming fallback
      const fallbackRes = await fetch(cfg.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.8,
          max_tokens: 500,
          stream: false,
          messages,
        }),
      });
      if (fallbackRes.ok) {
        const data = await fallbackRes.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) sendEvent({ type: 'chunk', content: text });
      }
    }

    sendEvent({ type: 'done' });
    res.end();
  } catch (error) {
    console.error('ask api error:', error.message);
    sendEvent({
      type: 'chunk',
      content:
        'The signal dropped for a moment, so here is the distilled read: trust the first boundary that came to mind before you tried to talk yourself out of it.',
    });
    sendEvent({ type: 'done' });
    res.end();
  }
}
