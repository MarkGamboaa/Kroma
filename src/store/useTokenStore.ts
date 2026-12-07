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
      'Poppins',
      'Montserrat',
      'Raleway',
      'Geist',
      'Lexend',
      'Red Hat Display',
      'Barlow',
      'Quicksand',
    ],
    Serif: [
      'Fraunces',
      'Instrument Serif',
      'Playfair Display',
      'DM Serif Display',
      'Newsreader',
      'Young Serif',
      'Cormorant Garamond',
      'EB Garamond',
    ],
  },
  body: {
    Sans: [
      'Inter',
      'DM Sans',
      'Plus Jakarta Sans',
      'Space Grotesk',
      'Manrope',
      'IBM Plex Sans',
      'Work Sans',
      'Roboto',
      'Open Sans',
      'Lato',
      'Nunito',
      'Source Sans 3',
      'Noto Sans',
      'Geist',
      'Rubik',
      'Figtree',
      'Mulish',
      'Karla',
      'Libre Franklin',
      'Atkinson Hyperlegible',
      'Poppins',
      'Montserrat',
      'Lexend',
    ],
    Serif: [
      'Source Serif 4',
      'Literata',
      'Lora',
      'Merriweather',
      'PT Serif',
      'Libre Baskerville',
      'Crimson Pro',
      'EB Garamond',
    ],
  },
  mono: {
    Mono: [
      'JetBrains Mono',
      'IBM Plex Mono',
      'Fira Code',
      'Space Mono',
      'Roboto Mono',
      'Source Code Pro',
      'DM Mono',
      'Geist Mono',
    ],
  },
} satisfies Record<string, Record<string, string[]>>;

export const ALL_FONTS = [
  ...new Set(Object.values(FONT_OPTIONS).flatMap((groups) => Object.values(groups).flat())),
];

export const TYPE_RATIOS = [
  { label: 'Compact (1.067)', description: 'Dense tables & tools', value: 1.067 },
  { label: 'Tight (1.125)', description: 'Dashboards & web apps', value: 1.125 },
  { label: 'Balanced (1.200)', description: 'All-purpose default', value: 1.2 },
  { label: 'Expressive (1.250)', description: 'Editorial & marketing', value: 1.25 },
  { label: 'Dramatic (1.333)', description: 'Bold hero landing pages', value: 1.333 },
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

export type PreviewMode = 'light' | 'dark' | 'split';
export type PreviewTab = 'components' | 'colors' | 'typography' | 'tokens';
export type AppView = 'landing' | 'workbench';
export type AppTheme = 'light' | 'dark';

export interface SavedTheme {
  id: string;
  name: string;
  config: ThemeConfig;
  savedAt: number;
}

const APP_THEME_STORAGE_KEY = 'kroma-app-theme';
const SAVED_THEMES_STORAGE_KEY = 'kroma-saved-themes';
const BRAND_NAME_STORAGE_KEY = 'kroma-brand-name';
export const DEFAULT_BRAND_NAME = 'Brand Name';

function loadInitialBrandName(): string {
  if (typeof window === 'undefined') return '';
  try {
    const saved = window.localStorage.getItem(BRAND_NAME_STORAGE_KEY);
    if (saved && saved.trim() && saved.trim() !== 'Northstar') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

function loadSavedThemes(): SavedTheme[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedTheme =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Boolean(item.config) &&
        typeof item.config.primaryHue === 'number' &&
        typeof item.config.primaryChroma === 'number'
    );
  } catch {
    return [];
  }
}

function persistSavedThemes(themes: SavedTheme[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_THEMES_STORAGE_KEY, JSON.stringify(themes));
  } catch {
    // ignore storage quota errors
  }
}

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

export interface BrandLogo {
  url: string;
  name: string;
}

interface TokenStudioState {
  view: AppView;
  appTheme: AppTheme;
  config: ThemeConfig;
  previewOverride: Partial<ThemeConfig> | null;
  savedThemes: SavedTheme[];
  brandName: string;
  brandLogo: BrandLogo | null;
  previewMode: PreviewMode;
  activeTab: PreviewTab;
  exportOpen: boolean;
  tourOpen: boolean;
  sidebarOpen: boolean;
  past: ThemeConfig[];
  setAppTheme: (theme: AppTheme) => void;
  toggleAppTheme: () => void;
  setBrandName: (name: string) => void;
  setBrandLogo: (logo: BrandLogo | null) => void;
  saveCurrentTheme: (name: string) => void;
  renameSavedTheme: (id: string, name: string) => void;
  deleteSavedTheme: (id: string) => void;
  applySavedTheme: (theme: SavedTheme) => void;
  openWorkbench: (configOverride?: ThemeConfig) => void;
  openLanding: () => void;
  undo: () => void;
  setSidebarOpen: (open: boolean) => void;
  setPreviewOverride: (override: Partial<ThemeConfig> | null) => void;
  updateConfig: (patch: Partial<ThemeConfig>) => void;
  applyPreset: (preset: ThemePreset) => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setActiveTab: (tab: PreviewTab) => void;
  setExportOpen: (open: boolean) => void;
  setTourOpen: (open: boolean) => void;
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
    return sanitizeConfig(JSON.parse(json));
  } catch {
    return null;
  }
}

