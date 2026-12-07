import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CircleHelp } from 'lucide-react';
import { useTokenStore } from '../store/useTokenStore';

const TOUR_STORAGE_KEY = 'kroma-tour-done';
const GAP = 14;
const PAD = 6;
const MARGIN = 16;

interface TourStep {
  target?: string; // matches a data-tour attribute; none = centered intro card
  title: string;
  body: ReactNode;
  placement?: 'left'; // force the card to the target's left, narrowing it to fit
}

const STEPS: TourStep[] = [
  {
    title: 'Welcome to Kroma Studio',
    body: (
      <>
        Here's a quick look at the parts that matter. It takes less than a minute, and you can
        reopen it any time from the{' '}
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 align-[-5px] text-stone-700 dark:text-zinc-300">
          <CircleHelp className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="sr-only">help</span> button at the top.
      </>
    ),
  },
  {
    target: 'presets',
    title: 'Start from a preset',
    body: 'Pick a ready-made theme to start from. When you like what you have, click Save to keep it here for later.',
  },
  {
    target: 'extract',
    title: 'Pull colors from your logo',
    body: 'Upload a logo or image and Kroma picks out its colors. Click anywhere on the image to choose a different primary color.',
  },
  {
    target: 'blend',
    title: 'Describe a mood',
    body: 'Type something like "matcha cafe", or mix up to three moods. Kroma turns it into colors and fonts.',
  },
  {
    target: 'color',
    title: 'Fine-tune the color',
    body: 'Adjust the brand hue, how vivid it is, and how much of it tints the greys. Accent Harmony picks a second color that goes with it.',
  },
  {
    target: 'typography',
    title: 'Choose your fonts',
    body: 'Pick fonts for headings, body text and code, then set the base size and how quickly headings grow.',
  },
  {
    target: 'canvas',
    placement: 'left',
    title: 'See it on a real product',
    body: 'Every change shows up here straight away, on a sample website, dashboard and UI kit.',
  },
  {
    target: 'tabs',
    title: 'Check every detail',
    body: 'Switch views to see every color shade, whether your text is easy to read, your type sizes, and the full list of tokens.',
  },
  {
    target: 'preview-mode',
    title: 'Light, dark or both',
    body: 'Preview your theme in light mode, dark mode, or side by side.',
  },
  {
    target: 'share',
    title: 'Share a link',
    body: 'Copy a link that opens this exact theme. No account needed.',
  },
  {
    target: 'export',
    title: 'Export when you’re ready',
    body: 'Copy code for CSS, Tailwind, shadcn/ui, SCSS or Figma, or download a Brand Sheet image.',
  },
];

type Box = { top: number; left: number; width: number; height: number };

const MIN_CARD_WIDTH = 240;

// Place the card beside the target: right, below, above, left, else centered over it.
export function placeCard(
  target: Box | null,
  card: { width: number; height: number },
  vw: number,
  vh: number,
  placement?: 'left'
): { top: number; left: number; width?: number } {
  const clampTop = (t: number) => Math.max(MARGIN, Math.min(t, vh - card.height - MARGIN));
  const clampLeft = (l: number) => Math.max(MARGIN, Math.min(l, vw - card.width - MARGIN));
  const center = { top: clampTop((vh - card.height) / 2), left: clampLeft((vw - card.width) / 2) };
  if (!target) return center;

  const leftRoom = target.left - GAP - MARGIN;
  if (placement === 'left' && leftRoom >= MIN_CARD_WIDTH) {
    const width = Math.min(card.width, leftRoom);
    // Vertically centered on the visible part of the target.
    const visibleTop = Math.max(target.top, 0);
    const visibleBottom = Math.min(target.top + target.height, vh);
    return { top: clampTop((visibleTop + visibleBottom - card.height) / 2), left: target.left - GAP - width, width };
  }
  if (target.height >= vh * 0.8) return center; // too tall to sit beside: center over it

  const right = target.left + target.width + GAP;
  const bottom = target.top + target.height + GAP;
  if (right + card.width + MARGIN <= vw) return { top: clampTop(target.top), left: right };
  if (bottom + card.height + MARGIN <= vh) return { top: bottom, left: clampLeft(target.left) };
  if (target.top - GAP - card.height >= MARGIN) {
    return { top: target.top - GAP - card.height, left: clampLeft(target.left) };
  }
  if (target.left - GAP - card.width >= MARGIN) {
    return { top: clampTop(target.top), left: target.left - GAP - card.width };
  }
  return center;
}

