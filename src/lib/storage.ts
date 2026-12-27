import type { UserProfile } from '@shared/ziwei/engine.js';

export interface SavedFriend extends UserProfile {
  id: string;
  addedAt: string;
}

export interface DailyReading {
  date: string;
  headline: string;
  subline: string;
  dos: string[];
  donts: string[];
  areas: Array<{ key: string; status: string; note: string }>;
  source?: string;
}

export interface BondReading {
  archetype: string;
  verdict: string;
  scores: {
    chemistry: number;
    communication: number;
    ambition: number;
    tension: number;
  };
  whereYouClick: string[];
  whereYouClash: string[];
  advice: string;
  source?: string;
}

export interface OnboardingInsight {
  title: string;
  truths: Array<{ label: string; text: string }>;
}

export interface PalaceInsight {
  title: string;
  headline: string;
  body: string;
  keyLesson: string;
}

const KEYS = {
  profile: 'purplem_v2_profile',
  friends: 'purplem_v2_friends',
  dailyPrefix: 'purplem_v2_daily_',
  bondPrefix: 'purplem_v2_bond_',
  onboardingPrefix: 'purplem_v2_onb_',
};

export function loadProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.birthDate ? parsed : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function clearProfile(): void {
  localStorage.removeItem(KEYS.profile);
}

export function loadFriends(): SavedFriend[] {
  try {
    const raw = localStorage.getItem(KEYS.friends);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFriends(friends: SavedFriend[]): void {
  localStorage.setItem(KEYS.friends, JSON.stringify(friends));
}

export function loadCachedDaily(signature: string): DailyReading | null {
  try {
    const raw = localStorage.getItem(`${KEYS.dailyPrefix}${signature}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCachedDaily(signature: string, reading: DailyReading): void {
  localStorage.setItem(`${KEYS.dailyPrefix}${signature}`, JSON.stringify(reading));
}

export function loadCachedBond(signature: string): BondReading | null {
  try {
    const raw = localStorage.getItem(`${KEYS.bondPrefix}${signature}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCachedBond(signature: string, reading: BondReading): void {
  localStorage.setItem(`${KEYS.bondPrefix}${signature}`, JSON.stringify(reading));
}

export function loadCachedOnboarding(signature: string): OnboardingInsight | null {
  try {
    const raw = localStorage.getItem(`${KEYS.onboardingPrefix}${signature}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCachedOnboarding(signature: string, insight: OnboardingInsight): void {
  localStorage.setItem(`${KEYS.onboardingPrefix}${signature}`, JSON.stringify(insight));
}
