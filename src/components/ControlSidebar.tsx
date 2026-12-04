import { useEffect, useMemo } from 'react';
import { Palette, SlidersHorizontal, Type, Layers, X } from 'lucide-react';
import {
  generateDesignSystem,
  hexToOklchControls,
  resolveAccentHue,
  type HarmonyMode,
} from '../lib/tokens';
import {
  FONT_OPTIONS,
  THEME_PRESETS,
  TYPE_RATIOS,
  useTokenStore,
} from '../store/useTokenStore';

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
  const { config, updateConfig, applyPreset, setHarmony, sidebarOpen, setSidebarOpen } =
    useTokenStore();
  const system = useMemo(() => generateDesignSystem(config), [config]);
  const accentHue = resolveAccentHue(config);
  const configKey = JSON.stringify(config);
  const namedPreset = THEME_PRESETS.find((p) => p.config.name === config.name);
  const modified = !!namedPreset && JSON.stringify(namedPreset.config) !== configKey;

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSidebarOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen, setSidebarOpen]);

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
        {/* Curated Presets */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
              Presets
            </h2>
            <span className="text-[10px] font-mono text-stone-500 dark:text-zinc-500">
              {config.name}
              {modified && <span className="text-amber-600 dark:text-amber-400/90"> · Modified</span>}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {THEME_PRESETS.map((preset) => {
              const isSelected = JSON.stringify(preset.config) === configKey;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-stone-400 dark:border-zinc-600 bg-stone-100 dark:bg-zinc-900 text-stone-950 dark:text-zinc-50'
                      : 'border-stone-200 dark:border-zinc-800/80 bg-stone-50/70 dark:bg-zinc-900/40 text-stone-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700 hover:bg-stone-100/80 dark:hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">
                      {preset.label}
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-zinc-500 truncate">
                      {preset.tagline}
                    </div>
                  </div>
                  <div className="flex items-center -space-x-1 shrink-0">
                    <span
                      className="w-4 h-4 rounded-full border border-white dark:border-zinc-950 color-swatch"
                      style={{
                        backgroundColor: `oklch(60% ${preset.config.primaryChroma} ${preset.config.primaryHue})`,
                      }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-white dark:border-zinc-950 color-swatch"
                      style={{
                        backgroundColor: `oklch(65% ${Math.max(0.12, preset.config.primaryChroma * 0.95)} ${resolveAccentHue(preset.config)})`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <hr className="border-stone-200 dark:border-zinc-800/80" />

        {/* OKLCH Color System */}
        <section className="space-y-4">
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
        <section className="space-y-3.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
            Typography
          </h2>

          <div className="grid grid-cols-1 gap-2">
            {FONT_ROLES.map(({ role, key, label }) => {
              const groups = FONT_OPTIONS[role];
              const value = config[key];
              const listed = Object.values(groups).some((fonts) => fonts.includes(value));
              return (
                <label key={key} className="space-y-1">
                  <span className="text-[11px] text-stone-500 dark:text-zinc-400 block">{label}</span>
                  <select
                    value={value}
                    onChange={(e) => updateConfig({ [key]: e.target.value })}
                    className="w-full bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-md px-2 py-1.5 text-xs text-stone-800 dark:text-zinc-200 focus:outline-none focus:border-stone-400 dark:focus:border-zinc-600"
                  >
                    {/* Keep fonts from older share links selectable */}
                    {!listed && <option value={value}>{value}</option>}
                    {Object.entries(groups).map(([group, fonts]) => (
                      <optgroup key={group} label={group}>
                        {fonts.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>

          <label className="space-y-1 block">
            <span className="text-[11px] text-stone-500 dark:text-zinc-400 block">Scale Ratio</span>
            <select
              value={config.typeRatio}
              onChange={(e) =>
                updateConfig({ typeRatio: Number(e.target.value) })
              }
              className="w-full bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-md px-2 py-1.5 text-xs text-stone-800 dark:text-zinc-200 focus:outline-none focus:border-stone-400 dark:focus:border-zinc-600"
            >
              {TYPE_RATIOS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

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
