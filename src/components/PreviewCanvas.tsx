import { useMemo, useState, type CSSProperties } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Search,
  ShieldAlert,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  generateDesignSystem,
  RAMP_STEPS,
  type ColorRamp,
  type GeneratedSystem,
  type SemanticTokens,
  type ThemeConfig,
} from '../lib/tokens';
import { useTokenStore } from '../store/useTokenStore';

export function PreviewCanvas() {
  const { config, previewMode, activeTab } = useTokenStore();
  const system = useMemo(() => generateDesignSystem(config), [config]);
  const semantic = system.semantic[previewMode];

  // Inject CSS custom properties onto the isolated preview surface
  const cssVars = useMemo(() => {
    const vars: Record<string, string> = {
      '--ts-canvas': semantic.surfaceCanvas,
      '--ts-card': semantic.surfaceCard,
      '--ts-surface-subtle': semantic.surfaceSubtle,
      '--ts-text-primary': semantic.textPrimary,
      '--ts-text-secondary': semantic.textSecondary,
      '--ts-text-muted': semantic.textMuted,
      '--ts-border-subtle': semantic.borderSubtle,
      '--ts-border-strong': semantic.borderStrong,
      '--ts-primary': semantic.primary,
      '--ts-primary-hover': semantic.primaryHover,
      '--ts-primary-fg': semantic.primaryFg,
      '--ts-primary-subtle': semantic.primarySubtle,
      '--ts-primary-subtle-fg': semantic.primarySubtleFg,
      '--ts-accent': semantic.accent,
      '--ts-accent-fg': semantic.accentFg,
      '--ts-success': semantic.success,
      '--ts-success-subtle': semantic.successSubtle,
      '--ts-success-fg': semantic.successFg,
      '--ts-warning': semantic.warning,
      '--ts-warning-subtle': semantic.warningSubtle,
      '--ts-warning-fg': semantic.warningFg,
      '--ts-danger': semantic.danger,
      '--ts-danger-subtle': semantic.dangerSubtle,
      '--ts-danger-fg': semantic.dangerFg,
      '--ts-font-display': `"${config.displayFont}", system-ui, sans-serif`,
      '--ts-font-body': `"${config.bodyFont}", system-ui, sans-serif`,
      '--ts-font-mono': `"${config.monoFont}", ui-monospace, monospace`,
      '--ts-radius-sm': `${system.radii.sm}px`,
      '--ts-radius-md': `${system.radii.md}px`,
      '--ts-radius-lg': `${system.radii.lg}px`,
      '--ts-radius-xl': `${system.radii.xl}px`,
      '--ts-space': String(config.spacingScale),
    };
    return vars as CSSProperties;
  }, [semantic, config, system.radii]);

  return (
    <main className="flex-1 overflow-y-auto studio-scroll bg-zinc-950 p-4 sm:p-6">
      <div
        data-mode={previewMode}
        className="preview-surface min-h-full rounded-2xl border border-zinc-800/80 shadow-2xl transition-colors duration-200 overflow-hidden"
        style={{
          ...cssVars,
          backgroundColor: semantic.surfaceCanvas,
          color: semantic.textPrimary,
          accentColor: semantic.primary,
          fontFamily: `var(--ts-font-body)`,
          fontSize: `${config.baseFontSize}px`,
        }}
      >
        <div
          className="max-w-5xl mx-auto"
          style={{
            padding: `${Math.round(32 * config.spacingScale)}px`,
          }}
        >
          {activeTab === 'components' && (
            <ProductUiPreview
              config={config}
              system={system}
              semantic={semantic}
            />
          )}
          {activeTab === 'colors' && (
            <ColorsAndContrastView
              system={system}
              semantic={semantic}
              previewMode={previewMode}
            />
          )}
          {activeTab === 'typography' && (
            <TypographyView
              config={config}
              system={system}
              semantic={semantic}
            />
          )}
          {activeTab === 'tokens' && (
            <TokenMapView semantic={semantic} system={system} />
          )}
        </div>
      </div>
    </main>
  );
}

/* =========================================================================
 * 1. PRODUCT UI PREVIEW
 * ========================================================================= */
