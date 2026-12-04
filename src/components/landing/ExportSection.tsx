import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  exportCssVariables,
  exportTailwindV4,
  exportW3cJson,
} from '../../lib/exporters';
import { generateDesignSystem, type ThemeConfig } from '../../lib/tokens';

interface ExportSectionProps {
  demoConfig: ThemeConfig;
}

type FormatId = 'css' | 'tailwind' | 'json';

const EXPORT_TABS: Array<{ id: FormatId; label: string; filename: string }> = [
  { id: 'css', label: 'CSS', filename: 'tokens.css' },
  { id: 'tailwind', label: 'Tailwind', filename: 'theme.css' },
  { id: 'json', label: 'Figma JSON', filename: 'tokens.json' },
];

export function ExportSection({ demoConfig }: ExportSectionProps) {
  const [format, setFormat] = useState<FormatId>('css');
  const [copied, setCopied] = useState(false);

  const system = useMemo(
    () => generateDesignSystem(demoConfig),
    [demoConfig]
  );

  const output = useMemo(() => {
    switch (format) {
      case 'css':
        return exportCssVariables(demoConfig, system, true);
      case 'tailwind':
        return exportTailwindV4(demoConfig, system);
      case 'json':
        return exportW3cJson(demoConfig, system);
    }
  }, [demoConfig, system, format]);

  const activeMeta = EXPORT_TABS.find((t) => t.id === format)!;
  const previewCode = output.split('\n').slice(0, 24).join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // ignore clipboard restriction
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="exports"
      className="bg-white dark:bg-zinc-900/40 border-y border-stone-200/80 dark:border-zinc-800/80 py-20 sm:py-24 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 font-['Plus_Jakarta_Sans',sans-serif]">
            Copy clean code straight into your project
          </h2>
          <p className="text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
            Export ready-to-use variables for plain CSS, Tailwind, or Figma, with
            light and dark mode included.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 overflow-hidden shadow-xs">
          {/* Code Toolbar */}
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-xs'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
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
            </div>
          </div>

          {/* High-contrast Code Window */}
          <pre className="p-5 sm:p-6 text-xs sm:text-[13px] leading-relaxed font-mono bg-[#1c1e24] dark:bg-[#14161a] text-stone-200 overflow-x-auto m-0">
            <code>{previewCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
