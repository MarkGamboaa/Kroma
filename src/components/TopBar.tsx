import { useState } from 'react';
import {
  Check,
  Code2,
  Link2,
  Moon,
  Shuffle,
  Sun,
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
  } = useTokenStore();

  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    const encoded = encodeConfigToHash(config);
    const url = `${window.location.origin}${window.location.pathname}#theme=${encoded}`;
    window.history.replaceState(null, '', `#theme=${encoded}`);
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
    <header className="h-14 shrink-0 border-b border-zinc-800/80 bg-zinc-950/95 px-4 flex items-center justify-between gap-4 backdrop-blur-md">
      {/* Brand mark */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/15 shadow-inner"
          style={{
            background: `linear-gradient(135deg, oklch(68% 0.22 ${config.primaryHue}), oklch(50% 0.22 ${(config.primaryHue + 38) % 360}))`,
          }}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="w-4 h-4 text-white"
            aria-hidden="true"
          >
            <path
              d="M5 4v12M5 10l6.5-6M8.2 10L15 16"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="5.5" r="1.5" fill="currentColor" />
          </svg>
        </div>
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
        className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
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
          onClick={randomize}
          title="Generate random harmonious theme"
          className="h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Surprise</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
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
          <span>Export Tokens</span>
        </button>
      </div>
    </header>
  );
}
