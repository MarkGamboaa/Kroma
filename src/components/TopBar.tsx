import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Link2,
  Menu,
  Moon,
  Shuffle,
  Sun,
  Undo2,
} from 'lucide-react';
import {
  encodeConfigToHash,
  useTokenStore,
  type PreviewTab,
} from '../store/useTokenStore';

const TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: 'components', label: 'Product UI' },
  { id: 'colors', label: 'Colors & Contrast' },
  { id: 'typography', label: 'Typography & Scale' },
  { id: 'tokens', label: 'Token Map' },
];

export function TopBar() {
  const {
    config,
    previewMode,
    activeTab,
    setPreviewMode,
    setActiveTab,
    setExportOpen,
    randomize,
    undo,
    past,
    setSidebarOpen,
  } = useTokenStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const t = e.target as HTMLElement;
        if (t.isContentEditable || t instanceof HTMLTextAreaElement) return;
        if (t instanceof HTMLInputElement && !['range', 'color'].includes(t.type)) return;
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo]);

  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    const encoded = encodeConfigToHash(config);
    const url = `${window.location.origin}${window.location.pathname}#theme=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <header className="min-h-14 shrink-0 border-b border-zinc-800/80 bg-zinc-950/95 px-4 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 backdrop-blur-md">
      {/* Brand mark */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open theme controls"
          className="md:hidden -ml-1 p-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-zinc-900 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
        {/* Logo: a three-step color ramp in the current brand hue */}
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
          {[86, 68, 48].map((l, i) => (
            <rect
              key={l}
              x="2"
              y={2 + i * 7.33}
              width="20"
              height="6"
              rx="2"
              fill={`oklch(${l}% ${config.primaryChroma * (i === 0 ? 0.5 : 1)} ${config.primaryHue})`}
            />
          ))}
        </svg>
        <div className="flex items-baseline gap-2 truncate">
          <span className="font-semibold text-sm tracking-tight text-zinc-100">
            Kroma
          </span>
          <span className="hidden sm:inline text-[11px] font-mono text-zinc-500">
            OKLCH Workbench
          </span>
        </div>
      </div>

      {/* Center View Tabs */}
      <nav
        aria-label="Preview views"
        className="order-last w-full overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                active
                  ? 'bg-zinc-800 text-zinc-50 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Preview Mode Switcher */}
        <div
          role="group"
          aria-label="Preview color scheme"
          className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5"
        >
          <button
            type="button"
            onClick={() => setPreviewMode('light')}
            title="Light preview"
            aria-label="Light preview"
            aria-pressed={previewMode === 'light'}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              previewMode === 'light'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('dark')}
            title="Dark preview"
            aria-label="Dark preview"
            aria-pressed={previewMode === 'dark'}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              previewMode === 'dark'
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={undo}
          disabled={!past.length}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="h-8 px-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 disabled:opacity-40 disabled:pointer-events-none flex items-center transition-colors cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={randomize}
          aria-label="Random theme"
          title="Random theme"
          className="h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Surprise</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label={copiedLink ? 'Link copied' : 'Copy share link'}
          className="h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Share</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="h-8 px-3 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export Tokens</span>
          <span className="sm:hidden">Export</span>
        </button>
      </div>
    </header>
  );
}
