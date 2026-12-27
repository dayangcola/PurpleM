import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BIRTH_HOURS } from '@shared/ziwei/lexicon.js';
import type { UserProfile, ZiWeiChart } from '@shared/ziwei/engine.js';
import { computeChart } from '@/lib/ziwei';
import { fetchOnboardingInsight } from '@/lib/api';
import {
  loadCachedOnboarding,
  saveCachedOnboarding,
  type OnboardingInsight,
} from '@/lib/storage';

interface OnboardingViewProps {
  invitedBy: UserProfile | null;
  initialProfile?: UserProfile | null;
  onComplete: (profile: UserProfile, chart: ZiWeiChart) => void;
}

export function OnboardingView({ invitedBy, initialProfile, onComplete }: OnboardingViewProps) {
  const [name, setName] = useState(initialProfile?.name || '');
  const [birthDate, setBirthDate] = useState(initialProfile?.birthDate || '1998-06-15');
  const [birthHour, setBirthHour] = useState<number>(initialProfile?.birthHour ?? 12);
  const [gender, setGender] = useState<'female' | 'male'>(initialProfile?.gender || 'female');
  const [error, setError] = useState('');

  const [revealedChart, setRevealedChart] = useState<ZiWeiChart | null>(null);
  const [insight, setInsight] = useState<OnboardingInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Enter a name or alias.');
      return;
    }
    if (!birthDate) {
      setError('Select your birth date.');
      return;
    }

    try {
      const profile: UserProfile = {
        name: name.trim(),
        birthDate,
        birthHour,
        gender,
      };
      const chart = computeChart(profile);
      setRevealedChart(chart);

      const sig = `${profile.birthDate}_${profile.birthHour}_${profile.gender}`;
      const cached = loadCachedOnboarding(sig);
      if (cached) {
        setInsight(cached);
        return;
      }

      setLoadingInsight(true);
      try {
        const data = await fetchOnboardingInsight(chart);
        setInsight(data);
        saveCachedOnboarding(sig, data);
      } catch {
        setInsight({
          title: chart.bigThree.coreArchetype,
          truths: [
            { label: 'CORE PATTERN', text: chart.bigThree.oneliner },
            { label: 'HIDDEN TENSION', text: chart.bigThree.shadow },
            { label: 'PRIMARY DRIVE', text: chart.bigThree.drive },
          ],
        });
      } finally {
        setLoadingInsight(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute chart.');
    }
  };

  if (revealedChart) {
    return (
      <div className="flex min-h-dvh flex-col justify-between px-6 py-10 pt-safe pb-safe animate-fade-up">
        <div>
          <div className="flex items-center justify-between border-b hairline pb-4">
            <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
              NATAL ARCHIVE · 01
            </span>
            <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
              {revealedChart.meta.fiveElementsEn}
            </span>
          </div>

          <div className="mt-10">
            <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
              YOUR PRIMARY ARCHETYPE
            </p>
            <h1 className="font-editorial mt-3 text-[52px] leading-[0.98] text-[var(--paper)]">
              {revealedChart.bigThree.coreArchetype}
            </h1>
            <p className="font-mono-meta mt-3 text-[11px] text-[var(--paper-muted)]">
              {revealedChart.bigThree.coreStarEn} · {revealedChart.bigThree.coreStarZh}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-[var(--paper)]/85">
              “{revealedChart.bigThree.oneliner}”
            </p>
          </div>

          <div className="mt-9 border-t hairline pt-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
                THREE UNFILTERED TRUTHS
              </span>
              {loadingInsight && (
                <span className="font-mono-meta text-[9px] text-[var(--paper-faint)]">
                  READING STARS...
                </span>
              )}
            </div>

            <div className="space-y-4">
              {(insight?.truths || [
                { label: 'CORE PATTERN', text: revealedChart.bigThree.oneliner },
                { label: 'HIDDEN TENSION', text: revealedChart.bigThree.shadow },
                { label: 'PRIMARY DRIVE', text: revealedChart.bigThree.drive },
              ]).map((item, idx) => (
                <div key={idx} className="border-l border-white/25 pl-4">
                  <p className="font-mono-meta text-[9px] text-[var(--paper-muted)]">
                    0{idx + 1} / {item.label}
                  </p>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--paper)]/90">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-4">
          <button
            onClick={() => onComplete(revealedChart.profile, revealedChart)}
            className="paper-card flex w-full items-center justify-between px-5 py-4 font-mono-meta text-[11px] font-medium transition hover:opacity-90"
          >
            <span>
              {invitedBy ? `COMPARE WITH ${invitedBy.name.toUpperCase()}` : 'ENTER PURPLEM'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col justify-between px-6 py-10 pt-safe pb-safe animate-fade-up">
      <div>
        <div className="flex items-center justify-between border-b hairline pb-4">
          <span className="font-mono-meta text-[11px] tracking-[0.22em]">PURPLEM</span>
          <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
            ZI WEI DOU SHU
          </span>
        </div>

        {invitedBy && (
          <div className="mt-6 border hairline-strong bg-[var(--ink-surface)] p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--paper)]" />
              <span className="font-mono-meta text-[10px] text-[var(--paper)]">
                BOND INVITATION
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--paper-muted)]">
              <strong className="font-medium text-[var(--paper)]">{invitedBy.name}</strong> invited
              you to compare Zi Wei charts. Enter your birth details to unlock your bond reading.
            </p>
          </div>
        )}

        <div className="mt-10">
          <h1 className="font-editorial text-[46px] leading-[1.02] text-[var(--paper)]">
            Imperial Chinese astrology, stripped of noise.
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-[var(--paper-muted)]">
            Twelve palaces. Fourteen primary stars. Enter your exact birth coordinates to map your
            natal chart.
          </p>
        </div>

        <form id="onboarding-form" onSubmit={handleCalculate} className="mt-9 space-y-6">
          <div>
            <label className="font-mono-meta block text-[10px] text-[var(--paper-muted)]">
              01 / NAME OR ALIAS
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Clara"
              maxLength={32}
              className="mt-2 w-full border-b hairline-strong bg-transparent pb-2.5 text-[16px] text-[var(--paper)] placeholder:text-[var(--paper-faint)] focus:border-[var(--paper)] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-meta block text-[10px] text-[var(--paper-muted)]">
              02 / BIRTH DATE (SOLAR)
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-2 w-full border-b hairline-strong bg-transparent pb-2.5 text-[16px] text-[var(--paper)] [color-scheme:dark] focus:border-[var(--paper)] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-meta block text-[10px] text-[var(--paper-muted)]">
              03 / BIRTH HOUR (2-HOUR WINDOW)
            </label>
            <select
              value={birthHour}
              onChange={(e) => setBirthHour(Number(e.target.value))}
              className="mt-2 w-full border-b hairline-strong bg-[#080808] pb-2.5 text-[15px] text-[var(--paper)] focus:border-[var(--paper)] focus:outline-none"
            >
              {BIRTH_HOURS.map((slot) => (
                <option key={slot.index} value={slot.hour}>
                  {slot.label} · {slot.branch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-mono-meta block text-[10px] text-[var(--paper-muted)]">
              04 / POLARITY (REQUIRED BY CLASSICAL ALGORITHM)
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {(['female', 'male'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`border py-3 font-mono-meta text-[11px] transition ${
                    gender === g
                      ? 'border-[var(--paper)] bg-[var(--paper)] text-[var(--ink-bg)]'
                      : 'hairline text-[var(--paper-muted)] hover:border-[var(--paper)]'
                  }`}
                >
                  {g === 'female' ? 'YIN / FEMALE' : 'YANG / MALE'}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="font-mono-meta text-[10px] text-white/80">{error}</p>}
        </form>
      </div>

      <div className="mt-10 pt-4">
        <button
          type="submit"
          form="onboarding-form"
          className="paper-card flex w-full items-center justify-between px-5 py-4 font-mono-meta text-[11px] font-medium transition hover:opacity-90"
        >
          <span>CALCULATE MY CHART</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-3 text-center font-mono-meta text-[9px] text-[var(--paper-faint)]">
          STORED LOCALLY ON YOUR DEVICE · NO ACCOUNT REQUIRED
        </p>
      </div>
    </div>
  );
}
