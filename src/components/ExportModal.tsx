import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Columns2,
  Copy,
  Download,
  Image as ImageIcon,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import {
  canvasToPngBlob,
  renderBrandSheet,
} from '../lib/brandSheet';
import {
  exportCssVariables,
  exportScss,
  exportShadcn,
  exportTailwindV4,
  exportW3cJson,
} from '../lib/exporters';
import { loadFont } from '../lib/fonts';
import {
  generateDesignSystem,
  type GeneratedSystem,
  type ThemeConfig,
} from '../lib/tokens';
import {
  ALL_FONTS,
  DEFAULT_BRAND_NAME,
  useTokenStore,
} from '../store/useTokenStore';

type ExportFormat = 'css' | 'tailwind' | 'shadcn' | 'scss' | 'json' | 'sheet';

const FORMATS: Array<{ id: ExportFormat; label: string; ext: string }> = [
  { id: 'css', label: 'CSS Variables', ext: 'tokens.css' },
  { id: 'tailwind', label: 'Tailwind v4 @theme', ext: 'theme.css' },
  { id: 'shadcn', label: 'shadcn/ui', ext: 'shadcn.css' },
  { id: 'scss', label: 'SCSS', ext: 'tokens.scss' },
  { id: 'json', label: 'W3C / Figma JSON', ext: 'tokens.json' },
  { id: 'sheet', label: 'Brand Sheet PNG', ext: 'brand-sheet.png' },
];

interface FormatGuide {
  title: string;
  steps: string[];
  example: string;
}

function getFormatGuide(
  format: Exclude<ExportFormat, 'sheet'>,
  config: ThemeConfig,
  system: GeneratedSystem
): FormatGuide {
  switch (format) {
    case 'css':
      return {
        title: 'How to use CSS Variables',
        steps: [
          'Save this as tokens.css and import it at the top of your main stylesheet before component styles.',
          `Load your fonts (${config.displayFont}, ${config.bodyFont}, ${config.monoFont}) in index.html so the font variables resolve.`,
          'Use semantic variables like var(--surface-canvas), var(--text-primary), and var(--primary). Light and dark mode switch automatically with system preference.',
        ],
        example:
          'body { background: var(--surface-canvas); color: var(--text-primary); font-family: var(--font-body); }',
      };
    case 'tailwind':
      return {
        title: 'How to use Tailwind v4 @theme',
        steps: [
          'Paste this into your Tailwind v4 entry stylesheet (for example src/index.css) replacing the default @import line.',
          `Include ${config.displayFont} and ${config.bodyFont} via Google Fonts in your HTML <head>.`,
          'Use the generated utility classes directly in HTML or JSX, such as bg-primary-600, text-neutral-900, font-display, and rounded-md.',
        ],
        example:
          '<button class="bg-primary-600 hover:bg-primary-700 text-white font-display rounded-md px-4 py-2">Save</button>',
      };
    case 'shadcn':
      return {
        title: 'How to use with shadcn/ui',
        steps: [
          'Open your project globals.css (or app/globals.css in Next.js) and locate the existing :root and .dark CSS blocks.',
          'Replace those two blocks with the exported tokens below, keeping your Tailwind and @theme inline mappings intact.',
          'Toggle the .dark class on <html> to switch all shadcn/ui components between light and dark mode.',
        ],
        example:
          '/* Applied automatically to <Button />, <Card />, <Input />, and all shadcn primitives */',
      };
    case 'scss':
      return {
        title: 'How to use SCSS tokens',
        steps: [
          'Save the file as _tokens.scss inside your styles directory.',
          'Import it along with Sass map helpers using @use "tokens"; and @use "sass:map";.',
          'Reference ramp colors directly (tokens.$primary-600) or pull semantic roles from tokens.$theme-light and tokens.$theme-dark.',
        ],
        example:
          "background: map.get(tokens.$theme-light, 'primary'); /* dark: map.get(tokens.$theme-dark, 'primary') */",
      };
    case 'json':
      return {
        title: 'How to use W3C / Figma JSON',
        steps: [
          'Click Download to save the tokens.json file to your computer.',
          'In Figma, open the Tokens Studio plugin (or a W3C Variables importer) and import this JSON to create Primitive plus Light and Dark Semantic collections.',
          `For code pipelines, pass this file into Style Dictionary v4+ to compile CSS, iOS, or Android tokens (primary-500: ${system.ramps.primary[500].hex}).`,
        ],
        example:
          'npx style-dictionary build --config config.json  // outputs web, iOS & Android from tokens.json',
      };
  }
}

