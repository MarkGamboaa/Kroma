import type { HarmonyMode, ThemeConfig } from './tokens';

export type MoodId =
  | 'editorial'
  | 'fintech'
  | 'playful'
  | 'minimal'
  | 'brutalist'
  | 'cozy'
  | 'developer'
  | 'luxury';

export interface MoodDefinition {
  id: MoodId;
  label: string;
  tagline: string;
  dotHex: string;
  hue: number;
  chroma: number;
  neutralTint: number;
  harmony: HarmonyMode;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  baseFontSize: number;
  typeRatio: number;
  radiusBase: number;
  spacingScale: number;
}

export interface VibeResult {
  config: Partial<ThemeConfig>;
  summary: string;
  matchedKeywords: string[];
}

const VALID_TYPE_RATIOS = [1.067, 1.125, 1.2, 1.25, 1.333] as const;

export const MOOD_CHIPS: MoodDefinition[] = [
  {
    id: 'editorial',
    label: 'Editorial',
    tagline: 'Warm ink & serif',
    dotHex: '#c2593f',
    hue: 28,
    chroma: 0.17,
    neutralTint: 0.016,
    harmony: 'split',
    displayFont: 'Fraunces',
    bodyFont: 'Source Serif 4',
    monoFont: 'IBM Plex Mono',
    baseFontSize: 16,
    typeRatio: 1.25,
    radiusBase: 6,
    spacingScale: 1.05,
  },
  {
    id: 'fintech',
    label: 'Fintech',
    tagline: 'Crisp trust blue',
    dotHex: '#0b6bcb',
    hue: 248,
    chroma: 0.2,
    neutralTint: 0.012,
    harmony: 'analogous',
    displayFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    monoFont: 'JetBrains Mono',
    baseFontSize: 15,
    typeRatio: 1.2,
    radiusBase: 8,
    spacingScale: 1.0,
  },
  {
    id: 'playful',
    label: 'Playful',
    tagline: 'Bright coral pop',
    dotHex: '#e85d3f',
    hue: 22,
    chroma: 0.24,
    neutralTint: 0.014,
    harmony: 'triadic',
    displayFont: 'Bricolage Grotesque',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'Space Mono',
    baseFontSize: 16,
    typeRatio: 1.25,
    radiusBase: 16,
    spacingScale: 1.05,
  },
  {
    id: 'minimal',
    label: 'Minimal',
    tagline: 'Quiet slate & air',
    dotHex: '#52657a',
    hue: 230,
    chroma: 0.08,
    neutralTint: 0.005,
    harmony: 'analogous',
    displayFont: 'Inter',
    bodyFont: 'Inter',
    monoFont: 'IBM Plex Mono',
    baseFontSize: 15,
    typeRatio: 1.125,
    radiusBase: 6,
    spacingScale: 1.1,
  },
  {
    id: 'brutalist',
    label: 'Brutalist',
    tagline: 'Sharp grid & punch',
    dotHex: '#d9381e',
    hue: 24,
    chroma: 0.25,
    neutralTint: 0.0,
    harmony: 'complementary',
    displayFont: 'Archivo',
    bodyFont: 'IBM Plex Sans',
    monoFont: 'Space Mono',
    baseFontSize: 15,
    typeRatio: 1.333,
    radiusBase: 0,
    spacingScale: 0.95,
  },
  {
    id: 'cozy',
    label: 'Cozy',
    tagline: 'Earthy sage & amber',
    dotHex: '#558b52',
    hue: 145,
    chroma: 0.14,
    neutralTint: 0.022,
    harmony: 'analogous',
    displayFont: 'Young Serif',
    bodyFont: 'DM Sans',
    monoFont: 'IBM Plex Mono',
    baseFontSize: 16,
    typeRatio: 1.2,
    radiusBase: 14,
    spacingScale: 1.05,
  },
  {
    id: 'developer',
    label: 'Developer',
    tagline: 'Dense & monospace',
    dotHex: '#0e9f8b',
    hue: 184,
    chroma: 0.18,
    neutralTint: 0.008,
    harmony: 'analogous',
    displayFont: 'Space Grotesk',
    bodyFont: 'IBM Plex Sans',
    monoFont: 'JetBrains Mono',
    baseFontSize: 14,
    typeRatio: 1.125,
    radiusBase: 6,
    spacingScale: 0.9,
  },
  {
    id: 'luxury',
    label: 'Luxury',
    tagline: 'Refined gold & serif',
    dotHex: '#b88933',
    hue: 78,
    chroma: 0.13,
    neutralTint: 0.015,
    harmony: 'complementary',
    displayFont: 'Instrument Serif',
    bodyFont: 'Work Sans',
    monoFont: 'IBM Plex Mono',
    baseFontSize: 16,
    typeRatio: 1.333,
    radiusBase: 4,
    spacingScale: 1.15,
  },
];

