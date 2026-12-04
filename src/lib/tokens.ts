import {
  clampChroma,
  converter,
  formatHex,
  parse,
  wcagContrast,
  type Oklch,
} from 'culori';

export type RampStep =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900
  | 950;

export const RAMP_STEPS: RampStep[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
];

export type HarmonyMode =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'split'
  | 'custom';

export interface ThemeConfig {
  name: string;
  primaryHue: number; // 0 - 360
  primaryChroma: number; // 0 - 0.32
  neutralTint: number; // 0 - 0.04 (chroma on neutral ramp)
  harmony: HarmonyMode;
  customAccentHue: number; // 0 - 360
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  baseFontSize: number; // 14 - 18 px
  typeRatio: number; // 1.125 - 1.333
  radiusBase: number; // 0 - 20 px
  spacingScale: number; // 0.85 - 1.25
}

export interface Swatch {
  step: RampStep;
  hex: string;
  oklchCss: string;
  l: number;
  c: number;
  h: number;
  textOnSwatch: '#ffffff' | '#09090b';
}

export type ColorRamp = Record<RampStep, Swatch>;

export interface SemanticTokens {
  surfaceCanvas: string;
  surfaceCard: string;
  surfaceSubtle: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderSubtle: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  primaryFg: string;
  primarySubtle: string;
  primarySubtleFg: string;
  accent: string;
  accentFg: string;
  success: string;
  successSubtle: string;
  successFg: string;
  warning: string;
  warningSubtle: string;
  warningFg: string;
  danger: string;
  dangerSubtle: string;
  dangerFg: string;
}

export interface ContrastCheck {
  id: string;
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
  gradeLabel: 'Very clear' | 'Clear' | 'Large text only' | 'Low contrast';
  passesNormal: boolean;
  passesLarge: boolean;
}

export interface TypographyStep {
  name: string;
  rem: number;
  px: number;
  lineHeight: number;
  letterSpacing: string;
}

export interface GeneratedSystem {
  ramps: {
    primary: ColorRamp;
    neutral: ColorRamp;
    accent: ColorRamp;
    success: ColorRamp;
    warning: ColorRamp;
    danger: ColorRamp;
  };
  semantic: {
    light: SemanticTokens;
    dark: SemanticTokens;
  };
  typography: TypographyStep[];
  radii: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  contrast: {
    light: ContrastCheck[];
    dark: ContrastCheck[];
  };
}

const toOklch = converter('oklch');

// Perceptually balanced lightness curve from 50 (brightest) to 950 (deepest)
const LIGHTNESS_CURVE: Record<RampStep, number> = {
  50: 0.975,
  100: 0.94,
  200: 0.875,
  300: 0.79,
  400: 0.695,
  500: 0.595,
  600: 0.51,
  700: 0.43,
  800: 0.345,
  900: 0.255,
  950: 0.165,
};

// Bell-shaped chroma multiplier so light/dark ends stay natural & crisp
const CHROMA_CURVE: Record<RampStep, number> = {
  50: 0.14,
  100: 0.28,
  200: 0.5,
  300: 0.74,
  400: 0.92,
  500: 1.0,
  600: 0.98,
  700: 0.88,
  800: 0.72,
  900: 0.54,
  950: 0.36,
};

function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function makeSwatch(step: RampStep, l: number, c: number, h: number): Swatch {
  const raw: Oklch = { mode: 'oklch', l, c: Math.max(0, c), h: wrapHue(h) };
  // Gamut-map into sRGB by clamping chroma while preserving perceptual lightness & hue
  const clamped = clampChroma(raw, 'oklch', 'rgb') as Oklch;
  const hex = formatHex(clamped) ?? '#000000';
  const finalL = Number((clamped.l ?? l).toFixed(4));
  const finalC = Number((clamped.c ?? 0).toFixed(4));
  const finalH = Number((clamped.h ?? h).toFixed(1));
  const oklchCss = `oklch(${(finalL * 100).toFixed(1)}% ${finalC.toFixed(3)} ${finalH.toFixed(1)})`;

  const contrastWhite = wcagContrast(hex, '#ffffff');
  const contrastBlack = wcagContrast(hex, '#09090b');
  const textOnSwatch = contrastWhite >= contrastBlack ? '#ffffff' : '#09090b';

  return {
    step,
    hex,
    oklchCss,
    l: finalL,
    c: finalC,
    h: finalH,
    textOnSwatch,
  };
}

