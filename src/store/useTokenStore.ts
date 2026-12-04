import { create } from 'zustand';
import type { HarmonyMode, ThemeConfig } from '../lib/tokens';

export interface ThemePreset {
  id: string;
  label: string;
  tagline: string;
  config: ThemeConfig;
}

export const FONT_OPTIONS = {
  display: [
    'Bricolage Grotesque',
    'Space Grotesk',
    'Fraunces',
    'Instrument Serif',
    'Plus Jakarta Sans',
    'Inter',
  ],
  body: ['Inter', 'DM Sans', 'Plus Jakarta Sans', 'Space Grotesk'],
  mono: ['JetBrains Mono', 'ui-monospace'],
};

export const TYPE_RATIOS = [
  { label: 'Minor Second (1.067)', value: 1.067 },
  { label: 'Major Second (1.125)', value: 1.125 },
  { label: 'Minor Third (1.200)', value: 1.2 },
  { label: 'Major Third (1.250)', value: 1.25 },
  { label: 'Perfect Fourth (1.333)', value: 1.333 },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'linear-indigo',
    label: 'Cobalt Studio',
    tagline: 'Crisp SaaS indigo with cool slate neutrals',
    config: {
      name: 'Cobalt Studio',
      primaryHue: 258,
      primaryChroma: 0.22,
      neutralTint: 0.014,
      harmony: 'analogous',
      customAccentHue: 295,
      displayFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      baseFontSize: 15,
      typeRatio: 1.2,
      radiusBase: 10,
      spacingScale: 1,
    },
  },
  {
    id: 'editorial-terracotta',
    label: 'Editorial Clay',
    tagline: 'Warm terracotta with Fraunces serif typography',
    config: {
      name: 'Editorial Clay',
      primaryHue: 36,
      primaryChroma: 0.17,
      neutralTint: 0.016,
      harmony: 'split',
      customAccentHue: 195,
      displayFont: 'Fraunces',
      bodyFont: 'DM Sans',
      monoFont: 'JetBrains Mono',
      baseFontSize: 16,
      typeRatio: 1.25,
      radiusBase: 6,
      spacingScale: 1.05,
    },
  },
  {
    id: 'emerald-fintech',
    label: 'Pine Ledger',
    tagline: 'Trustworthy emerald fintech with sharp geometry',
    config: {
      name: 'Pine Ledger',
      primaryHue: 156,
      primaryChroma: 0.17,
      neutralTint: 0.01,
      harmony: 'analogous',
      customAccentHue: 190,
      displayFont: 'Bricolage Grotesque',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      baseFontSize: 15,
      typeRatio: 1.2,
      radiusBase: 8,
      spacingScale: 1,
    },
  },
  {
    id: 'swiss-mono',
    label: 'Swiss Signal',
    tagline: 'High-contrast vermilion on pure neutral paper',
    config: {
      name: 'Swiss Signal',
      primaryHue: 26,
      primaryChroma: 0.24,
      neutralTint: 0.003,
      harmony: 'complementary',
      customAccentHue: 210,
      displayFont: 'Space Grotesk',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      baseFontSize: 15,
      typeRatio: 1.25,
      radiusBase: 2,
      spacingScale: 0.95,
    },
  },
  {
    id: 'nordic-ocean',
    label: 'Fjord Cyan',
    tagline: 'Airy Nordic cyan with generous soft corners',
    config: {
      name: 'Fjord Cyan',
      primaryHue: 218,
      primaryChroma: 0.19,
      neutralTint: 0.018,
      harmony: 'triadic',
      customAccentHue: 340,
      displayFont: 'Bricolage Grotesque',
      bodyFont: 'DM Sans',
      monoFont: 'JetBrains Mono',
      baseFontSize: 15,
      typeRatio: 1.2,
      radiusBase: 14,
      spacingScale: 1.08,
    },
  },
];

export type PreviewMode = 'light' | 'dark';
export type PreviewTab = 'components' | 'colors' | 'typography' | 'tokens';

interface TokenStudioState {
  config: ThemeConfig;
  previewMode: PreviewMode;
  activeTab: PreviewTab;
  exportOpen: boolean;
  updateConfig: (patch: Partial<ThemeConfig>) => void;
  applyPreset: (preset: ThemePreset) => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setActiveTab: (tab: PreviewTab) => void;
  setExportOpen: (open: boolean) => void;
  setHarmony: (harmony: HarmonyMode) => void;
  randomize: () => void;
}

export function encodeConfigToHash(config: ThemeConfig): string {
  try {
    const json = JSON.stringify(config);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeConfigFromHash(hash: string): Partial<ThemeConfig> | null {
  try {
    const match = hash.match(/theme=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    let b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<ThemeConfig>;
    if (typeof parsed.primaryHue === 'number' && typeof parsed.primaryChroma === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function getInitialConfig(): ThemeConfig {
  const base = THEME_PRESETS[0].config;
  if (typeof window !== 'undefined' && window.location.hash) {
    const fromHash = decodeConfigFromHash(window.location.hash);
    if (fromHash) {
      return { ...base, ...fromHash };
    }
  }
  return base;
}

export const useTokenStore = create<TokenStudioState>((set) => ({
  config: getInitialConfig(),
  previewMode: 'light',
  activeTab: 'components',
  exportOpen: false,

  updateConfig: (patch) =>
    set((state) => ({
      config: { ...state.config, ...patch },
    })),

  applyPreset: (preset) =>
    set({
      config: { ...preset.config },
    }),

  setPreviewMode: (previewMode) => set({ previewMode }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setExportOpen: (exportOpen) => set({ exportOpen }),

  setHarmony: (harmony) =>
    set((state) => ({
      config: { ...state.config, harmony },
    })),

  randomize: () =>
    set((state) => {
      const hue = Math.floor(Math.random() * 360);
      const chroma = Number((0.14 + Math.random() * 0.12).toFixed(3));
      const tint = Number((0.004 + Math.random() * 0.02).toFixed(3));
      const harmonies: HarmonyMode[] = ['analogous', 'complementary', 'triadic', 'split'];
      const harmony = harmonies[Math.floor(Math.random() * harmonies.length)];
      const displayFont =
        FONT_OPTIONS.display[Math.floor(Math.random() * FONT_OPTIONS.display.length)];
      const radiusBase = [2, 6, 8, 10, 14, 16][Math.floor(Math.random() * 6)];

      return {
        config: {
          ...state.config,
          name: `Custom #${hue}`,
          primaryHue: hue,
          primaryChroma: chroma,
          neutralTint: tint,
          harmony,
          displayFont,
          radiusBase,
        },
      };
    }),
}));
