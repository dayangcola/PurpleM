import { useEffect, useMemo, useState } from 'react';
import { Plus, Link2, Check, Share2, Trash2, ArrowLeft, X } from 'lucide-react';
import { BIRTH_HOURS } from '@shared/ziwei/lexicon.js';
import type { ZiWeiChart } from '@shared/ziwei/engine.js';
import { buildInviteUrl, computeBondBaseline, computeChart } from '@/lib/ziwei';
import { fetchBondReading } from '@/lib/api';
import {
  loadCachedBond,
  saveCachedBond,
  type BondReading,
  type SavedFriend,
} from '@/lib/storage';
import { ShareCardModal } from '@/components/ShareCardModal';

interface BondsTabProps {
  myChart: ZiWeiChart;
  friends: SavedFriend[];
  initialSelectedFriendId?: string | null;
  onAddFriend: (friend: SavedFriend) => void;
  onRemoveFriend: (id: string) => void;
}

export function BondsTab({
  myChart,
  friends,
  initialSelectedFriendId,
  onAddFriend,
  onRemoveFriend,
}: BondsTabProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedFriendId || null);
  const [showAdd, setShowAdd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Add friend form
  const [fName, setFName] = useState('');
  const [fDate, setFDate] = useState('1997-10-20');
  const [fHour, setFHour] = useState(12);
  const [fGender, setFGender] = useState<'female' | 'male'>('male');

  // Active bond reading state
  const [bondReading, setBondReading] = useState<BondReading | null>(null);
  const [loadingBond, setLoadingBond] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (initialSelectedFriendId) setSelectedId(initialSelectedFriendId);
  }, [initialSelectedFriendId]);

  const selectedFriend = useMemo(
    () => friends.find((f) => f.id === selectedId) || null,
    [friends, selectedId]
  );

  const selectedFriendChart = useMemo(() => {
    if (!selectedFriend) return null;
    try {
      return computeChart(selectedFriend);
    } catch {
      return null;
    }
  }, [selectedFriend]);

  useEffect(() => {
    if (!selectedFriend || !selectedFriendChart) {
      setBondReading(null);
      return;
    }
    const sig = `${myChart.profile.birthDate}_${myChart.profile.birthHour}_${selectedFriend.birthDate}_${selectedFriend.birthHour}_${selectedFriend.gender}`;
    const cached = loadCachedBond(sig);
    if (cached) {
      setBondReading(cached);
      return;
    }

    const baseline = computeBondBaseline(myChart, selectedFriendChart);
    setLoadingBond(true);
    fetchBondReading(myChart, selectedFriendChart, baseline)
      .then((res) => {
        setBondReading(res);
        saveCachedBond(sig, res);
      })
      .finally(() => setLoadingBond(false));
  }, [myChart, selectedFriend, selectedFriendChart]);

  const handleCopyInvite = async () => {
    await navigator.clipboard.writeText(buildInviteUrl(myChart.profile));
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCreateFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim() || !fDate) return;
    const friend: SavedFriend = {
      id: `${Date.now()}`,
      name: fName.trim(),
      birthDate: fDate,
      birthHour: fHour,
      gender: fGender,
      addedAt: new Date().toISOString(),
    };
    onAddFriend(friend);
    setShowAdd(false);
    setFName('');
    setSelectedId(friend.id);
  };

  // Bond Detail View
  if (selectedFriend && selectedFriendChart) {
    const scores = bondReading?.scores || computeBondBaseline(myChart, selectedFriendChart).scores;

    return (
      <div className="px-5 pb-28 pt-safe animate-fade-up">
        <header className="flex items-center justify-between border-b hairline py-4">
          <button
            onClick={() => setSelectedId(null)}
            className="flex items-center gap-1.5 font-mono-meta text-[10px] text-[var(--paper-muted)] transition hover:text-[var(--paper)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ALL BONDS
          </button>
          <button
            onClick={() => setShareOpen(true)}
            className="flex items-center gap-1.5 border hairline-strong px-3 py-1.5 font-mono-meta text-[10px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
          >
            <Share2 className="h-3 w-3" />
            SHARE BOND
          </button>
        </header>

        {/* Pair Header */}
        <section className="py-7">
          <div className="grid grid-cols-2 gap-3 border-b hairline pb-6">
            <div>
              <p className="font-mono-meta text-[9px] text-[var(--paper-muted)]">YOU</p>
              <p className="font-editorial mt-1 text-[28px] leading-none">{myChart.profile.name}</p>
              <p className="font-mono-meta mt-1.5 text-[9px] text-[var(--paper-muted)]">
                {myChart.bigThree.coreArchetype}
              </p>
            </div>
            <div className="border-l hairline pl-4">
              <p className="font-mono-meta text-[9px] text-[var(--paper-muted)]">THEM</p>
              <p className="font-editorial mt-1 text-[28px] leading-none">
                {selectedFriendChart.profile.name}
              </p>
              <p className="font-mono-meta mt-1.5 text-[9px] text-[var(--paper-muted)]">
                {selectedFriendChart.bigThree.coreArchetype}
              </p>
            </div>
          </div>

          {/* Verdict Paper Card */}
          <div className="paper-card mt-6 p-6">
            <p className="font-mono-meta text-[9px] text-black/55">BOND ARCHETYPE</p>
            {loadingBond && !bondReading ? (
              <div className="mt-3 space-y-2.5">
                <div className="h-8 w-3/4 animate-pulse bg-black/10" />
                <div className="h-4 w-full animate-pulse bg-black/10" />
              </div>
            ) : (
              <>
                <h1 className="font-editorial mt-2 text-[40px] leading-[1.02] text-black">
                  {bondReading?.archetype}
                </h1>
                <p className="mt-3 text-[14px] leading-relaxed text-black/80">
                  {bondReading?.verdict}
                </p>
              </>
            )}
          </div>

          {/* 4-Axis Scores */}
          <div className="mt-7 space-y-4 border-y hairline py-6">
            {(
              [
                ['CHEMISTRY', scores.chemistry],
                ['COMMUNICATION', scores.communication],
                ['AMBITION', scores.ambition],
                ['TENSION', scores.tension],
              ] as const
            ).map(([label, val]) => (
              <div key={label}>
                <div className="flex items-center justify-between font-mono-meta text-[10px]">
                  <span className="text-[var(--paper-muted)]">{label}</span>
                  <span className="text-[var(--paper)]">{val}%</span>
                </div>
                <div className="mt-1.5 h-[2px] w-full bg-white/12">
                  <div
                    className="h-full bg-[var(--paper)] transition-all duration-700"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Click vs Clash */}
          {bondReading && (
            <div className="mt-7 space-y-7">
              <div>
                <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
                  WHERE YOU CLICK
                </p>
                <ul className="mt-3 space-y-3">
                  {bondReading.whereYouClick.map((line, i) => (
                    <li key={i} className="border-l border-white/30 pl-3.5 text-[14px] leading-relaxed text-[var(--paper)]/90">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
                  WHERE YOU CLASH
                </p>
                <ul className="mt-3 space-y-3">
                  {bondReading.whereYouClash.map((line, i) => (
                    <li key={i} className="border-l border-white/15 pl-3.5 text-[14px] leading-relaxed text-[var(--paper-muted)]">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border hairline-strong p-5">
                <p className="font-mono-meta text-[9px] text-[var(--paper-muted)]">THE RULE</p>
                <p className="font-editorial mt-2 text-[24px] leading-snug text-[var(--paper)]">
                  “{bondReading.advice}”
                </p>
              </div>
            </div>
          )}
        </section>

        <ShareCardModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          title="BOND STORY CARD"
          filename={`purplem-bond-${myChart.profile.name}-${selectedFriend.name}`}
        >
          <div>
            <p className="font-mono-meta text-[9px] text-white/50">
              {myChart.profile.name.toUpperCase()} × {selectedFriend.name.toUpperCase()}
            </p>
            <p className="font-editorial mt-3 text-[40px] leading-[1.02]">
              {bondReading?.archetype}
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-white/75">
              {bondReading?.verdict}
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 font-mono-meta text-[10px]">
              <div>
                <span className="text-white/45">CHEMISTRY </span>
                <span>{scores.chemistry}%</span>
              </div>
              <div>
                <span className="text-white/45">TENSION </span>
                <span>{scores.tension}%</span>
              </div>
              <div>
                <span className="text-white/45">COMMUNICATION </span>
                <span>{scores.communication}%</span>
              </div>
              <div>
                <span className="text-white/45">AMBITION </span>
                <span>{scores.ambition}%</span>
              </div>
            </div>
          </div>
        </ShareCardModal>
      </div>
    );
  }

  // Bonds List View
  return (
    <div className="px-5 pb-28 pt-safe animate-fade-up">
      <header className="flex items-center justify-between border-b hairline py-4">
        <div>
          <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">SYNASTRY ARCHIVE</p>
          <h1 className="font-editorial mt-0.5 text-[32px] leading-none">Bonds</h1>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="paper-card flex items-center gap-1.5 px-3.5 py-2 font-mono-meta text-[10px] font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          ADD PERSON
        </button>
      </header>

      {/* Invite Share Box */}
      <div className="mt-6 border hairline-strong p-5">
        <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">VIRAL INVITE LINK</p>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--paper-muted)]">
          Send your link to a friend, partner, or crush. When they enter their birth time, both of
          you get an instant Zi Wei compatibility reading.
        </p>
        <button
          onClick={handleCopyInvite}
          className="mt-4 flex w-full items-center justify-center gap-2 border hairline-strong py-3 font-mono-meta text-[10px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
          {copiedLink ? 'LINK COPIED TO CLIPBOARD' : 'COPY MY INVITE LINK'}
        </button>
      </div>

      {/* Saved Friends List */}
      <section className="mt-8">
        <p className="font-mono-meta mb-3 text-[10px] text-[var(--paper-muted)]">
          SAVED CHARTS ({friends.length})
        </p>

        {friends.length === 0 ? (
          <div className="border hairline p-8 text-center">
            <p className="font-editorial text-[26px] text-[var(--paper)]">No bonds mapped yet.</p>
            <p className="mt-2 text-[13px] text-[var(--paper-muted)]">
              Add someone manually or send your invite link to see where your palaces intersect.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--ink-border)] border-y hairline">
            {friends.map((friend) => {
              let archetype = '';
              try {
                archetype = computeChart(friend).bigThree.coreArchetype;
              } catch {
                archetype = 'Chart';
              }
              return (
                <div key={friend.id} className="flex items-center justify-between py-4">
                  <button
                    onClick={() => setSelectedId(friend.id)}
                    className="flex-1 text-left transition hover:opacity-80"
                  >
                    <p className="font-editorial text-[26px] leading-none text-[var(--paper)]">
                      {friend.name}
                    </p>
                    <p className="font-mono-meta mt-1.5 text-[10px] text-[var(--paper-muted)]">
                      {archetype} · {friend.birthDate}
                    </p>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedId(friend.id)}
                      className="border hairline px-3 py-1.5 font-mono-meta text-[10px] text-[var(--paper)] hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
                    >
                      COMPARE
                    </button>
                    <button
                      onClick={() => onRemoveFriend(friend.id)}
                      className="p-2 text-[var(--paper-faint)] transition hover:text-[var(--paper)]"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Person Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-[400px] border hairline-strong bg-[#0a0a0a] p-6 animate-fade-up">
            <div className="flex items-center justify-between border-b hairline pb-3">
              <span className="font-mono-meta text-[10px]">ADD SOMEONE TO COMPARE</span>
              <button onClick={() => setShowAdd(false)} className="text-[var(--paper-muted)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateFriend} className="mt-5 space-y-4">
              <div>
                <label className="font-mono-meta block text-[9px] text-[var(--paper-muted)]">
                  NAME
                </label>
                <input
                  type="text"
                  required
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="e.g. Julian"
                  className="mt-1.5 w-full border-b hairline-strong bg-transparent pb-2 text-[15px] text-[var(--paper)] focus:border-[var(--paper)] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono-meta block text-[9px] text-[var(--paper-muted)]">
                  BIRTH DATE
                </label>
                <input
                  type="date"
                  required
                  value={fDate}
                  onChange={(e) => setFDate(e.target.value)}
                  className="mt-1.5 w-full border-b hairline-strong bg-transparent pb-2 text-[15px] text-[var(--paper)] [color-scheme:dark] focus:border-[var(--paper)] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono-meta block text-[9px] text-[var(--paper-muted)]">
                  BIRTH HOUR
                </label>
                <select
                  value={fHour}
                  onChange={(e) => setFHour(Number(e.target.value))}
                  className="mt-1.5 w-full border-b hairline-strong bg-[#0a0a0a] pb-2 text-[14px] text-[var(--paper)] focus:border-[var(--paper)] focus:outline-none"
                >
                  {BIRTH_HOURS.map((slot) => (
                    <option key={slot.index} value={slot.hour}>
                      {slot.label} · {slot.branch}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(['female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFGender(g)}
                    className={`border py-2.5 font-mono-meta text-[10px] ${
                      fGender === g
                        ? 'border-[var(--paper)] bg-[var(--paper)] text-[var(--ink-bg)]'
                        : 'hairline text-[var(--paper-muted)]'
                    }`}
                  >
                    {g === 'female' ? 'YIN / FEMALE' : 'YANG / MALE'}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="paper-card mt-2 w-full py-3.5 font-mono-meta text-[11px] font-medium"
              >
                COMPUTE BOND
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
