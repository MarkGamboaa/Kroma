import { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { generateDesignSystem, type ThemeConfig } from '../../lib/tokens';
import { useTokenStore } from '../../store/useTokenStore';

interface HowItWorksSectionProps {
  demoConfig: ThemeConfig;
}

export function HowItWorksSection({ demoConfig }: HowItWorksSectionProps) {
  const [checkedOption, setCheckedOption] = useState(true);
  const appTheme = useTokenStore((s) => s.appTheme);
  const system = generateDesignSystem(demoConfig);
  const activeTokens = system.semantic[appTheme];
  const ramp = system.ramps.primary;

  const readabilityRows = [
    {
      label: 'Page text',
      check: system.contrast[appTheme].find((c) => c.id === 'body-canvas')!,
    },
    {
      label: 'Button label',
      check: system.contrast[appTheme].find((c) => c.id === 'btn-primary')!,
    },
    {
      label: 'Tag text',
      check: system.contrast[appTheme].find((c) => c.id === 'badge-primary')!,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="bg-white dark:bg-zinc-900/40 border-y border-stone-200/80 dark:border-zinc-800/80 py-20 sm:py-24 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
            Everything you need for a consistent look
          </h2>
          <p className="text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
            No color theory required. Kroma handles the tricky balance between
            light backgrounds, buttons, and dark mode.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: One color makes a full palette */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center space-y-2">
              {[
                { label: 'Soft background', swatch: ramp[100] },
                { label: 'Main brand', swatch: ramp[500] },
                { label: 'Button hover', swatch: ramp[700] },
                { label: 'Deep text', swatch: ramp[950] },
              ].map((row) => (
                <div
                  key={row.label}
                  className="color-swatch rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-medium border border-black/5 dark:border-white/10"
                  style={{
                    backgroundColor: row.swatch.hex,
                    color: row.swatch.textOnSwatch,
                  }}
                >
                  <span>{row.label}</span>
                  <span className="font-mono opacity-85">{row.swatch.hex}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                One color makes a full palette
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Pick one color and get 11 balanced shades, from pale backgrounds
                to deep accents.
              </p>
            </div>
          </div>

          {/* Card 2: Preview on real UI, not boxes */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center">
              <div
                className="rounded-xl p-4 space-y-3"
                style={{
                  backgroundColor: activeTokens.surfaceCard,
                  border: `1px solid ${activeTokens.borderSubtle}`,
                  accentColor: activeTokens.primary,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: activeTokens.primarySubtle,
                      color: activeTokens.primarySubtleFg,
                      borderRadius: `${system.radii.sm}px`,
                    }}
                  >
                    New feature
                  </span>
                  <label
                    className="inline-flex items-center gap-1.5 text-xs cursor-pointer"
                    style={{ color: activeTokens.textSecondary }}
                  >
                    <input
                      type="checkbox"
                      checked={checkedOption}
                      onChange={(e) => setCheckedOption(e.target.checked)}
                      className="w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div
                  className="px-3 py-2 text-xs"
                  style={{
                    backgroundColor: activeTokens.surfaceSubtle,
                    border: `1px solid ${activeTokens.borderStrong}`,
                    borderRadius: `${system.radii.md}px`,
                    color: activeTokens.textSecondary,
                  }}
                >
                  name@company.com
                </div>

                <button
                  type="button"
                  className="w-full py-2 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: activeTokens.primary,
                    color: activeTokens.primaryFg,
                    borderRadius: `${system.radii.md}px`,
                  }}
                >
                  Send invite
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Preview on real UI, not boxes
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                See how your choices look on actual buttons, cards, and forms
                before writing any code.
              </p>
            </div>
          </div>

          {/* Card 3: Text stays clear and legible */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center space-y-2.5">
              {readabilityRows.map(({ label, check }) => {
                const statusLabel =
                  check.ratio >= 7
                    ? 'Very clear'
                    : check.passesNormal
                      ? 'Clear'
                      : 'Hard to read';
                return (
                  <div
                    key={label}
                    className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="color-swatch w-7 h-7 rounded-lg border border-stone-200 dark:border-zinc-700 flex items-center justify-center text-xs font-bold shrink-0"
                        style={{
                          backgroundColor: check.bg,
                          color: check.fg,
                        }}
                      >
                        Aa
                      </span>
                      <span className="text-xs font-medium text-stone-800 dark:text-zinc-200 truncate">
                        {label}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                        check.passesNormal
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                          : check.passesLarge
                            ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                            : 'bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      {check.passesNormal ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : check.passesLarge ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{statusLabel}</span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Text stays clear and legible
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Kroma automatically checks text contrast in both light and dark
                mode so nothing looks washed out.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