export function generateRamp(hue: number, peakChroma: number): ColorRamp {
  const ramp = {} as ColorRamp;
  for (const step of RAMP_STEPS) {
    ramp[step] = makeSwatch(
      step,
      LIGHTNESS_CURVE[step],
      peakChroma * CHROMA_CURVE[step],
      hue
    );
  }
  return ramp;
}

export function generateNeutralRamp(hue: number, tint: number): ColorRamp {
  const ramp = {} as ColorRamp;
  const neutralLightness: Record<RampStep, number> = {
    50: 0.985,
    100: 0.96,
    200: 0.915,
    300: 0.85,
    400: 0.71,
    500: 0.56,
    600: 0.44,
    700: 0.34,
    800: 0.245,
    900: 0.175,
    950: 0.125,
  };

  for (const step of RAMP_STEPS) {
    const chromaFactor = step === 50 || step === 950 ? 0.45 : 1;
    ramp[step] = makeSwatch(
      step,
      neutralLightness[step],
      tint * chromaFactor,
      hue
    );
  }
  return ramp;
}

export function resolveAccentHue(config: ThemeConfig): number {
  switch (config.harmony) {
    case 'analogous':
      return wrapHue(config.primaryHue + 32);
    case 'complementary':
      return wrapHue(config.primaryHue + 180);
    case 'triadic':
      return wrapHue(config.primaryHue + 120);
    case 'split':
      return wrapHue(config.primaryHue + 150);
    case 'custom':
      return wrapHue(config.customAccentHue);
  }
}

export function hexToOklchControls(hex: string): { h: number; c: number } | null {
  const parsed = parse(hex);
  if (!parsed) return null;
  const ok = toOklch(parsed);
  if (!ok) return null;
  return {
    h: Math.round(wrapHue(ok.h ?? 0)),
    c: Number(Math.min(0.32, Math.max(0.01, ok.c ?? 0.15)).toFixed(3)),
  };
}

function pickBestForeground(bgHex: string, lightHex: string, darkHex: string): string {
  return wcagContrast(bgHex, lightHex) >= wcagContrast(bgHex, darkHex)
    ? lightHex
    : darkHex;
}

function evaluateContrast(
  id: string,
  label: string,
  fg: string,
  bg: string
): ContrastCheck {
  const ratio = Number(wcagContrast(fg, bg).toFixed(2));
  let grade: ContrastCheck['grade'] = 'Fail';
  let gradeLabel: ContrastCheck['gradeLabel'] = 'Low contrast';
  if (ratio >= 7) {
    grade = 'AAA';
    gradeLabel = 'Very clear';
  } else if (ratio >= 4.5) {
    grade = 'AA';
    gradeLabel = 'Clear';
  } else if (ratio >= 3) {
    grade = 'AA Large';
    gradeLabel = 'Large text only';
  }

  return {
    id,
    label,
    fg,
    bg,
    ratio,
    grade,
    gradeLabel,
    passesNormal: ratio >= 4.5,
    passesLarge: ratio >= 3,
  };
}

