import {
  MAJOR_STARS,
  MUTAGEN_META,
  FIVE_ELEMENTS_META,
  CHINESE_BRANCHES,
  hourToTimeIndex,
  translatePalace,
  translateStar,
} from './lexicon.js';

function normalizePalace(palace, index) {
  const meta = translatePalace(palace.name);
  const majorStars = (palace.majorStars || []).map((s) => {
    const info = translateStar(s.name);
    const mutagen = s.mutagen ? MUTAGEN_META[s.mutagen] || { zh: s.mutagen, en: s.mutagen, label: s.mutagen, meaning: '' } : null;
    return {
      zh: s.name,
      en: info.en,
      archetype: info.archetype,
      brightness: s.brightness || '',
      mutagen,
    };
  });

  const minorStars = (palace.minorStars || []).map((s) => ({
    zh: s.name,
    brightness: s.brightness || '',
    mutagen: s.mutagen ? MUTAGEN_META[s.mutagen] || null : null,
  }));

  return {
    index,
    zhName: palace.name,
    num: meta.num,
    enName: meta.en,
    subtitle: meta.subtitle,
    domain: meta.domain,
    isBodyPalace: Boolean(palace.isBodyPalace),
    isSoulPalace: palace.name === '命宫',
    heavenlyStem: palace.heavenlyStem || '',
    earthlyBranch: palace.earthlyBranch || '',
    enBranch: CHINESE_BRANCHES[palace.earthlyBranch] || palace.earthlyBranch || '',
    majorStars,
    minorStars,
    decadal: palace.decadal
      ? {
          range: palace.decadal.range || [],
          heavenlyStem: palace.decadal.heavenlyStem || '',
          earthlyBranch: palace.decadal.earthlyBranch || '',
        }
      : null,
  };
}

