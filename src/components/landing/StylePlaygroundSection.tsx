import type { CSSProperties } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  generateDesignSystem,
  type HarmonyMode,
  type SemanticTokens,
  type ThemeConfig,
} from '../../lib/tokens';

interface StylePlaygroundSectionProps {
  demoConfig: ThemeConfig;
  onChangeConfig: (patch: Partial<ThemeConfig>) => void;
}

const FONT_VIBES = [
  { label: 'Modern', display: 'Plus Jakarta Sans', body: 'Inter' },
  { label: 'Editorial', display: 'Fraunces', body: 'DM Sans' },
  { label: 'Clean', display: 'Space Grotesk', body: 'Inter' },
];

const CORNER_OPTIONS = [
  { label: 'Sharp', radius: 2 },
  { label: 'Soft', radius: 10 },
  { label: 'Rounded', radius: 18 },
];

const ACCENT_FEELS: Array<{ label: string; harmony: HarmonyMode }> = [
  { label: 'Calm', harmony: 'analogous' },
  { label: 'Bold', harmony: 'complementary' },
  { label: 'Playful', harmony: 'triadic' },
];

export function StylePlaygroundSection({
  demoConfig,
  onChangeConfig,
}: StylePlaygroundSectionProps) {
  const system = generateDesignSystem(demoConfig);

  const renderCard = (mode: 'light' | 'dark', semantic: SemanticTokens) => {
    const surfaceStyle: CSSProperties = {
      backgroundColor: semantic.surfaceCanvas,
      color: semantic.textPrimary,
      accentColor: semantic.primary,
      fontFamily: `"${demoConfig.bodyFont}", system-ui, sans-serif`,
    };

    return (
      <div
        data-mode={mode}
        className="preview-surface rounded-2xl border border-stone-200 dark:border-zinc-800 p-5 sm:p-6 flex flex-col gap-4"
        style={surfaceStyle}
      >
        <div className="flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: semantic.textMuted }}
          >
            {mode === 'light' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            <span>{mode === 'light' ? 'Light mode' : 'Dark mode'}</span>
          </span>

          <span
            className="px-2.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: semantic.accent,
              color: semantic.accentFg,
              borderRadius: `${system.radii.sm}px`,
            }}
          >
            Pro plan
          </span>
        </div>

        <div
          className="p-5 space-y-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: `${system.radii.lg}px`,
          }}
        >
          <div className="space-y-1.5">
            <h3
              className="text-xl font-bold tracking-tight"
              style={{
                fontFamily: `"${demoConfig.displayFont}", system-ui, sans-serif`,
              }}
            >
              Launch your site faster
            </h3>
            <p
              className="text-sm leading-relaxed"
              style={{ color: semantic.textSecondary }}
            >
              Same brand color, fonts, and corners, automatically adapted so
              both day and night modes feel intentional.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              className="px-4 py-2 text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: semantic.primary,
                color: semantic.primaryFg,
                borderRadius: `${system.radii.md}px`,
              }}
            >
              Get started
            </button>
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
              View details
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="playground" className="bg-[#FAF9F6] dark:bg-zinc-950 py-20 sm:py-24 transition-colors">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
            See light mode, dark mode, and fonts side by side
          </h2>
          <p className="text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
            Switch font personalities and corner styles below to feel how the
            same brand color transforms.
          </p>
        </div>

        {/* 3 Friendly Controls */}
        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300 block">
              Font vibe
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {FONT_VIBES.map((vibe) => {
                const active = demoConfig.displayFont === vibe.display;
                return (
                  <button
                    key={vibe.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChangeConfig({
                        displayFont: vibe.display,
                        bodyFont: vibe.body,
                      })
                    }
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                        : 'bg-stone-50 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:border-stone-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    {vibe.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300 block">
              Corners
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {CORNER_OPTIONS.map((opt) => {
                const active = Math.abs(demoConfig.radiusBase - opt.radius) <= 3;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeConfig({ radiusBase: opt.radius })}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                        : 'bg-stone-50 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:border-stone-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300 block">
              Accent feel
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {ACCENT_FEELS.map((feel) => {
                const active = demoConfig.harmony === feel.harmony;
                return (
                  <button
                    key={feel.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeConfig({ harmony: feel.harmony })}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                        : 'bg-stone-50 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:border-stone-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    {feel.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side-by-Side Light & Dark Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderCard('light', system.semantic.light)}
          {renderCard('dark', system.semantic.dark)}
        </div>
      </div>
    </section>
  );
}
