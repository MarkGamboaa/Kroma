import { converter, formatHex, wcagContrast, type Oklch } from 'culori';

export interface ExtractedSwatch {
  hex: string;
  hue: number;
  chroma: number;
  lightness: number;
  textOnSwatch: '#ffffff' | '#09090b';
}

export interface ImageExtractionResult {
  swatches: ExtractedSwatch[];
  previewUrl: string;
  filename: string;
  brandLabel: string;
  suggestedAccentHue?: number;
  suggestedNeutralTint: number;
}

const toOklch = converter('oklch');

function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function hueDistance(a: number, b: number): number {
  const diff = Math.abs(wrapHue(a) - wrapHue(b));
  return Math.min(diff, 360 - diff);
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode this image file.'));
    img.src = src;
  });
}

function formatBrandLabel(filename: string): string {
  const stem = filename.replace(/\.[^/.]+$/, '').trim();
  // Detect UUIDs, hashes, or pure numeric IDs so random filenames become "Your Brand"
  const looksRandom =
    /^[0-9a-f]{8}[-_][0-9a-f]{4}/i.test(stem) ||
    /^[0-9a-f]{16,}$/i.test(stem) ||
    /^\d{6,}$/.test(stem);
  if (!stem || looksRandom) return 'Your Brand';

  const cleaned = stem.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Your Brand';
  return cleaned
    .split(' ')
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
    .slice(0, 22);
}

export function rgbToExtractedSwatch(
  r: number,
  g: number,
  b: number
): ExtractedSwatch {
  const rgb = { mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 };
  const ok = toOklch(rgb);
  const l = ok?.l ?? 0.5;
  const c = ok?.c ?? 0.1;
  const h = wrapHue(ok?.h ?? 0);

  const hex = formatHex(rgb) ?? '#4f8bff';
  const contrastWhite = wcagContrast(hex, '#ffffff');
  const contrastBlack = wcagContrast(hex, '#09090b');
  const textOnSwatch = contrastWhite >= contrastBlack ? '#ffffff' : '#09090b';

  return {
    hex,
    hue: Math.round(h) % 360,
    chroma: Number(Math.min(0.3, Math.max(0.02, c)).toFixed(3)),
    lightness: Number(l.toFixed(3)),
    textOnSwatch,
  };
}

interface HueBucket {
  count: number;
  sumL: number;
  sumC: number;
  sumSin: number;
  sumCos: number;
}

