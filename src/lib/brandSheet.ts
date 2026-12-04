import {
  RAMP_STEPS,
  type GeneratedSystem,
  type RampStep,
  type SemanticTokens,
  type ThemeConfig,
} from './tokens';
import type { BrandLogo } from '../store/useTokenStore';

export const SHEET_WIDTH = 1600;
export const SHEET_HEIGHT = 1000;

export interface BrandSheetOptions {
  config: ThemeConfig;
  system: GeneratedSystem;
  sheetMode: 'light' | 'dark';
  brandTitle: string;
  brandLogo: BrandLogo | null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1
): void {
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): void {
  const words = text.split(' ');
  let line = '';
  let lineIndex = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lineIndex + 1 >= maxLines) {
        ctx.fillText(fitText(ctx, `${line} ${words[i]}`, maxWidth), x, y + lineIndex * lineHeight);
        return;
      }
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      line = words[i];
      lineIndex += 1;
    } else {
      line = test;
    }
  }
  if (line && lineIndex < maxLines) {
    ctx.fillText(line, x, y + lineIndex * lineHeight);
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawMiniUiCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  semantic: SemanticTokens,
  config: ThemeConfig,
  radii: GeneratedSystem['radii']
): void {
  const displayFont = `"${config.displayFont}", "Inter", sans-serif`;
  const bodyFont = `"${config.bodyFont}", "Inter", sans-serif`;

  // Outer canvas container
  fillRoundedRect(
    ctx,
    x,
    y,
    w,
    h,
    14,
    semantic.surfaceCanvas,
    semantic.borderStrong,
    1.25
  );

  // Top mode pill
  ctx.font = `600 11px ${bodyFont}`;
  ctx.fillStyle = semantic.textMuted;
  ctx.textBaseline = 'top';
  ctx.fillText(label, x + 16, y + 14);

  // Accent badge
  const badgeText = 'Live UI';
  ctx.font = `600 10px ${bodyFont}`;
  const badgeW = ctx.measureText(badgeText).width + 16;
  fillRoundedRect(
    ctx,
    x + w - 16 - badgeW,
    y + 11,
    badgeW,
    20,
    Math.min(10, Math.max(4, radii.sm)),
    semantic.primarySubtle
  );
  ctx.fillStyle = semantic.primarySubtleFg;
  ctx.fillText(badgeText, x + w - 16 - badgeW + 8, y + 16);

  // Inner surface card
  const innerX = x + 14;
  const innerY = y + 40;
  const innerW = w - 28;
  const innerH = h - 54;
  fillRoundedRect(
    ctx,
    innerX,
    innerY,
    innerW,
    innerH,
    Math.min(16, Math.max(6, radii.lg)),
    semantic.surfaceCard,
    semantic.borderSubtle,
    1
  );

  // Card heading & body
  ctx.font = `700 18px ${displayFont}`;
  ctx.fillStyle = semantic.textPrimary;
  ctx.fillText(
    fitText(ctx, 'Workspace Ready', innerW - 32),
    innerX + 16,
    innerY + 18
  );

  ctx.font = `400 12.5px ${bodyFont}`;
  ctx.fillStyle = semantic.textSecondary;
  drawWrappedText(
    ctx,
    'Surfaces, buttons, and borders adapt smoothly for crisp readability.',
    innerX + 16,
    innerY + 46,
    innerW - 32,
    18,
    2
  );

  // Primary & secondary buttons
  const btnY = innerY + innerH - 46;
  const btnR = Math.min(14, Math.max(3, radii.md));
  fillRoundedRect(ctx, innerX + 16, btnY, 108, 32, btnR, semantic.primary);
  ctx.font = `600 12px ${bodyFont}`;
  ctx.fillStyle = semantic.primaryFg;
  ctx.fillText('Get started', innerX + 34, btnY + 10);

  fillRoundedRect(
    ctx,
    innerX + 134,
    btnY,
    88,
    32,
    btnR,
    semantic.surfaceSubtle,
    semantic.borderStrong,
    1
  );
  ctx.font = `500 12px ${bodyFont}`;
  ctx.fillStyle = semantic.textPrimary;
  ctx.fillText('Details', innerX + 157, btnY + 10);

  // Accent dot
  fillRoundedRect(
    ctx,
    innerX + innerW - 44,
    btnY + 4,
    24,
    24,
    Math.min(12, Math.max(4, radii.sm)),
    semantic.accent
  );
}

