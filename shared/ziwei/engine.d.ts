export interface UserProfile {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthHour: number; // 0 - 23
  gender: 'male' | 'female';
}

export interface MutagenInfo {
  zh: string;
  en: string;
  label: string;
  meaning: string;
}

export interface StarBadge {
  zh: string;
  en: string;
  archetype: string;
  brightness: string;
  mutagen: MutagenInfo | null;
}

export interface PalaceData {
  index: number;
  zhName: string;
  num: string;
  enName: string;
  subtitle: string;
  domain: string;
  isBodyPalace: boolean;
  isSoulPalace: boolean;
  heavenlyStem: string;
  earthlyBranch: string;
  enBranch: string;
  majorStars: StarBadge[];
  minorStars: Array<{ zh: string; brightness: string; mutagen: MutagenInfo | null }>;
  decadal: {
    range: number[];
    heavenlyStem: string;
    earthlyBranch: string;
  } | null;
}

export interface ChapterData {
  startAge: number;
  endAge: number;
  palaceEn: string;
  palaceZh: string;
  stars: string[];
  isCurrent: boolean;
}

export interface ZiWeiChart {
  profile: UserProfile;
  meta: {
    solarDate: string;
    lunarDate: string;
    chineseDate: string;
    sign: string;
    zodiac: string;
    fiveElementsZh: string;
    fiveElementsEn: string;
    fiveElementsTone: string;
    soulStarZh: string;
    bodyStarZh: string;
    currentAge: number;
  };
  bigThree: {
    coreArchetype: string;
    coreStarEn: string;
    coreStarZh: string;
    isBorrowed: boolean;
    oneliner: string;
    drive: string;
    shadow: string;
    bodyPalaceEn: string;
    bodyPalaceSubtitle: string;
    elementEn: string;
    elementTone: string;
  };
  palaces: PalaceData[];
  chapters: ChapterData[];
  currentChapter: ChapterData | null;
  transit: {
    date: string;
    yearlyPalaceIndex: number | null;
    monthlyPalaceIndex: number | null;
    dailyPalaceIndex: number | null;
    yearlyStem: string;
    dailyStem: string;
  } | null;
  aiSummary: string;
}

export interface BondBaseline {
  archetype: string;
  scores: {
    chemistry: number;
    communication: number;
    ambition: number;
    tension: number;
  };
  crossHits: number;
}

export function calculateChartWithIztro(iztro: unknown, profile: UserProfile, targetDate?: Date): ZiWeiChart;
export function calculateBondBaseline(chartA: ZiWeiChart, chartB: ZiWeiChart): BondBaseline;
export function encodeInviteLink(profile: UserProfile): string;
export function decodeInviteLink(token: string): UserProfile | null;