export function generateDesignSystem(config: ThemeConfig): GeneratedSystem {
  const accentHue = resolveAccentHue(config);
  const statusChroma = Math.min(0.22, Math.max(0.14, config.primaryChroma * 0.92));

  const primary = generateRamp(config.primaryHue, config.primaryChroma);
  const neutral = generateNeutralRamp(config.primaryHue, config.neutralTint);
  const accent = generateRamp(accentHue, Math.max(0.12, config.primaryChroma * 0.95));
  const success = generateRamp(148, statusChroma);
  const warning = generateRamp(72, Math.min(0.19, statusChroma));
  const danger = generateRamp(25, Math.min(0.23, statusChroma + 0.02));

  // Light Mode Semantic Tokens
  const lightPrimaryBg = primary[600].hex;
  const lightAccentBg = accent[600].hex;
  const light: SemanticTokens = {
    surfaceCanvas: neutral[50].hex,
    surfaceCard: '#ffffff',
    surfaceSubtle: neutral[100].hex,
    surfaceElevated: '#ffffff',
    textPrimary: neutral[950].hex,
    textSecondary: neutral[700].hex,
    textMuted: neutral[600].hex,
    borderSubtle: neutral[200].hex,
    borderStrong: neutral[300].hex,
    primary: lightPrimaryBg,
    primaryHover: primary[700].hex,
    primaryFg: pickBestForeground(lightPrimaryBg, '#ffffff', neutral[950].hex),
    primarySubtle: primary[100].hex,
    primarySubtleFg: primary[800].hex,
    accent: lightAccentBg,
    accentFg: pickBestForeground(lightAccentBg, '#ffffff', neutral[950].hex),
    success: success[600].hex,
    successSubtle: success[100].hex,
    successFg: success[800].hex,
    warning: warning[600].hex,
    warningSubtle: warning[100].hex,
    warningFg: warning[800].hex,
    danger: danger[600].hex,
    dangerSubtle: danger[100].hex,
    dangerFg: danger[800].hex,
  };

  // Dark Mode Semantic Tokens
  const darkPrimaryBg = primary[400].hex;
  const darkAccentBg = accent[400].hex;
  const dark: SemanticTokens = {
    surfaceCanvas: neutral[950].hex,
    surfaceCard: neutral[900].hex,
    surfaceSubtle: neutral[800].hex,
    surfaceElevated: neutral[800].hex,
    textPrimary: neutral[50].hex,
    textSecondary: neutral[300].hex,
    textMuted: neutral[400].hex,
    borderSubtle: neutral[800].hex,
    borderStrong: neutral[700].hex,
    primary: darkPrimaryBg,
    primaryHover: primary[300].hex,
    primaryFg: pickBestForeground(darkPrimaryBg, '#ffffff', neutral[950].hex),
    primarySubtle: primary[950].hex,
    primarySubtleFg: primary[200].hex,
    accent: darkAccentBg,
    accentFg: pickBestForeground(darkAccentBg, '#ffffff', neutral[950].hex),
    success: success[400].hex,
    successSubtle: success[950].hex,
    successFg: success[200].hex,
    warning: warning[400].hex,
    warningSubtle: warning[950].hex,
    warningFg: warning[200].hex,
    danger: danger[400].hex,
    dangerSubtle: danger[950].hex,
    dangerFg: danger[200].hex,
  };

  // Modular Typography Scale
  const steps: Array<{ name: string; power: number; lh: number; ls: string }> = [
    { name: 'xs', power: -1.5, lh: 1.45, ls: '0.01em' },
    { name: 'sm', power: -0.75, lh: 1.5, ls: '0em' },
    { name: 'base', power: 0, lh: 1.6, ls: '0em' },
    { name: 'lg', power: 1, lh: 1.45, ls: '-0.01em' },
    { name: 'xl', power: 2, lh: 1.32, ls: '-0.015em' },
    { name: '2xl', power: 3, lh: 1.2, ls: '-0.025em' },
    { name: '3xl', power: 4, lh: 1.12, ls: '-0.03em' },
    { name: '4xl', power: 5, lh: 1.05, ls: '-0.035em' },
  ];

  const typography: TypographyStep[] = steps.map(({ name, power, lh, ls }) => {
    const px = Number((config.baseFontSize * Math.pow(config.typeRatio, power)).toFixed(1));
    const rem = Number((px / 16).toFixed(3));
    return { name, rem, px, lineHeight: lh, letterSpacing: ls };
  });

  const radii = {
    sm: Math.max(0, Math.round(config.radiusBase * 0.5)),
    md: Math.round(config.radiusBase),
    lg: Math.round(config.radiusBase * 1.5),
    xl: Math.round(config.radiusBase * 2.25),
    full: 9999,
  };

  const buildChecks = (s: SemanticTokens): ContrastCheck[] => [
    evaluateContrast('body-canvas', 'Primary Text / Canvas', s.textPrimary, s.surfaceCanvas),
    evaluateContrast('sec-card', 'Secondary Text / Card', s.textSecondary, s.surfaceCard),
    evaluateContrast('muted-card', 'Muted Text / Card', s.textMuted, s.surfaceCard),
    evaluateContrast('btn-primary', 'Primary Button Label', s.primaryFg, s.primary),
    evaluateContrast('badge-primary', 'Subtle Badge Text', s.primarySubtleFg, s.primarySubtle),
    evaluateContrast('btn-accent', 'Accent Button Label', s.accentFg, s.accent),
    evaluateContrast('primary-canvas', 'Primary Accent / Card', s.primary, s.surfaceCard),
  ];

  return {
    ramps: { primary, neutral, accent, success, warning, danger },
    semantic: { light, dark },
    typography,
    radii,
    contrast: {
      light: buildChecks(light),
      dark: buildChecks(dark),
    },
  };
}
