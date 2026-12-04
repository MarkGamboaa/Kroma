import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  LayoutTemplate,
  Mail,
  Pencil,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type {
  GeneratedSystem,
  SemanticTokens,
  ThemeConfig,
} from '../../lib/tokens';
import { DEFAULT_BRAND_NAME, useTokenStore } from '../../store/useTokenStore';

export type PreviewTemplateId = 'website' | 'dashboard' | 'uikit';

interface ProductUiShowcaseProps {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
  template?: PreviewTemplateId;
  onTemplateChange?: (template: PreviewTemplateId) => void;
}

const TEMPLATES: Array<{ id: PreviewTemplateId; label: string }> = [
  { id: 'website', label: 'Website' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'uikit', label: 'UI Kit' },
];

export function ProductUiShowcase({
  config,
  system,
  semantic,
  template: controlledTemplate,
  onTemplateChange,
}: ProductUiShowcaseProps) {
  const [localTemplate, setLocalTemplate] =
    useState<PreviewTemplateId>('website');

  const template = controlledTemplate ?? localTemplate;
  const setTemplate = (next: PreviewTemplateId) => {
    setLocalTemplate(next);
    onTemplateChange?.(next);
  };

  const tXs = system.typography.find((t) => t.name === 'xs')!;

  return (
    <div className="space-y-6">
      {/* Template Switcher & Live Font/Shape Readout */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4"
        style={{ borderBottom: `1px solid ${semantic.borderSubtle}` }}
      >
        <div
          role="group"
          aria-label="Preview template"
          className="inline-flex items-center p-0.5"
          style={{
            backgroundColor: semantic.surfaceSubtle,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-md)',
          }}
        >
          {TEMPLATES.map((item) => {
            const active = template === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplate(item.id)}
                aria-pressed={active}
                className="px-3 py-1.5 font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? semantic.surfaceCard : 'transparent',
                  color: active ? semantic.textPrimary : semantic.textMuted,
                  borderRadius: 'var(--ts-radius-sm)',
                  fontSize: `${tXs.rem}rem`,
                  boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          style={{
            fontFamily: 'var(--ts-font-mono)',
            fontSize: `${tXs.rem}rem`,
            color: semantic.textMuted,
          }}
        >
          <span>
            {config.displayFont} / {config.bodyFont}
          </span>
          <span>·</span>
          <span>{config.baseFontSize}px base</span>
          <span>·</span>
          <span>{config.radiusBase}px radius</span>
        </div>
      </div>

      {template === 'website' && (
        <WebsitePreview config={config} system={system} semantic={semantic} />
      )}
      {template === 'dashboard' && (
        <DashboardPreview config={config} system={system} semantic={semantic} />
      )}
      {template === 'uikit' && (
        <UiKitPreview config={config} system={system} semantic={semantic} />
      )}
    </div>
  );
}

/* =========================================================================
 * TEMPLATE 1: FULL WEBSITE PREVIEW
 * ========================================================================= */
function WebsitePreview({
  config,
  system,
  semantic,
}: {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
}) {
  const brandName = useTokenStore((s) => s.brandName);
  const setBrandName = useTokenStore((s) => s.setBrandName);
  const brandLogo = useTokenStore((s) => s.brandLogo);
  const [editingBrand, setEditingBrand] = useState(false);
  const [brandDraft, setBrandDraft] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const activeBrand = brandName.trim() || DEFAULT_BRAND_NAME;
  const brandInitial = activeBrand.charAt(0).toUpperCase();

  const commitBrandEdit = () => {
    setBrandName(brandDraft.trim());
    setEditingBrand(false);
  };

  const pad = Math.round(20 * config.spacingScale);
  const gap = Math.round(16 * config.spacingScale);

  const t4xl = system.typography.find((t) => t.name === '4xl')!;
  const t2xl = system.typography.find((t) => t.name === '2xl')!;
  const tXl = system.typography.find((t) => t.name === 'xl')!;
  const tLg = system.typography.find((t) => t.name === 'lg')!;
  const tBase = system.typography.find((t) => t.name === 'base')!;
  const tSm = system.typography.find((t) => t.name === 'sm')!;
  const tXs = system.typography.find((t) => t.name === 'xs')!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: `${gap * 1.75}px` }}>
      {/* Mini Website Navbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 px-4 py-3"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
        }}
      >
        <div className="flex items-center gap-2.5">
          {brandLogo ? (
            <img
              src={brandLogo.url}
              alt={activeBrand}
              className="w-7 h-7 object-contain shrink-0"
              style={{ borderRadius: 'var(--ts-radius-sm)' }}
            />
          ) : (
            <span
              className="w-6 h-6 inline-flex items-center justify-center font-bold"
              style={{
                backgroundColor: semantic.primary,
                color: semantic.primaryFg,
                borderRadius: 'var(--ts-radius-sm)',
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              {brandInitial}
            </span>
          )}
          {editingBrand ? (
            <input
              type="text"
              value={brandDraft}
              onChange={(e) => setBrandDraft(e.target.value)}
              onBlur={commitBrandEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitBrandEdit();
                } else if (e.key === 'Escape') {
                  setEditingBrand(false);
                }
              }}
              maxLength={32}
              autoFocus
              placeholder={DEFAULT_BRAND_NAME}
              aria-label="Edit brand name"
              className="w-32 sm:w-40 px-1.5 py-0.5 font-bold tracking-tight outline-none"
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tBase.rem}rem`,
                color: semantic.textPrimary,
                backgroundColor: semantic.surfaceSubtle,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-sm)',
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setBrandDraft(brandName);
                setEditingBrand(true);
              }}
              title="Click to edit brand name"
              className="group inline-flex items-center gap-1.5 font-bold tracking-tight cursor-pointer text-left"
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tBase.rem}rem`,
                color: semantic.textPrimary,
              }}
            >
              <span>{activeBrand}</span>
              <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
            </button>
          )}
        </div>

        <div
          className="hidden sm:flex items-center gap-5"
          style={{ fontSize: `${tSm.rem}rem`, color: semantic.textSecondary }}
        >
          <span>Features</span>
          <span>Pricing</span>
          <span>Docs</span>
          <span>Blog</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="px-3 py-1.5 font-medium cursor-pointer"
            style={{
              color: semantic.textPrimary,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className="px-3.5 py-1.5 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Get started
          </button>
        </div>
      </div>

      {/* Website Hero */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 items-center"
        style={{ gap: `${gap * 1.5}px` }}
      >
        <div className="lg:col-span-7 space-y-4">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 font-medium"
            style={{
              backgroundColor: semantic.primarySubtle,
              color: semantic.primarySubtleFg,
              borderRadius: '9999px',
              fontSize: `${tXs.rem}rem`,
            }}
          >
            <Sparkles className="w-3 h-3" />
            <span>Spring 2027 Release</span>
          </span>

          <h1
            style={{
              fontFamily: 'var(--ts-font-display)',
              fontSize: `${t4xl.rem}rem`,
              lineHeight: t4xl.lineHeight,
              letterSpacing: t4xl.letterSpacing,
              fontWeight: 700,
              color: semantic.textPrimary,
            }}
          >
            Build software teams actually enjoy using
          </h1>

          <p
            style={{
              fontSize: `${tLg.rem}rem`,
              lineHeight: tLg.lineHeight,
              color: semantic.textSecondary,
            }}
          >
            Plan roadmaps, ship clean releases, and keep every design decision
            in one calm workspace built for fast product teams.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              className="px-5 py-2.5 font-semibold cursor-pointer inline-flex items-center gap-1.5"
              style={{
                backgroundColor: semantic.primary,
                color: semantic.primaryFg,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              <span>Start free trial</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="px-5 py-2.5 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.surfaceCard,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              Book a demo
            </button>
          </div>

          <p style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}>
            No credit card required · 14-day free trial
          </p>
        </div>

        {/* Hero Right Card: Product Milestone Highlight */}
        <div
          className="lg:col-span-5 space-y-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-xl)',
            padding: `${pad}px`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-semibold"
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tBase.rem}rem`,
              }}
            >
              Q2 Launch Checklist
            </span>
            <span
              className="px-2 py-0.5 font-semibold"
              style={{
                backgroundColor: semantic.accent,
                color: semantic.accentFg,
                borderRadius: 'var(--ts-radius-sm)',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              On track
            </span>
          </div>

          <div className="space-y-3">
            {[
              { title: 'Design system audit', pct: 100, done: true },
              { title: 'Checkout flow polish', pct: 78, done: false },
              { title: 'Mobile QA pass', pct: 45, done: false },
            ].map((item) => (
              <div
                key={item.title}
                className="p-3 space-y-2"
                style={{
                  backgroundColor: semantic.surfaceSubtle,
                  borderRadius: 'var(--ts-radius-md)',
                }}
              >
                <div
                  className="flex items-center justify-between"
                  style={{ fontSize: `${tSm.rem}rem` }}
                >
                  <span className="font-medium">{item.title}</span>
                  <span
                    style={{
                      fontFamily: 'var(--ts-font-mono)',
                      fontSize: `${tXs.rem}rem`,
                      color: item.done ? semantic.success : semantic.textMuted,
                    }}
                  >
                    {item.pct}%
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden"
                  style={{
                    backgroundColor: semantic.surfaceCard,
                    borderRadius: '9999px',
                  }}
                >
                  <div
                    className="h-full"
                    style={{
                      width: `${item.pct}%`,
                      backgroundColor: item.done
                        ? semantic.success
                        : semantic.primary,
                      borderRadius: '9999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Feature Cards */}
      <div
        className="grid grid-cols-1 md:grid-cols-3"
        style={{ gap: `${gap}px` }}
      >
        {[
          {
            icon: Zap,
            title: 'Instant live sync',
            body: 'Changes appear across every screen and teammate session in milliseconds.',
            tint: semantic.primarySubtle,
            fg: semantic.primarySubtleFg,
          },
          {
            icon: Layers,
            title: 'Structured handoff',
            body: 'Keep spacing, typography, and surface colors aligned between design and code.',
            tint: semantic.successSubtle,
            fg: semantic.successFg,
          },
          {
            icon: Globe,
            title: 'Global edge delivery',
            body: 'Fast page loads in every region with automatic light and dark themes.',
            tint: semantic.warningSubtle,
            fg: semantic.warningFg,
          },
        ].map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.title}
              className="space-y-3"
              style={{
                backgroundColor: semantic.surfaceCard,
                border: `1px solid ${semantic.borderSubtle}`,
                borderRadius: 'var(--ts-radius-lg)',
                padding: `${pad}px`,
              }}
            >
              <span
                className="w-9 h-9 inline-flex items-center justify-center"
                style={{
                  backgroundColor: feat.tint,
                  color: feat.fg,
                  borderRadius: 'var(--ts-radius-md)',
                }}
              >
                <Icon className="w-4 h-4" />
              </span>
              <h2
                className="font-semibold"
                style={{
                  fontFamily: 'var(--ts-font-display)',
                  fontSize: `${tLg.rem}rem`,
                  lineHeight: tLg.lineHeight,
                }}
              >
                {feat.title}
              </h2>
              <p
                style={{
                  fontSize: `${tSm.rem}rem`,
                  lineHeight: tSm.lineHeight,
                  color: semantic.textSecondary,
                }}
              >
                {feat.body}
              </p>
            </div>
          );
        })}
      </div>

      {/* Editorial Reading Specimen + Code Card */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12"
        style={{ gap: `${gap}px` }}
      >
        {/* Long-form Reading Card */}
        <article
          className="lg:col-span-7 space-y-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-lg)',
            padding: `${pad}px`,
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="w-8 h-8 rounded-full inline-flex items-center justify-center font-semibold"
              style={{
                backgroundColor: semantic.primarySubtle,
                color: semantic.primarySubtleFg,
                fontSize: `${tXs.rem}rem`,
              }}
            >
              AL
            </span>
            <div>
              <div className="font-medium" style={{ fontSize: `${tSm.rem}rem` }}>
                Ava Lin · Editorial Specimen
              </div>
              <div style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}>
                5 min read · Body size {config.baseFontSize}px ({config.bodyFont})
              </div>
            </div>
          </div>

          <h2
            style={{
              fontFamily: 'var(--ts-font-display)',
              fontSize: `${t2xl.rem}rem`,
              lineHeight: t2xl.lineHeight,
              letterSpacing: t2xl.letterSpacing,
              fontWeight: 700,
            }}
          >
            Why rhythm and contrast make interfaces feel calm
          </h2>

          <p
            style={{
              fontSize: `${tBase.rem}rem`,
              lineHeight: tBase.lineHeight,
              color: semantic.textSecondary,
            }}
          >
            Good typography is mostly invisible. When heading sizes step cleanly
            above body copy and line heights leave room to breathe, readers scan
            a page without effort.
          </p>

          <blockquote
            className="px-4 py-3"
            style={{
              backgroundColor: semantic.surfaceSubtle,
              borderLeft: `3px solid ${semantic.primary}`,
              borderRadius: `0 var(--ts-radius-md) var(--ts-radius-md) 0`,
              fontSize: `${tBase.rem}rem`,
              lineHeight: tBase.lineHeight,
              color: semantic.textPrimary,
            }}
          >
            "Pair one expressive display typeface with a steady body font, then
            test real paragraphs before locking your scale."
          </blockquote>
        </article>

        {/* Monospace Token & Spec Card */}
        <div
          className="lg:col-span-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-lg)',
            padding: `${pad}px`,
          }}
        >
          <div className="space-y-3">
            <h3
              className="font-semibold"
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tLg.rem}rem`,
              }}
            >
              Monospace &amp; Code Preview
            </h3>
            <pre
              className="p-3.5 overflow-x-auto m-0"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                borderRadius: 'var(--ts-radius-md)',
                fontFamily: 'var(--ts-font-mono)',
                fontSize: `${tXs.rem}rem`,
                lineHeight: 1.6,
              }}
            >
              <code>{`:root {\n  --primary: ${semantic.primary};\n  --surface: ${semantic.surfaceCanvas};\n  --radius: ${config.radiusBase}px;\n}`}</code>
            </pre>
          </div>

          <div
            className="space-y-2 pt-3"
            style={{
              borderTop: `1px solid ${semantic.borderSubtle}`,
              fontSize: `${tSm.rem}rem`,
            }}
          >
            {[
              ['Display', config.displayFont],
              ['Body', config.bodyFont],
              ['Mono', config.monoFont],
            ].map(([role, font]) => (
              <div key={role} className="flex items-center justify-between">
                <span style={{ color: semantic.textMuted }}>{role}</span>
                <span
                  className="font-medium"
                  style={{ fontFamily: 'var(--ts-font-mono)', fontSize: `${tXs.rem}rem` }}
                >
                  {font}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Strip */}
      <div
        className="grid grid-cols-1 md:grid-cols-2"
        style={{ gap: `${gap}px` }}
      >
        <div
          className="flex flex-col justify-between gap-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-lg)',
            padding: `${pad}px`,
          }}
        >
          <div className="space-y-2">
            <div className="font-semibold" style={{ fontFamily: 'var(--ts-font-display)', fontSize: `${tLg.rem}rem` }}>
              Starter
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold" style={{ fontFamily: 'var(--ts-font-display)', fontSize: `${t2xl.rem}rem` }}>
                $0
              </span>
              <span style={{ fontSize: `${tSm.rem}rem`, color: semantic.textMuted }}>
                / forever
              </span>
            </div>
            <p style={{ fontSize: `${tSm.rem}rem`, color: semantic.textSecondary }}>
              For personal projects and small prototypes.
            </p>
          </div>
          <button
            type="button"
            className="w-full py-2 font-medium cursor-pointer"
            style={{
              backgroundColor: semantic.surfaceSubtle,
              color: semantic.textPrimary,
              border: `1px solid ${semantic.borderStrong}`,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Start with Starter
          </button>
        </div>

        <div
          className="flex flex-col justify-between gap-4"
          style={{
            backgroundColor: semantic.surfaceCard,
            border: `1.5px solid ${semantic.primary}`,
            borderRadius: 'var(--ts-radius-lg)',
            padding: `${pad}px`,
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold" style={{ fontFamily: 'var(--ts-font-display)', fontSize: `${tLg.rem}rem` }}>
                Team Pro
              </span>
              <span
                className="px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: semantic.primarySubtle,
                  color: semantic.primarySubtleFg,
                  borderRadius: 'var(--ts-radius-sm)',
                  fontSize: `${tXs.rem}rem`,
                }}
              >
                Recommended
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold" style={{ fontFamily: 'var(--ts-font-display)', fontSize: `${t2xl.rem}rem` }}>
                $24
              </span>
              <span style={{ fontSize: `${tSm.rem}rem`, color: semantic.textMuted }}>
                / seat / month
              </span>
            </div>
            <p style={{ fontSize: `${tSm.rem}rem`, color: semantic.textSecondary }}>
              Shared component libraries, unlimited themes, and priority support.
            </p>
          </div>
          <button
            type="button"
            className="w-full py-2 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Upgrade to Team Pro
          </button>
        </div>
      </div>

      {/* Newsletter Callout Banner */}
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: semantic.primarySubtle,
          color: semantic.primarySubtleFg,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <div className="space-y-1">
          <div
            className="font-bold"
            style={{
              fontFamily: 'var(--ts-font-display)',
              fontSize: `${tXl.rem}rem`,
            }}
          >
            Get product updates every Friday
          </div>
          <div style={{ fontSize: `${tSm.rem}rem`, opacity: 0.9 }}>
            Short release notes and design tips. Unsubscribe anytime.
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) setSubscribed(true);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSubscribed(false);
            }}
            placeholder="you@company.com"
            aria-label="Email address"
            className="px-3 py-2 outline-none min-w-[200px]"
            style={{
              backgroundColor: semantic.surfaceCard,
              color: semantic.textPrimary,
              border: `1px solid ${semantic.borderStrong}`,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          />
          <button
            type="submit"
            className="px-4 py-2 font-semibold cursor-pointer inline-flex items-center gap-1.5"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{subscribed ? 'Subscribed' : 'Subscribe'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/* =========================================================================
 * TEMPLATE 2: EXPANDED DASHBOARD PREVIEW
 * ========================================================================= */
function DashboardPreview({
  config,
  system,
  semantic,
}: {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
}) {
  const brandName = useTokenStore((s) => s.brandName);
  const brandLogo = useTokenStore((s) => s.brandLogo);
  const activeBrand = brandName.trim() || DEFAULT_BRAND_NAME;
  const brandSlug =
    activeBrand.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brandname';

  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySlack, setNotifySlack] = useState(true);
  const [threshold, setThreshold] = useState(72);
  const [workspaceName, setWorkspaceName] = useState(`${activeBrand} Studio`);
  const [billingEmail, setBillingEmail] = useState(`billing@${brandSlug}.app`);
  const [region, setRegion] = useState('us-west');

  useEffect(() => {
    setWorkspaceName(`${activeBrand} Studio`);
    setBillingEmail(`billing@${brandSlug}.app`);
  }, [activeBrand, brandSlug]);

  const pad = Math.round(20 * config.spacingScale);
  const gap = Math.round(16 * config.spacingScale);
  const t3xl = system.typography.find((t) => t.name === '3xl')!;
  const tXl = system.typography.find((t) => t.name === 'xl')!;
  const tLg = system.typography.find((t) => t.name === 'lg')!;
  const tSm = system.typography.find((t) => t.name === 'sm')!;
  const tXs = system.typography.find((t) => t.name === 'xs')!;

  const deployments = [
    {
      project: 'Marketing Site',
      owner: 'Maya Chen',
      initials: 'MC',
      status: 'Live',
      tone: 'success' as const,
      updated: '4m ago',
      build: 'bld_94a1f',
    },
    {
      project: 'Billing Portal',
      owner: 'Liam Ortiz',
      initials: 'LO',
      status: 'Building',
      tone: 'warning' as const,
      updated: '12m ago',
      build: 'bld_83c20',
    },
    {
      project: 'Docs Engine',
      owner: 'Noah Patel',
      initials: 'NP',
      status: 'Paused',
      tone: 'neutral' as const,
      updated: '2h ago',
      build: 'bld_71e09',
    },
    {
      project: 'Auth Worker',
      owner: 'Sara Kim',
      initials: 'SK',
      status: 'Failed',
      tone: 'danger' as const,
      updated: '5h ago',
      build: 'bld_60b88',
    },
  ];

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
                borderRadius: '9999px',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: semantic.primary }}
              />
              {config.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {brandLogo && (
              <img
                src={brandLogo.url}
                alt={activeBrand}
                className="w-8 h-8 object-contain shrink-0"
                style={{ borderRadius: 'var(--ts-radius-sm)' }}
              />
            )}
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
              Overview
            </h1>
          </div>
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
          <div className="flex items-center justify-between mb-1">
            <h2
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tXl.rem}rem`,
                fontWeight: 600,
              }}
            >
              Notifications
            </h2>
            <Bell className="w-4 h-4" style={{ color: semantic.textMuted }} />
          </div>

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
                  Pro plan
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
                'Unlimited projects',
                'Priority support',
                'SSO and audit log',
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

          <div className="space-y-2">
            {[
              {
                icon: CheckCircle2,
                title: 'Deploy finished',
                bg: semantic.successSubtle,
                fg: semantic.successFg,
                accent: semantic.success,
              },
              {
                icon: AlertTriangle,
                title: 'Storage is 80% full',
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

      {/* Recent Deployments Table */}
      <div
        className="overflow-hidden"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
        }}
      >
        <div
          className="flex items-center justify-between gap-2"
          style={{
            padding: `${Math.round(16 * config.spacingScale)}px ${pad}px`,
            borderBottom: `1px solid ${semantic.borderSubtle}`,
          }}
        >
          <h2
            className="font-semibold"
            style={{
              fontFamily: 'var(--ts-font-display)',
              fontSize: `${tLg.rem}rem`,
            }}
          >
            Recent deployments
          </h2>
          <span style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}>
            4 active pipelines
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                style={{
                  backgroundColor: semantic.surfaceSubtle,
                  color: semantic.textMuted,
                  fontSize: `${tXs.rem}rem`,
                }}
              >
                <th className="py-2.5 px-4 font-semibold">Project</th>
                <th className="py-2.5 px-4 font-semibold">Owner</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold">Updated</th>
                <th className="py-2.5 px-4 font-semibold text-right">Build</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((row) => {
                const badgeStyle =
                  row.tone === 'success'
                    ? { bg: semantic.successSubtle, fg: semantic.successFg }
                    : row.tone === 'warning'
                      ? { bg: semantic.warningSubtle, fg: semantic.warningFg }
                      : row.tone === 'danger'
                        ? { bg: semantic.dangerSubtle, fg: semantic.dangerFg }
                        : { bg: semantic.surfaceSubtle, fg: semantic.textSecondary };
                return (
                  <tr
                    key={row.build}
                    style={{
                      borderTop: `1px solid ${semantic.borderSubtle}`,
                      fontSize: `${tSm.rem}rem`,
                    }}
                  >
                    <td className="py-3 px-4 font-medium">{row.project}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full inline-flex items-center justify-center font-semibold shrink-0"
                          style={{
                            backgroundColor: semantic.primarySubtle,
                            color: semantic.primarySubtleFg,
                            fontSize: `${tXs.rem}rem`,
                          }}
                        >
                          {row.initials}
                        </span>
                        <span style={{ color: semantic.textSecondary }}>
                          {row.owner}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="px-2 py-0.5 font-medium"
                        style={{
                          backgroundColor: badgeStyle.bg,
                          color: badgeStyle.fg,
                          borderRadius: 'var(--ts-radius-sm)',
                          fontSize: `${tXs.rem}rem`,
                        }}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td
                      className="py-3 px-4"
                      style={{ color: semantic.textMuted }}
                    >
                      {row.updated}
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      style={{
                        fontFamily: 'var(--ts-font-mono)',
                        fontSize: `${tXs.rem}rem`,
                        color: semantic.textMuted,
                      }}
                    >
                      {row.build}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workspace Profile Form */}
      <div
        className="space-y-4"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              className="font-semibold"
              style={{
                fontFamily: 'var(--ts-font-display)',
                fontSize: `${tLg.rem}rem`,
              }}
            >
              Workspace profile
            </h2>
            <p style={{ fontSize: `${tSm.rem}rem`, color: semantic.textSecondary }}>
              Update your organization details and default deployment region.
            </p>
          </div>
          <LayoutTemplate className="w-4 h-4" style={{ color: semantic.textMuted }} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1.5 block">
            <span className="font-medium block" style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
              Workspace name
            </span>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full px-3 py-2 outline-none"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="font-medium block" style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
              Billing email
            </span>
            <input
              type="email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              className="w-full px-3 py-2 outline-none"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="font-medium block" style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
              Default region
            </span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3 py-2 outline-none"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            >
              <option value="us-west">US West (Oregon)</option>
              <option value="eu-central">EU Central (Frankfurt)</option>
              <option value="ap-east">Asia Pacific (Singapore)</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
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
            Discard
          </button>
          <button
            type="button"
            className="px-4 py-2 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Save profile
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * TEMPLATE 3: INTERACTIVE UI KIT SPECIMEN
 * ========================================================================= */
function UiKitPreview({
  config,
  system,
  semantic,
}: {
  config: ThemeConfig;
  system: GeneratedSystem;
  semantic: SemanticTokens;
}) {
  const [switchA, setSwitchA] = useState(true);
  const [switchB, setSwitchB] = useState(false);
  const [activeKitTab, setActiveKitTab] = useState<'account' | 'security' | 'api'>('account');
  const [sliderVal, setSliderVal] = useState(64);

  const pad = Math.round(20 * config.spacingScale);
  const gap = Math.round(16 * config.spacingScale);
  const tLg = system.typography.find((t) => t.name === 'lg')!;
  const tSm = system.typography.find((t) => t.name === 'sm')!;
  const tXs = system.typography.find((t) => t.name === 'xs')!;

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-2"
      style={{ gap: `${gap}px` }}
    >
      {/* 1. Buttons & Sizes */}
      <div
        className="space-y-4"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <h2
          className="font-semibold"
          style={{
            fontFamily: 'var(--ts-font-display)',
            fontSize: `${tLg.rem}rem`,
          }}
        >
          Buttons &amp; Hierarchy
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="px-3.5 py-2 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Primary
          </button>
          <button
            type="button"
            className="px-3.5 py-2 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.accent,
              color: semantic.accentFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Accent
          </button>
          <button
            type="button"
            className="px-3.5 py-2 font-medium cursor-pointer"
            style={{
              backgroundColor: semantic.surfaceSubtle,
              color: semantic.textPrimary,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Subtle
          </button>
          <button
            type="button"
            className="px-3.5 py-2 font-medium cursor-pointer"
            style={{
              backgroundColor: 'transparent',
              color: semantic.textPrimary,
              border: `1px solid ${semantic.borderStrong}`,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Outline
          </button>
          <button
            type="button"
            className="px-3.5 py-2 font-medium cursor-pointer"
            style={{
              backgroundColor: semantic.dangerSubtle,
              color: semantic.dangerFg,
              borderRadius: 'var(--ts-radius-md)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Danger
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            className="px-2.5 py-1 font-medium cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-sm)',
              fontSize: `${tXs.rem}rem`,
            }}
          >
            Small
          </button>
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
            Medium
          </button>
          <button
            type="button"
            className="px-5 py-2.5 font-semibold cursor-pointer"
            style={{
              backgroundColor: semantic.primary,
              color: semantic.primaryFg,
              borderRadius: 'var(--ts-radius-lg)',
              fontSize: `${tSm.rem}rem`,
            }}
          >
            Large CTA
          </button>
        </div>
      </div>

      {/* 2. Form Inputs & Switches */}
      <div
        className="space-y-4"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <h2
          className="font-semibold"
          style={{
            fontFamily: 'var(--ts-font-display)',
            fontSize: `${tLg.rem}rem`,
          }}
        >
          Inputs, Validation &amp; Switches
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
              Project slug
            </span>
            <input
              type="text"
              defaultValue="kroma-web"
              className="w-full px-3 py-2 outline-none"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            />
          </label>

          <label className="space-y-1 block">
            <span style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
              Domain (invalid state)
            </span>
            <input
              type="text"
              defaultValue="invalid domain"
              className="w-full px-3 py-2 outline-none"
              style={{
                backgroundColor: semantic.surfaceSubtle,
                color: semantic.textPrimary,
                border: `1.5px solid ${semantic.danger}`,
                borderRadius: 'var(--ts-radius-md)',
                fontSize: `${tSm.rem}rem`,
              }}
            />
            <span
              className="inline-flex items-center gap-1"
              style={{ fontSize: `${tXs.rem}rem`, color: semantic.danger }}
            >
              <ShieldAlert className="w-3 h-3" />
              Spaces are not allowed
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          {[
            { label: 'Auto-publish tokens', val: switchA, set: setSwitchA },
            { label: 'Strict contrast lock', val: switchB, set: setSwitchB },
          ].map((sw) => (
            <button
              key={sw.label}
              type="button"
              role="switch"
              aria-checked={sw.val}
              onClick={() => sw.set(!sw.val)}
              className="inline-flex items-center gap-2.5 cursor-pointer"
              style={{ fontSize: `${tSm.rem}rem` }}
            >
              <span
                className="w-9 h-5 rounded-full p-0.5 transition-colors flex items-center"
                style={{
                  backgroundColor: sw.val ? semantic.primary : semantic.borderStrong,
                }}
              >
                <span
                  className="w-4 h-4 rounded-full transition-transform"
                  style={{
                    backgroundColor: '#ffffff',
                    transform: sw.val ? 'translateX(16px)' : 'translateX(0px)',
                  }}
                />
              </span>
              <span>{sw.label}</span>
            </button>
          ))}
        </div>

        <div>
          <div className="flex justify-between mb-1" style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}>
            <span>Opacity</span>
            <span style={{ fontFamily: 'var(--ts-font-mono)' }}>{sliderVal}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>
      </div>

      {/* 3. Badges, Tags & Avatars */}
      <div
        className="space-y-4"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <h2
          className="font-semibold"
          style={{
            fontFamily: 'var(--ts-font-display)',
            fontSize: `${tLg.rem}rem`,
          }}
        >
          Badges &amp; Team Avatars
        </h2>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Primary', bg: semantic.primarySubtle, fg: semantic.primarySubtleFg },
            { label: 'Accent', bg: semantic.accent, fg: semantic.accentFg },
            { label: 'Success', bg: semantic.successSubtle, fg: semantic.successFg },
            { label: 'Warning', bg: semantic.warningSubtle, fg: semantic.warningFg },
            { label: 'Danger', bg: semantic.dangerSubtle, fg: semantic.dangerFg },
            { label: 'Neutral', bg: semantic.surfaceSubtle, fg: semantic.textSecondary },
          ].map((b) => (
            <span
              key={b.label}
              className="px-2.5 py-1 font-medium"
              style={{
                backgroundColor: b.bg,
                color: b.fg,
                borderRadius: 'var(--ts-radius-sm)',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              {b.label}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center -space-x-2">
            {['AL', 'MC', 'LO', 'NP', 'SK'].map((init, idx) => (
              <span
                key={init}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center font-semibold"
                style={{
                  backgroundColor:
                    idx % 2 === 0 ? semantic.primary : semantic.accent,
                  color: idx % 2 === 0 ? semantic.primaryFg : semantic.accentFg,
                  border: `2px solid ${semantic.surfaceCard}`,
                  fontSize: `${tXs.rem}rem`,
                }}
              >
                {init}
              </span>
            ))}
          </div>
          <span style={{ fontSize: `${tXs.rem}rem`, color: semantic.textMuted }}>
            5 collaborators online
          </span>
        </div>
      </div>

      {/* 4. Tabs, Accordion & Dialog Card */}
      <div
        className="space-y-4"
        style={{
          backgroundColor: semantic.surfaceCard,
          border: `1px solid ${semantic.borderSubtle}`,
          borderRadius: 'var(--ts-radius-lg)',
          padding: `${pad}px`,
        }}
      >
        <h2
          className="font-semibold"
          style={{
            fontFamily: 'var(--ts-font-display)',
            fontSize: `${tLg.rem}rem`,
          }}
        >
          Tabs &amp; Dialog Card
        </h2>

        <div
          className="inline-flex p-0.5"
          style={{
            backgroundColor: semantic.surfaceSubtle,
            borderRadius: 'var(--ts-radius-md)',
          }}
        >
          {(['account', 'security', 'api'] as const).map((tab) => {
            const active = activeKitTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveKitTab(tab)}
                className="px-3 py-1 font-medium capitalize cursor-pointer"
                style={{
                  backgroundColor: active ? semantic.surfaceCard : 'transparent',
                  color: active ? semantic.textPrimary : semantic.textMuted,
                  borderRadius: 'var(--ts-radius-sm)',
                  fontSize: `${tXs.rem}rem`,
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div
          className="p-4 space-y-3"
          style={{
            backgroundColor: semantic.surfaceSubtle,
            border: `1px solid ${semantic.borderSubtle}`,
            borderRadius: 'var(--ts-radius-md)',
          }}
        >
          <div className="font-semibold" style={{ fontSize: `${tSm.rem}rem` }}>
            {activeKitTab === 'account'
              ? 'Delete workspace?'
              : activeKitTab === 'security'
                ? 'Require two-factor login?'
                : 'Rotate API secret?'}
          </div>
          <p style={{ fontSize: `${tXs.rem}rem`, color: semantic.textSecondary }}>
            This action updates active team permissions immediately and cannot
            be undone automatically.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="px-3 py-1.5 font-medium cursor-pointer"
              style={{
                backgroundColor: semantic.surfaceCard,
                color: semantic.textPrimary,
                border: `1px solid ${semantic.borderStrong}`,
                borderRadius: 'var(--ts-radius-sm)',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-3 py-1.5 font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  activeKitTab === 'account' ? semantic.danger : semantic.primary,
                color:
                  activeKitTab === 'account' ? '#ffffff' : semantic.primaryFg,
                borderRadius: 'var(--ts-radius-sm)',
                fontSize: `${tXs.rem}rem`,
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