export async function renderBrandSheet(
  canvas: HTMLCanvasElement,
  options: BrandSheetOptions
): Promise<void> {
  const { config, system, sheetMode, brandTitle, brandLogo } = options;

  canvas.width = SHEET_WIDTH;
  canvas.height = SHEET_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  try {
    await document.fonts.ready;
  } catch {
    // proceed with available fonts
  }

  const sheet = system.semantic[sheetMode];
  const displayFont = `"${config.displayFont}", "Inter", sans-serif`;
  const bodyFont = `"${config.bodyFont}", "Inter", sans-serif`;
  const monoFont = `"${config.monoFont}", "JetBrains Mono", monospace`;

  const margin = 64;
  const contentW = SHEET_WIDTH - margin * 2; // 1472

  // 1. Poster Background
  ctx.fillStyle = sheet.surfaceCanvas;
  ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);

  // Subtle outer hairline
  ctx.strokeStyle = sheet.borderSubtle;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, SHEET_WIDTH - 40, SHEET_HEIGHT - 40);

  // 2. Header (y: 48..128)
  const logoImg = brandLogo ? await loadImage(brandLogo.url) : null;
  if (logoImg) {
    fillRoundedRect(
      ctx,
      margin,
      50,
      54,
      54,
      12,
      sheet.surfaceCard,
      sheet.borderSubtle,
      1
    );
    const scale = Math.min(40 / logoImg.width, 40 / logoImg.height);
    const dw = logoImg.width * scale;
    const dh = logoImg.height * scale;
    ctx.drawImage(
      logoImg,
      margin + (54 - dw) / 2,
      50 + (54 - dh) / 2,
      dw,
      dh
    );
  } else {
    // 3-step Kroma ramp mark using primary 200 / 400 / 700
    const bars = [
      system.ramps.primary[200].hex,
      system.ramps.primary[400].hex,
      system.ramps.primary[700].hex,
    ];
    bars.forEach((fill, idx) => {
      fillRoundedRect(ctx, margin, 52 + idx * 17, 46, 13, 4, fill);
    });
  }

  ctx.textBaseline = 'top';
  ctx.font = `700 34px ${displayFont}`;
  ctx.fillStyle = sheet.textPrimary;
  ctx.fillText(
    fitText(ctx, brandTitle || config.name, 760),
    margin + 72,
    48
  );

  ctx.font = `500 14px ${bodyFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('Color, Typography & UI Style Sheet', margin + 72, 90);

  // Right header metadata pill
  const metaText = `${config.baseFontSize}px base  ·  ${config.typeRatio}x scale  ·  ${config.radiusBase}px radius`;
  ctx.font = `500 12.5px ${monoFont}`;
  const metaW = ctx.measureText(metaText).width + 28;
  fillRoundedRect(
    ctx,
    SHEET_WIDTH - margin - metaW,
    60,
    metaW,
    34,
    10,
    sheet.surfaceCard,
    sheet.borderSubtle,
    1
  );
  ctx.fillStyle = sheet.textSecondary;
  ctx.fillText(metaText, SHEET_WIDTH - margin - metaW + 14, 71);

  // Divider
  ctx.fillStyle = sheet.borderSubtle;
  ctx.fillRect(margin, 130, contentW, 1);

  // 3. Color Palette Section (y: 150..446)
  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('PRIMARY COLOR SCALE (50 - 950)', margin, 152);

  const gap11 = 10;
  const tileW = (contentW - gap11 * 10) / 11;
  const tileH = 112;
  const primaryY = 176;

  RAMP_STEPS.forEach((step, idx) => {
    const sw = system.ramps.primary[step];
    const tx = margin + idx * (tileW + gap11);
    fillRoundedRect(
      ctx,
      tx,
      primaryY,
      tileW,
      tileH,
      12,
      sw.hex,
      sheet.borderSubtle,
      1
    );

    ctx.font = `700 13px ${monoFont}`;
    ctx.fillStyle = sw.textOnSwatch;
    ctx.fillText(String(step), tx + 12, primaryY + 14);

    ctx.font = `500 12px ${monoFont}`;
    ctx.fillStyle = sw.textOnSwatch;
    ctx.fillText(sw.hex.toUpperCase(), tx + 12, primaryY + tileH - 28);
  });

  // Neutral Scale (Left Half) & Accent + Status (Right Half)
  const midY = 312;
  const leftHalfW = 720;
  const rightHalfX = margin + leftHalfW + 32;
  const rightHalfW = contentW - leftHalfW - 32;

  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('NEUTRAL SURFACE SCALE', margin, midY);

  const neutralGap = 6;
  const neutralTileW = (leftHalfW - neutralGap * 10) / 11;
  RAMP_STEPS.forEach((step, idx) => {
    const sw = system.ramps.neutral[step];
    const nx = margin + idx * (neutralTileW + neutralGap);
    fillRoundedRect(
      ctx,
      nx,
      midY + 24,
      neutralTileW,
      68,
      8,
      sw.hex,
      sheet.borderSubtle,
      1
    );
    ctx.font = `600 10.5px ${monoFont}`;
    ctx.fillStyle = sw.textOnSwatch;
    ctx.fillText(String(step), nx + 8, midY + 34);

    if (step === 50 || step === 200 || step === 500 || step === 800 || step === 950) {
      ctx.font = `500 10px ${monoFont}`;
      ctx.fillStyle = sheet.textMuted;
      ctx.fillText(sw.hex.toUpperCase(), nx, midY + 100);
    }
  });

  // Right Half: Accent + Semantic Status
  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('HARMONIC ACCENT & SEMANTIC STATUS', rightHalfX, midY);

  const accentSteps: RampStep[] = [100, 300, 500, 600, 800];
  const accentStripW = 370;
  const accentGap = 6;
  const accentTileW = (accentStripW - accentGap * 4) / 5;

  accentSteps.forEach((step, idx) => {
    const sw = system.ramps.accent[step];
    const ax = rightHalfX + idx * (accentTileW + accentGap);
    fillRoundedRect(
      ctx,
      ax,
      midY + 24,
      accentTileW,
      68,
      8,
      sw.hex,
      sheet.borderSubtle,
      1
    );
    ctx.font = `600 10.5px ${monoFont}`;
    ctx.fillStyle = sw.textOnSwatch;
    ctx.fillText(String(step), ax + 8, midY + 34);
    ctx.font = `500 9.5px ${monoFont}`;
    ctx.fillText(sw.hex.toUpperCase(), ax + 8, midY + 72);
  });

  const statusX = rightHalfX + accentStripW + 18;
  const statusW = rightHalfW - accentStripW - 18;
  const statuses = [
    { label: 'Success', bg: sheet.successSubtle, fg: sheet.successFg, dot: sheet.success },
    { label: 'Warning', bg: sheet.warningSubtle, fg: sheet.warningFg, dot: sheet.warning },
    { label: 'Danger', bg: sheet.dangerSubtle, fg: sheet.dangerFg, dot: sheet.danger },
  ];
  statuses.forEach((st, idx) => {
    const sy = midY + 24 + idx * 24;
    fillRoundedRect(ctx, statusX, sy, statusW, 20, 6, st.bg);
    fillRoundedRect(ctx, statusX + 8, sy + 6, 8, 8, 4, st.dot);
    ctx.font = `600 10.5px ${bodyFont}`;
    ctx.fillStyle = st.fg;
    ctx.fillText(st.label, statusX + 22, sy + 5);
    ctx.font = `500 10px ${monoFont}`;
    ctx.fillText(st.dot.toUpperCase(), statusX + statusW - 58, sy + 5);
  });

  // 4. Bottom Two-Column Showcase (y: 454..928)
  const bottomY = 456;
  const bottomH = 472;
  const leftColW = 684;
  const rightColX = margin + leftColW + 28;
  const rightColW = contentW - leftColW - 28;

  // Left Column: Typography & Radius Specimen Card
  fillRoundedRect(
    ctx,
    margin,
    bottomY,
    leftColW,
    bottomH,
    16,
    sheet.surfaceCard,
    sheet.borderSubtle,
    1
  );

  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('TYPOGRAPHY & GEOMETRY', margin + 28, bottomY + 24);

  // Big Aa specimen
  ctx.font = `700 84px ${displayFont}`;
  ctx.fillStyle = sheet.primary;
  ctx.fillText('Aa', margin + 28, bottomY + 54);

  const fontInfoX = margin + 178;
  const fontSpecs = [
    ['Display', config.displayFont],
    ['Body', config.bodyFont],
    ['Mono', config.monoFont],
  ];
  fontSpecs.forEach(([role, family], idx) => {
    const fy = bottomY + 60 + idx * 28;
    ctx.font = `500 12px ${monoFont}`;
    ctx.fillStyle = sheet.textMuted;
    ctx.fillText(role, fontInfoX, fy);
    ctx.font = `600 14px ${bodyFont}`;
    ctx.fillStyle = sheet.textPrimary;
    ctx.fillText(fitText(ctx, family, 440), fontInfoX + 76, fy - 1);
  });

  // Specimen Headline & Body Paragraph
  ctx.fillStyle = sheet.borderSubtle;
  ctx.fillRect(margin + 28, bottomY + 166, leftColW - 56, 1);

  ctx.font = `700 28px ${displayFont}`;
  ctx.fillStyle = sheet.textPrimary;
  ctx.fillText(
    fitText(ctx, 'Design systems built to scale.', leftColW - 56),
    margin + 28,
    bottomY + 188
  );

  ctx.font = `400 15px ${bodyFont}`;
  ctx.fillStyle = sheet.textSecondary;
  drawWrappedText(
    ctx,
    'Every color step, surface elevation, and modular font size stays balanced automatically across both light and dark interfaces.',
    margin + 28,
    bottomY + 232,
    leftColW - 56,
    23,
    3
  );

  // Corner Radius Preview Row inside Typography Card
  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('CORNER RADII', margin + 28, bottomY + 324);

  const radEntries = [
    ['sm', system.radii.sm],
    ['md', system.radii.md],
    ['lg', system.radii.lg],
    ['xl', system.radii.xl],
  ] as const;
  const radCardW = (leftColW - 56 - 36) / 4;

  radEntries.forEach(([key, px], idx) => {
    const rx = margin + 28 + idx * (radCardW + 12);
    const ry = bottomY + 348;
    fillRoundedRect(
      ctx,
      rx,
      ry,
      radCardW,
      96,
      12,
      sheet.surfaceSubtle,
      sheet.borderSubtle,
      1
    );
    fillRoundedRect(
      ctx,
      rx + radCardW / 2 - 22,
      ry + 14,
      44,
      44,
      Math.min(22, px),
      sheet.primarySubtle,
      sheet.primary,
      1.75
    );
    ctx.font = `600 11.5px ${monoFont}`;
    ctx.fillStyle = sheet.textPrimary;
    const label = `${key}: ${px}px`;
    const lw = ctx.measureText(label).width;
    ctx.fillText(label, rx + (radCardW - lw) / 2, ry + 70);
  });

  // Right Column: Light & Dark UI Previews + Contrast Audit
  const previewCardH = 266;
  const halfPreviewW = (rightColW - 18) / 2;

  drawMiniUiCard(
    ctx,
    rightColX,
    bottomY,
    halfPreviewW,
    previewCardH,
    'LIGHT MODE PREVIEW',
    system.semantic.light,
    config,
    system.radii
  );

  drawMiniUiCard(
    ctx,
    rightColX + halfPreviewW + 18,
    bottomY,
    halfPreviewW,
    previewCardH,
    'DARK MODE PREVIEW',
    system.semantic.dark,
    config,
    system.radii
  );

  // Contrast Guardrails Card
  const auditY = bottomY + previewCardH + 18;
  const auditH = bottomH - previewCardH - 18;
  fillRoundedRect(
    ctx,
    rightColX,
    auditY,
    rightColW,
    auditH,
    16,
    sheet.surfaceCard,
    sheet.borderSubtle,
    1
  );

  ctx.font = `600 11px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText('CONTRAST & READABILITY', rightColX + 24, auditY + 20);

  const auditItems = [
    {
      label: 'Light Body / Canvas',
      check: system.contrast.light.find((c) => c.id === 'body-canvas')!,
    },
    {
      label: 'Light Primary Button',
      check: system.contrast.light.find((c) => c.id === 'btn-primary')!,
    },
    {
      label: 'Dark Body / Canvas',
      check: system.contrast.dark.find((c) => c.id === 'body-canvas')!,
    },
    {
      label: 'Dark Primary Button',
      check: system.contrast.dark.find((c) => c.id === 'btn-primary')!,
    },
  ];

  const auditGridW = (rightColW - 48 - 16) / 2;
  auditItems.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ax = rightColX + 24 + col * (auditGridW + 16);
    const ay = auditY + 48 + row * 62;

    fillRoundedRect(
      ctx,
      ax,
      ay,
      auditGridW,
      50,
      10,
      sheet.surfaceSubtle,
      sheet.borderSubtle,
      1
    );

    // Mini Aa chip
    fillRoundedRect(
      ctx,
      ax + 10,
      ay + 10,
      30,
      30,
      6,
      item.check.bg,
      sheet.borderStrong,
      1
    );
    ctx.font = `700 12px ${bodyFont}`;
    ctx.fillStyle = item.check.fg;
    ctx.fillText('Aa', ax + 17, ay + 19);

    // Measure badge first so long labels fit cleanly beside plain-English grades
    const pillBg = item.check.passesNormal
      ? sheet.successSubtle
      : sheet.warningSubtle;
    const pillFg = item.check.passesNormal ? sheet.successFg : sheet.warningFg;
    const badge = `${item.check.ratio}:1 · ${item.check.gradeLabel}`;
    ctx.font = `600 10.5px ${monoFont}`;
    const bw = ctx.measureText(badge).width + 16;

    ctx.font = `500 12px ${bodyFont}`;
    ctx.fillStyle = sheet.textPrimary;
    ctx.fillText(fitText(ctx, item.label, auditGridW - bw - 68), ax + 50, ay + 18);

    ctx.font = `600 10.5px ${monoFont}`;
    fillRoundedRect(ctx, ax + auditGridW - bw - 10, ay + 13, bw, 24, 6, pillBg);
    ctx.fillStyle = pillFg;
    ctx.fillText(badge, ax + auditGridW - bw - 2, ay + 20);
  });

  // 5. Footer (y: 952)
  ctx.font = `500 12px ${monoFont}`;
  ctx.fillStyle = sheet.textMuted;
  ctx.fillText(
    `Primary 500: ${system.ramps.primary[500].oklchCss}  ·  Harmony: ${config.harmony}`,
    margin,
    952
  );

  const credit = 'Created with Kroma';
  const cw = ctx.measureText(credit).width;
  ctx.fillText(credit, SHEET_WIDTH - margin - cw, 952);
}

export function canvasToPngBlob(
  canvas: HTMLCanvasElement
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
