import { hexToOklchControls, type HarmonyMode, type ThemeConfig } from './tokens';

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

// Snap theme settings from outside (e.g. the AI) onto values the sidebar controls can show.
export function fitToControls(config: Partial<ThemeConfig>): Partial<ThemeConfig> {
  const out = { ...config };
  const hue = (h: number) => ((Math.round(h) % 360) + 360) % 360;
  if (out.primaryHue !== undefined) out.primaryHue = hue(out.primaryHue);
  if (out.customAccentHue !== undefined) out.customAccentHue = hue(out.customAccentHue);
  if (out.primaryChroma !== undefined) out.primaryChroma = clampChroma(out.primaryChroma);
  if (out.neutralTint !== undefined) out.neutralTint = clampNeutralTint(out.neutralTint);
  if (out.baseFontSize !== undefined) out.baseFontSize = snapBaseFontSize(out.baseFontSize);
  if (out.typeRatio !== undefined) out.typeRatio = snapTypeRatio(out.typeRatio);
  if (out.radiusBase !== undefined) out.radiusBase = snapRadiusBase(out.radiusBase);
  if (out.spacingScale !== undefined) out.spacingScale = snapSpacingScale(out.spacingScale);
  return out;
}

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// Plain color words set the main color directly, ahead of mood and keyword colors.
const COLOR_WORDS: Record<string, { hue: number; chroma?: number }> = {
  red: { hue: 27 },
  orange: { hue: 55 },
  yellow: { hue: 95 },
  green: { hue: 145 },
  teal: { hue: 190 },
  cyan: { hue: 210 },
  blue: { hue: 255 },
  navy: { hue: 262, chroma: 0.13 },
  indigo: { hue: 275 },
  violet: { hue: 295 },
  purple: { hue: 305 },
  lavender: { hue: 300, chroma: 0.1 },
  magenta: { hue: 330 },
  pink: { hue: 355 },
  brown: { hue: 50, chroma: 0.08 },
  beige: { hue: 75, chroma: 0.05 },
  gray: { hue: 250, chroma: 0.04 },
  grey: { hue: 250, chroma: 0.04 },
};

// Hues closer than this read as the same color, so they don't make a useful accent.
const MIN_ACCENT_DISTANCE = 40;

function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// Position of the first whole-word match ("ice" must not match "nice"); simple plurals count.
function wordPosition(tokens: string[], word: string): number {
  return tokens.findIndex((t) => t === word || t === `${word}s` || t === `${word}es`);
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

  // The lead mood sets the main color; averaging hues would invent a color no mood has.
  const primaryHue = lead.hue;
  const accentMood = moods.slice(1).find((m) => hueDistance(m.hue, lead.hue) >= MIN_ACCENT_DISTANCE);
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

  const others = moods.slice(1).filter((m) => m !== accentMood).map((m) => m.label);
  const summary =
    moods.length === 1
      ? `${lead.label}: ${lead.tagline}`
      : [
          `${lead.label} colors`,
          accentMood && `${accentMood.label} accent`,
          others.length > 0 && `mixed with ${others.join(' + ')}`,
        ]
          .filter(Boolean)
          .join(', ');

  return {
    config: {
      name,
      primaryHue,
      primaryChroma,
      neutralTint,
      harmony: accentMood ? 'custom' : lead.harmony,
      ...(accentMood ? { customAccentHue: accentMood.hue } : {}),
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

export function generateThemeFromPrompt(
  rawPrompt: string,
  // Optional big color-name lookup (lib/colorNames), passed in so it can load on demand.
  findNamedColor?: (words: string[]) => { name: string; hex: string } | null
): VibeResult {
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
  const keywordHues: Array<{ pos: number; hue: number }> = [];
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
    const hits = rule.keywords
      .map((kw) => ({ kw, pos: wordPosition(tokens, kw) }))
      .filter((h) => h.pos >= 0)
      .sort((a, b) => a.pos - b.pos);
    if (hits.length === 0) continue;

    matchedKeywords.push(hits[0].kw);
    if (rule.moods) {
      for (const m of rule.moods) {
        if (!collectedMoods.includes(m)) collectedMoods.push(m);
      }
    }
    if (rule.hue !== undefined) keywordHues.push({ pos: hits[0].pos, hue: rule.hue });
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

  const hexMatch = normalized.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/);
  const hexColor = hexMatch ? hexToOklchControls(hexMatch[0]) : null;
  if (hexColor && hexMatch) matchedKeywords.unshift(hexMatch[0]);
  // Basic color words keep Kroma's own hues; the name list adds "sage", "midnight blue" and so on.
  const named = findNamedColor?.(tokens);
  const namedColor = named && !COLOR_WORDS[named.name] ? hexToOklchControls(named.hex) : null;
  if (namedColor && named) matchedKeywords.push(named.name);
  const colorHits = Object.entries(COLOR_WORDS)
    .map(([word, color]) => ({ word, ...color, pos: wordPosition(tokens, word) }))
    .filter((c) => c.pos >= 0)
    .sort((a, b) => a.pos - b.pos);
  matchedKeywords.push(...colorHits.map((c) => c.word));
  const understood = matchedKeywords.length > 0;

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
  // Candidate colors in priority order: hex code, color words, then keywords in prompt order.
  const hueCandidates = [
    ...(hexColor ? [hexColor.h] : []),
    ...(namedColor ? [namedColor.h] : []),
    ...colorHits.map((c) => c.hue),
    ...keywordHues.sort((a, b) => a.pos - b.pos).map((k) => k.hue),
  ];
  const primaryHue =
    hueCandidates[0] ?? (understood ? (base.primaryHue ?? hashHue) : hashHue);
  // The first clearly different color becomes the accent instead of being averaged in.
  const accentHue = hueCandidates.find((h) => hueDistance(h, primaryHue) >= MIN_ACCENT_DISTANCE);

  const avg = (list: number[], fallback: number) =>
    list.length > 0 ? list.reduce((a, b) => a + b, 0) / list.length : fallback;

  const primaryChroma = clampChroma(
    hexColor?.c ?? namedColor?.c ?? colorHits[0]?.chroma ?? avg(chromas, base.primaryChroma ?? 0.16)
  );
  const neutralTint = clampNeutralTint(avg(tints, base.neutralTint ?? 0.012));
  const radiusBase = snapRadiusBase(avg(radii, base.radiusBase ?? 8));
  const spacingScale = snapSpacingScale(avg(spacings, base.spacingScale ?? 1.0));
  const baseFontSize = snapBaseFontSize(avg(fontSizes, base.baseFontSize ?? 15));
  const typeRatio = snapTypeRatio(avg(ratios, base.typeRatio ?? 1.2));

  const finalDisplay = displayFont ?? base.displayFont ?? 'Plus Jakarta Sans';
  const finalBody = bodyFont ?? base.bodyFont ?? 'Inter';
  const finalMono = monoFont ?? base.monoFont ?? 'JetBrains Mono';
  const finalHarmony = accentHue !== undefined ? 'custom' : (harmony ?? base.harmony ?? 'analogous');

  const name = toTitleCase(rawPrompt) || 'Kroma Blend';
  const summary = understood
    ? `Matched: ${Array.from(new Set(matchedKeywords)).join(', ')}`
    : "Didn't recognize those words, so here's a surprise theme. Try a mood, a color or a kind of business.";

  return {
    config: {
      name,
      primaryHue,
      primaryChroma,
      neutralTint,
      harmony: finalHarmony,
      ...(accentHue !== undefined ? { customAccentHue: accentHue } : {}),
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
