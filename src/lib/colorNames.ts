import { colornames } from 'color-name-list/bestof';

// ~5,000 curated color names ("sage", "mustard", "midnight"). Loaded on demand: it's ~200 KB.
const BY_NAME = new Map(colornames.map((c) => [c.name.toLowerCase(), c.hex]));

// Listed as colors, but in a prompt they usually describe a mode, not a hue.
const IGNORED = new Set(['dark', 'light']);

// Longest phrase first, so "midnight blue" wins over "midnight".
export function findNamedColor(words: string[]): { name: string; hex: string } | null {
  for (let len = 3; len >= 1; len--) {
    for (let i = 0; i + len <= words.length; i++) {
      const name = words.slice(i, i + len).join(' ');
      if (len === 1 && IGNORED.has(name)) continue;
      const hex = BY_NAME.get(name);
      if (hex) return { name, hex };
    }
  }
  return null;
}