function markDone() {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function Tour() {
  const open = useTokenStore((s) => s.tourOpen);
  const setTourOpen = useTokenStore((s) => s.setTourOpen);
  const setSidebarOpen = useTokenStore((s) => s.setSidebarOpen);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [cardHeight, setCardHeight] = useState(180);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Show automatically on the first visit to the studio.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(TOUR_STORAGE_KEY)) setTourOpen(true);
    } catch {
      // storage blocked: don't nag on every visit
    }
  }, [setTourOpen]);

  useEffect(() => {
    if (open) setIndex(0);
  }, [open]);

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  const close = () => {
    markDone();
    setTourOpen(false);
    if (!window.matchMedia('(min-width: 768px)').matches) setSidebarOpen(false);
  };

  // Find the target, bring it into view and keep the spotlight on it.
  useLayoutEffect(() => {
    if (!open) return;
    const el = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null;
    if (el && !window.matchMedia('(min-width: 768px)').matches) {
      // On phones the controls live in a slide-out drawer.
      setSidebarOpen(Boolean(el.closest('aside')));
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });

    const update = () => setRect(el ? el.getBoundingClientRect() : null);
    update();
    // Re-measure once the drawer slide and smooth scroll have settled.
    const timer = window.setTimeout(update, 300);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    nextRef.current?.focus();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, step, setSidebarOpen]);

  useLayoutEffect(() => {
    const h = cardRef.current?.offsetHeight;
    if (h && h !== cardHeight) setCardHeight(h);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, STEPS.length - 1));
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardWidth = Math.min(320, vw - MARGIN * 2);
  const spot = rect
    ? { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }
    : null;
  const pos = placeCard(spot, { width: cardWidth, height: cardHeight }, vw, vh, step.placement);

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {spot ? (
        <div
          className="fixed rounded-xl pointer-events-none transition-all duration-200 motion-reduce:transition-none ring-2 ring-white/80 dark:ring-zinc-300/60"
          style={{ ...spot, boxShadow: '0 0 0 9999px rgba(12, 10, 9, 0.55)' }}
        />
      ) : (
        <div className="fixed inset-0 bg-stone-950/55" />
      )}

      <div
        ref={cardRef}
        className="fixed rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl p-4 space-y-3 transition-[top,left] duration-200 motion-reduce:transition-none"
        style={{ top: pos.top, left: pos.left, width: pos.width ?? cardWidth }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="tour-title" className="text-sm font-semibold text-stone-900 dark:text-zinc-50">
            {step.title}
          </h2>
          {!isLast && (
            <button
              type="button"
              onClick={close}
              className="shrink-0 text-xs text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white cursor-pointer"
            >
              Skip tour
            </button>
          )}
        </div>
        <p className="text-[13px] leading-relaxed text-stone-600 dark:text-zinc-400">{step.body}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-stone-500 dark:text-zinc-500 tabular-nums" aria-live="polite">
            {index + 1} of {STEPS.length}
          </span>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex(index - 1)}
                className="h-8 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700 text-xs font-medium cursor-pointer"
              >
                Back
              </button>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => (isLast ? close() : setIndex(index + 1))}
              className="h-8 px-3 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-stone-800 dark:hover:bg-white text-xs font-semibold cursor-pointer"
            >
              {index === 0 ? 'Show me' : isLast ? 'Done' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