export const SAMPLE_VIBES = [
  'matcha cafe',
  'developer docs',
  'swiss poster',
  'nordic spa',
] as const;

const MOOD_MAP: Record<MoodId, MoodDefinition> = MOOD_CHIPS.reduce(
  (acc, mood) => {
    acc[mood.id] = mood;
    return acc;
  },
  {} as Record<MoodId, MoodDefinition>
);

interface LexiconRule {
  keywords: string[];
  moods?: MoodId[];
  hue?: number;
  chroma?: number;
  neutralTint?: number;
  harmony?: HarmonyMode;
  displayFont?: string;
  bodyFont?: string;
  monoFont?: string;
  baseFontSize?: number;
  typeRatio?: number;
  radiusBase?: number;
  spacingScale?: number;
}

const KEYWORD_RULES: LexiconRule[] = [
  {
    keywords: ['matcha', 'tea', 'pistachio', 'moss', 'forest', 'botanical', 'plant', 'garden'],
    moods: ['cozy', 'minimal'],
    hue: 144,
    chroma: 0.14,
    neutralTint: 0.02,
    harmony: 'analogous',
  },
  {
    keywords: ['cafe', 'coffee', 'espresso', 'bakery', 'roast', 'latte', 'bistro'],
    moods: ['cozy', 'editorial'],
    hue: 48,
    chroma: 0.14,
    neutralTint: 0.024,
    radiusBase: 12,
  },
  {
    keywords: ['docs', 'documentation', 'developer', 'dev', 'cli', 'api', 'sdk', 'code', 'terminal'],
    moods: ['developer', 'minimal'],
    hue: 196,
    chroma: 0.17,
    neutralTint: 0.008,
    displayFont: 'Space Grotesk',
    bodyFont: 'IBM Plex Sans',
    monoFont: 'JetBrains Mono',
    radiusBase: 6,
  },
  {
    keywords: ['swiss', 'poster', 'bauhaus', 'architecture', 'gallery', 'monograph'],
    moods: ['brutalist', 'minimal'],
    hue: 25,
    chroma: 0.24,
    neutralTint: 0.002,
    displayFont: 'Archivo',
    bodyFont: 'IBM Plex Sans',
    radiusBase: 0,
    typeRatio: 1.333,
  },
  {
    keywords: ['nordic', 'spa', 'wellness', 'calm', 'zen', 'linen', 'ceramic', 'studio'],
    moods: ['minimal', 'cozy'],
    hue: 195,
    chroma: 0.08,
    neutralTint: 0.014,
    displayFont: 'Manrope',
    bodyFont: 'Work Sans',
    radiusBase: 12,
    spacingScale: 1.15,
  },
  {
    keywords: ['fintech', 'bank', 'finance', 'ledger', 'stripe', 'payment', 'analytics', 'saas', 'b2b'],
    moods: ['fintech'],
    hue: 245,
    chroma: 0.2,
    neutralTint: 0.012,
    displayFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    radiusBase: 8,
  },
  {
    keywords: ['editorial', 'magazine', 'journal', 'news', 'blog', 'book', 'publishing', 'essay'],
    moods: ['editorial'],
    displayFont: 'Fraunces',
    bodyFont: 'Source Serif 4',
    typeRatio: 1.25,
  },
  {
    keywords: ['luxury', 'fashion', 'jewelry', 'atelier', 'hotel', 'boutique', 'watch', 'wine'],
    moods: ['luxury', 'editorial'],
    hue: 74,
    chroma: 0.12,
    neutralTint: 0.016,
    displayFont: 'Instrument Serif',
    bodyFont: 'Work Sans',
    radiusBase: 4,
    spacingScale: 1.15,
  },
  {
    keywords: ['playful', 'kids', 'game', 'toy', 'candy', 'party', 'fun', 'social', 'creative'],
    moods: ['playful'],
    chroma: 0.24,
    radiusBase: 16,
    harmony: 'triadic',
  },
  {
    keywords: ['ocean', 'sea', 'fjord', 'marine', 'sky', 'water', 'cloud', 'ice'],
    hue: 218,
    chroma: 0.16,
    neutralTint: 0.01,
  },
  {
    keywords: ['sunset', 'clay', 'terracotta', 'desert', 'warm', 'autumn', 'rust', 'coral'],
    hue: 32,
    chroma: 0.19,
    neutralTint: 0.02,
  },
  {
    keywords: ['amber', 'honey', 'gold', 'sun', 'citrus', 'lemon', 'marigold'],
    hue: 76,
    chroma: 0.18,
    neutralTint: 0.018,
  },
  {
    keywords: ['mint', 'emerald', 'jade', 'cyber', 'matrix', 'neon', 'acid'],
    hue: 162,
    chroma: 0.22,
    neutralTint: 0.006,
  },
  {
    keywords: ['berry', 'rose', 'cherry', 'crimson', 'ruby', 'plum'],
    hue: 12,
    chroma: 0.2,
    neutralTint: 0.012,
  },
  {
    keywords: ['brutal', 'sharp', 'bold', 'industrial', 'concrete', 'retro', 'zine'],
    moods: ['brutalist'],
    radiusBase: 0,
  },
  {
    keywords: ['soft', 'pill', 'rounded', 'friendly', 'gentle', 'bubbly'],
    radiusBase: 18,
    spacingScale: 1.1,
  },
  {
    keywords: ['dense', 'compact', 'dashboard', 'table', 'admin', 'ops'],
    baseFontSize: 14,
    spacingScale: 0.9,
    typeRatio: 1.125,
  },
  {
    keywords: ['serif', 'classic', 'literary', 'heritage'],
    displayFont: 'Playfair Display',
    bodyFont: 'Literata',
  },
];

