import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface HoverSelectOption {
  value: string;
  label: string;
  description?: string;
  fontFamily?: string;
}

export interface HoverSelectGroup {
  label?: string;
  options: HoverSelectOption[];
}

interface HoverSelectProps {
  label: string;
  value: string;
  groups: HoverSelectGroup[];
  onChange: (value: string) => void;
  onPreview: (value: string | null) => void;
  onOpen?: () => void;
}

export function HoverSelect({
  label,
  value,
  groups,
  onChange,
  onPreview,
  onOpen,
}: HoverSelectProps) {
  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const onPreviewRef = useRef(onPreview);
  onPreviewRef.current = onPreview;

  const flatOptions = useMemo(
    () => groups.flatMap((g) => g.options),
    [groups]
  );

  const selectedOption = useMemo(
    () => flatOptions.find((opt) => opt.value === value),
    [flatOptions, value]
  );

  const closeMenu = () => {
    setOpen(false);
    setHighlightedIdx(-1);
    onPreview(null);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setHighlightedIdx(-1);
        onPreviewRef.current(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        setHighlightedIdx(-1);
        onPreviewRef.current(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      onPreviewRef.current(null);
    };
  }, []);

  const handleToggle = () => {
    if (open) {
      closeMenu();
      return;
    }

    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const shouldFlip =
        window.innerHeight - rect.bottom < 260 && rect.top > 260;
      setOpenAbove(shouldFlip);
    }

    const currentIdx = flatOptions.findIndex((opt) => opt.value === value);
    setHighlightedIdx(currentIdx);
    onOpen?.();
    setOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        handleToggle();
      }
      return;
    }

    if (flatOptions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next =
        highlightedIdx < flatOptions.length - 1 ? highlightedIdx + 1 : 0;
      setHighlightedIdx(next);
      onPreview(flatOptions[next].value);
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        highlightedIdx > 0 ? highlightedIdx - 1 : flatOptions.length - 1;
      setHighlightedIdx(prev);
      onPreview(flatOptions[prev].value);
      optionRefs.current[prev]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && highlightedIdx >= 0) {
      e.preventDefault();
      const chosen = flatOptions[highlightedIdx];
      onPreview(null);
      onChange(chosen.value);
      setOpen(false);
      setHighlightedIdx(-1);
      triggerRef.current?.focus();
    }
  };

  let runningIndex = -1;

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown} className="space-y-1">
      <span className="text-[11px] text-stone-500 dark:text-zinc-400 block">
        {label}
      </span>

      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={handleToggle}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={label}
          className="w-full bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 rounded-md px-2.5 py-1.5 text-xs text-stone-800 dark:text-zinc-200 flex items-center justify-between gap-2 focus:outline-none focus:border-stone-400 dark:focus:border-zinc-600 transition-colors cursor-pointer"
        >
          <span
            className="truncate text-left"
            style={
              selectedOption?.fontFamily
                ? { fontFamily: selectedOption.fontFamily }
                : undefined
            }
          >
            {selectedOption?.label ?? value}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label={label}
            onMouseLeave={() => {
              setHighlightedIdx(-1);
              onPreview(null);
            }}
            className={`absolute left-0 right-0 z-40 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden ${
              openAbove ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
            }`}
          >
            <div className="px-2.5 py-1.5 border-b border-stone-100 dark:border-zinc-800/80 text-[10px] font-medium text-stone-400 dark:text-zinc-500">
              Hover an option to preview live
            </div>
            <div className="max-h-60 overflow-y-auto studio-scroll p-1 space-y-1">
              {groups.map((group, groupIdx) => (
                <div key={group.label ?? groupIdx} className="space-y-0.5">
                  {group.label && (
                    <div className="px-2 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                      {group.label}
                    </div>
                  )}
                  {group.options.map((opt) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isSelected = opt.value === value;
                    const isHighlighted = idx === highlightedIdx;

                    return (
                      <button
                        key={opt.value}
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => {
                          setHighlightedIdx(idx);
                          onPreview(opt.value);
                        }}
                        onFocus={() => {
                          setHighlightedIdx(idx);
                          onPreview(opt.value);
                        }}
                        onClick={() => {
                          onPreview(null);
                          onChange(opt.value);
                          setOpen(false);
                          setHighlightedIdx(-1);
                        }}
                        className={`w-full px-2 py-1.5 rounded-lg text-xs text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isHighlighted
                            ? 'bg-stone-100 dark:bg-zinc-800 text-stone-950 dark:text-zinc-50'
                            : isSelected
                              ? 'bg-stone-50 dark:bg-zinc-800/60 text-stone-900 dark:text-zinc-100 font-medium'
                              : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span
                            className="block truncate"
                            style={
                              opt.fontFamily
                                ? { fontFamily: opt.fontFamily }
                                : undefined
                            }
                          >
                            {opt.label}
                          </span>
                          {opt.description && (
                            <span className="block text-[10px] font-normal text-stone-500 dark:text-zinc-400 truncate">
                              {opt.description}
                            </span>
                          )}
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-stone-700 dark:text-zinc-200 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
