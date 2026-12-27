export const MAJOR_STARS = {
  紫微: {
    zh: '紫微',
    en: 'Zi Wei',
    archetype: 'The Sovereign',
    element: 'Earth',
    drive: 'Authority, self-determination, quiet standards',
    shadow: 'Isolation at the top, reluctance to ask for help',
    oneliner: 'You would rather carry the whole room than admit you need an anchor.',
  },
  天机: {
    zh: '天机',
    en: 'Tian Ji',
    archetype: 'The Strategist',
    element: 'Wood',
    drive: 'Pattern recognition, reinvention, mental agility',
    shadow: 'Overthinking until the moment passes',
    oneliner: 'Your mind finishes five scenarios before anyone else speaks.',
  },
  太阳: {
    zh: '太阳',
    en: 'Tai Yang',
    archetype: 'The Luminary',
    element: 'Fire',
    drive: 'Visibility, generosity, moral conviction',
    shadow: 'Burning out while illuminating everyone else',
    oneliner: 'You give warmth effortlessly, then wonder why you feel empty at midnight.',
  },
  武曲: {
    zh: '武曲',
    en: 'Wu Qu',
    archetype: 'The Executor',
    element: 'Metal',
    drive: 'Precision, material mastery, unshakeable resolve',
    shadow: 'Guarded vulnerability, measuring worth by output',
    oneliner: 'You trust results more than promises, and silence more than apologies.',
  },
  天同: {
    zh: '天同',
    en: 'Tian Tong',
    archetype: 'The Epicure',
    element: 'Water',
    drive: 'Ease, emotional resonance, aesthetic comfort',
    shadow: 'Avoiding necessary conflict until pressure builds',
    oneliner: 'Peace is not laziness for you—it is the condition under which you become brilliant.',
  },
  廉贞: {
    zh: '廉贞',
    en: 'Lian Zhen',
    archetype: 'The Provocateur',
    element: 'Fire',
    drive: 'Magnetism, conviction, high-stakes intensity',
    shadow: 'Self-imposed traps, all-or-nothing attachments',
    oneliner: 'You do not want mild affection; you want something that alters the temperature of the room.',
  },
  天府: {
    zh: '天府',
    en: 'Tian Fu',
    archetype: 'The Vault',
    element: 'Earth',
    drive: 'Composure, stewardship, quiet abundance',
    shadow: 'Holding back your true feelings behind poise',
    oneliner: 'Everyone assumes you are unbothered because you make stability look effortless.',
  },
  太阴: {
    zh: '太阴',
    en: 'Tai Yin',
    archetype: 'The Moon',
    element: 'Water',
    drive: 'Subtle perception, refinement, nocturnal intuition',
    shadow: 'Internalizing hurts instead of naming them',
    oneliner: 'You notice the shift in someone’s tone three days before they notice it themselves.',
  },
  贪狼: {
    zh: '贪狼',
    en: 'Tan Lang',
    archetype: 'The Alchemist',
    element: 'Wood / Water',
    drive: 'Desire, charisma, appetite for experience',
    shadow: 'Mistaking novelty for depth',
    oneliner: 'You crave intensity, then resent the chaos it leaves behind.',
  },
  巨门: {
    zh: '巨门',
    en: 'Ju Men',
    archetype: 'The Critic',
    element: 'Water',
    drive: 'Truth-seeking, penetrating speech, skepticism',
    shadow: 'Defending yourself against slights that were never intended',
    oneliner: 'You hear what people meant to hide, not just what they chose to say.',
  },
  天相: {
    zh: '天相',
    en: 'Tian Xiang',
    archetype: 'The Diplomat',
    element: 'Water',
    drive: 'Taste, balance, loyalty, social grace',
    shadow: 'Mirroring others until you forget your own appetite',
    oneliner: 'You keep the peace so smoothly that people forget you have sharp edges too.',
  },
  天梁: {
    zh: '天梁',
    en: 'Tian Liang',
    archetype: 'The Sage',
    element: 'Earth',
    drive: 'Protection, principle, long-range perspective',
    shadow: 'Playing caretaker when you secretly want to be held',
    oneliner: 'People come to you in a crisis because your calm feels older than your age.',
  },
  七杀: {
    zh: '七杀',
    en: 'Qi Sha',
    archetype: 'The Vanguard',
    element: 'Metal / Fire',
    drive: 'Courage, autonomy, decisive rupture',
    shadow: 'Turning every chapter into a battlefield',
    oneliner: 'You outgrow rooms faster than you expect, and you never look back once the door shuts.',
  },
  破军: {
    zh: '破军',
    en: 'Po Jun',
    archetype: 'The Disruptor',
    element: 'Water',
    drive: 'Reinvention, bold beginnings, breaking stagnant rules',
    shadow: 'Tearing down what works just to feel alive',
    oneliner: 'You were not built for maintenance; you were built for turning points.',
  },
};

