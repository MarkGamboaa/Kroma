import { create } from 'zustand';
import type { HarmonyMode, ThemeConfig } from '../lib/tokens';

export interface ThemePreset {
  id: string;
  label: string;
  tagline: string;
  config: ThemeConfig;
}

// Grouped for <optgroup>; every name must be a Google Fonts family (see lib/fonts.ts).
export const FONT_OPTIONS = {
  display: {
    Sans: [
      'Bricolage Grotesque',
      'Space Grotesk',
      'Plus Jakarta Sans',
      'Inter',
      'Manrope',
      'Sora',
      'Outfit',
      'Syne',
      'Archivo',
    ],
    Serif: [
      'Fraunces',
      'Instrument Serif',
      'Playfair Display',
      'DM Serif Display',
      'Newsreader',
      'Young Serif',
    ],
  },
  body: {
    Sans: ['Inter', 'DM Sans', 'Plus Jakarta Sans', 'Space Grotesk', 'Manrope', 'IBM Plex Sans', 'Work Sans'],
    Serif: ['Source Serif 4', 'Literata'],
  },
  mono: {
    Mono: ['JetBrains Mono', 'IBM Plex Mono', 'Fira Code', 'Space Mono'],
  },
} satisfies Record<string, Record<string, string[]>>;

export const ALL_FONTS = [
  ...new Set(Object.values(FONT_OPTIONS).flatMap((groups) => Object.values(groups).flat())),
];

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
    tagline: 'Indigo · Plus Jakarta Sans',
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
    tagline: 'Terracotta · Fraunces serif',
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
    tagline: 'Emerald · Bricolage Grotesque',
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
    tagline: 'Vermilion · Space Grotesk',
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
    tagline: 'Cyan · Bricolage Grotesque',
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
export type AppView = 'landing' | 'workbench';
export type AppTheme = 'light' | 'dark';

const APP_THEME_STORAGE_KEY = 'kroma-app-theme';

function getInitialAppTheme(): AppTheme {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(APP_THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
  }
  return 'light';
}

function syncAppThemeDom(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#17191d' : '#faf9f6');
  }
  try {
    window.localStorage.setItem(APP_THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

interface TokenStudioState {
  view: AppView;
  appTheme: AppTheme;
  config: ThemeConfig;
  previewMode: PreviewMode;
  activeTab: PreviewTab;
  exportOpen: boolean;
  sidebarOpen: boolean;
  past: ThemeConfig[];
  setAppTheme: (theme: AppTheme) => void;
  toggleAppTheme: () => void;
  openWorkbench: (configOverride?: ThemeConfig) => void;
  openLanding: () => void;
  undo: () => void;
  setSidebarOpen: (open: boolean) => void;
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

function getInitialView(): AppView {
  if (typeof window !== 'undefined') {
    if (window.location.hash.startsWith('#theme=') || window.location.hash === '#app') {
      return 'workbench';
    }
  }
  return 'landing';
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

const HISTORY_LIMIT = 50;
let lastEditAt = 0;

// Snapshot the current config before a change; rapid edits (a slider drag) share one snapshot.
function withHistory(state: TokenStudioState, config: ThemeConfig, coalesce = false) {
  const now = Date.now();
  const skip = coalesce && now - lastEditAt < 500;
  lastEditAt = coalesce ? now : 0;
  return {
    config,
    past: skip ? state.past : [...state.past, state.config].slice(-HISTORY_LIMIT),
  };
}

export const useTokenStore = create<TokenStudioState>((set, get) => ({
  view: getInitialView(),
  appTheme: getInitialAppTheme(),
  config: getInitialConfig(),
  previewMode: 'light',
  activeTab: 'components',
  exportOpen: false,
  sidebarOpen: false,
  past: [],

  setAppTheme: (appTheme) => set({ appTheme }),
  toggleAppTheme: () =>
    set((state) => ({ appTheme: state.appTheme === 'dark' ? 'light' : 'dark' })),

  openWorkbench: (configOverride) => {
    const state = get();
    const nextConfig = configOverride ? { ...configOverride } : state.config;
    const historyPatch = configOverride
      ? withHistory(state, nextConfig)
      : { config: nextConfig };
    set({
      ...historyPatch,
      view: 'workbench',
      sidebarOpen: false,
      exportOpen: false,
    });
    if (typeof window !== 'undefined') {
      window.history.pushState(
        { view: 'workbench' },
        '',
        `#theme=${encodeConfigToHash(nextConfig)}`
      );
      window.scrollTo(0, 0);
    }
  },

  openLanding: () => {
    set({
      view: 'landing',
      sidebarOpen: false,
      exportOpen: false,
    });
    if (typeof window !== 'undefined') {
      window.history.pushState({ view: 'landing' }, '', window.location.pathname);
      window.scrollTo(0, 0);
    }
  },

  undo: () =>
    set((state) => {
      if (!state.past.length) return state;
      lastEditAt = 0;
      return { config: state.past[state.past.length - 1], past: state.past.slice(0, -1) };
    }),

  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

  updateConfig: (patch) =>
    set((state) => withHistory(state, { ...state.config, ...patch }, true)),

  applyPreset: (preset) => set((state) => withHistory(state, { ...preset.config })),

  setPreviewMode: (previewMode) => set({ previewMode }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setExportOpen: (exportOpen) => set({ exportOpen }),

  setHarmony: (harmony) =>
    set((state) => withHistory(state, { ...state.config, harmony })),

  randomize: () =>
    set((state) => {
      const hue = Math.floor(Math.random() * 360);
      const chroma = Number((0.14 + Math.random() * 0.12).toFixed(3));
      const tint = Number((0.004 + Math.random() * 0.02).toFixed(3));
      const harmonies: HarmonyMode[] = ['analogous', 'complementary', 'triadic', 'split'];
      const harmony = harmonies[Math.floor(Math.random() * harmonies.length)];
      const displayFonts = Object.values(FONT_OPTIONS.display).flat();
      const displayFont = displayFonts[Math.floor(Math.random() * displayFonts.length)];
      const radiusBase = [2, 6, 8, 10, 14, 16][Math.floor(Math.random() * 6)];

      return withHistory(state, {
          ...state.config,
          name: `Custom #${hue}`,
          primaryHue: hue,
          primaryChroma: chroma,
          neutralTint: tint,
          harmony,
          displayFont,
          radiusBase,
      });
    }),
}));

// Keep DOM theme class and URL in sync
if (typeof window !== 'undefined') {
  syncAppThemeDom(useTokenStore.getState().appTheme);

  useTokenStore.subscribe((state, prev) => {
    if (state.appTheme !== prev.appTheme) {
      syncAppThemeDom(state.appTheme);
    }
    if (state.view === 'workbench' && state.config !== prev.config) {
      window.history.replaceState(null, '', `#theme=${encodeConfigToHash(state.config)}`);
    }
  });

  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (hash.startsWith('#theme=') || hash === '#app') {
      const fromHash = decodeConfigFromHash(hash);
      useTokenStore.setState((state) => ({
        view: 'workbench',
        config: fromHash ? { ...THEME_PRESETS[0].config, ...fromHash } : state.config,
      }));
    } else {
      useTokenStore.setState({
        view: 'landing',
        sidebarOpen: false,
        exportOpen: false,
      });
    }
  });
}
