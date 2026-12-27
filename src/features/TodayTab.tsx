import { useEffect, useState } from 'react';
import { Share2, Link2, Check, RefreshCw } from 'lucide-react';
import type { ZiWeiChart } from '@shared/ziwei/engine.js';
import { fetchDailyReading } from '@/lib/api';
import { loadCachedDaily, saveCachedDaily, type DailyReading } from '@/lib/storage';
import { buildInviteUrl } from '@/lib/ziwei';
import { ShareCardModal } from '@/components/ShareCardModal';

interface TodayTabProps {
  chart: ZiWeiChart;
  onOpenProfile: () => void;
}

export function TodayTab({ chart, onOpenProfile }: TodayTabProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const displayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const cacheKey = `${todayStr}_${chart.profile.birthDate}_${chart.profile.birthHour}_${chart.profile.gender}`;
  const [reading, setReading] = useState<DailyReading | null>(() => loadCachedDaily(cacheKey));
  const [loading, setLoading] = useState(!reading);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadReading = async (force = false) => {
    if (!force) {
      const cached = loadCachedDaily(cacheKey);
      if (cached) {
        setReading(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    try {
      const data = await fetchDailyReading(chart, todayStr);
      setReading(data);
      saveCachedDaily(cacheKey, data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  const handleCopyInvite = async () => {
    const url = buildInviteUrl(chart.profile);
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="px-5 pb-28 pt-safe animate-fade-up">
      {/* Editorial Top Bar */}
      <header className="flex items-center justify-between border-b hairline py-4">
        <button onClick={onOpenProfile} className="text-left">
          <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">{displayDate}</p>
          <p className="mt-0.5 text-[13px] font-medium tracking-wide text-[var(--paper)]">
            {chart.profile.name} · {chart.bigThree.coreArchetype}
          </p>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadReading(true)}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center border hairline text-[var(--paper-muted)] transition hover:border-[var(--paper)] hover:text-[var(--paper)]"
            aria-label="Refresh reading"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShareOpen(true)}
            className="flex items-center gap-1.5 border hairline-strong px-3 py-1.5 font-mono-meta text-[10px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
          >
            <Share2 className="h-3 w-3" />
            SHARE
          </button>
        </div>
      </header>

      {/* Hero Headline */}
      <section className="border-b hairline py-9">
        <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
          TODAY’S TRANSMISSION · {chart.bigThree.coreStarEn}
        </p>

        {loading && !reading ? (
          <div className="mt-5 space-y-3">
            <div className="h-9 w-11/12 animate-pulse bg-white/10" />
            <div className="h-9 w-4/5 animate-pulse bg-white/10" />
            <div className="mt-4 h-4 w-full animate-pulse bg-white/5" />
          </div>
        ) : (
          <>
            <h1 className="font-editorial mt-4 text-[42px] leading-[1.03] text-[var(--paper)]">
              {reading?.headline}
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-[var(--paper-muted)]">
              {reading?.subline}
            </p>
          </>
        )}
      </section>

      {/* Co-Star Signature DO / DON'T Paper Card */}
      <section className="paper-card my-7 p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="font-mono-meta border-b border-black/15 pb-2 text-[10px] font-medium text-black">
              DO TODAY
            </p>
            <ul className="mt-3.5 space-y-3">
              {(reading?.dos || ['—', '—', '—']).map((item, idx) => (
                <li key={idx} className="flex gap-2.5 text-[13px] leading-snug text-black/85">
                  <span className="font-mono-meta text-[10px] text-black/45">0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-black/15 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="font-mono-meta border-b border-black/15 pb-2 text-[10px] font-medium text-black">
              DON’T TODAY
            </p>
            <ul className="mt-3.5 space-y-3">
              {(reading?.donts || ['—', '—', '—']).map((item, idx) => (
                <li key={idx} className="flex gap-2.5 text-[13px] leading-snug text-black/85">
                  <span className="font-mono-meta text-[10px] text-black/45">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Five-Area Pulse */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
            FIVE-DOMAIN PULSE
          </span>
          <span className="font-mono-meta text-[9px] text-[var(--paper-faint)]">
            {chart.meta.fiveElementsEn}
          </span>
        </div>

        <div className="divide-y divide-[var(--ink-border)] border-y hairline">
          {(reading?.areas || []).map((area) => (
            <div key={area.key} className="py-4">
              <div className="flex items-baseline justify-between">
                <span className="font-editorial text-[24px] leading-none text-[var(--paper)]">
                  {area.key}
                </span>
                <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
                  {area.status}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--paper-muted)]">
                {area.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Viral Bond Invite Banner */}
      <section className="mt-8 border hairline-strong p-5">
        <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
          SOCIAL SYNASTRY
        </p>
        <p className="font-editorial mt-2 text-[26px] leading-tight text-[var(--paper)]">
          See where you click—and where you clash—with someone.
        </p>
        <button
          onClick={handleCopyInvite}
          className="mt-4 flex w-full items-center justify-center gap-2 border hairline-strong py-3 font-mono-meta text-[10px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
          {copiedLink ? 'INVITE LINK COPIED' : 'COPY MY BOND INVITE LINK'}
        </button>
      </section>

      {/* Share Story Modal */}
      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="DAILY STORY CARD"
        filename={`purplem-today-${todayStr}`}
      >
        <div>
          <p className="font-mono-meta text-[9px] text-white/50">
            {displayDate} · {chart.bigThree.coreArchetype}
          </p>
          <p className="font-editorial mt-4 text-[34px] leading-[1.06] text-[#f4f3ee]">
            “{reading?.headline}”
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="font-mono-meta text-[9px] text-white/50">DO</p>
              <p className="mt-1.5 text-[11px] leading-snug text-white/85">{reading?.dos?.[0]}</p>
            </div>
            <div>
              <p className="font-mono-meta text-[9px] text-white/50">DON’T</p>
              <p className="mt-1.5 text-[11px] leading-snug text-white/85">{reading?.donts?.[0]}</p>
            </div>
          </div>
        </div>
      </ShareCardModal>
    </div>
  );
}