const HARMONY_MODES: HarmonyMode[] = ['analogous', 'complementary', 'triadic', 'split', 'custom'];
// Numeric fields and their slider ranges; out-of-range values are clamped.
const NUMBER_RANGES = {
  primaryHue: [0, 360],
  primaryChroma: [0, 0.32],
  neutralTint: [0, 0.04],
  customAccentHue: [0, 360],
  baseFontSize: [12, 20],
  typeRatio: [1.05, 1.5],
  radiusBase: [0, 24],
  spacingScale: [0.75, 1.5],
} as const satisfies Partial<Record<keyof ThemeConfig, readonly [number, number]>>;

// Share links are untrusted input: keep only known keys with valid types, since they flow into exported code.
export function sanitizeConfig(raw: unknown): Partial<ThemeConfig> | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const out: Partial<ThemeConfig> = {};

  for (const [key, [min, max]] of Object.entries(NUMBER_RANGES)) {
    const v = src[key];
    if (typeof v === 'number' && Number.isFinite(v)) {
      (out as Record<string, number>)[key] = Math.min(max, Math.max(min, v));
    }
  }
  if (out.primaryHue === undefined || out.primaryChroma === undefined) return null;

  if (HARMONY_MODES.includes(src.harmony as HarmonyMode)) out.harmony = src.harmony as HarmonyMode;
  if (typeof src.name === 'string') {
    // Strip newlines and comment terminators so the name can't break out of export comments.
    // eslint-disable-next-line no-control-regex -- stripping control characters is the point
    const name = src.name.replace(/[\u0000-\u001f]|\*\//g, '').trim().slice(0, 80);
    if (name) out.name = name;
  }
  // Unlisted fonts are allowed (older links), but only plain family-name characters since they're quoted into CSS.
  for (const key of ['displayFont', 'bodyFont', 'monoFont'] as const) {
    const v = src[key];
    if (typeof v === 'string' && /^[A-Za-z0-9 -]{1,64}$/.test(v)) out[key] = v;
  }
  return out;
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
    previewOverride: null,
    past: skip ? state.past : [...state.past, state.config].slice(-HISTORY_LIMIT),
  };
}

export const useTokenStore = create<TokenStudioState>((set, get) => ({
  view: getInitialView(),
  appTheme: getInitialAppTheme(),
  config: getInitialConfig(),
  previewOverride: null,
  savedThemes: loadSavedThemes(),
  brandName: loadInitialBrandName(),
  brandLogo: null,
  previewMode: 'light',
  activeTab: 'components',
  exportOpen: false,
  tourOpen: false,
  sidebarOpen: false,
  past: [],

  setAppTheme: (appTheme) => set({ appTheme }),
  toggleAppTheme: () =>
    set((state) => ({ appTheme: state.appTheme === 'dark' ? 'light' : 'dark' })),
  setBrandName: (brandName) => {
    try {
      if (typeof window !== 'undefined') {
        if (brandName.trim()) {
          window.localStorage.setItem(BRAND_NAME_STORAGE_KEY, brandName);
        } else {
          window.localStorage.removeItem(BRAND_NAME_STORAGE_KEY);
        }
      }
    } catch {
      // ignore storage errors
    }
    set({ brandName });
  },
  setBrandLogo: (brandLogo) => set({ brandLogo }),

  saveCurrentTheme: (rawName) =>
    set((state) => {
      const name = rawName.trim() || state.config.name || 'Custom Theme';
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `theme-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const nextConfig: ThemeConfig = { ...state.config, name };
      const entry: SavedTheme = {
        id,
        name,
        config: nextConfig,
        savedAt: Date.now(),
      };
      const savedThemes = [entry, ...state.savedThemes];
      persistSavedThemes(savedThemes);
      return {
        savedThemes,
        config: nextConfig,
      };
    }),

  renameSavedTheme: (id, rawName) =>
    set((state) => {
      const name = rawName.trim();
      if (!name) return state;
      const target = state.savedThemes.find((t) => t.id === id);
      if (!target) return state;
      const wasActive =
        JSON.stringify(target.config) === JSON.stringify(state.config);
      const savedThemes = state.savedThemes.map((t) =>
        t.id === id
          ? { ...t, name, config: { ...t.config, name } }
          : t
      );
      persistSavedThemes(savedThemes);
      return {
        savedThemes,
        ...(wasActive ? { config: { ...state.config, name } } : {}),
      };
    }),

  deleteSavedTheme: (id) =>
    set((state) => {
      const savedThemes = state.savedThemes.filter((t) => t.id !== id);
      persistSavedThemes(savedThemes);
      return { savedThemes };
    }),

  applySavedTheme: (theme) =>
    set((state) =>
      withHistory(state, { ...THEME_PRESETS[0].config, ...theme.config })
    ),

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
      return {
        config: state.past[state.past.length - 1],
        previewOverride: null,
        past: state.past.slice(0, -1),
      };
    }),

  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setTourOpen: (tourOpen) => set({ tourOpen }),
  setPreviewOverride: (previewOverride) => set({ previewOverride }),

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