export function calculateChartWithIztro(iztro, profile, targetDate = new Date()) {
  if (!iztro?.astro?.bySolar) {
    throw new Error('iztro engine is not loaded');
  }

  const { name = 'You', birthDate, birthHour = 12, gender = 'female' } = profile;
  const timeIndex = hourToTimeIndex(birthHour);
  const normalizedGender = gender === 'male' || gender === '男' ? 'male' : 'female';

  const astrolabe = iztro.astro.bySolar(birthDate, timeIndex, normalizedGender, true);
  const palaces = (astrolabe.palaces || []).map(normalizePalace);

  const birthYear = Number(String(birthDate).split('-')[0]) || 1998;
  const currentAge = Math.max(1, targetDate.getFullYear() - birthYear + 1);

  // Extract 10-year chapters (decadal) from iztro palaces
  const chapters = palaces
    .filter((p) => p.decadal && Array.isArray(p.decadal.range) && p.decadal.range.length === 2)
    .map((p) => ({
      startAge: p.decadal.range[0],
      endAge: p.decadal.range[1],
      palaceEn: p.enName,
      palaceZh: p.zhName,
      stars: p.majorStars.map((s) => `${s.en} (${s.archetype})`),
      isCurrent: currentAge >= p.decadal.range[0] && currentAge <= p.decadal.range[1],
    }))
    .sort((a, b) => a.startAge - b.startAge);

  // Extract current transit horoscope if supported
  let transit = null;
  try {
    const h = astrolabe.horoscope(targetDate, timeIndex);
    if (h) {
      transit = {
        date: targetDate.toISOString().slice(0, 10),
        yearlyPalaceIndex: h.yearly?.index ?? null,
        monthlyPalaceIndex: h.monthly?.index ?? null,
        dailyPalaceIndex: h.daily?.index ?? null,
        yearlyStem: h.yearly?.heavenlyStem || '',
        dailyStem: h.daily?.heavenlyStem || '',
      };
    }
  } catch {
    transit = null;
  }

  const lifePalace = palaces.find((p) => p.zhName === '命宫') || palaces[0];
  const bodyPalace = palaces.find((p) => p.isBodyPalace) || lifePalace;
  const lovePalace = palaces.find((p) => p.zhName === '夫妻');
  const careerPalace = palaces.find((p) => p.zhName === '官禄');
  const wealthPalace = palaces.find((p) => p.zhName === '财帛');
  const innerPalace = palaces.find((p) => p.zhName === '福德');

  // If Life Palace has no major stars ("Empty Palace"), borrow opposite palace (Outer World / 迁移)
  const oppositeLifePalace = palaces[(lifePalace.index + 6) % 12];
  const primaryStars = lifePalace.majorStars.length > 0
    ? lifePalace.majorStars
    : oppositeLifePalace?.majorStars || [];
  const primaryStarMeta = primaryStars[0]
    ? MAJOR_STARS[primaryStars[0].zh] || translateStar(primaryStars[0].zh)
    : {
        zh: '无主星',
        en: 'Mirror Palace',
        archetype: 'The Chameleon',
        element: 'Adaptive',
        drive: 'Fluid identity, absorbing and reflecting your environment',
        shadow: 'Taking on other people’s expectations as your own',
        oneliner: 'You are not empty—you are a prism that changes the light of every room.',
      };

  const fiveElements = FIVE_ELEMENTS_META[astrolabe.fiveElementsClass] || {
    en: astrolabe.fiveElementsClass || 'Elemental',
    tone: 'Balanced',
  };

  const formatStars = (p) =>
    p && p.majorStars.length > 0
      ? p.majorStars
          .map((s) => `${s.en} (${s.archetype}${s.mutagen ? `, ${s.mutagen.en}/${s.mutagen.label}` : ''})`)
          .join(' + ')
      : 'Empty Palace (borrows opposite palace)';

  const currentChapter = chapters.find((c) => c.isCurrent) || chapters[0] || null;

  const aiSummary = [
    `Name: ${name}`,
    `Birth: ${astrolabe.solarDate} (Lunar: ${astrolabe.lunarDate}), Gender: ${normalizedGender}, Age: ${currentAge}`,
    `Five Elements Class: ${fiveElements.en} (${fiveElements.tone})`,
    `Core Self (Life Palace / 命宫): ${formatStars(lifePalace)}`,
    `Hidden Drive (Body Palace / 身宫 resides in ${bodyPalace.enName}): ${formatStars(bodyPalace)}`,
    `Love & Bonds (夫妻宫): ${formatStars(lovePalace)}`,
    `Career & Ambition (官禄宫): ${formatStars(careerPalace)}`,
    `Wealth & Value (财帛宫): ${formatStars(wealthPalace)}`,
    `Inner World (福德宫): ${formatStars(innerPalace)}`,
    currentChapter
      ? `Current 10-Year Chapter (Ages ${currentChapter.startAge}-${currentChapter.endAge}): ${currentChapter.palaceEn} — ${currentChapter.stars.join(', ') || 'Adaptive'}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    profile: {
      name,
      birthDate,
      birthHour,
      gender: normalizedGender,
    },
    meta: {
      solarDate: astrolabe.solarDate,
      lunarDate: astrolabe.lunarDate,
      chineseDate: astrolabe.chineseDate,
      sign: astrolabe.sign,
      zodiac: astrolabe.zodiac,
      fiveElementsZh: astrolabe.fiveElementsClass,
      fiveElementsEn: fiveElements.en,
      fiveElementsTone: fiveElements.tone,
      soulStarZh: astrolabe.soul,
      bodyStarZh: astrolabe.body,
      currentAge,
    },
    bigThree: {
      coreArchetype: primaryStarMeta.archetype,
      coreStarEn: primaryStars.map((s) => s.en).join(' × ') || primaryStarMeta.en,
      coreStarZh: primaryStars.map((s) => s.zh).join(' · ') || '借对宫',
      isBorrowed: lifePalace.majorStars.length === 0,
      oneliner: primaryStarMeta.oneliner,
      drive: primaryStarMeta.drive,
      shadow: primaryStarMeta.shadow,
      bodyPalaceEn: bodyPalace.enName,
      bodyPalaceSubtitle: bodyPalace.subtitle,
      elementEn: fiveElements.en,
      elementTone: fiveElements.tone,
    },
    palaces,
    chapters,
    currentChapter,
    transit,
    aiSummary,
  };
}

export function calculateBondBaseline(chartA, chartB) {
  const hashPair = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  };

  const key = [
    chartA.meta.solarDate,
    chartA.bigThree.coreStarZh,
    chartB.meta.solarDate,
    chartB.bigThree.coreStarZh,
  ].join('|');
  const seed = hashPair(key);

  const aLife = chartA.palaces.find((p) => p.zhName === '命宫');
  const bLife = chartB.palaces.find((p) => p.zhName === '命宫');
  const aLove = chartA.palaces.find((p) => p.zhName === '夫妻');
  const bLove = chartB.palaces.find((p) => p.zhName === '夫妻');

  const aLifeStars = new Set((aLife?.majorStars || []).map((s) => s.zh));
  const bLoveStars = new Set((bLove?.majorStars || []).map((s) => s.zh));
  const bLifeStars = new Set((bLife?.majorStars || []).map((s) => s.zh));
  const aLoveStars = new Set((aLove?.majorStars || []).map((s) => s.zh));

  let crossHits = 0;
  for (const s of aLifeStars) if (bLoveStars.has(s)) crossHits += 1;
  for (const s of bLifeStars) if (aLoveStars.has(s)) crossHits += 1;

  const chemistry = Math.min(98, 62 + crossHits * 14 + (seed % 24));
  const communication = Math.min(96, 54 + ((seed >> 4) % 36));
  const ambition = Math.min(97, 58 + ((seed >> 8) % 34));
  const tension = Math.min(95, 42 + ((seed >> 12) % 44));

  const archetypes = [
    'Magnetic Friction',
    'Quiet Mirrors',
    'High-Voltage Allies',
    'Karmic Counterweights',
    'Velvet & Steel',
    'Unfinished Conversation',
  ];

  return {
    archetype: archetypes[seed % archetypes.length],
    scores: { chemistry, communication, ambition, tension },
    crossHits,
  };
}

export function encodeInviteLink(profile) {
  const payload = JSON.stringify({
    n: profile.name,
    d: profile.birthDate,
    h: profile.birthHour,
    g: profile.gender,
  });
  if (typeof btoa === 'function') {
    return btoa(unescape(encodeURIComponent(payload)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  return Buffer.from(payload, 'utf8').toString('base64url');
}

export function decodeInviteLink(token) {
  try {
    let raw;
    if (typeof atob === 'function') {
      const padded = token.replace(/-/g, '+').replace(/_/g, '/');
      raw = decodeURIComponent(escape(atob(padded)));
    } else {
      raw = Buffer.from(token, 'base64url').toString('utf8');
    }
    const obj = JSON.parse(raw);
    if (!obj?.d) return null;
    return {
      name: String(obj.n || 'Friend').slice(0, 32),
      birthDate: String(obj.d),
      birthHour: Number.isFinite(Number(obj.h)) ? Number(obj.h) : 12,
      gender: obj.g === 'male' ? 'male' : 'female',
    };
  } catch {
    return null;
  }
}
