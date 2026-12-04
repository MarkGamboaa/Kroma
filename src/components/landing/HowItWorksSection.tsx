import { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ImagePlus,
  Pipette,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { generateDesignSystem, type ThemeConfig } from '../../lib/tokens';
import { blendMoods, MOOD_CHIPS, type MoodId } from '../../lib/vibeEngine';
import { useTokenStore } from '../../store/useTokenStore';

interface HowItWorksSectionProps {
  demoConfig: ThemeConfig;
  onChangeConfig: (patch: Partial<ThemeConfig>) => void;
}

export function HowItWorksSection({
  demoConfig,
  onChangeConfig,
}: HowItWorksSectionProps) {
  const [checkedOption, setCheckedOption] = useState(true);
  const [selectedMoods, setSelectedMoods] = useState<MoodId[]>([]);
  const appTheme = useTokenStore((s) => s.appTheme);
  const system = generateDesignSystem(demoConfig);
  const activeTokens = system.semantic[appTheme];
  const ramp = system.ramps.primary;
  const accentRamp = system.ramps.accent;

  const handleToggleMood = (id: MoodId) => {
    const exists = selectedMoods.includes(id);
    const nextMoods = exists
      ? selectedMoods.filter((m) => m !== id)
      : selectedMoods.length >= 3
        ? [...selectedMoods.slice(1), id]
        : [...selectedMoods, id];
    setSelectedMoods(nextMoods);
    if (nextMoods.length > 0) {
      const res = blendMoods(nextMoods);
      onChangeConfig(res.config);
    }
  };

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
            No color theory or API keys required. Start from a color, a logo,
            or a mood, and Kroma keeps surfaces, contrast, and dark mode in
            sync.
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

          {/* Card 4: Extract colors from any logo */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center space-y-2.5">
              <div className="rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-black/10 dark:border-white/10"
                    style={{
                      backgroundColor: ramp[500].hex,
                      color: ramp[500].textOnSwatch,
                    }}
                  >
                    <ImagePlus className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-stone-900 dark:text-zinc-100 truncate">
                      brand-logo.png
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                      Palette pulled locally
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-stone-100 dark:bg-zinc-800 text-[11px] font-medium text-stone-700 dark:text-zinc-300 shrink-0">
                  <Pipette className="w-3 h-3" />
                  <span>Pick</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { role: 'Primary', swatch: ramp[500] },
                  { role: 'Accent', swatch: accentRamp[500] },
                ].map((item) => (
                  <div
                    key={item.role}
                    className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2 flex items-center gap-2"
                  >
                    <span
                      className="color-swatch w-5 h-5 rounded-md shrink-0 border border-black/10 dark:border-white/15"
                      style={{ backgroundColor: item.swatch.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-medium text-stone-500 dark:text-zinc-400">
                        {item.role}
                      </div>
                      <div className="text-[11px] font-mono text-stone-900 dark:text-zinc-100 truncate">
                        {item.swatch.hex}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Extract colors from any logo
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Drop a logo or screenshot to pull its brand palette, sample
                exact pixels with the eyedropper, and preview your logo inside
                the UI.
              </p>
            </div>
          </div>

          {/* Card 5: Blend moods in one click (interactive) */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sparkles className="w-3 h-3" />
                  <span>Kroma Blend · up to 3 moods</span>
                </span>
                {selectedMoods.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedMoods([])}
                    className="font-medium text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {MOOD_CHIPS.slice(0, 6).map((mood) => {
                  const active = selectedMoods.includes(mood.id);
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleToggleMood(mood.id)}
                      className={`px-2.5 py-2 rounded-lg border text-left flex items-center gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-stone-900 dark:border-zinc-100'
                          : 'bg-white dark:bg-zinc-950 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/15"
                        style={{ backgroundColor: mood.dotHex }}
                      />
                      <span className="text-xs font-medium truncate">
                        {mood.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Mix moods with Kroma Blend
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Mix visual moods like Editorial, Cozy, or Fintech, or type a
                phrase like &quot;matcha cafe&quot; to tune colors, fonts, and
                corners instantly.
              </p>
            </div>
          </div>

          {/* Card 6: Save themes & preview your brand */}
          <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-900 p-6 flex flex-col gap-6">
            <div className="min-h-[188px] flex flex-col justify-center space-y-2.5">
              <div
                className="rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                style={{
                  backgroundColor: activeTokens.surfaceCard,
                  border: `1px solid ${activeTokens.borderSubtle}`,
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-6 h-6 rounded-md inline-flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: activeTokens.primary,
                      color: activeTokens.primaryFg,
                    }}
                  >
                    Y
                  </span>
                  <span
                    className="text-xs font-semibold truncate"
                    style={{ color: activeTokens.textPrimary }}
                  >
                    Your Brand
                  </span>
                </div>
                <span
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: activeTokens.primarySubtle,
                    color: activeTokens.primarySubtleFg,
                  }}
                >
                  Editable
                </span>
              </div>

              {[
                { name: 'Matcha Cafe', hueA: 144, hueB: 48 },
                { name: 'Fintech Rebrand', hueA: 245, hueB: 196 },
              ].map((saved) => (
                <div
                  key={saved.name}
                  className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Bookmark className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                    <span className="text-xs font-medium text-stone-800 dark:text-zinc-200 truncate">
                      {saved.name}
                    </span>
                  </div>
                  <div className="flex items-center -space-x-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-950"
                      style={{ backgroundColor: `oklch(60% 0.17 ${saved.hueA})` }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-950"
                      style={{ backgroundColor: `oklch(62% 0.16 ${saved.hueB})` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Save themes &amp; preview your brand
              </h3>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Rename the preview to your own brand, watch light and dark
                update side by side, and save custom themes right in your
                browser.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