export async function extractPaletteFromFile(
  file: File
): Promise<ImageExtractionResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, SVG, WebP).');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const naturalW = img.naturalWidth || 96;
    const naturalH = img.naturalHeight || 96;

    // Sample pixels on a compact offscreen canvas (max 96px)
    const sampleScale = Math.min(1, 96 / Math.max(naturalW, naturalH));
    const sampleW = Math.max(1, Math.round(naturalW * sampleScale));
    const sampleH = Math.max(1, Math.round(naturalH * sampleScale));

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = sampleW;
    sampleCanvas.height = sampleH;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sampleCtx) {
      throw new Error('Canvas context is unavailable in this browser.');
    }
    sampleCtx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = sampleCtx.getImageData(0, 0, sampleW, sampleH);

    // Create a crisp data URL (up to 320px) for both Eyedropper and navbar logo preview
    const previewScale = Math.min(1, 320 / Math.max(naturalW, naturalH));
    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = Math.max(1, Math.round(naturalW * previewScale));
    previewCanvas.height = Math.max(1, Math.round(naturalH * previewScale));
    const previewCtx = previewCanvas.getContext('2d');
    if (previewCtx) {
      previewCtx.drawImage(img, 0, 0, previewCanvas.width, previewCanvas.height);
    }
    const previewUrl = previewCanvas.toDataURL('image/png');

    const vibrantPixels: Array<{ l: number; c: number; h: number }> = [];
    const fallbackPixels: Array<{ l: number; c: number; h: number }> = [];
    const neutralPixels: number[] = [];

    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        const i = (y * sampleW + x) * 4;
        const a = data[i + 3];
        if (a < 180) continue;

        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;
        const ok = toOklch({ mode: 'rgb', r, g, b });
        if (!ok) continue;

        const l = ok.l ?? 0.5;
        const c = ok.c ?? 0;
        const h = wrapHue(ok.h ?? 0);

        fallbackPixels.push({ l, c, h });
        if (l >= 0.1 && l <= 0.93 && c >= 0.035) {
          vibrantPixels.push({ l, c, h });
        }

        // Estimate background/neutral warmth from border or low-chroma pixels
        const isEdge =
          x < 3 || y < 3 || x >= sampleW - 3 || y >= sampleH - 3;
        if ((isEdge || c < 0.045) && c <= 0.06) {
          neutralPixels.push(c);
        }
      }
    }

    const pool = vibrantPixels.length > 0 ? vibrantPixels : fallbackPixels;
    if (pool.length === 0) {
      throw new Error('No visible pixels were found in this image.');
    }

    const avgNeutralChroma =
      neutralPixels.length > 0
        ? neutralPixels.reduce((sum, v) => sum + v, 0) / neutralPixels.length
        : 0.012;
    const suggestedNeutralTint = Number(
      Math.min(0.026, Math.max(0.004, avgNeutralChroma * 0.75)).toFixed(3)
    );

    // Group into 24 hue bins (15 degrees each)
    const buckets = new Map<number, HueBucket>();
    for (const px of pool) {
      const bin = Math.floor(px.h / 15) % 24;
      const rad = (px.h * Math.PI) / 180;
      const existing = buckets.get(bin);
      if (existing) {
        existing.count += 1;
        existing.sumL += px.l;
        existing.sumC += px.c;
        existing.sumSin += Math.sin(rad);
        existing.sumCos += Math.cos(rad);
      } else {
        buckets.set(bin, {
          count: 1,
          sumL: px.l,
          sumC: px.c,
          sumSin: Math.sin(rad),
          sumCos: Math.cos(rad),
        });
      }
    }

    const ranked = Array.from(buckets.values())
      .map((b) => {
        const avgL = b.sumL / b.count;
        const avgC = b.sumC / b.count;
        const avgH = wrapHue((Math.atan2(b.sumSin, b.sumCos) * 180) / Math.PI);
        const score = b.count * (0.35 + avgC * 4.5);
        return { avgL, avgC, avgH, score };
      })
      .sort((a, b) => b.score - a.score);

    const swatches: ExtractedSwatch[] = [];
    for (const candidate of ranked) {
      const tooClose = swatches.some(
        (existing) => hueDistance(existing.hue, candidate.avgH) < 24
      );
      if (tooClose) continue;

      const hue = Math.round(candidate.avgH) % 360;
      const chroma = Number(
        Math.min(0.3, Math.max(0.02, candidate.avgC)).toFixed(3)
      );
      const oklchColor: Oklch = {
        mode: 'oklch',
        l: candidate.avgL,
        c: candidate.avgC,
        h: candidate.avgH,
      };
      const hex = formatHex(oklchColor) ?? '#4f8bff';
      const contrastWhite = wcagContrast(hex, '#ffffff');
      const contrastBlack = wcagContrast(hex, '#09090b');
      const textOnSwatch = contrastWhite >= contrastBlack ? '#ffffff' : '#09090b';

      swatches.push({
        hex,
        hue,
        chroma,
        lightness: Number(candidate.avgL.toFixed(3)),
        textOnSwatch,
      });

      if (swatches.length >= 5) break;
    }

    const primary = swatches[0];
    const secondary = swatches.find(
      (sw, idx) => idx > 0 && hueDistance(sw.hue, primary.hue) >= 30
    );

    return {
      swatches,
      previewUrl,
      filename: file.name,
      brandLabel: formatBrandLabel(file.name),
      suggestedAccentHue: secondary ? secondary.hue : undefined,
      suggestedNeutralTint,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
