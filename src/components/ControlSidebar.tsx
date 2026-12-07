import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Layers,
  Palette,
  Pencil,
  SlidersHorizontal,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  generateDesignSystem,
  hexToOklchControls,
  resolveAccentHue,
  type HarmonyMode,
} from '../lib/tokens';
import { loadFont } from '../lib/fonts';
import {
  ALL_FONTS,
  FONT_OPTIONS,
  THEME_PRESETS,
  TYPE_RATIOS,
  useTokenStore,
} from '../store/useTokenStore';
import { HoverSelect, type HoverSelectGroup } from './HoverSelect';
import { ImagePaletteExtractor } from './ImagePaletteExtractor';
import { VibeMixer } from './VibeMixer';

const HARMONIES: Array<{ id: HarmonyMode; label: string }> = [
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complement' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'split', label: 'Split' },
  { id: 'custom', label: 'Custom' },
];

const FONT_ROLES = [
  { role: 'display', key: 'displayFont', label: 'Display' },
  { role: 'body', key: 'bodyFont', label: 'Body' },
  { role: 'mono', key: 'monoFont', label: 'Mono' },
] as const;

export function ControlSidebar() {
  const {
    config,
    savedThemes,
    brandName,
    setBrandName,
    setPreviewOverride,
    updateConfig,
    applyPreset,
    saveCurrentTheme,
    renameSavedTheme,
    deleteSavedTheme,
    applySavedTheme,
    setHarmony,
    sidebarOpen,
    setSidebarOpen,
  } = useTokenStore();
  const system = useMemo(() => generateDesignSystem(config), [config]);
  const accentHue = resolveAccentHue(config);
  const configKey = JSON.stringify(config);
  const namedStarter = THEME_PRESETS.find((p) => p.config.name === config.name);
  const namedSaved = savedThemes.find((t) => t.name === config.name);
  const modified =
    (!!namedStarter && JSON.stringify(namedStarter.config) !== configKey) ||
    (!!namedSaved && JSON.stringify(namedSaved.config) !== configKey);

  const [presetsOpen, setPresetsOpen] = useState(false);
  const [savingOpen, setSavingOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const presetMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!presetsOpen) {
      setRenamingId(null);
      return;
    }
    const onPointerDown = (e: MouseEvent) => {
      if (
        presetMenuRef.current &&
        !presetMenuRef.current.contains(e.target as Node)
      ) {
        setPresetsOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [presetsOpen]);

  useEffect(() => {
    if (!sidebarOpen && !presetsOpen && !savingOpen && !renamingId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (renamingId) {
        setRenamingId(null);
        return;
      }
      if (savingOpen) {
        setSavingOpen(false);
        return;
      }
      if (presetsOpen) {
        setPresetsOpen(false);
        return;
      }
      if (sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen, presetsOpen, savingOpen, renamingId, setSidebarOpen]);

  const handleHexInput = (hex: string) => {
    const converted = hexToOklchControls(hex);
    if (converted) {
      updateConfig({ primaryHue: converted.h, primaryChroma: converted.c });
    }
  };

  return (
    <>
    {sidebarOpen && (
      <div
        className="md:hidden fixed inset-0 z-40 bg-black/60"
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
    )}
    <aside
      aria-label="Theme controls"
      className={`w-80 max-w-[85vw] shrink-0 border-r border-stone-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 flex flex-col overflow-hidden fixed inset-y-0 left-0 z-50 transition-[transform,visibility,background-color,border-color] duration-200 md:static md:z-auto md:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full invisible md:visible'
      }`}
    >
      <div className="md:hidden flex items-center justify-between px-4 h-12 border-b border-stone-200 dark:border-zinc-800/80">
        <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300">Theme controls</span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close theme controls"
          className="p-1.5 rounded-md text-stone-500 dark:text-zinc-400 hover:text-stone-950 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-900 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-6">
        {/* Brand Name */}
        <section data-tour="brand">
          <div className="flex items-center justify-between mb-2 gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Pencil className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
              Brand Name
            </h2>
            {brandName.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setBrandName('')}
                className="text-[11px] font-medium text-stone-400 hover:text-stone-700 dark:text-zinc-500 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. Acme Studio"
            maxLength={32}
            aria-label="Brand name"
            className="w-full px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50/80 dark:bg-zinc-900/70 text-xs text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-300 dark:focus:ring-zinc-700"
          />
        </section>

        {/* Compact Presets Dropdown + Local Saved Themes */}
        <section data-tour="presets">
          <div className="flex items-center justify-between mb-2 gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
              Presets
            </h2>
            <div className="flex items-center gap-2">
              {modified && (
                <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400/90">
                  Modified
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setSaveName(config.name);
                  setSavingOpen((o) => !o);
                }}
                title="Save current theme locally"
                className="px-2 py-0.5 rounded-md border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 text-[10px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <BookmarkPlus className="w-3 h-3" />
                <span>Save</span>
              </button>
            </div>
          </div>

          {savingOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCurrentTheme(saveName);
                setSavingOpen(false);
              }}
              className="mb-2 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="Theme name..."
                aria-label="New theme name"
                autoFocus
                className="flex-1 min-w-0 bg-stone-50 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-700 rounded-md px-2.5 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:border-stone-500 dark:focus:border-zinc-500"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-md bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-stone-800 dark:hover:bg-white cursor-pointer shrink-0"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setSavingOpen(false)}
                aria-label="Cancel saving theme"
                className="p-1.5 rounded-md text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <div ref={presetMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setPresetsOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={presetsOpen}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50/80 dark:bg-zinc-900/70 hover:border-stone-300 dark:hover:border-zinc-700 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center -space-x-1 shrink-0">
                  <span
                    className="w-4 h-4 rounded-full border border-white dark:border-zinc-950 color-swatch"
                    style={{ backgroundColor: system.ramps.primary[500].hex }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-white dark:border-zinc-950 color-swatch"
                    style={{ backgroundColor: system.ramps.accent[500].hex }}
                  />
                </div>
                <span className="text-xs font-medium text-stone-900 dark:text-zinc-100 truncate">
                  {config.name}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0 transition-transform duration-150 ${
                  presetsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {presetsOpen && (
              <div
                role="listbox"
                aria-label="Theme presets"
                className="absolute left-0 right-0 mt-1.5 z-30 max-h-80 overflow-y-auto studio-scroll rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl p-1.5 space-y-1"
              >
                {savedThemes.length > 0 && (
                  <>
                    <div className="px-2 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                      Saved Themes
                    </div>
                    {savedThemes.map((saved) => {
                      const isSelected = JSON.stringify(saved.config) === configKey;
                      const isRenaming = renamingId === saved.id;

                      if (isRenaming) {
                        return (
                          <form
                            key={saved.id}
                            onSubmit={(e) => {
                              e.preventDefault();
                              renameSavedTheme(saved.id, renameDraft);
                              setRenamingId(null);
                            }}
                            className="px-1.5 py-1 flex items-center gap-1"
                          >
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              aria-label="Rename saved theme"
                              autoFocus
                              className="flex-1 min-w-0 bg-stone-50 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-700 rounded-md px-2 py-1 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none"
                            />
                            <button
                              type="submit"
                              aria-label="Confirm rename"
                              className="p-1 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingId(null)}
                              aria-label="Cancel rename"
                              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        );
                      }

                      return (
                        <div
                          key={saved.id}
                          className={`w-full px-2 py-1.5 rounded-lg transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-stone-100 dark:bg-zinc-800 text-stone-950 dark:text-zinc-50'
                              : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                          }`}
                        >
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              applySavedTheme(saved);
                              setPresetsOpen(false);
                            }}
                            className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="flex items-center -space-x-1 shrink-0">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-900 color-swatch"
                                style={{
                                  backgroundColor: `oklch(60% ${saved.config.primaryChroma} ${saved.config.primaryHue})`,
                                }}
                              />
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-900 color-swatch"
                                style={{
                                  backgroundColor: `oklch(65% ${Math.max(0.12, saved.config.primaryChroma * 0.95)} ${resolveAccentHue(saved.config)})`,
                                }}
                              />
                            </div>
                            <span className="text-xs font-medium truncate">
                              {saved.name}
                            </span>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {isSelected && (
                              <Check className="w-3 h-3 text-stone-600 dark:text-zinc-300 mr-0.5" />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingId(saved.id);
                                setRenameDraft(saved.name);
                              }}
                              title="Rename theme"
                              aria-label={`Rename ${saved.name}`}
                              className="p-1 rounded-md text-stone-400 hover:text-stone-800 dark:hover:text-zinc-100 hover:bg-stone-200/70 dark:hover:bg-zinc-700 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSavedTheme(saved.id);
                              }}
                              title="Delete theme"
                              aria-label={`Delete ${saved.name}`}
                              className="p-1 rounded-md text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-200/70 dark:hover:bg-zinc-700 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <hr className="border-stone-200 dark:border-zinc-800 my-1" />
                    <div className="px-2 pt-0.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                      Starter Presets
                    </div>
                  </>
                )}

                {THEME_PRESETS.map((preset) => {
                  const isSelected = JSON.stringify(preset.config) === configKey;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        applyPreset(preset);
                        setPresetsOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-stone-100 dark:bg-zinc-800 text-stone-950 dark:text-zinc-50'
                          : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex items-center -space-x-1 shrink-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-900 color-swatch"
                            style={{
                              backgroundColor: `oklch(60% ${preset.config.primaryChroma} ${preset.config.primaryHue})`,
                            }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-900 color-swatch"
                            style={{
                              backgroundColor: `oklch(65% ${Math.max(0.12, preset.config.primaryChroma * 0.95)} ${resolveAccentHue(preset.config)})`,
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">
                            {preset.label}
                          </div>
                          <div className="text-[10px] text-stone-500 dark:text-zinc-400 truncate">
                            {preset.tagline}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-stone-700 dark:text-zinc-200 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Extract Theme from Logo / Image */}
        <ImagePaletteExtractor />

        <hr className="border-stone-200 dark:border-zinc-800/80" />

        {/* Mood & Vibe Mixer */}
        <VibeMixer />

        <hr className="border-stone-200 dark:border-zinc-800/80" />

        {/* OKLCH Color System */}
        <section data-tour="color" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
              Color
            </h2>
            <label
              className="flex items-center gap-1.5 text-[11px] font-mono text-stone-700 dark:text-zinc-300 bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-md px-1.5 py-0.5 cursor-pointer hover:border-stone-300 dark:hover:border-zinc-700"
              title="Pick base hex color"
            >
              <input
                type="color"
                value={system.ramps.primary[500].hex}
                onChange={(e) => handleHexInput(e.target.value)}
                aria-label="Brand color (hex)"
                className="w-3.5 h-3.5 rounded-sm border-0 bg-transparent p-0 cursor-pointer"
              />
              <span>{system.ramps.primary[500].hex}</span>
            </label>
          </div>

          {/* Primary Hue */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Brand Hue</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {config.primaryHue}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              aria-label="Brand hue"
              value={config.primaryHue}
              onChange={(e) =>
                updateConfig({ primaryHue: Number(e.target.value) })
              }
              className="studio-range"
              style={{
                background:
                  'linear-gradient(to right, oklch(65% 0.22 0), oklch(65% 0.22 60), oklch(65% 0.22 120), oklch(65% 0.22 180), oklch(65% 0.22 240), oklch(65% 0.22 300), oklch(65% 0.22 360))',
              }}
            />
          </div>

          {/* Primary Chroma */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Peak Chroma</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {config.primaryChroma.toFixed(3)}
              </span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.3}
              step={0.005}
              aria-label="Peak chroma"
              value={config.primaryChroma}
              onChange={(e) =>
                updateConfig({ primaryChroma: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>

          {/* Neutral Tint */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Neutral Tint</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {Math.round((config.neutralTint / 0.035) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.035}
              step={0.001}
              aria-label="Neutral tint"
              value={config.neutralTint}
              onChange={(e) =>
                updateConfig({ neutralTint: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>

          {/* Accent Harmony */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Accent Harmony</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block color-swatch"
                  style={{ backgroundColor: system.ramps.accent[500].hex }}
                />
                {accentHue}°
              </span>
            </div>
            {/* 3 + 2 layout: five equal buttons are too narrow for "Complement" */}
            <div className="grid grid-cols-6 gap-1">
              {HARMONIES.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHarmony(h.id)}
                  aria-pressed={config.harmony === h.id}
                  className={`${i < 3 ? 'col-span-2' : 'col-span-3'} py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                    config.harmony === h.id
                      ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                      : 'bg-stone-50 dark:bg-zinc-900 text-stone-600 dark:text-zinc-400 border-stone-200 dark:border-zinc-800 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
            {config.harmony === 'custom' && (
              <input
                type="range"
                min={0}
                max={360}
                aria-label="Custom accent hue"
                value={config.customAccentHue}
                onChange={(e) =>
                  updateConfig({ customAccentHue: Number(e.target.value) })
                }
                className="studio-range mt-1"
                style={{
                  background:
                    'linear-gradient(to right, oklch(65% 0.22 0), oklch(65% 0.22 60), oklch(65% 0.22 120), oklch(65% 0.22 180), oklch(65% 0.22 240), oklch(65% 0.22 300), oklch(65% 0.22 360))',
                }}
              />
            )}
          </div>
        </section>

        <hr className="border-stone-200 dark:border-zinc-800/80" />

        {/* Typography */}
        <section data-tour="typography" className="space-y-3.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
            Typography
          </h2>

          <div className="grid grid-cols-1 gap-2">
            {FONT_ROLES.map(({ role, key, label }) => {
              const groups = FONT_OPTIONS[role];
              const value = config[key];
              const fontEntries = Object.entries(groups);
              const listed = Object.values(groups).some((fonts) =>
                fonts.includes(value)
              );

              const toFontFamily = (f: string) =>
                key === 'monoFont'
                  ? `"${f}", ui-monospace, monospace`
                  : `"${f}", system-ui, sans-serif`;

              const selectGroups: HoverSelectGroup[] = [
                // Keep fonts from older share links selectable
                ...(!listed
                  ? [{ options: [{ value, label: value, fontFamily: toFontFamily(value) }] }]
                  : []),
                ...fontEntries.map(([groupLabel, fonts]) => ({
                  label: groupLabel,
                  options: fonts.map((f) => ({
                    value: f,
                    label: f,
                    fontFamily: toFontFamily(f),
                  })),
                })),
              ];

              return (
                <HoverSelect
                  key={key}
                  label={label}
                  value={value}
                  groups={selectGroups}
                  onOpen={() => {
                    for (const fonts of Object.values(groups)) {
                      for (const f of fonts) {
                        loadFont(f, ALL_FONTS);
                      }
                    }
                  }}
                  onPreview={(f) => setPreviewOverride(f ? { [key]: f } : null)}
                  onChange={(f) => updateConfig({ [key]: f })}
                />
              );
            })}
          </div>

          <HoverSelect
            label="Heading Scale"
            value={String(config.typeRatio)}
            groups={[
              {
                options: TYPE_RATIOS.map((r) => ({
                  value: String(r.value),
                  label: r.label,
                  description: r.description,
                })),
              },
            ]}
            onPreview={(v) =>
              setPreviewOverride(v ? { typeRatio: Number(v) } : null)
            }
            onChange={(v) => updateConfig({ typeRatio: Number(v) })}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Base Size</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {config.baseFontSize}px
              </span>
            </div>
            <input
              type="range"
              min={14}
              max={18}
              step={1}
              aria-label="Base font size"
              value={config.baseFontSize}
              onChange={(e) =>
                updateConfig({ baseFontSize: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>
        </section>

        <hr className="border-stone-200 dark:border-zinc-800/80" />

        {/* Shape & Density */}
        <section className="space-y-3.5 pb-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
            Shape &amp; Density
          </h2>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Base Radius</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {config.radiusBase}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              aria-label="Base radius"
              value={config.radiusBase}
              onChange={(e) =>
                updateConfig({ radiusBase: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-stone-700 dark:text-zinc-300">Spacing Density</span>
              <span className="font-mono text-stone-500 dark:text-zinc-400">
                {Math.round(config.spacingScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.25}
              step={0.05}
              aria-label="Spacing density"
              value={config.spacingScale}
              onChange={(e) =>
                updateConfig({ spacingScale: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>
        </section>
      </div>
    </aside>
    </>
  );
}