function snapTypeRatio(value: number): number {
  let closest: number = VALID_TYPE_RATIOS[0];
  let bestDist = Math.abs(value - closest);
  for (const candidate of VALID_TYPE_RATIOS) {
    const dist = Math.abs(value - candidate);
    if (dist < bestDist) {
      bestDist = dist;
      closest = candidate;
    }
  }
  return closest;
}

function snapSpacingScale(value: number): number {
  const clamped = Math.max(0.85, Math.min(1.25, value));
  return Number((Math.round(clamped * 20) / 20).toFixed(2));
}

function snapBaseFontSize(value: number): number {
  return Math.max(14, Math.min(18, Math.round(value)));
}

function snapRadiusBase(value: number): number {
  return Math.max(0, Math.min(20, Math.round(value)));
}

function clampChroma(value: number): number {
  return Number(Math.max(0.04, Math.min(0.3, value)).toFixed(3));
}

function clampNeutralTint(value: number): number {
  return Number(Math.max(0, Math.min(0.035, value)).toFixed(3));
}

function averageCircularHues(hues: number[], weights?: number[]): number {
  if (hues.length === 0) return 220;
  let sinSum = 0;
  let cosSum = 0;
  hues.forEach((h, idx) => {
    const w = weights ? weights[idx] : 1;
    const rad = (h * Math.PI) / 180;
    sinSum += Math.sin(rad) * w;
    cosSum += Math.cos(rad) * w;
  });
  if (Math.hypot(sinSum, cosSum) < 1e-4) {
    return ((Math.round(hues[0]) % 360) + 360) % 360;
  }
  const deg = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;
  return ((Math.round(deg) % 360) + 360) % 360;
}

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function toTitleCase(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function blendMoods(moodIds: MoodId[]): VibeResult {
  const uniqueIds = Array.from(new Set(moodIds)).slice(0, 3);
  if (uniqueIds.length === 0) {
    return {
      config: {},
      summary: 'Pick 1 to 3 moods to blend a system.',
      matchedKeywords: [],
    };
  }

  const moods = uniqueIds.map((id) => MOOD_MAP[id]).filter(Boolean);
  const lead = moods[0];

  // Give slightly stronger weight to the lead mood while blending attributes smoothly.
  const weights = moods.map((_, idx) => (idx === 0 ? 1.25 : 1));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const weightedAvg = (getter: (m: MoodDefinition) => number) =>
    moods.reduce((sum, m, idx) => sum + getter(m) * weights[idx], 0) / totalWeight;

  const primaryHue = averageCircularHues(
    moods.map((m) => m.hue),
    weights
  );
  const primaryChroma = clampChroma(weightedAvg((m) => m.chroma));
  const neutralTint = clampNeutralTint(weightedAvg((m) => m.neutralTint));
  const baseFontSize = snapBaseFontSize(weightedAvg((m) => m.baseFontSize));
  const typeRatio = snapTypeRatio(weightedAvg((m) => m.typeRatio));
  const radiusBase = snapRadiusBase(weightedAvg((m) => m.radiusBase));
  const spacingScale = snapSpacingScale(weightedAvg((m) => m.spacingScale));

  const name =
    moods.length === 1
      ? `${lead.label} System`
      : moods.map((m) => m.label).join(' + ');

  const summary = `${lead.displayFont} + ${lead.bodyFont} | Hue ${primaryHue}deg | Radius ${radiusBase}px`;

  return {
    config: {
      name,
      primaryHue,
      primaryChroma,
      neutralTint,
      harmony: lead.harmony,
      displayFont: lead.displayFont,
      bodyFont: lead.bodyFont,
      monoFont: lead.monoFont,
      baseFontSize,
      typeRatio,
      radiusBase,
      spacingScale,
    },
    summary,
    matchedKeywords: moods.map((m) => m.label),
  };
}

export function generateThemeFromPrompt(rawPrompt: string): VibeResult {
  const normalized = rawPrompt.trim().toLowerCase();
  if (!normalized) {
    return {
      config: {},
      summary: 'Describe a brand, mood, or aesthetic to generate tokens.',
      matchedKeywords: [],
    };
  }

  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
  const matchedKeywords: string[] = [];
  const collectedMoods: MoodId[] = [];
  const explicitHues: number[] = [];
  const chromas: number[] = [];
  const tints: number[] = [];
  const radii: number[] = [];
  const spacings: number[] = [];
  const fontSizes: number[] = [];
  const ratios: number[] = [];

  let displayFont: string | undefined;
  let bodyFont: string | undefined;
  let monoFont: string | undefined;
  let harmony: HarmonyMode | undefined;

  for (const rule of KEYWORD_RULES) {
    const hits = rule.keywords.filter(
      (kw) => tokens.includes(kw) || normalized.includes(kw)
    );
    if (hits.length === 0) continue;

    matchedKeywords.push(hits[0]);
    if (rule.moods) {
      for (const m of rule.moods) {
        if (!collectedMoods.includes(m)) collectedMoods.push(m);
      }
    }
    if (rule.hue !== undefined) explicitHues.push(rule.hue);
    if (rule.chroma !== undefined) chromas.push(rule.chroma);
    if (rule.neutralTint !== undefined) tints.push(rule.neutralTint);
    if (rule.radiusBase !== undefined) radii.push(rule.radiusBase);
    if (rule.spacingScale !== undefined) spacings.push(rule.spacingScale);
    if (rule.baseFontSize !== undefined) fontSizes.push(rule.baseFontSize);
    if (rule.typeRatio !== undefined) ratios.push(rule.typeRatio);
    if (rule.displayFont && !displayFont) displayFont = rule.displayFont;
    if (rule.bodyFont && !bodyFont) bodyFont = rule.bodyFont;
    if (rule.monoFont && !monoFont) monoFont = rule.monoFont;
    if (rule.harmony && !harmony) harmony = rule.harmony;
  }

  // Fallback deterministically from FNV-1a hash when no lexicon words matched.
  const hash = fnv1aHash(normalized);
  if (collectedMoods.length === 0) {
    const fallbackMood = MOOD_CHIPS[hash % MOOD_CHIPS.length];
    collectedMoods.push(fallbackMood.id);
  }

  const baseResult = blendMoods(collectedMoods.slice(0, 3));
  const base = baseResult.config;

  // Deterministic offset so similar unmapped prompts still map cleanly & uniquely.
  const hashHue = 20 + ((hash >>> 8) % 310);
  const primaryHue =
    explicitHues.length > 0
      ? averageCircularHues(explicitHues)
      : matchedKeywords.length > 0
        ? (base.primaryHue ?? hashHue)
        : hashHue;

  const avg = (list: number[], fallback: number) =>
    list.length > 0 ? list.reduce((a, b) => a + b, 0) / list.length : fallback;

  const primaryChroma = clampChroma(avg(chromas, base.primaryChroma ?? 0.16));
  const neutralTint = clampNeutralTint(avg(tints, base.neutralTint ?? 0.012));
  const radiusBase = snapRadiusBase(avg(radii, base.radiusBase ?? 8));
  const spacingScale = snapSpacingScale(avg(spacings, base.spacingScale ?? 1.0));
  const baseFontSize = snapBaseFontSize(avg(fontSizes, base.baseFontSize ?? 15));
  const typeRatio = snapTypeRatio(avg(ratios, base.typeRatio ?? 1.2));

  const finalDisplay = displayFont ?? base.displayFont ?? 'Plus Jakarta Sans';
  const finalBody = bodyFont ?? base.bodyFont ?? 'Inter';
  const finalMono = monoFont ?? base.monoFont ?? 'JetBrains Mono';
  const finalHarmony = harmony ?? base.harmony ?? 'analogous';

  const name = toTitleCase(rawPrompt) || 'Kroma Blend';
  const summary = `${finalDisplay} + ${finalBody} | Hue ${primaryHue}deg | Radius ${radiusBase}px`;

  return {
    config: {
      name,
      primaryHue,
      primaryChroma,
      neutralTint,
      harmony: finalHarmony,
      displayFont: finalDisplay,
      bodyFont: finalBody,
      monoFont: finalMono,
      baseFontSize,
      typeRatio,
      radiusBase,
      spacingScale,
    },
    summary,
    matchedKeywords: Array.from(new Set(matchedKeywords)),
  };
}
