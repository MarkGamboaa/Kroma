import { useMemo } from 'react';
import { Palette, SlidersHorizontal, Type, Layers } from 'lucide-react';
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

export function ControlSidebar() {
  const { config, updateConfig, applyPreset, setHarmony } = useTokenStore();
  const system = useMemo(() => generateDesignSystem(config), [config]);
  const accentHue = resolveAccentHue(config);

  const handleHexInput = (hex: string) => {
    const converted = hexToOklchControls(hex);
    if (converted) {
      updateConfig({ primaryHue: converted.h, primaryChroma: converted.c });
    }
  };

  return (
    <aside className="w-80 shrink-0 border-r border-zinc-800/80 bg-zinc-950 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-6">
        {/* Curated Presets */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              Presets
            </h2>
            <span className="text-[10px] font-mono text-zinc-500">
              {config.name}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {THEME_PRESETS.map((preset) => {
              const isSelected = config.name === preset.config.name;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-zinc-600 bg-zinc-900 text-zinc-50'
                      : 'border-zinc-800/80 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">
                      {preset.label}
                    </div>
                    <div className="text-[10px] text-zinc-500 truncate">
                      {preset.tagline}
                    </div>
                  </div>
                  <div className="flex items-center -space-x-1 shrink-0">
                    <span
                      className="w-4 h-4 rounded-full border border-zinc-950 color-swatch"
                      style={{
                        backgroundColor: `oklch(60% ${preset.config.primaryChroma} ${preset.config.primaryHue})`,
                      }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-zinc-950 color-swatch"
                      style={{
                        backgroundColor: `oklch(24% ${preset.config.neutralTint} ${preset.config.primaryHue})`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <hr className="border-zinc-800/80" />

        {/* OKLCH Color System */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-zinc-500" />
              OKLCH Color Engine
            </h2>
            <label
              className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-md px-1.5 py-0.5 cursor-pointer hover:border-zinc-700"
              title="Pick base hex color"
            >
              <input
                type="color"
                value={system.ramps.primary[500].hex}
                onChange={(e) => handleHexInput(e.target.value)}
                className="w-3.5 h-3.5 rounded-sm border-0 bg-transparent p-0 cursor-pointer"
              />
              <span>{system.ramps.primary[500].hex}</span>
            </label>
          </div>

          {/* Primary Hue */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Brand Hue</span>
              <span className="font-mono text-zinc-400">
                {config.primaryHue}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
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
              <span className="text-zinc-300">Peak Chroma</span>
              <span className="font-mono text-zinc-400">
                {config.primaryChroma.toFixed(3)}
              </span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.3}
              step={0.005}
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
              <span className="text-zinc-300">Neutral Tint</span>
              <span className="font-mono text-zinc-400">
                {Math.round((config.neutralTint / 0.035) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.035}
              step={0.001}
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
              <span className="text-zinc-300">Accent Harmony</span>
              <span className="font-mono text-zinc-400 flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block color-swatch"
                  style={{ backgroundColor: system.ramps.accent[500].hex }}
                />
                {accentHue}°
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {HARMONIES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHarmony(h.id)}
                  className={`py-1.5 text-[10px] font-medium rounded-md border transition-colors cursor-pointer ${
                    config.harmony === h.id
                      ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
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

        <hr className="border-zinc-800/80" />

        {/* Typography */}
        <section className="space-y-3.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-zinc-500" />
            Typography Scale
          </h2>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Display</span>
              <select
                value={config.displayFont}
                onChange={(e) => updateConfig({ displayFont: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
              >
                {FONT_OPTIONS.display.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] text-zinc-400 block">Body</span>
              <select
                value={config.bodyFont}
                onChange={(e) => updateConfig({ bodyFont: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
              >
                {FONT_OPTIONS.body.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-[11px] text-zinc-400 block">Scale Ratio</span>
            <select
              value={config.typeRatio}
              onChange={(e) =>
                updateConfig({ typeRatio: Number(e.target.value) })
              }
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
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
              <span className="text-zinc-300">Base Size</span>
              <span className="font-mono text-zinc-400">
                {config.baseFontSize}px
              </span>
            </div>
            <input
              type="range"
              min={14}
              max={18}
              step={1}
              value={config.baseFontSize}
              onChange={(e) =>
                updateConfig({ baseFontSize: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>
        </section>

        <hr className="border-zinc-800/80" />

        {/* Shape & Density */}
        <section className="space-y-3.5 pb-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
            Shape &amp; Density
          </h2>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Base Radius</span>
              <span className="font-mono text-zinc-400">
                {config.radiusBase}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={config.radiusBase}
              onChange={(e) =>
                updateConfig({ radiusBase: Number(e.target.value) })
              }
              className="studio-range"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Spacing Density</span>
              <span className="font-mono text-zinc-400">
                {Math.round(config.spacingScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.25}
              step={0.05}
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
  );
}
