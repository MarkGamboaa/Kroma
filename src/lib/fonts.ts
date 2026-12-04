// Google Fonts axis specs for families that need more than the default 400–700 weights,
// or that only ship one weight (requesting missing weights makes Google return an error).
const AXIS_SPECS: Record<string, string> = {
  'Bricolage Grotesque': 'opsz,wght@12..96,400..800',
  Fraunces: 'opsz,wght@9..144,400..700',
  'DM Sans': 'opsz,wght@9..40,300..700',
  'Instrument Serif': 'ital@0;1',
  'DM Serif Display': '',
  'Young Serif': '',
  'Space Mono': 'wght@400;700',
};

const DEFAULT_SPEC = 'wght@400;500;600;700';

export function fontUrl(family: string): string {
  const spec = AXIS_SPECS[family] ?? DEFAULT_SPEC;
  const name = family.replace(/ /g, '+');
  return `https://fonts.googleapis.com/css2?family=${name}${spec ? `:${spec}` : ''}&display=swap`;
}

const loaded = new Set<string>();

// Load a Google Font the first time a theme uses it. Non-Google names (e.g. ui-monospace) are skipped.
export function loadFont(family: string, known: readonly string[]): void {
  if (loaded.has(family) || !known.includes(family)) return;
  loaded.add(family);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = fontUrl(family);
  document.head.appendChild(link);
}