function ProductUiPreview({
  config,
  system,
  semantic,
}: {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
}) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySlack, setNotifySlack] = useState(true);
  const [threshold, setThreshold] = useState(72);

  const pad = Math.round(20 * config.spacingScale);
  const gap = Math.round(16 * config.spacingScale);
  const t3xl = system.typography.find((t) => t.name === '3xl')!;
  const tXl = system.typography.find((t) => t.name === 'xl')!;
  const tSm = system.typography.find((t) => t.name === 'sm')!;
  const tXs = system.typography.find((t) => t.name === 'xs')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap * 1.5}px` }}>
      {/* Mini App Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 pb-5"
        style={{ borderBottom: `1px solid ${semantic.borderSubtle}` }}
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="inline-flex items-center gap-1.5 font-medium px-2.5 py-0.5"
              style={{
                backgroundColor: semantic.primarySubtle,
                color: semantic.primarySubtleFg,
                borderRadius: 'var(--ts-radius-full, 9999px)',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: semantic.primary }}
              />
              {config.name}
            </span>
            <span
              style={{
                color: semantic.textMuted,
                fontSize: `${tXs.rem}rem`,
                fontFamily: 'var(--ts-font-mono)',
              }}
            >
              v2.4 · Live System Preview
            </span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--ts-font-display)',
              fontSize: `${t3xl.rem}rem`,
              lineHeight: t3xl.lineHeight,
              letterSpacing: t3xl.letterSpacing,
              fontWeight: 700,
              color: semantic.textPrimary,
            }}
          >
            Revenue &amp; Design Health
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center gap-2 px-3 py-2"
            style={{
              backgroundColor: semantic.surfaceCard,
              border: `1px solid ${semantic.borderStrong}`,
              borderRadius: 'var(--ts-radius-md)',
              color: semantic.textMuted,
              fontSize: `${tSm.rem}rem`,
            }}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="pr-6">Search workspace...</span>
            <kbd
              className="px-1.5 py-0.5 text-[10px]"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textSecondary,
                borderRadius: 'var(--ts-radius-sm)',
                fontFamily: 'var(--ts-font-mono)',
              }}
            >
              ⌘K
            </kbd>
          </div>

          <button
            type="button"
            className="px-4 py-2 font-medium transition-opacity hover:opacity-90 cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            <span>Deploy Release</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div
        className="grid grid-cols-1 md:grid-cols-3"
        style={{ gap: `${gap}px` }}
      >
        {[
          {
            label: 'Monthly Recurring',
            value: '$84,920',
            delta: '+18.4%',
            tone: 'success' as const,
            bars: [38, 46, 52, 48, 64, 72, 86, 94],
          },
          {
            label: 'Active Workspaces',
            value: '2,418',
            delta: '+6.2%',
            tone: 'primary' as const,
            bars: [55, 62, 58, 70, 68, 74, 80, 88],
          },
          {
            label: 'Error Budget Used',
            value: '14.2%',
            delta: 'Healthy',
            tone: 'accent' as const,
            bars: [22, 18, 25, 19, 16, 20, 14, 15],
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              backgroundColor: semantic.surfaceCard,
              border: `1px solid ${semantic.borderSubtle}`,
              borderRadius: 'var(--ts-radius-lg)',
              padding: `${pad}px`,
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{
                  color: semantic.textSecondary,
                  fontSize: `${tSm.rem}rem`,
                  fontWeight: 500,
                }}
              >
                {kpi.label}
              </span>
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 font-medium"
                style={{
                  backgroundColor:
                    kpi.tone === 'success'
                      ? semantic.successSubtle
                      : semantic.primarySubtle,
                  color:
                    kpi.tone === 'success'
                      ? semantic.successFg
                      : semantic.primarySubtleFg,
                  borderRadius: 'var(--ts-radius-sm)',
                  fontSize: `${tXs.rem}rem`,
                  fontFamily: 'var(--ts-font-mono)',
                }}
              >
                <TrendingUp className="w-3 h-3" />
                {kpi.delta}
              </span>
            </div>

            <div
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tXl.rem}rem`,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: semantic.textPrimary,
              }}
            >
              {kpi.value}
            </div>

            {/* Mini bar sparkline */}
            <div className="mt-4 flex items-end gap-1.5 h-10">
              {kpi.bars.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 transition-all"
                  style={{
                    height: `${h}%`,
                    backgroundColor:
                      i === kpi.bars.length - 1
                        ? kpi.tone === 'accent'
                          ? semantic.accent
                          : semantic.primary
                        : semantic.surfaceSubtle,
                    borderRadius: `calc(var(--ts-radius-sm) * 0.75)`,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Main Two-Column Grid */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12"
        style={{ gap: `${gap}px` }}
      >
        {/* Interactive Controls & Native Form Elements */}
        <div
          className="lg:col-span-7 flex flex-col justify-between"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-lg)',
            padding: `${pad}px`,
            gap: `${gap}px`,
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2
                style={{
                  fontFamily: 'var(--ts-font-display)',
                  fontSize: `${tXl.rem}rem`,
                  fontWeight: 600,
                }}
              >
                Alert Rules &amp; Form Controls
              </h2>
              <Bell className="w-4 h-4" style={{ color: semantic.textMuted }} />
            </div>
            <p
              style={{
                color: semantic.textSecondary,
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Native HTML controls automatically inherit your accessible{' '}
              <code
                style={{
                  fontFamily: 'var(--ts-font-mono)',
                  backgroundColor: semantic.surfaceSubtle,
                  padding: '1px 5px',
                  borderRadius: 'var(--ts-radius-sm)',
                }}
              >
                accent-color
              </code>{' '}
              and surface tokens.
            </p>
          </div>

          {/* Native Checkboxes & Radios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className="space-y-2.5 p-3.5"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                borderRadius: 'var(--ts-radius-md)',
              }}
            >
              <div
                className="font-semibold uppercase tracking-wider"
                style={{
                  fontSize: `${tXs.rem}rem`,
                  color: semantic.textMuted,
                }}
              >
                Channels
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <span style={{ fontSize: `${tSm.rem}rem` }}>
                  Email digest summary
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifySlack}
                  onChange={(e) => setNotifySlack(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <span style={{ fontSize: `${tSm.rem}rem` }}>
                  Slack incident channel
                </span>
              </label>
            </div>

            <div
              className="space-y-2.5 p-3.5"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                borderRadius: 'var(--ts-radius-md)',
              }}
            >
              <div
                className="font-semibold uppercase tracking-wider"
                style={{
                  fontSize: `${tXs.rem}rem`,
                  color: semantic.textMuted,
                }}
              >
                Billing Cadence
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="billing-preview"
                  checked={billing === 'monthly'}
                  onChange={() => setBilling('monthly')}
                  className="w-4 h-4 cursor-pointer"
                />
                <span style={{ fontSize: `${tSm.rem}rem` }}>Monthly ($29)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="billing-preview"
                  checked={billing === 'annual'}
                  onChange={() => setBilling('annual')}
                  className="w-4 h-4 cursor-pointer"
                />
                <span style={{ fontSize: `${tSm.rem}rem` }}>
                  Annual ($24 / mo)
                </span>
              </label>
            </div>
          </div>

          {/* Native Range + Progress */}
          <div className="space-y-3">
            <div>
              <div
                className="flex justify-between mb-1"
                style={{ fontSize: `${tSm.rem}rem` }}
              >
                <span style={{ color: semantic.textSecondary }}>
                  Alert Threshold
                </span>
                <span
                  style={{
                    fontFamily: 'var(--ts-font-mono)',
                    color: semantic.textPrimary,
                  }}
                >
                  {threshold}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div>
              <div
                className="flex justify-between mb-1"
                style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}
              >
                <span>Quota Utilization</span>
                <span style={{ fontFamily: 'var(--ts-font-mono)' }}>
                  {threshold} / 100 GB
                </span>
              </div>
              <progress
                max={100}
                value={threshold}
                className="w-full h-2.5 rounded-full overflow-hidden"
              />
            </div>
          </div>

          {/* Button Hierarchy */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              className="px-4 py-2 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.primary,
                color: semantic.primaryFg,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Primary Action
            </button>
            <button
              type="button"
              className="px-4 py-2 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.accent,
                color: semantic.accentFg,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Accent Action
            </button>
            <button
              type="button"
              className="px-4 py-2 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Secondary
            </button>
            <button
              type="button"
              className="px-4 py-2 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.dangerSubtle,
                color: semantic.dangerFg,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Revoke Key
            </button>
          </div>
        </div>

        {/* Right Column: Plan Card + Semantic Alerts */}
        <div
          className="lg:col-span-5 flex flex-col"
          style={{ gap: `${gap}px` }}
        >
          {/* Pro Plan Card */}
          <div
            style={{
              backgroundColor: semantic.surfaceCard,
              border: `1.5px solid ${semantic.primary}`,
              borderRadius: 'var(--ts-radius-lg)',
              padding: `${pad}px`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CreditCard
                  className="w-4 h-4"
                  style={{ color: semantic.primary }}
                />
                <span
                  className="font-semibold"
                  style={{ fontFamily: 'var(--ts-font-display)' }}
                >
                  Design System Pro
                </span>
              </div>
              <span
                className="px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: semantic.primarySubtle,
                  color: semantic.primarySubtleFg,
                  borderRadius: 'var(--ts-radius-sm)',
                  fontSize: `${tXs.rem}rem`,
                }}
              >
                Popular
              </span>
            </div>

            <div className="flex items-baseline gap-1 mb-3">
              <span
                style={{
                  fontFamily: 'var(--ts-font-display)',
                  fontSize: `${t3xl.rem}rem`,
                  fontWeight: 700,
                }}
              >
                {billing === 'annual' ? '$24' : '$29'}
              </span>
              <span
                style={{
                  color: semantic.textMuted,
                  fontSize: `${tSm.rem}rem`,
                }}
              >
                / seat / month
              </span>
            </div>

            <ul
              className="space-y-2 mb-4"
              style={{
                fontSize: `${tSm.rem}rem`,
                color: semantic.textSecondary,
              }}
            >
              {[
                'Unlimited OKLCH palettes & ramps',
                'Figma Variables & Tailwind v4 sync',
                'Automated WCAG contrast guardrails',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    style={{ color: semantic.success }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="w-full py-2.5 font-semibold cursor-pointer"
              style={{
                backgroundColor: semantic.primary,
                color: semantic.primaryFg,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Upgrade Workspace
            </button>
          </div>

          {/* Semantic Status Alerts (Icon + Text + Color, never color alone) */}
          <div className="space-y-2">
            {[
              {
                icon: CheckCircle2,
                title: 'Tokens synced to production',
                bg: semantic.successSubtle,
                fg: semantic.successFg,
                accent: semantic.success,
              },
              {
                icon: AlertTriangle,
                title: '2 muted pairs approach AA threshold',
                bg: semantic.warningSubtle,
                fg: semantic.warningFg,
                accent: semantic.warning,
              },
              {
                icon: ShieldAlert,
                title: 'API key expires in 48 hours',
                bg: semantic.dangerSubtle,
                fg: semantic.dangerFg,
                accent: semantic.danger,
              },
            ].map((alert) => {
              const Icon = alert.icon;
              return (
                <div
                  key={alert.title}
                  className="flex items-center gap-2.5 px-3.5 py-2.5"
                  style={{
                    backgroundColor: alert.bg,
                    color: alert.fg,
                    borderRadius: 'var(--ts-radius-md)',
                    fontSize: `${tSm.rem}rem`,
                  }}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    style={{ color: alert.accent }}
                  />
                  <span className="font-medium">{alert.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 2. COLORS & CONTRAST MATRIX VIEW
 * ========================================================================= */
function ColorsAndContrastView({
  system,
  semantic,
  previewMode,
}: {
  system: GeneratedSystem;
  semantic: SemanticTokens;
  previewMode: 'light' | 'dark';
}) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1200);
  };

  const rampEntries: Array<{ name: string; ramp: ColorRamp }> = [
    { name: 'Primary', ramp: system.ramps.primary },
    { name: 'Neutral', ramp: system.ramps.neutral },
    { name: 'Accent', ramp: system.ramps.accent },
    { name: 'Success', ramp: system.ramps.success },
    { name: 'Warning', ramp: system.ramps.warning },
    { name: 'Danger', ramp: system.ramps.danger },
  ];

  const checks = system.contrast[previewMode];

  return (
    <div className="space-y-8">
      <div>
        <h2
          className="text-2xl font-bold mb-1"
          style={{ fontFamily: 'var(--ts-font-display)' }}
        >
          OKLCH Gamut-Mapped Ramps
        </h2>
        <p className="text-sm" style={{ color: semantic.textSecondary }}>
          Perceptually uniform 11-step scales clamped safely to sRGB. Click any
          swatch to copy its hex value.
        </p>
      </div>

      {/* Swatch Ramps */}
      <div className="space-y-5">
        {rampEntries.map(({ name, ramp }) => (
          <div key={name} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {name}
              </span>
              <span
                className="text-[11px]"
                style={{
                  color: semantic.textMuted,
                  fontFamily: 'var(--ts-font-mono)',
                }}
              >
                500: {ramp[500].oklchCss}
              </span>
            </div>
            <div className="grid grid-cols-11 gap-1.5">
              {RAMP_STEPS.map((step) => {
                const s = ramp[step];
                const isCopied = copiedHex === s.hex;
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => copyHex(s.hex)}
                    title={`${name}-${step}: ${s.hex} (${s.oklchCss})`}
                    className="color-swatch group flex flex-col justify-between p-2 h-20 text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor: s.hex,
                      color: s.textOnSwatch,
                      borderRadius: 'var(--ts-radius-md)',
                      border: `1px solid ${semantic.borderSubtle}`,
                    }}
                  >
                    <span
                      className="text-[10px] font-semibold opacity-90"
                      style={{ fontFamily: 'var(--ts-font-mono)' }}
                    >
                      {step}
                    </span>
                    <span
                      className="text-[10px] font-medium truncate flex items-center gap-1"
                      style={{ fontFamily: 'var(--ts-font-mono)' }}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          Copied
                        </>
                      ) : (
                        s.hex
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* WCAG Contrast Audit */}
      <div className="space-y-3 pt-2">
        <div>
          <h3
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--ts-font-display)' }}
          >
            WCAG 2.1 Contrast Guardrails ({previewMode} mode)
          </h3>
          <p className="text-xs" style={{ color: semantic.textSecondary }}>
            Every critical foreground/background pair is evaluated live with
            both ratio and icon-backed status.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {checks.map((c) => {
            const passed = c.passesNormal;
            return (
              <div
                key={c.id}
                className="p-3.5 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: semantic.surfaceCard,
                  border: `1px solid ${semantic.borderSubtle}`,
                  borderRadius: 'var(--ts-radius-md)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">{c.label}</span>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: passed
                        ? semantic.successSubtle
                        : c.passesLarge
                          ? semantic.warningSubtle
                          : semantic.dangerSubtle,
                      color: passed
                        ? semantic.successFg
                        : c.passesLarge
                          ? semantic.warningFg
                          : semantic.dangerFg,
                      borderRadius: 'var(--ts-radius-sm)',
                    }}
                  >
                    {passed ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : c.passesLarge ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {c.grade}
                  </span>
                </div>

                {/* Live text-on-bg preview chip */}
                <div
                  className="color-swatch px-3 py-2 flex items-center justify-between"
                  style={{
                    backgroundColor: c.bg,
                    color: c.fg,
                    borderRadius: 'var(--ts-radius-sm)',
                    border: `1px solid ${semantic.borderSubtle}`,
                  }}
                >
                  <span className="text-sm font-semibold">Aa Sample</span>
                  <span
                    className="text-xs font-bold"
                    style={{ fontFamily: 'var(--ts-font-mono)' }}
                  >
                    {c.ratio}:1
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 3. TYPOGRAPHY & SHAPE SCALE VIEW
 * ========================================================================= */
function TypographyView({
  config,
  system,
  semantic,
}: {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h2
          className="text-2xl font-bold mb-1"
          style={{ fontFamily: 'var(--ts-font-display)' }}
        >
          Modular Type &amp; Shape Scale
        </h2>
        <p className="text-sm" style={{ color: semantic.textSecondary }}>
          Display: <strong>{config.displayFont}</strong> · Body:{' '}
          <strong>{config.bodyFont}</strong> · Base {config.baseFontSize}px ×{' '}
          {config.typeRatio} ratio.
        </p>
      </div>

      {/* Type Specimen */}
      <div
        className="divide-y"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          borderColor: semantic.borderSubtle,
        }}
      >
        {[...system.typography].reverse().map((step) => {
          const isDisplay = ['4xl', '3xl', '2xl', 'xl'].includes(step.name);
          return (
            <div
              key={step.name}
              className="p-4 flex flex-col sm:flex-row sm:items-baseline gap-3"
              style={{ borderColor: semantic.borderSubtle }}
            >
              <div
                className="w-36 shrink-0 flex items-center gap-2 text-xs"
                style={{
                  fontFamily: 'var(--ts-font-mono)',
                  color: semantic.textMuted,
                }}
              >
                <span
                  className="px-1.5 py-0.5 font-semibold"
                  style={{
                    backgroundColor: semantic.surfaceSubtle,
                    color: semantic.textPrimary,
                    borderRadius: 'var(--ts-radius-sm)',
                  }}
                >
                  {step.name}
                </span>
                <span>{step.px}px</span>
                <span>({step.rem}rem)</span>
              </div>
              <div
                className="truncate"
                style={{
                  fontFamily: isDisplay
                    ? 'var(--ts-font-display)'
                    : 'var(--ts-font-body)',
                  fontSize: `${step.rem}rem`,
                  lineHeight: step.lineHeight,
                  letterSpacing: step.letterSpacing,
                  fontWeight: isDisplay ? 700 : 400,
                }}
              >
                Design tokens bridge visual intent and production code.
              </div>
            </div>
          );
        })}
      </div>

      {/* Radius Scale */}
      <div className="space-y-3">
        <h3
          className="text-lg font-bold"
          style={{ fontFamily: 'var(--ts-font-display)' }}
        >
          Border Radius Tokens
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Object.entries(system.radii).map(([key, val]) => (
            <div
              key={key}
              className="p-4 flex flex-col items-center justify-center gap-3"
              style={{
                backgroundColor: semantic.surfaceCard,
                border: `1px solid ${semantic.borderSubtle}`,
                borderRadius: 'var(--ts-radius-md)',
              }}
            >
              <div
                className="w-16 h-16"
                style={{
                  backgroundColor: semantic.primarySubtle,
                  border: `2px solid ${semantic.primary}`,
                  borderRadius: `${val}px`,
                }}
              />
              <div
                className="text-xs text-center"
                style={{ fontFamily: 'var(--ts-font-mono)' }}
              >
                <div className="font-semibold">--radius-{key}</div>
                <div style={{ color: semantic.textMuted }}>
                  {val === 9999 ? '9999px' : `${val}px`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 4. SEMANTIC TOKEN INSPECTOR
 * ========================================================================= */
function TokenMapView({
  semantic,
}: {
  semantic: SemanticTokens;
  system: GeneratedSystem;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const entries = Object.entries(semantic);

  const copyToken = async (tokenName: string) => {
    const cssVar = `var(--${tokenName.replace(/([A-Z])/g, '-$1').toLowerCase()})`;
    try {
      await navigator.clipboard.writeText(cssVar);
    } catch {
      // ignore
    }
    setCopiedKey(tokenName);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2
          className="text-2xl font-bold mb-1"
          style={{ fontFamily: 'var(--ts-font-display)' }}
        >
          Resolved Semantic Tokens
        </h2>
        <p className="text-sm" style={{ color: semantic.textSecondary }}>
          Layer 2 tokens map primitives to UI roles. Click any row to copy its
          CSS variable reference.
        </p>
      </div>

      <div
        className="overflow-hidden"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
        }}
      >
        <div className="divide-y" style={{ borderColor: semantic.borderSubtle }}>
          {entries.map(([key, value]) => {
            const cssName = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
            return (
              <button
                key={key}
                type="button"
                onClick={() => copyToken(key)}
                className="w-full px-4 py-2.5 flex items-center justify-between gap-4 text-left hover:opacity-85 transition-opacity cursor-pointer"
                style={{ borderColor: semantic.borderSubtle }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="color-swatch w-5 h-5 shrink-0"
                    style={{
                      backgroundColor: value,
                      borderRadius: 'var(--ts-radius-sm)',
                      border: `1px solid ${semantic.borderStrong}`,
                    }}
                  />
                  <span
                    className="text-xs font-medium truncate"
                    style={{ fontFamily: 'var(--ts-font-mono)' }}
                  >
                    {cssName}
                  </span>
                </div>

                <div
                  className="flex items-center gap-2 text-xs shrink-0"
                  style={{
                    fontFamily: 'var(--ts-font-mono)',
                    color: semantic.textMuted,
                  }}
                >
                  <span>{value}</span>
                  {copiedKey === key ? (
                    <Check
                      className="w-3.5 h-3.5"
                      style={{ color: semantic.success }}
                    />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-60" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
