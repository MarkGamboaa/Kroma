import { generateRamp } from './tokens';

let pendingTimer: number | null = null;
let lastHref = '';

function applyFavicon(hue: number, chroma: number): void {
  if (typeof document === 'undefined') return;
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return;

  const ramp = generateRamp(hue, chroma);
  const top = ramp[200].hex;
  const mid = ramp[400].hex;
  const bottom = ramp[700].hex;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="6" rx="2" fill="${top}"/><rect x="2" y="9.33" width="20" height="6" rx="2" fill="${mid}"/><rect x="2" y="16.66" width="20" height="6" rx="2" fill="${bottom}"/></svg>`;
  const nextHref = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  if (nextHref === lastHref) return;
  lastHref = nextHref;
  link.setAttribute('href', nextHref);
}

/**
 * Updates the browser tab's SVG favicon to reflect the active brand hue and chroma.
 * Lightly debounced so continuous hue slider drags stay smooth.
 */
export function updateDynamicFavicon(hue: number, chroma: number): void {
  if (typeof window === 'undefined') return;
  if (pendingTimer !== null) {
    window.clearTimeout(pendingTimer);
  }
  pendingTimer = window.setTimeout(() => {
    pendingTimer = null;
    applyFavicon(hue, chroma);
  }, 100);
}
