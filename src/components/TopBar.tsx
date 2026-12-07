import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CircleHelp,
  ChevronDown,
  Columns2,
  Download,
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
  type PreviewMode,
  type PreviewTab,
} from '../store/useTokenStore';

const TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: 'components', label: 'Product UI' },
  { id: 'colors', label: 'Colors & Contrast' },
  { id: 'typography', label: 'Typography & Scale' },
  { id: 'tokens', label: 'Token Map' },
];

const PREVIEW_MODES: Array<{
  id: PreviewMode;
  label: string;
  Icon: typeof Sun;
}> = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'split', label: 'Split', Icon: Columns2 },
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
    setTourOpen,
    openLanding,
    appTheme,
    toggleAppTheme,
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
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);
  const previewMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!previewMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        previewMenuRef.current &&
        !previewMenuRef.current.contains(e.target as Node)
      ) {
        setPreviewMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [previewMenuOpen]);

  const activePreviewMeta =
    PREVIEW_MODES.find((m) => m.id === previewMode) ?? PREVIEW_MODES[0];
  const ActivePreviewIcon = activePreviewMeta.Icon;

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
    <header className="min-h-14 shrink-0 border-b border-stone-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 px-4 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 backdrop-blur-md transition-colors">
      {/* Brand mark */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open theme controls"
          className="md:hidden -ml-1 p-1.5 rounded-md text-stone-600 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-900 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
        {/* Logo: a three-step color ramp in the current brand hue */}
        <button
          type="button"
          onClick={openLanding}
          title="Back to Kroma overview"
          aria-label="Back to Kroma overview"
          className="flex items-center gap-2.5 px-1.5 py-1 -mx-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer min-w-0"
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7 shrink-0 self-center" aria-hidden="true">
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
          <span className="font-bold text-2xl tracking-tight leading-none text-stone-900 dark:text-zinc-100">
            Kroma
          </span>
        </button>
      </div>

      {/* Center View Tabs */}
      <nav
        aria-label="Preview views"
        data-tour="tabs"
        className="order-last w-full overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto flex items-center bg-stone-100 dark:bg-zinc-900/90 border border-stone-200 dark:border-zinc-800 rounded-lg p-0.5"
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
                  ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-zinc-50 shadow-xs'
                  : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Preview Mode Dropdown */}
        <div ref={previewMenuRef} data-tour="preview-mode" className="relative">
          <button
            type="button"
            onClick={() => setPreviewMenuOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={previewMenuOpen}
            aria-label={`Preview mode: ${activePreviewMeta.label}`}
            className="h-8 px-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ActivePreviewIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline text-stone-400 dark:text-zinc-500">
              Preview:
            </span>
            <span>{activePreviewMeta.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 transition-transform duration-150 ${
                previewMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {previewMenuOpen && (
            <div
              role="listbox"
              aria-label="Preview canvas color scheme"
              className="absolute right-0 mt-1.5 w-44 z-40 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl p-1 space-y-0.5"
            >
              {PREVIEW_MODES.map(({ id, label, Icon }) => {
                const active = previewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setPreviewMode(id);
                      setPreviewMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-stone-100 dark:bg-zinc-800 text-stone-950 dark:text-zinc-50'
                        : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </span>
                    {active && (
                      <Check className="w-3.5 h-3.5 text-stone-700 dark:text-zinc-200" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setTourOpen(true)}
          title="Show the tour"
          aria-label="Show the tour"
          className="h-8 w-8 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <CircleHelp className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={undo}
          disabled={!past.length}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="h-8 px-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 disabled:opacity-40 disabled:pointer-events-none flex items-center transition-colors cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={randomize}
          aria-label="Random theme"
          title="Random theme"
          className="h-8 px-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Surprise</span>
        </button>

        {/* App / Editor Chrome Theme Toggle */}
        <button
          type="button"
          onClick={toggleAppTheme}
          title={
            appTheme === 'dark'
              ? 'Switch editor to light mode'
              : 'Switch editor to dark mode'
          }
          aria-label={
            appTheme === 'dark'
              ? 'Switch editor to light mode'
              : 'Switch editor to dark mode'
          }
          className="h-8 w-8 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          {appTheme === 'dark' ? (
            <Sun className="w-3.5 h-3.5" />
          ) : (
            <Moon className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          data-tour="share"
          aria-label={copiedLink ? 'Link copied' : 'Copy share link'}
          className="h-8 px-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white hover:border-stone-300 dark:hover:border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden md:inline text-emerald-600 dark:text-emerald-400">
                Copied
              </span>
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
          data-tour="export"
          className="h-8 px-3 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
