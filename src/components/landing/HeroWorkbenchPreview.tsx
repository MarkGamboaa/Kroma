import { useState, type CSSProperties } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  generateDesignSystem,
  RAMP_STEPS,
  type ThemeConfig,
} from '../../lib/tokens';
import { generateThemeFromPrompt, SAMPLE_VIBES } from '../../lib/vibeEngine';

interface HeroWorkbenchPreviewProps {
  demoConfig: ThemeConfig;
  demoMode: 'light' | 'dark';
  onChangeConfig: (patch: Partial<ThemeConfig>) => void;
  onChangeMode: (mode: 'light' | 'dark') => void;
  onLaunchWorkbench: () => void;
}

const COLOR_DOTS = [
  { label: 'Classic Cobalt', hue: 258, chroma: 0.22 },
  { label: 'Forest Green', hue: 156, chroma: 0.17 },
  { label: 'Warm Clay', hue: 36, chroma: 0.17 },
  { label: 'Ocean Blue', hue: 218, chroma: 0.19 },
  { label: 'Crimson', hue: 26, chroma: 0.24 },
  { label: 'Amber Gold', hue: 72, chroma: 0.17 },
];

export function HeroWorkbenchPreview({
  demoConfig,
  demoMode,
  onChangeConfig,
  onChangeMode,
  onLaunchWorkbench,
}: HeroWorkbenchPreviewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeVibe, setActiveVibe] = useState<string | null>(null);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [darkSupport, setDarkSupport] = useState(true);

  const system = generateDesignSystem(demoConfig);
  const semantic = system.semantic[demoMode];
  const ramp = system.ramps.primary;
  const bodyCheck = system.contrast[demoMode].find(
    (c) => c.id === 'body-canvas'
  )!;
  const buttonCheck = system.contrast[demoMode].find(
    (c) => c.id === 'btn-primary'
  )!;

  const isEasyToRead = bodyCheck.passesNormal && buttonCheck.passesNormal;

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // ignore clipboard errors
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1200);
  };

  const previewStyle: CSSProperties = {
    backgroundColor: semantic.surfaceCanvas,
    color: semantic.textPrimary,
    accentColor: semantic.primary,
    fontFamily: `"${demoConfig.bodyFont}", system-ui, sans-serif`,
  };

  return (
    <div className="kroma-enter rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden transition-colors">
      {/* Top Interactive Bar */}
      <div className="px-4 sm:px-6 py-4 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-950/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
            <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300 shrink-0">
              Try a color
            </span>

            {/* 6 Tactile Color Dots */}
            <div className="flex items-center gap-1.5">
              {COLOR_DOTS.map((dot) => {
                const active = Math.abs(demoConfig.primaryHue - dot.hue) <= 4;
                return (
                  <button
                    key={dot.label}
                    type="button"
                    title={dot.label}
                    aria-label={`Choose ${dot.label}`}
                    aria-pressed={active}
                    onClick={() => {
                      setActiveVibe(null);
                      onChangeConfig({
                        name: dot.label,
                        primaryHue: dot.hue,
                        primaryChroma: dot.chroma,
                      });
                    }}
                    className={`color-swatch w-6 h-6 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-stone-900 dark:ring-zinc-100 ring-offset-2 ring-offset-stone-50 dark:ring-offset-zinc-950 scale-105'
                        : 'hover:scale-110 border border-black/10 dark:border-white/15'
                    }`}
                    style={{
                      backgroundColor: `oklch(62% ${dot.chroma} ${dot.hue})`,
                    }}
                  />
                );
              })}
            </div>

            {/* Hue Slider */}
            <div className="flex-1 min-w-[140px] max-w-[240px] flex items-center">
              <input
                type="range"
                min={0}
                max={360}
                value={demoConfig.primaryHue}
                onChange={(e) => {
                  setActiveVibe(null);
                  onChangeConfig({
                    name: 'Custom theme',
                    primaryHue: Number(e.target.value),
                  });
                }}
                aria-label="Slide to pick any brand color"
                className="landing-range"
                style={{
                  background:
                    'linear-gradient(to right, oklch(66% 0.21 0), oklch(66% 0.21 60), oklch(66% 0.21 120), oklch(66% 0.21 180), oklch(66% 0.21 240), oklch(66% 0.21 300), oklch(66% 0.21 360))',
                }}
              />
            </div>
          </div>

          {/* Light / Dark Toggle */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Preview
            </span>
            <div
              role="group"
              aria-label="Preview mode"
              className="flex items-center bg-stone-200/70 dark:bg-zinc-800 rounded-lg p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeMode('light')}
                aria-pressed={demoMode === 'light'}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  demoMode === 'light'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('dark')}
                aria-pressed={demoMode === 'dark'}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  demoMode === 'dark'
                    ? 'bg-stone-900 dark:bg-zinc-950 text-white shadow-xs'
                    : 'text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Try a vibe quick strip */}
        <div className="pt-2.5 border-t border-stone-200/70 dark:border-zinc-800/70 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-zinc-400 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kroma Blend</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_VIBES.map((vibe) => {
              const active = activeVibe === vibe;
              return (
                <button
                  key={vibe}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const res = generateThemeFromPrompt(vibe);
                    onChangeConfig(res.config);
                    setActiveVibe(vibe);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                      : 'bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 hover:text-stone-950 dark:hover:text-white'
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Middle Clickable Shade Strip */}
      <div className="px-4 sm:px-6 py-4 border-b border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2">
        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
          <span>Your 11 matching shades (click any shade to copy)</span>
          <span className="hidden sm:inline">Lightest → Darkest</span>
        </div>
        <div className="grid grid-cols-11 gap-1.5">
          {RAMP_STEPS.map((step) => {
            const swatch = ramp[step];
            const isCopied = copiedHex === swatch.hex;
            return (
              <button
                key={step}
                type="button"
                onClick={() => handleCopyHex(swatch.hex)}
                title={`Copy ${swatch.hex}`}
                className="color-swatch group rounded-lg px-1.5 py-2 flex flex-col justify-between h-14 sm:h-16 text-left border border-black/5 hover:-translate-y-0.5 transition-transform cursor-pointer"
                style={{
                  backgroundColor: swatch.hex,
                  color: swatch.textOnSwatch,
                }}
              >
                <span className="text-[10px] font-semibold opacity-85">
                  {step}
                </span>
                <span className="hidden md:flex items-center gap-0.5 text-[10px] font-mono truncate opacity-90">
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 shrink-0" />
                      <span>Copied</span>
                    </>
                  ) : (
                    swatch.hex
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Live Mini-Website Preview */}
      <div
        data-mode={demoMode}
        className="preview-surface p-4 sm:p-6 transition-colors duration-200"
        style={previewStyle}
      >
        <div
          className="flex items-center justify-between mb-3 text-xs font-medium"
          style={{ color: semantic.textMuted }}
        >
          <span className="inline-flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: semantic.primary }}
            />
            <span>Live preview</span>
          </span>
          <span>{demoMode === 'light' ? 'Light theme' : 'Dark theme'}</span>
        </div>

        <div
          className="p-5 sm:p-6 flex flex-col gap-5"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: `${system.radii.lg}px`,
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-lg">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: semantic.primarySubtle,
                    color: semantic.primarySubtleFg,
                    borderRadius: `${system.radii.sm}px`,
                  }}
                >
                  Updated today
                </span>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: isEasyToRead
                      ? semantic.successSubtle
                      : semantic.warningSubtle,
                    color: isEasyToRead
                      ? semantic.successFg
                      : semantic.warningFg,
                    borderRadius: `${system.radii.sm}px`,
                  }}
                >
                  {isEasyToRead ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isEasyToRead ? 'Easy to read' : 'Needs more contrast'} ·{' '}
                    {bodyCheck.ratio}× contrast
                  </span>
                </span>
              </div>

              <h3
                className="text-xl font-bold tracking-tight pt-1"
                style={{
                  fontFamily: `"${demoConfig.displayFont}", system-ui, sans-serif`,
                }}
              >
                Spring Launch: Project Settings
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: semantic.textSecondary }}
              >
                Buttons, cards, text, and checkboxes automatically stay
                balanced and readable when you switch between light and dark
                mode.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: semantic.surfaceSubtle,
                  color: semantic.textPrimary,
                  border: `1px solid ${semantic.borderStrong}`,
                  borderRadius: `${system.radii.md}px`,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: semantic.primary,
                  color: semantic.primaryFg,
                  borderRadius: `${system.radii.md}px`,
                }}
              >
                Save changes
              </button>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-6 pt-4 border-t"
            style={{ borderColor: semantic.borderSubtle }}
          >
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={emailUpdates}
                onChange={(e) => setEmailUpdates(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span>Email updates</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={darkSupport}
                onChange={(e) => setDarkSupport(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span>Dark mode support</span>
            </label>
          </div>
        </div>
      </div>

      {/* Friendly Card Footer */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-stone-200 dark:border-zinc-800 bg-stone-50/80 dark:bg-zinc-950/80 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-stone-600 dark:text-zinc-400">
          Like this look? Drop a logo, mix moods with Kroma Blend, compare light
          &amp; dark side by side, or export a Brand Sheet PNG in the full editor.
        </span>
        <button
          type="button"
          onClick={onLaunchWorkbench}
          className="text-xs font-semibold text-stone-900 dark:text-zinc-100 hover:text-stone-700 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Open in full editor</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