export function ExportModal() {
  const { config, brandName, brandLogo, appTheme, exportOpen, setExportOpen } =
    useTokenStore();
  const [format, setFormat] = useState<ExportFormat>('css');
  const [copied, setCopied] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [sheetMode, setSheetMode] = useState<'light' | 'dark'>(appTheme);
  const [sheetTitle, setSheetTitle] = useState('');
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const system = useMemo(() => generateDesignSystem(config), [config]);

  useEffect(() => {
    if (!exportOpen) return;
    setSheetMode(appTheme);
    const customBrand = brandName.trim();
    const defaultTitle =
      customBrand && customBrand !== DEFAULT_BRAND_NAME
        ? customBrand
        : brandLogo?.name && brandLogo.name !== 'Your Brand'
          ? brandLogo.name
          : config.name;
    setSheetTitle(defaultTitle);
    setDownloadMenuOpen(false);
  }, [exportOpen, appTheme, brandName, brandLogo?.name, config.name]);

  useEffect(() => {
    if (!downloadMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(e.target as Node)
      ) {
        setDownloadMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [downloadMenuOpen]);

  useEffect(() => {
    if (!exportOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (downloadMenuOpen) {
        setDownloadMenuOpen(false);
        return;
      }
      setExportOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportOpen, downloadMenuOpen, setExportOpen]);

  useEffect(() => {
    if (!exportOpen || format !== 'sheet' || !canvasRef.current) return;
    for (const f of [config.displayFont, config.bodyFont, config.monoFont]) {
      loadFont(f, ALL_FONTS);
    }
    let cancelled = false;
    void renderBrandSheet(canvasRef.current, {
      config,
      system,
      sheetMode,
      brandTitle: sheetTitle.trim() || config.name,
      brandLogo,
    }).then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [exportOpen, format, config, system, sheetMode, sheetTitle, brandLogo]);

  const code = useMemo(() => {
    switch (format) {
      case 'css':
        return exportCssVariables(config, system, true);
      case 'tailwind':
        return exportTailwindV4(config, system);
      case 'shadcn':
        return exportShadcn(config, system);
      case 'scss':
        return exportScss(config, system);
      case 'json':
        return exportW3cJson(config, system);
      case 'sheet':
        return '';
    }
  }, [config, system, format]);

  const guide = useMemo(
    () =>
      format === 'sheet'
        ? null
        : getFormatGuide(format, config, system),
    [format, config, system]
  );

  if (!exportOpen) return null;

  const activeMeta = FORMATS.find((f) => f.id === format)!;
  const slug = (sheetTitle || config.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'kroma';

  const downloadCanvasAsPng = async (
    canvas: HTMLCanvasElement,
    filename: string
  ) => {
    const blob = await canvasToPngBlob(canvas);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = filename;
      a.click();
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-${activeMeta.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSheetOption = async (target: 'light' | 'dark' | 'both') => {
    if (downloadingPng) return;
    setDownloadMenuOpen(false);
    setDownloadingPng(true);
    try {
      const offscreen = document.createElement('canvas');
      const title = sheetTitle.trim() || config.name;

      if (target === 'light' || target === 'both') {
        await renderBrandSheet(offscreen, {
          config,
          system,
          sheetMode: 'light',
          brandTitle: title,
          brandLogo,
        });
        await downloadCanvasAsPng(offscreen, `${slug}-brand-sheet-light.png`);
      }

      if (target === 'both') {
        await new Promise((r) => setTimeout(r, 180));
      }

      if (target === 'dark' || target === 'both') {
        await renderBrandSheet(offscreen, {
          config,
          system,
          sheetMode: 'dark',
          brandTitle: title,
          brandLogo,
        });
        await downloadCanvasAsPng(offscreen, `${slug}-brand-sheet-dark.png`);
      }
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleCopy = async () => {
    if (format === 'sheet' && canvasRef.current) {
      try {
        const blob = await canvasToPngBlob(canvasRef.current);
        if (
          blob &&
          typeof ClipboardItem !== 'undefined' &&
          navigator.clipboard &&
          typeof navigator.clipboard.write === 'function'
        ) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
          return;
        }
      } catch {
        // Fallback to PNG download if clipboard image write is blocked
      }
      await downloadSheetOption(sheetMode);
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Design Tokens"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/75 backdrop-blur-sm p-4"
      onClick={() => setExportOpen(false)}
    >
      <div
        className={`w-full ${
          format === 'sheet' ? 'max-w-4xl' : 'max-w-3xl'
        } max-h-[90vh] bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-[max-width] duration-150`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
              Export Design Tokens
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              {config.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(false)}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format Tabs & Actions */}
        <div className="px-5 py-3 border-b border-stone-200 dark:border-zinc-800/80 bg-stone-50 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-stone-200/70 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-0.5">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                aria-pressed={format === f.id}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  format === f.id
                    ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                    : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                }`}
              >
                {f.id === 'sheet' && <ImageIcon className="w-3.5 h-3.5" />}
                <span>{f.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {format === 'sheet' ? (
              <div ref={downloadMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setDownloadMenuOpen((o) => !o)}
                  disabled={downloadingPng}
                  aria-haspopup="menu"
                  aria-expanded={downloadMenuOpen}
                  className="h-8 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white disabled:opacity-50 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingPng ? 'Exporting...' : 'Download PNG'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 transition-transform duration-150 ${
                      downloadMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {downloadMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Download PNG options"
                    className="absolute left-0 mt-1.5 w-48 z-50 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl p-1 space-y-0.5"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void downloadSheetOption('light')}
                      className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light mode</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void downloadSheetOption('dark')}
                      className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark mode</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void downloadSheetOption('both')}
                      className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Both (Light &amp; Dark)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDownloadCode}
                className="h-8 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="h-8 px-3 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{format === 'sheet' ? 'Copy PNG' : 'Copy'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {format === 'sheet' ? (
          <>
            {/* Brand Sheet Controls */}
            <div className="px-5 py-3 border-b border-stone-200 dark:border-zinc-800/80 bg-stone-50/90 dark:bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <label className="flex items-center gap-2 text-xs text-stone-600 dark:text-zinc-300 flex-1 max-w-xs">
                  <span className="shrink-0 font-medium">Brand title</span>
                  <input
                    type="text"
                    value={sheetTitle}
                    onChange={(e) => setSheetTitle(e.target.value)}
                    placeholder={config.name}
                    className="flex-1 min-w-0 bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-md px-2.5 py-1 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:border-stone-400 dark:focus:border-zinc-600"
                  />
                </label>
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="group"
                  aria-label="Brand sheet appearance"
                  className="flex items-center bg-stone-200/70 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-lg p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setSheetMode('light')}
                    aria-pressed={sheetMode === 'light'}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      sheetMode === 'light'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>Light sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetMode('dark')}
                    aria-pressed={sheetMode === 'dark'}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      sheetMode === 'dark'
                        ? 'bg-stone-900 dark:bg-zinc-800 text-white shadow-xs'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>Dark sheet</span>
                  </button>
                </div>

                <span className="hidden sm:inline text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                  1600 x 1000 PNG
                </span>
              </div>
            </div>

            {/* Live Brand Sheet Canvas Preview */}
            <div className="flex-1 overflow-auto studio-scroll p-4 sm:p-5 bg-stone-100 dark:bg-zinc-900/60">
              <canvas
                ref={canvasRef}
                aria-label="Generated Brand Style Sheet PNG preview"
                className="w-full h-auto rounded-xl border border-stone-200 dark:border-zinc-800 shadow-lg block"
              />
            </div>
          </>
        ) : (
          <>
            {/* Per-Format Usage Instructions */}
            {guide && (
              <div className="border-b border-stone-200 dark:border-zinc-800/80 bg-stone-50/90 dark:bg-zinc-900/50">
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  aria-expanded={showGuide}
                  className="w-full px-5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-stone-100/70 dark:hover:bg-zinc-900/80 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 dark:text-zinc-200">
                    <BookOpen className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400" />
                    <span>{guide.title}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 dark:text-zinc-400">
                    <span>{showGuide ? 'Hide' : 'Show'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        showGuide ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {showGuide && (
                  <div className="px-5 pb-3.5 pt-1 space-y-2.5">
                    <ol className="space-y-1.5 text-xs text-stone-600 dark:text-zinc-300 leading-relaxed list-none m-0 p-0">
                      {guide.steps.map((step, i) => (
                        <li key={step} className="flex items-start gap-2.5">
                          <span className="w-4 h-4 rounded-full bg-stone-200 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 text-[10px] font-semibold inline-flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    <div className="rounded-lg bg-stone-200/60 dark:bg-zinc-950/70 border border-stone-200 dark:border-zinc-800 px-3 py-2 text-[11px] font-mono text-stone-700 dark:text-zinc-300 overflow-x-auto whitespace-nowrap">
                      {guide.example}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Code Viewer */}
            <pre className="flex-1 min-h-[200px] overflow-auto studio-scroll p-5 text-xs leading-relaxed text-stone-200 dark:text-zinc-300 font-mono bg-[#1c1e24] dark:bg-[#14161a] m-0">
              <code>{code}</code>
            </pre>
          </>
        )}
      </div>
    </div>
  );
}
