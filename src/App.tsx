import { useEffect, useMemo, useState } from 'react';
import { Sun, Users, Compass, MessageSquare, X } from 'lucide-react';
import type { UserProfile } from '@shared/ziwei/engine.js';
import {
  clearProfile,
  loadFriends,
  loadProfile,
  saveFriends,
  saveProfile,
  type SavedFriend,
} from '@/lib/storage';
import { clearInviteFromUrl, computeChart, parseInviteFromUrl } from '@/lib/ziwei';
import { OnboardingView } from '@/features/OnboardingView';
import { TodayTab } from '@/features/TodayTab';
import { BondsTab } from '@/features/BondsTab';
import { ChartTab } from '@/features/ChartTab';
import { AskTab } from '@/features/AskTab';

type TabKey = 'today' | 'bonds' | 'chart' | 'ask';

export function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => loadProfile());
  const [friends, setFriends] = useState<SavedFriend[]>(() => loadFriends());
  const [invitedBy, setInvitedBy] = useState<UserProfile | null>(() => parseInviteFromUrl());
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [initialBondId, setInitialBondId] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const myChart = useMemo(() => {
    if (!profile) return null;
    try {
      return computeChart(profile);
    } catch {
      return null;
    }
  }, [profile]);

  // If user already has a profile and opens someone's invite link, auto-add & jump to Bonds
  useEffect(() => {
    if (!profile || !invitedBy) return;
    const existing = friends.find(
      (f) => f.birthDate === invitedBy.birthDate && f.birthHour === invitedBy.birthHour
    );
    if (existing) {
      setInitialBondId(existing.id);
    } else {
      const created: SavedFriend = {
        ...invitedBy,
        id: `inv_${Date.now()}`,
        addedAt: new Date().toISOString(),
      };
      const updated = [created, ...friends];
      setFriends(updated);
      saveFriends(updated);
      setInitialBondId(created.id);
    }
    setActiveTab('bonds');
    setInvitedBy(null);
    clearInviteFromUrl();
  }, [profile, invitedBy, friends]);

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    saveProfile(newProfile);
    setProfile(newProfile);
    if (invitedBy) {
      const created: SavedFriend = {
        ...invitedBy,
        id: `inv_${Date.now()}`,
        addedAt: new Date().toISOString(),
      };
      const updated = [created, ...friends];
      setFriends(updated);
      saveFriends(updated);
      setInitialBondId(created.id);
      setActiveTab('bonds');
      setInvitedBy(null);
      clearInviteFromUrl();
    }
  };

  const handleAddFriend = (friend: SavedFriend) => {
    const updated = [friend, ...friends];
    setFriends(updated);
    saveFriends(updated);
  };

  const handleRemoveFriend = (id: string) => {
    const updated = friends.filter((f) => f.id !== id);
    setFriends(updated);
    saveFriends(updated);
  };

  const handleResetProfile = () => {
    clearProfile();
    setProfile(null);
    setProfileModalOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[#080808] text-[#f4f3ee]">
      {/* Mobile-first editorial viewport shell */}
      <div className="mx-auto min-h-dvh w-full max-w-[430px] border-x border-white/[0.06] bg-[#080808]">
        {!profile || !myChart ? (
          <OnboardingView
            invitedBy={invitedBy}
            initialProfile={profile}
            onComplete={(p) => handleOnboardingComplete(p)}
          />
        ) : (
          <>
            <main>
              {activeTab === 'today' && (
                <TodayTab chart={myChart} onOpenProfile={() => setProfileModalOpen(true)} />
              )}
              {activeTab === 'bonds' && (
                <BondsTab
                  myChart={myChart}
                  friends={friends}
                  initialSelectedFriendId={initialBondId}
                  onAddFriend={handleAddFriend}
                  onRemoveFriend={handleRemoveFriend}
                />
              )}
              {activeTab === 'chart' && <ChartTab chart={myChart} />}
              {activeTab === 'ask' && <AskTab chart={myChart} />}
            </main>

            {/* Monochrome Bottom Navigation */}
            <nav
              aria-label="Primary"
              className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t hairline bg-[#080808]/95 backdrop-blur-md pb-safe"
            >
              <div className="grid grid-cols-4">
                {(
                  [
                    ['today', 'TODAY', Sun],
                    ['bonds', 'BONDS', Users],
                    ['chart', 'CHART', Compass],
                    ['ask', 'ASK', MessageSquare],
                  ] as const
                ).map(([key, label, Icon]) => {
                  const active = activeTab === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveTab(key)}
                      className={`flex flex-col items-center gap-1 py-3 transition ${
                        active ? 'text-[var(--paper)]' : 'text-[var(--paper-faint)] hover:text-[var(--paper-muted)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 stroke-[1.5]" />
                      <span className="font-mono-meta text-[8px]">{label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Profile Sheet */}
            {profileModalOpen && (
              <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-4 backdrop-blur-sm sm:items-center">
                <div className="w-full max-w-[390px] border hairline-strong bg-[#0a0a0a] p-6 animate-fade-up">
                  <div className="flex items-center justify-between border-b hairline pb-3">
                    <span className="font-mono-meta text-[10px]">NATAL PROFILE</span>
                    <button
                      onClick={() => setProfileModalOpen(false)}
                      className="text-[var(--paper-muted)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-5 space-y-2.5 text-[13px]">
                    <div className="flex justify-between">
                      <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">NAME</span>
                      <span>{profile.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">BIRTH</span>
                      <span>{profile.birthDate} · {String(profile.birthHour).padStart(2, '0')}:00</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">ARCHETYPE</span>
                      <span>{myChart.bigThree.coreArchetype}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">LUNAR</span>
                      <span>{myChart.meta.lunarDate}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleResetProfile}
                    className="mt-6 w-full border hairline-strong py-3 font-mono-meta text-[10px] text-[var(--paper)] transition hover:bg-[var(--paper)] hover:text-[var(--ink-bg)]"
                  >
                    EDIT BIRTH DETAILS
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export default App;
