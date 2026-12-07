import { ALL_FONTS, sanitizeConfig } from '../store/useTokenStore';
import type { ThemeConfig } from './tokens';
import { fitToControls } from './vibeEngine';

const AI_TIMEOUT_MS = 8000;

export interface AiTheme {
  config: Partial<ThemeConfig>;
  summary: string;
}

// Ask the /api/vibe function for a theme. Returns null on any failure (no server in
// `vite` dev, rate limit, timeout, bad answer) so the caller falls back to the local engine.
export async function fetchAiTheme(prompt: string): Promise<AiTheme | null> {
  try {
    const res = await fetch('/api/vibe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();

    // The AI's answer is untrusted: same checks as a share link, then fonts Kroma can load.
    const config = sanitizeConfig(data);
    if (!config) return null;
    for (const key of ['displayFont', 'bodyFont', 'monoFont'] as const) {
      const font = config[key];
      if (font && !ALL_FONTS.includes(font)) delete config[key];
    }

    const rawSummary = (data as { summary?: unknown }).summary;
    const summary = typeof rawSummary === 'string' ? rawSummary.trim().slice(0, 160) : '';
    return { config: fitToControls(config), summary };
  } catch {
    return null;
  }
}
