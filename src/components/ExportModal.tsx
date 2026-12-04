import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import {
  exportCssVariables,
  exportScss,
  exportShadcn,
  exportTailwindV4,
  exportW3cJson,
} from '../lib/exporters';
import { generateDesignSystem } from '../lib/tokens';
import { useTokenStore } from '../store/useTokenStore';

type ExportFormat = 'css' | 'tailwind' | 'shadcn' | 'scss' | 'json';

const FORMATS: Array<{ id: ExportFormat; label: string; ext: string }> = [
  { id: 'css', label: 'CSS Variables', ext: 'tokens.css' },
  { id: 'tailwind', label: 'Tailwind v4 @theme', ext: 'theme.css' },
  { id: 'shadcn', label: 'shadcn/ui', ext: 'shadcn.css' },
  { id: 'scss', label: 'SCSS', ext: 'tokens.scss' },
  { id: 'json', label: 'W3C / Figma JSON', ext: 'tokens.json' },
];

export function ExportModal() {
  const { config, exportOpen, setExportOpen } = useTokenStore();
  const [format, setFormat] = useState<ExportFormat>('css');
  const [copied, setCopied] = useState(false);

  const system = useMemo(() => generateDesignSystem(config), [config]);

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
    }
  }, [config, system, format]);

  if (!exportOpen) return null;

  const activeMeta = FORMATS.find((f) => f.id === format)!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.name.toLowerCase().replace(/\s+/g, '-')}-${activeMeta.ext}`;
    a.click();
    URL.revokeObjectURL(url);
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
        className="w-full max-w-3xl max-h-[85vh] bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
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
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  format === f.id
                    ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                    : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="h-8 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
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
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Viewer */}
        <pre className="flex-1 overflow-auto studio-scroll p-5 text-xs leading-relaxed text-stone-200 dark:text-zinc-300 font-mono bg-[#1c1e24] dark:bg-[#14161a] m-0">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
