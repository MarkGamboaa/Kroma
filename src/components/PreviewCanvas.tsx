import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Moon,
  Sun,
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
import { loadFont } from '../lib/fonts';
import { ALL_FONTS, useTokenStore, type PreviewTab } from '../store/useTokenStore';
import {
  ProductUiShowcase,
  type PreviewTemplateId,
} from './preview/ProductViews';

type ConcreteMode = 'light' | 'dark';

function buildPreviewVars(
  semantic: SemanticTokens,
  config: ThemeConfig,
  radii: GeneratedSystem['radii']
): CSSProperties {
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
    '--ts-radius-sm': `${radii.sm}px`,
    '--ts-radius-md': `${radii.md}px`,
    '--ts-radius-lg': `${radii.lg}px`,
    '--ts-radius-xl': `${radii.xl}px`,
    '--ts-space': String(config.spacingScale),
    // Show single-weight fonts (Anton, Pacifico…) as designed instead of a smeared fake bold.
    fontSynthesisWeight: 'none',
  };
  return vars as CSSProperties;
}

function PreviewPane({
  mode,
  config,
  system,
  activeTab,
  productTemplate,
  onProductTemplateChange,
  showModeHeader = false,
}: {
  mode: ConcreteMode;
  config: ThemeConfig;
  system: GeneratedSystem;
  activeTab: PreviewTab;
  productTemplate: PreviewTemplateId;
  onProductTemplateChange: (next: PreviewTemplateId) => void;
  showModeHeader?: boolean;
}) {
  const semantic = system.semantic[mode];
  const cssVars = useMemo(
    () => buildPreviewVars(semantic, config, system.radii),
    [semantic, config, system.radii]
  );

  return (
    <div
      data-mode={mode}
      className="preview-surface min-h-full rounded-2xl border border-stone-200 dark:border-zinc-800/80 shadow-xl dark:shadow-2xl transition-colors duration-200 overflow-hidden"
      style={{
        ...cssVars,
        backgroundColor: semantic.surfaceCanvas,
        color: semantic.textPrimary,
        accentColor: semantic.primary,
        fontFamily: `var(--ts-font-body)`,
        fontSize: `${config.baseFontSize}px`,
      }}
    >
      {showModeHeader && (
        <div
          className="px-4 py-2 flex items-center justify-between text-xs font-medium"
          style={{
            backgroundColor: semantic.surfaceCard,
            borderBottom: `1px solid ${semantic.borderSubtle}`,
            color: semantic.textMuted,
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            {mode === 'light' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            <span>{mode === 'light' ? 'Light mode' : 'Dark mode'}</span>
          </span>
          <span style={{ fontFamily: 'var(--ts-font-mono)' }}>
            {semantic.surfaceCanvas}
          </span>
        </div>
      )}

      <div
        className={showModeHeader ? 'mx-auto' : 'max-w-5xl mx-auto'}
        style={{
          padding: `${Math.round((showModeHeader ? 20 : 32) * config.spacingScale)}px`,
        }}
      >
        {activeTab === 'components' && (
          <ProductUiShowcase
            config={config}
            system={system}
            semantic={semantic}
            template={productTemplate}
            onTemplateChange={onProductTemplateChange}
          />
        )}
        {activeTab === 'colors' && (
          <ColorsAndContrastView
            system={system}
            semantic={semantic}
            previewMode={mode}
          />
        )}
        {activeTab === 'typography' && (
          <TypographyView config={config} system={system} semantic={semantic} />
        )}
        {activeTab === 'tokens' && (
          <TokenMapView semantic={semantic} system={system} />
        )}
      </div>
    </div>
  );
}

export function PreviewCanvas() {
  const { config, previewOverride, previewMode, activeTab } = useTokenStore();
  const [productTemplate, setProductTemplate] =
    useState<PreviewTemplateId>('website');

  const effectiveConfig = useMemo(
    () => (previewOverride ? { ...config, ...previewOverride } : config),
    [config, previewOverride]
  );

  const system = useMemo(
    () => generateDesignSystem(effectiveConfig),
    [effectiveConfig]
  );

  useEffect(() => {
    for (const f of [
      effectiveConfig.displayFont,
      effectiveConfig.bodyFont,
      effectiveConfig.monoFont,
    ]) {
      loadFont(f, ALL_FONTS);
    }
  }, [
    effectiveConfig.displayFont,
    effectiveConfig.bodyFont,
    effectiveConfig.monoFont,
  ]);

  return (
    <main data-tour="canvas" className="flex-1 overflow-y-auto studio-scroll bg-stone-100/80 dark:bg-zinc-950 p-4 sm:p-6 transition-colors">
      {previewMode === 'split' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 min-h-full items-stretch">
          <PreviewPane
            mode="light"
            config={effectiveConfig}
            system={system}
            activeTab={activeTab}
            productTemplate={productTemplate}
            onProductTemplateChange={setProductTemplate}
            showModeHeader
          />
          <PreviewPane
            mode="dark"
            config={effectiveConfig}
            system={system}
            activeTab={activeTab}
            productTemplate={productTemplate}
            onProductTemplateChange={setProductTemplate}
            showModeHeader
          />
        </div>
      ) : (
        <PreviewPane
          mode={previewMode}
          config={effectiveConfig}
          system={system}
          activeTab={activeTab}
          productTemplate={productTemplate}
          onProductTemplateChange={setProductTemplate}
        />
      )}
    </main>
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
          Color ramps
        </h2>
        <p className="text-sm" style={{ color: semantic.textSecondary }}>
          Click a swatch to copy its hex value.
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
            Contrast ({previewMode} mode)
          </h3>
          <p className="text-xs" style={{ color: semantic.textSecondary }}>
            Readability scores. Normal text needs at least 4.5:1 to stay clear.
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
                    title={`WCAG ${c.grade} (${c.ratio}:1)`}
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
                    {c.gradeLabel}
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
          Type scale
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
                className="sm:w-52 shrink-0 flex items-center gap-2 text-xs whitespace-nowrap"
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
                className="min-w-0 flex-1 text-pretty"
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
                The quick brown fox jumps over the lazy dog.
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
          Radius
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
          Semantic tokens
        </h2>
        <p className="text-sm" style={{ color: semantic.textSecondary }}>
          Click a row to copy its CSS variable.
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