export const PALACE_META = {
  命宫: { num: '01', en: 'Self', subtitle: 'Core Identity & Presence', domain: 'How you move through the world when no one is performing.' },
  兄弟: { num: '02', en: 'Peers', subtitle: 'Allies & Close Circle', domain: 'The unspoken dynamics with siblings, equals, and confidants.' },
  夫妻: { num: '03', en: 'Love & Bonds', subtitle: 'Desire & Partnership', domain: 'Who pulls you off-axis and how you behave when intimacy gets real.' },
  子女: { num: '04', en: 'Creation', subtitle: 'Pleasure & Legacy', domain: 'What you bring into the world—art, passion, and playful risk.' },
  财帛: { num: '05', en: 'Wealth', subtitle: 'Value & Exchange', domain: 'Your relationship with money, leverage, and what feels abundant.' },
  疾厄: { num: '06', en: 'Body & Mind', subtitle: 'Nervous System & Limits', domain: 'Where stress lands in your body and what restores your baseline.' },
  迁移: { num: '07', en: 'Outer World', subtitle: 'First Impressions & Movement', domain: 'How strangers read you and what happens when you leave familiar terrain.' },
  仆役: { num: '08', en: 'Network', subtitle: 'Friends & Collective', domain: 'The crowds that amplify you—and the ones that quietly drain you.' },
  交友: { num: '08', en: 'Network', subtitle: 'Friends & Collective', domain: 'The crowds that amplify you—and the ones that quietly drain you.' },
  官禄: { num: '09', en: 'Career', subtitle: 'Ambition & Craft', domain: 'How you build authority, handle pressure, and define meaningful work.' },
  田宅: { num: '10', en: 'Sanctuary', subtitle: 'Home & Private Assets', domain: 'The physical space you need to exhale and feel untouchable.' },
  福德: { num: '11', en: 'Inner World', subtitle: 'Psyche & Quiet Joy', domain: 'Your private monologue at 2 AM and what actually satisfies your soul.' },
  父母: { num: '12', en: 'Roots', subtitle: 'Lineage & Authority', domain: 'What you inherited from elders, mentors, and early expectations.' },
};

export const MUTAGEN_META = {
  禄: { zh: '禄', en: 'Lu', label: 'Flow', meaning: 'Ease, magnetism, natural opening' },
  权: { zh: '权', en: 'Quan', label: 'Command', meaning: 'Drive, control, decisive weight' },
  科: { zh: '科', en: 'Ke', label: 'Clarity', meaning: 'Grace, refinement, quiet recognition' },
  忌: { zh: '忌', en: 'Ji', label: 'Friction', meaning: 'Obsession, karmic knot, sharp growth' },
};

export const FIVE_ELEMENTS_META = {
  水二局: { en: 'Water II', tone: 'Fluid, adaptive, perceptive' },
  木三局: { en: 'Wood III', tone: 'Expansive, restless, creative' },
  金四局: { en: 'Metal IV', tone: 'Incisive, structured, exacting' },
  土五局: { en: 'Earth V', tone: 'Grounded, enduring, deliberate' },
  火六局: { en: 'Fire VI', tone: 'Catalytic, luminous, urgent' },
};

export const CHINESE_BRANCHES = {
  子: 'Zi', 丑: 'Chou', 寅: 'Yin', 卯: 'Mao',
  辰: 'Chen', 巳: 'Si', 午: 'Wu', 未: 'Wei',
  申: 'Shen', 酉: 'You', 戌: 'Xu', 亥: 'Hai',
};

export const BIRTH_HOURS = [
  { index: 0, label: '00:00 – 00:59', branch: 'Early Zi', hour: 0 },
  { index: 1, label: '01:00 – 02:59', branch: 'Chou', hour: 2 },
  { index: 2, label: '03:00 – 04:59', branch: 'Yin', hour: 4 },
  { index: 3, label: '05:00 – 06:59', branch: 'Mao', hour: 6 },
  { index: 4, label: '07:00 – 08:59', branch: 'Chen', hour: 8 },
  { index: 5, label: '09:00 – 10:59', branch: 'Si', hour: 10 },
  { index: 6, label: '11:00 – 12:59', branch: 'Wu (Noon)', hour: 12 },
  { index: 7, label: '13:00 – 14:59', branch: 'Wei', hour: 14 },
  { index: 8, label: '15:00 – 16:59', branch: 'Shen', hour: 16 },
  { index: 9, label: '17:00 – 18:59', branch: 'You', hour: 18 },
  { index: 10, label: '19:00 – 20:59', branch: 'Xu', hour: 20 },
  { index: 11, label: '21:00 – 22:59', branch: 'Hai', hour: 22 },
  { index: 12, label: '23:00 – 23:59', branch: 'Late Zi', hour: 23 },
];

export function hourToTimeIndex(hour) {
  const h = Number(hour);
  if (Number.isNaN(h) || h < 0) return 6;
  if (h === 23) return 12;
  if (h === 0) return 0;
  return Math.floor((h + 1) / 2);
}

export function translateStar(starName) {
  const info = MAJOR_STARS[starName];
  if (info) return info;
  return {
    zh: starName,
    en: starName,
    archetype: 'Minor Influence',
    element: 'Mixed',
    drive: 'Subtle nuance',
    shadow: 'Background tension',
    oneliner: '',
  };
}

export function translatePalace(name) {
  return PALACE_META[name] || {
    num: '--',
    en: name,
    subtitle: 'Palace',
    domain: '',
  };
}
