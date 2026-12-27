import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { PalaceData, ZiWeiChart } from '@shared/ziwei/engine.js';
import { fetchPalaceInsight } from '@/lib/api';
import type { PalaceInsight } from '@/lib/storage';

interface ChartTabProps {
  chart: ZiWeiChart;
}

type ViewMode = 'editorial' | 'grid' | 'chapters';

// Traditional 4x4 Zi Wei palace coordinates by earthly branch
const BRANCH_GRID_POS: Record<string, [number, number]> = {
  巳: [0, 0], 午: [0, 1], 未: [0, 2], 申: [0, 3],
  辰: [1, 0], 酉: [1, 3],
  卯: [2, 0], 戌: [2, 3],
  寅: [3, 0], 丑: [3, 1], 子: [3, 2], 亥: [3, 3],
};

export function ChartTab({ chart }: ChartTabProps) {
  const [mode, setMode] = useState<ViewMode>('editorial');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(
    chart.palaces.find((p) => p.isSoulPalace)?.index ?? 0
  );
  const [palaceInsights, setPalaceInsights] = useState<Record<number, PalaceInsight>>({});
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);

  const orderedPalaces = [...chart.palaces].sort((a, b) => Number(a.num) - Number(b.num));

  const handleAnalyzePalace = async (palace: PalaceData) => {
    if (palaceInsights[palace.index]) return;
    setLoadingIndex(palace.index);
    try {
      const detail = `${palace.enName} (${palace.zhName}) — Major Stars: ${
        palace.majorStars.map((s) => `${s.en} (${s.archetype}${s.mutagen ? `, ${s.mutagen.label}` : ''})`).join(', ') || 'Empty Palace'
      }; Minor Stars: ${palace.minorStars.map((s) => s.zh).join(', ') || 'None'}`;
      const res = await fetchPalaceInsight(chart, palace.enName, detail);
      setPalaceInsights((prev) => ({ ...prev, [palace.index]: res }));
    } finally {
      setLoadingIndex(null);
    }
  };

  return (
    <div className="px-5 pb-28 pt-safe animate-fade-up">
      <header className="border-b hairline py-4">
        <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
          NATAL BLUEPRINT · {chart.meta.solarDate}
        </p>
        <h1 className="font-editorial mt-0.5 text-[32px] leading-none">Your Chart</h1>
      </header>

      {/* Big Three Editorial Strip */}
      <section className="grid grid-cols-3 divide-x divide-[var(--ink-border)] border-b hairline py-5">
        <div className="pr-3">
          <p className="font-mono-meta text-[8px] text-[var(--paper-muted)]">CORE SELF</p>
          <p className="font-editorial mt-1.5 text-[21px] leading-tight">
            {chart.bigThree.coreArchetype}
          </p>
          <p className="font-mono-meta mt-1 text-[8px] text-[var(--paper-faint)]">
            {chart.bigThree.coreStarEn}
          </p>
        </div>
        <div className="px-3">
          <p className="font-mono-meta text-[8px] text-[var(--paper-muted)]">HIDDEN DRIVE</p>
          <p className="font-editorial mt-1.5 text-[21px] leading-tight">
            {chart.bigThree.bodyPalaceEn}
          </p>
          <p className="font-mono-meta mt-1 text-[8px] text-[var(--paper-faint)]">BODY PALACE</p>
        </div>
        <div className="pl-3">
          <p className="font-mono-meta text-[8px] text-[var(--paper-muted)]">ELEMENT</p>
          <p className="font-editorial mt-1.5 text-[21px] leading-tight">
            {chart.bigThree.elementEn}
          </p>
          <p className="font-mono-meta mt-1 text-[8px] text-[var(--paper-faint)]">
            {chart.meta.zodiac}
          </p>
        </div>
      </section>

      {/* Mode Switcher */}
      <div className="my-5 grid grid-cols-3 border hairline">
        {(
          [
            ['editorial', '12 PALACES'],
            ['grid', 'CLASSIC GRID'],
            ['chapters', '10Y CHAPTERS'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`py-2.5 font-mono-meta text-[9px] transition ${
              mode === id
                ? 'bg-[var(--paper)] font-medium text-[var(--ink-bg)]'
                : 'text-[var(--paper-muted)] hover:text-[var(--paper)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mode 1: Editorial 12 Palaces List */}
      {mode === 'editorial' && (
        <div className="divide-y divide-[var(--ink-border)] border-y hairline">
          {orderedPalaces.map((palace) => {
            const isOpen = expandedIndex === palace.index;
            const insight = palaceInsights[palace.index];
            return (
              <div key={palace.index} className="py-4">
                <button
                  onClick={() => setExpandedIndex(isOpen ? null : palace.index)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-meta text-[9px] text-[var(--paper-faint)]">
                        {palace.num}
                      </span>
                      <span className="font-editorial text-[26px] leading-none text-[var(--paper)]">
                        {palace.enName}
                      </span>
                      {palace.isSoulPalace && (
                        <span className="border hairline px-1.5 py-0.5 font-mono-meta text-[8px]">
                          LIFE
                        </span>
                      )}
                      {palace.isBodyPalace && (
                        <span className="border hairline px-1.5 py-0.5 font-mono-meta text-[8px]">
                          BODY
                        </span>
                      )}
                    </div>
                    <p className="font-mono-meta mt-1.5 text-[9px] text-[var(--paper-muted)]">
                      {palace.majorStars.length > 0
                        ? palace.majorStars.map((s) => `${s.en} (${s.archetype})`).join(' · ')
                        : 'EMPTY PALACE · BORROWS OPPOSITE'}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[var(--paper-muted)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--paper-faint)]" />
                  )}
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-4 border-l border-white/20 pl-4 animate-fade-up">
                    <p className="text-[13px] leading-relaxed text-[var(--paper-muted)]">
                      {palace.domain}
                    </p>

                    {palace.majorStars.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {palace.majorStars.map((star, idx) => (
                          <span
                            key={idx}
                            className="border hairline-strong px-2 py-1 font-mono-meta text-[9px] text-[var(--paper)]"
                          >
                            {star.en} · {star.zh}
                            {star.mutagen ? ` · ${star.mutagen.label.toUpperCase()}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {insight ? (
                      <div className="ink-card p-4">
                        <p className="font-editorial text-[22px] leading-snug text-[var(--paper)]">
                          “{insight.headline}”
                        </p>
                        <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--paper-muted)]">
                          {insight.body}
                        </p>
                        <p className="font-mono-meta mt-3 border-t hairline pt-2.5 text-[9px] text-[var(--paper)]">
                          TAKEAWAY · {insight.keyLesson}
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAnalyzePalace(palace)}
                        disabled={loadingIndex === palace.index}
                        className="flex items-center gap-1.5 border hairline-strong px-3.5 py-2 font-mono-meta text-[9px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)] disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3" />
                        {loadingIndex === palace.index ? 'DECODING...' : 'DECODE THIS PALACE'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Mode 2: Monochrome Minimalist 4x4 Traditional Grid */}
      {mode === 'grid' && (
        <div className="grid grid-cols-4 border-l border-t hairline">
          {Array.from({ length: 16 }).map((_, cellIdx) => {
            const row = Math.floor(cellIdx / 4);
            const col = cellIdx % 4;

            // Center 2x2 meta cell
            if (row === 1 && col === 1) {
              return (
                <div
                  key="center"
                  className="col-span-2 row-span-2 flex flex-col items-center justify-center border-b border-r hairline bg-[var(--ink-surface)] p-3 text-center"
                >
                  <span className="font-mono-meta text-[8px] text-[var(--paper-faint)]">
                    IMPERIAL CHART
                  </span>
                  <p className="font-editorial mt-1 text-[24px] leading-none">
                    {chart.profile.name}
                  </p>
                  <p className="font-mono-meta mt-2 text-[8px] text-[var(--paper-muted)]">
                    {chart.meta.fiveElementsEn}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--paper-faint)]">
                    {chart.meta.lunarDate}
                  </p>
                </div>
              );
            }
            if ((row === 1 && col === 2) || (row === 2 && col === 1) || (row === 2 && col === 2)) {
              return null;
            }

            const palace = chart.palaces.find((p) => {
              const pos = BRANCH_GRID_POS[p.earthlyBranch];
              return pos && pos[0] === row && pos[1] === col;
            });

            if (!palace) {
              return <div key={cellIdx} className="min-h-[96px] border-b border-r hairline" />;
            }

            return (
              <button
                key={palace.index}
                onClick={() => {
                  setExpandedIndex(palace.index);
                  setMode('editorial');
                }}
                className={`flex min-h-[104px] flex-col justify-between border-b border-r hairline p-2 text-left transition hover:bg-white/5 ${
                  palace.isSoulPalace ? 'bg-white/[0.06]' : ''
                }`}
              >
                <div className="space-y-0.5">
                  {palace.majorStars.length > 0 ? (
                    palace.majorStars.map((s, i) => (
                      <p key={i} className="text-[10px] font-medium leading-tight text-[var(--paper)]">
                        {s.en}
                        {s.mutagen ? (
                          <span className="ml-0.5 text-[8px] text-[var(--paper-muted)]">
                            [{s.mutagen.en}]
                          </span>
                        ) : null}
                      </p>
                    ))
                  ) : (
                    <p className="text-[9px] text-[var(--paper-faint)]">—</p>
                  )}
                </div>

                <div className="mt-2 border-t border-white/10 pt-1">
                  <p className="font-mono-meta text-[8px] text-[var(--paper)]">{palace.enName}</p>
                  <p className="font-mono-meta text-[7px] text-[var(--paper-faint)]">
                    {palace.enBranch} · {palace.decadal?.range?.join('-')}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 3: 10-Year Chapters Timeline */}
      {mode === 'chapters' && (
        <div className="space-y-3">
          <p className="text-[13px] leading-relaxed text-[var(--paper-muted)]">
            Zi Wei Dou Shu divides life into ten-year arcs. Each decade shifts your center of
            gravity to a new palace.
          </p>
          <div className="divide-y divide-[var(--ink-border)] border-y hairline">
            {chart.chapters.map((chapter, idx) => (
              <div
                key={idx}
                className={`py-4 ${chapter.isCurrent ? 'bg-white/[0.04] px-3 -mx-3' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
                    AGES {chapter.startAge}–{chapter.endAge}
                  </span>
                  {chapter.isCurrent && (
                    <span className="paper-card px-2 py-0.5 font-mono-meta text-[8px] font-medium">
                      CURRENT ARC
                    </span>
                  )}
                </div>
                <p className="font-editorial mt-1.5 text-[24px] leading-none text-[var(--paper)]">
                  {chapter.palaceEn}
                </p>
                <p className="font-mono-meta mt-1.5 text-[9px] text-[var(--paper-faint)]">
                  {chapter.stars.length > 0 ? chapter.stars.join(' · ') : 'ADAPTIVE CHAPTER'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
