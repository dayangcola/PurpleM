import type { BondBaseline, ZiWeiChart } from '@shared/ziwei/engine.js';
import type { BondReading, DailyReading, OnboardingInsight, PalaceInsight } from './storage';

export async function fetchDailyReading(chart: ZiWeiChart, date: string): Promise<DailyReading> {
  const res = await fetch('/api/daily', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      date,
      coreArchetype: chart.bigThree.coreArchetype,
      chartSummary: chart.aiSummary,
    }),
  });
  if (!res.ok) throw new Error('Failed to load daily reading');
  return res.json();
}

export async function fetchBondReading(
  chartA: ZiWeiChart,
  chartB: ZiWeiChart,
  baseline: BondBaseline
): Promise<BondReading> {
  const res = await fetch('/api/bond', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      personA: { name: chartA.profile.name, chartSummary: chartA.aiSummary },
      personB: { name: chartB.profile.name, chartSummary: chartB.aiSummary },
      baseline,
    }),
  });
  if (!res.ok) throw new Error('Failed to load bond analysis');
  return res.json();
}

export async function fetchOnboardingInsight(chart: ZiWeiChart): Promise<OnboardingInsight> {
  const res = await fetch('/api/chart-insight', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'onboarding',
      coreArchetype: chart.bigThree.coreArchetype,
      chartSummary: chart.aiSummary,
    }),
  });
  if (!res.ok) throw new Error('Failed to load insight');
  return res.json();
}

export async function fetchPalaceInsight(
  chart: ZiWeiChart,
  palaceName: string,
  palaceDetail: string
): Promise<PalaceInsight> {
  const res = await fetch('/api/chart-insight', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'palace',
      palaceName,
      palaceDetail,
      chartSummary: chart.aiSummary,
    }),
  });
  if (!res.ok) throw new Error('Failed to load palace insight');
  return res.json();
}

export async function streamAskOracle(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  chart: ZiWeiChart,
  onChunk: (chunk: string) => void
): Promise<void> {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history,
      chartSummary: chart.aiSummary,
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error('Oracle connection failed');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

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
      try {
        const parsed = JSON.parse(payload);
        if (parsed.type === 'chunk' && parsed.content) {
          onChunk(parsed.content);
        }
      } catch {
        // ignore malformed chunk
      }
    }
  }
}
