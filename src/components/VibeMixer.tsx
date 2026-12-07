import { useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  blendMoods,
  generateThemeFromPrompt,
  MOOD_CHIPS,
  SAMPLE_VIBES,
  type MoodId,
} from '../lib/vibeEngine';
import { fetchAiTheme } from '../lib/aiVibe';
import { useTokenStore } from '../store/useTokenStore';

export function VibeMixer() {
  const updateConfig = useTokenStore((s) => s.updateConfig);

  const [selectedMoods, setSelectedMoods] = useState<MoodId[]>([]);
  const [promptInput, setPromptInput] = useState('');
  const [statusSummary, setStatusSummary] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  // Bumped by every new action, so a slow AI answer can't overwrite a newer choice.
  const requestId = useRef(0);

  const cancelPending = () => {
    requestId.current += 1;
    setThinking(false);
  };

  const handleToggleMood = (id: MoodId) => {
    const exists = selectedMoods.includes(id);
    let nextMoods: MoodId[];

    if (exists) {
      nextMoods = selectedMoods.filter((m) => m !== id);
    } else if (selectedMoods.length >= 3) {
      // Drop the oldest mood so the user can keep blending up to 3 chips seamlessly.
      nextMoods = [...selectedMoods.slice(1), id];
    } else {
      nextMoods = [...selectedMoods, id];
    }

    cancelPending();
    setSelectedMoods(nextMoods);

    if (nextMoods.length > 0) {
      const result = blendMoods(nextMoods);
      updateConfig(result.config);
      setStatusSummary(result.summary);
    } else {
      setStatusSummary(null);
    }
  };

  const applyPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSelectedMoods([]);
    const id = ++requestId.current;
    setThinking(true);
    setStatusSummary('Designing your theme…');

    const ai = await fetchAiTheme(trimmed);
    if (id !== requestId.current) return;
    if (ai) {
      updateConfig(ai.config);
      setStatusSummary(ai.summary || 'Here’s a theme for that.');
    } else {
      // No AI available: use the local keyword engine plus the big color-name list.
      const lookup = await import('../lib/colorNames').then((m) => m.findNamedColor).catch(() => undefined);
      if (id !== requestId.current) return;
      const result = generateThemeFromPrompt(trimmed, lookup);
      updateConfig(result.config);
      setStatusSummary(result.summary);
    }
    setThinking(false);
  };

  const handleSubmitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    applyPrompt(promptInput);
  };

  const handleSampleClick = (sample: string) => {
    setPromptInput(sample);
    applyPrompt(sample);
  };

  const handleClear = () => {
    cancelPending();
    setSelectedMoods([]);
    setPromptInput('');
    setStatusSummary(null);
  };

  const hasActiveState =
    selectedMoods.length > 0 || promptInput.trim().length > 0 || statusSummary !== null;

  return (
    <section data-tour="blend" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
            Kroma Blend
          </h2>
        </div>
        {hasActiveState ? (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-stone-700 dark:text-zinc-500 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        ) : (
          <span className="text-[11px] text-stone-400 dark:text-zinc-500">
            Blend up to 3
          </span>
        )}
      </div>

      {/* Prompt bar for natural-language vibe input */}
      <form onSubmit={handleSubmitPrompt} className="flex items-center gap-1.5">
        <input
          type="text"
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          placeholder='e.g. "matcha cafe", "developer docs"'
          aria-label="Describe a style for Kroma Blend"
          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-300 dark:focus:ring-zinc-700"
        />
        <button
          type="submit"
          disabled={!promptInput.trim() || thinking}
          className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 hover:bg-stone-200/80 dark:hover:bg-zinc-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          {thinking ? 'Thinking…' : 'Apply'}
        </button>
      </form>

      {/* One-click sample vibe pills */}
      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_VIBES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => handleSampleClick(sample)}
            disabled={thinking}
            className="px-2 py-0.5 text-[11px] rounded-full border border-stone-200/90 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/60 text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:border-stone-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* 8 visual mood chips (blend 1 to 3) */}
      <div className="grid grid-cols-2 gap-1.5">
        {MOOD_CHIPS.map((mood) => {
          const activeIndex = selectedMoods.indexOf(mood.id);
          const isSelected = activeIndex !== -1;

          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => handleToggleMood(mood.id)}
              aria-pressed={isSelected}
              className={`group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-stone-800 bg-stone-900 text-white dark:border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 shadow-xs'
                  : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-stone-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/15"
                  style={{ backgroundColor: mood.dotHex }}
                />
                <span className="text-xs font-medium truncate">{mood.label}</span>
              </span>
              {isSelected && selectedMoods.length > 1 && (
                <span className="text-[10px] font-mono opacity-75 shrink-0">
                  #{activeIndex + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {statusSummary && (
        <div className="px-2.5 py-1.5 rounded-lg bg-stone-100/80 dark:bg-zinc-900/80 border border-stone-200/80 dark:border-zinc-800 text-[11px] leading-snug text-stone-600 dark:text-zinc-400" role="status">
          {statusSummary}
        </div>
      )}
    </section>
  );
}
