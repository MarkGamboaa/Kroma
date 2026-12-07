export const GAP = 14;
export const MARGIN = 16;

export type Box = { top: number; left: number; width: number; height: number };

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
