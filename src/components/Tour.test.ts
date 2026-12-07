import { describe, expect, it } from 'vitest';
import { placeCard } from './tourPlacement';

const card = { width: 320, height: 180 };

describe('placeCard', () => {
  it('goes right of a sidebar section', () => {
    expect(placeCard({ top: 100, left: 10, width: 300, height: 120 }, card, 1600, 900)).toEqual({ top: 100, left: 324 });
  });
  it('goes below a top-right button when there is no room to the right', () => {
    const pos = placeCard({ top: 10, left: 1500, width: 80, height: 32 }, card, 1600, 900);
    expect(pos).toEqual({ top: 56, left: 1600 - 320 - 16 });
  });
  it('goes above when there is no room right or below', () => {
    const pos = placeCard({ top: 800, left: 1500, width: 80, height: 60 }, card, 1600, 900);
    expect(pos.top).toBe(800 - 14 - 180);
  });
  it('centers with no target and stays on a small screen', () => {
    expect(placeCard(null, card, 1000, 800)).toEqual({ top: 310, left: 340 });
    const pos = placeCard({ top: 0, left: 0, width: 360, height: 700 }, { width: 340, height: 180 }, 375, 700);
    expect(pos.left).toBeGreaterThanOrEqual(16);
    expect(pos.top + 180).toBeLessThanOrEqual(700 - 16);
  });
  it('puts a left-placed card beside a tall target, narrowed to fit', () => {
    // preview canvas: starts after the 320px sidebar, taller than the screen
    const pos = placeCard({ top: 50, left: 314, width: 1120, height: 2000 }, card, 1440, 900, 'left');
    expect(pos).toEqual({ top: (50 + 900 - 180) / 2, left: 16, width: 284 });
  });
  it('centers a left-placed card when there is no room (phones)', () => {
    expect(placeCard({ top: 50, left: 0, width: 390, height: 2000 }, card, 390, 844, 'left')).toEqual({ top: 332, left: 35 });
  });
});
