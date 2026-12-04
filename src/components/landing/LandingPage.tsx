import { useEffect, useState } from 'react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { updateDynamicFavicon } from '../../lib/favicon';
import { loadFont } from '../../lib/fonts';
import {
  generateDesignSystem,
  RAMP_STEPS,
  type ThemeConfig,
} from '../../lib/tokens';
import {
  ALL_FONTS,
  THEME_PRESETS,
  useTokenStore,
} from '../../store/useTokenStore';
import { ExportSection } from './ExportSection';
import { HeroWorkbenchPreview } from './HeroWorkbenchPreview';
import { HowItWorksSection } from './HowItWorksSection';
import { KromaMark } from './KromaMark';
import { StylePlaygroundSection } from './StylePlaygroundSection';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#playground', label: 'Live preview' },
  { href: '#exports', label: 'Export' },
  { href: '#presets', label: 'Themes' },
  { href: '#faq', label: 'Questions' },
];

const PRESET_DESCRIPTIONS: Record<string, string> = {
  'linear-indigo': 'Deep indigo with crisp gray surfaces and modern sans type',
  'editorial-terracotta': 'Warm terracotta paired with expressive book-style serif headings',
  'emerald-fintech': 'Calm forest green built for clean dashboards and billing UI',
  'swiss-mono': 'Bold vermilion red with sharp corners and neutral grays',
  'nordic-ocean': 'Clear ocean blue with soft, friendly rounded corners',
};

const FAQ_ITEMS = [
  {
    q: 'Do I need to be a designer to use Kroma?',
    a: 'No. Pick one color, drop a logo, blend a few moods with Kroma Blend, or type a phrase like "matcha cafe". Kroma builds matching light and dark surfaces, font pairings, and contrast checks for you.',
  },
  {
    q: 'Can I build a theme from my logo or a screenshot?',
    a: 'Yes. Drop any PNG, JPG, SVG, or WebP into the editor to extract its main colors, sample exact pixels with the eyedropper, and preview your logo and custom brand name directly in the UI.',
  },
  {
    q: 'Why do the shades look smoother than normal color pickers?',
    a: 'Most color pickers make yellows look blinding and blues look muddy at the same brightness setting. Kroma uses the OKLCH human-eye color model so every shade steps smoothly from light to dark.',
  },
  {
    q: 'What formats can I export?',
    a: 'You can copy or download CSS variables, Tailwind v4 @theme blocks, shadcn/ui themes, SCSS maps, and W3C / Figma JSON, or export a client-ready Brand Sheet PNG in light mode, dark mode, or both.',
  },
  {
    q: 'Does Kroma Blend use AI or need an API key?',
    a: 'No. Everything runs deterministically in your browser with zero API keys, zero waiting, and no images or prompts sent to external servers.',
  },
  {
    q: 'Do I need an account to save or share a theme?',
    a: 'No account is needed. Save, rename, and manage your own custom themes locally in your browser alongside the starter presets, or share a link that stores your theme right in the URL.',
  },
];

