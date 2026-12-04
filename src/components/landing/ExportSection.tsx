import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Moon,
  Sun,
} from 'lucide-react';
import { canvasToPngBlob, renderBrandSheet } from '../../lib/brandSheet';
import {
  exportCssVariables,
  exportScss,
  exportShadcn,
  exportTailwindV4,
  exportW3cJson,
} from '../../lib/exporters';
import { loadFont } from '../../lib/fonts';
import { generateDesignSystem, type ThemeConfig } from '../../lib/tokens';
import { ALL_FONTS, useTokenStore } from '../../store/useTokenStore';

interface ExportSectionProps {
  demoConfig: ThemeConfig;
}

type FormatId = 'css' | 'tailwind' | 'shadcn' | 'scss' | 'json' | 'sheet';

const EXPORT_TABS: Array<{ id: FormatId; label: string; filename: string }> = [
  { id: 'css', label: 'CSS', filename: 'tokens.css' },
  { id: 'tailwind', label: 'Tailwind v4', filename: 'theme.css' },
  { id: 'shadcn', label: 'shadcn/ui', filename: 'shadcn.css' },
  { id: 'scss', label: 'SCSS', filename: 'tokens.scss' },
  { id: 'json', label: 'Figma JSON', filename: 'tokens.json' },
  { id: 'sheet', label: 'Brand Sheet PNG', filename: 'brand-sheet.png' },
];

export function ExportSection({ demoConfig }: ExportSectionProps) {
  const appTheme = useTokenStore((s) => s.appTheme);
  const [format, setFormat] = useState<FormatId>('css');
  const [copied, setCopied] = useState(false);
  const [sheetMode, setSheetMode] = useState<'light' | 'dark'>(appTheme);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const system = useMemo(
    () => generateDesignSystem(demoConfig),
    [demoConfig]
  );

  useEffect(() => {
    setSheetMode(appTheme);
  }, [appTheme]);

  useEffect(() => {
    if (format !== 'sheet' || !canvasRef.current) return;
    loadFont(demoConfig.displayFont, ALL_FONTS);
    loadFont(demoConfig.bodyFont, ALL_FONTS);
    loadFont(demoConfig.monoFont, ALL_FONTS);
    void renderBrandSheet(canvasRef.current, {
      config: demoConfig,
      system,
      sheetMode,
      brandTitle: demoConfig.name,
      brandLogo: null,
    });
  }, [format, demoConfig, system, sheetMode]);

  const output = useMemo(() => {
    switch (format) {
      case 'css':
        return exportCssVariables(demoConfig, system, true);
      case 'tailwind':
        return exportTailwindV4(demoConfig, system);
      case 'shadcn':
        return exportShadcn(demoConfig, system);
      case 'scss':
        return exportScss(demoConfig, system);
      case 'json':
        return exportW3cJson(demoConfig, system);
      case 'sheet':
        return '';
    }
  }, [demoConfig, system, format]);

  const activeMeta = EXPORT_TABS.find((t) => t.id === format)!;
  const previewCode = output.split('\n').slice(0, 24).join('\n');

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // ignore clipboard restriction
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPng = async () => {
    if (!canvasRef.current || downloadingPng) return;
    setDownloadingPng(true);
    try {
      const blob = await canvasToPngBlob(canvasRef.current);
      if (!blob) return;
      const slug =
        demoConfig.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'kroma';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-brand-sheet-${sheetMode}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <section
      id="exports"
      className="bg-white dark:bg-zinc-900/40 border-y border-stone-200/80 dark:border-zinc-800/80 py-20 sm:py-24 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
            Export clean code or a Brand Sheet PNG
          </h2>
          <p className="text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
            Copy ready-to-use tokens for CSS, Tailwind v4, shadcn/ui, SCSS, and
            Figma, or download a high-res Brand Sheet PNG in light or dark mode.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 overflow-hidden shadow-xs">
          {/* Toolbar */}
          <div className="px-4 py-3 border-b border-stone-200 dark:border-zinc-800 bg-stone-100/80 dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Export formats"
              className="flex flex-wrap items-center gap-1 bg-stone-200/70 dark:bg-zinc-950 border border-transparent dark:border-zinc-800 rounded-lg p-0.5"
            >
              {EXPORT_TABS.map((tab) => {
                const active = format === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFormat(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {tab.id === 'sheet' && (
                      <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              {format === 'sheet' ? (
                <>
                  <div
                    role="group"
                    aria-label="Brand sheet appearance"
                    className="flex items-center bg-stone-200/70 dark:bg-zinc-950 border border-transparent dark:border-zinc-800 rounded-lg p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSheetMode('light')}
                      aria-pressed={sheetMode === 'light'}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        sheetMode === 'light'
                          ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSheetMode('dark')}
                      aria-pressed={sheetMode === 'dark'}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        sheetMode === 'dark'
                          ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={downloadingPng}
                    className="h-8 px-3.5 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white disabled:opacity-50 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingPng ? 'Saving...' : 'Download PNG'}</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline text-xs font-mono text-stone-500 dark:text-zinc-400">
                    {activeMeta.filename}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-8 px-3.5 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy code</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          {format === 'sheet' ? (
            <div className="p-4 sm:p-6 bg-stone-100/70 dark:bg-zinc-950/60">
              <canvas
                ref={canvasRef}
                aria-label="Brand Sheet PNG preview"
                className="w-full h-auto block rounded-xl border border-stone-200 dark:border-zinc-800 shadow-sm"
              />
            </div>
          ) : (
            <pre className="p-5 sm:p-6 text-xs sm:text-[13px] leading-relaxed font-mono bg-[#1c1e24] dark:bg-[#14161a] text-stone-200 overflow-x-auto m-0">
              <code>{previewCode}</code>
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