export function LandingPage() {
  const openWorkbench = useTokenStore((s) => s.openWorkbench);
  const appTheme = useTokenStore((s) => s.appTheme);
  const toggleAppTheme = useTokenStore((s) => s.toggleAppTheme);

  // Default to Cobalt Studio (blue 258°) to match the favicon
  const [demoConfig, setDemoConfig] = useState<ThemeConfig>(
    () => THEME_PRESETS[0].config
  );
  const [demoMode, setDemoMode] = useState<'light' | 'dark'>('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const demoSystem = generateDesignSystem(demoConfig);

  useEffect(() => {
    loadFont(demoConfig.displayFont, ALL_FONTS);
    loadFont(demoConfig.bodyFont, ALL_FONTS);
  }, [demoConfig.displayFont, demoConfig.bodyFont]);

  useEffect(() => {
    updateDynamicFavicon(demoConfig.primaryHue, demoConfig.primaryChroma);
  }, [demoConfig.primaryHue, demoConfig.primaryChroma]);

  const handlePatchConfig = (patch: Partial<ThemeConfig>) => {
    setDemoConfig((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FAF9F6] dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 overflow-x-clip transition-colors"
    >
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-stone-900 dark:focus:bg-zinc-100 focus:text-white dark:focus:text-zinc-950 focus:text-xs focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 dark:border-zinc-800/80 bg-[#FAF9F6]/90 dark:bg-zinc-950/90 backdrop-blur-md transition-colors">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-stone-900 dark:text-zinc-100 hover:opacity-85 transition-opacity"
          >
            <KromaMark
              hue={demoConfig.primaryHue}
              chroma={demoConfig.primaryChroma}
              className="w-7 h-7 shrink-0"
            />
            <span className="font-bold text-2xl tracking-tight leading-none">Kroma</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-stone-600 dark:text-zinc-400 hover:text-stone-950 dark:hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAppTheme}
              title={
                appTheme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              aria-label={
                appTheme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="h-9 w-9 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              {appTheme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openWorkbench(demoConfig)}
              className="h-9 px-4 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white active:scale-[0.98] text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Open editor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden p-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-zinc-950 px-5 py-4 flex flex-col gap-3"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content">
        {/* Hero Section */}
        <section className="pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-3xl space-y-5">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-stone-950 dark:text-zinc-50 leading-[1.08] font-['Plus_Jakarta_Sans',sans-serif]">
                Build a color &amp; font theme for your website
              </h1>

              <p className="text-base sm:text-lg text-stone-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                Pick a brand color, drop a logo, or try Kroma Blend. Kroma creates
                matching light and dark palettes, verifies readability, and
                exports clean code or a shareable Brand Sheet PNG.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openWorkbench(demoConfig)}
                  className="h-11 px-5 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white active:scale-[0.98] text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span>Open editor</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#presets"
                  className="h-11 px-5 rounded-lg border border-stone-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 hover:border-stone-400 dark:hover:border-zinc-700 hover:text-stone-950 dark:hover:text-white text-sm font-medium inline-flex items-center transition-colors"
                >
                  Browse starter themes
                </a>
              </div>
            </div>

            {/* Interactive Theme Playground */}
            <HeroWorkbenchPreview
              demoConfig={demoConfig}
              demoMode={demoMode}
              onChangeConfig={handlePatchConfig}
              onChangeMode={setDemoMode}
              onLaunchWorkbench={() => openWorkbench(demoConfig)}
            />
          </div>
        </section>

        {/* How It Works */}
        <HowItWorksSection
          demoConfig={demoConfig}
          onChangeConfig={handlePatchConfig}
        />

        {/* Live Light vs Dark + Font & Corner Playground */}
        <StylePlaygroundSection
          demoConfig={demoConfig}
          onChangeConfig={handlePatchConfig}
        />

        {/* Export Code Section */}
        <ExportSection demoConfig={demoConfig} />

        {/* Starter Themes */}
        <section id="presets" className="bg-[#FAF9F6] dark:bg-zinc-950 py-20 sm:py-24 transition-colors">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
                Start from a ready-made theme
              </h2>
              <p className="text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
                Not sure where to begin? Open any starter theme in the editor,
                mix moods with Kroma Blend, or save custom themes locally right
                alongside them.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {THEME_PRESETS.map((preset) => {
                const sys = generateDesignSystem(preset.config);
                return (
                  <div
                    key={preset.id}
                    className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 flex flex-col justify-between gap-5 hover:border-stone-300 dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all shadow-xs"
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                            {preset.label}
                          </h3>
                          <span className="text-xs text-stone-500 dark:text-zinc-400">
                            {preset.config.displayFont}
                          </span>
                        </div>
                        <p className="text-sm text-stone-600 dark:text-zinc-400 mt-1 leading-relaxed">
                          {PRESET_DESCRIPTIONS[preset.id] ?? preset.tagline}
                        </p>
                      </div>

                      {/* Primary & Neutral Shade Strip */}
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-11 gap-1">
                          {RAMP_STEPS.map((step) => (
                            <span
                              key={step}
                              className="color-swatch h-7 rounded-sm"
                              style={{
                                backgroundColor: sys.ramps.primary[step].hex,
                              }}
                              title={`${preset.label}: ${sys.ramps.primary[step].hex}`}
                            />
                          ))}
                        </div>
                        <div className="grid grid-cols-11 gap-1">
                          {RAMP_STEPS.map((step) => (
                            <span
                              key={step}
                              className="color-swatch h-2 rounded-xs"
                              style={{
                                backgroundColor: sys.ramps.neutral[step].hex,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openWorkbench(preset.config)}
                      className="w-full h-9 rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Customize theme</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Common Questions */}
        <section
          id="faq"
          className="bg-white dark:bg-zinc-900/40 border-t border-stone-200/80 dark:border-zinc-800/80 py-20 sm:py-24 transition-colors"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
                Common questions
              </h2>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Simple answers on palettes, logo extraction, Kroma Blend,
                contrast checks, and exports.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-stone-200 dark:divide-zinc-800 border-y border-stone-200 dark:border-zinc-800">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="list-none flex items-center justify-between gap-4 cursor-pointer text-sm sm:text-base font-semibold text-stone-900 dark:text-zinc-100 hover:text-stone-700 dark:hover:text-white">
                    <span>{item.q}</span>
                    <span className="text-stone-400 dark:text-zinc-500 font-mono text-lg leading-none group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-stone-600 dark:text-zinc-400 leading-relaxed pr-6">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Band */}
        <section className="bg-[#FAF9F6] dark:bg-zinc-950 border-t border-stone-200/80 dark:border-zinc-800/80 py-16 sm:py-20 transition-colors">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div
              className="rounded-2xl border border-stone-200 dark:border-zinc-800 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors"
              style={{
                backgroundColor: demoSystem.semantic[appTheme].primarySubtle,
              }}
            >
              <div className="space-y-2 max-w-xl">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight font-['Plus_Jakarta_Sans',sans-serif]"
                  style={{ color: demoSystem.semantic[appTheme].primarySubtleFg }}
                >
                  Ready to style your next project?
                </h2>
                <p
                  className="text-sm sm:text-base opacity-90"
                  style={{ color: demoSystem.semantic[appTheme].primarySubtleFg }}
                >
                  Free to use in your browser. No sign-up needed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openWorkbench(demoConfig)}
                className="h-11 px-6 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white active:scale-[0.98] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <span>Open editor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-10 transition-colors">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <KromaMark
              hue={demoConfig.primaryHue}
              chroma={demoConfig.primaryChroma}
              className="w-5 h-5"
            />
            <span className="text-xs font-medium text-stone-700 dark:text-zinc-300">
              Kroma · Color, typography &amp; brand theme builder
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-stone-500 dark:text-zinc-400">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-stone-900 dark:hover:text-zinc-100 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
