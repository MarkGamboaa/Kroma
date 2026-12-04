import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  ArrowLeftRight,
  ImagePlus,
  Pipette,
  RefreshCw,
} from 'lucide-react';
import {
  extractPaletteFromFile,
  rgbToExtractedSwatch,
  type ExtractedSwatch,
  type ImageExtractionResult,
} from '../lib/imageExtract';
import { DEFAULT_BRAND_NAME, useTokenStore } from '../store/useTokenStore';

type AssignRole = 'primary' | 'accent';

export function ImagePaletteExtractor() {
  const { config, brandName, updateConfig, setBrandName, setBrandLogo } =
    useTokenStore();

  const [dragActive, setDragActive] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ImageExtractionResult | null>(null);
  const [assignRole, setAssignRole] = useState<AssignRole>('primary');
  const [primaryIdx, setPrimaryIdx] = useState<number | null>(0);
  const [accentIdx, setAccentIdx] = useState<number | null>(1);
  const [showLogoInPreview, setShowLogoInPreview] = useState(true);
  const [sampledHex, setSampledHex] = useState<string | null>(null);
  const [pickedPoint, setPickedPoint] = useState<{
    xPct: number;
    yPct: number;
    hex: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the uploaded preview image onto the interactive Eyedropper canvas
  useEffect(() => {
    if (!extracted || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth || 160;
      canvas.height = img.naturalHeight || 160;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = extracted.previewUrl;
  }, [extracted]);

  const applySwatchToRole = (swatch: ExtractedSwatch, role: AssignRole) => {
    if (role === 'primary') {
      updateConfig({
        primaryHue: swatch.hue,
        primaryChroma: swatch.chroma,
      });
    } else {
      updateConfig({
        harmony: 'custom',
        customAccentHue: swatch.hue,
      });
    }
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setExtracting(true);
    setExtractError(null);
    try {
      const result = await extractPaletteFromFile(file);
      setExtracted(result);
      setPickedPoint(null);
      setSampledHex(null);
      setAssignRole('primary');
      setShowLogoInPreview(true);

      const primary = result.swatches[0];
      const secondaryIdx =
        result.suggestedAccentHue !== undefined
          ? result.swatches.findIndex(
              (s) => s.hue === result.suggestedAccentHue
            )
          : -1;

      setPrimaryIdx(primary ? 0 : null);
      setAccentIdx(secondaryIdx >= 0 ? secondaryIdx : null);

      if (primary) {
        updateConfig({
          name: result.brandLabel,
          primaryHue: primary.hue,
          primaryChroma: primary.chroma,
          neutralTint: result.suggestedNeutralTint,
          ...(result.suggestedAccentHue !== undefined
            ? {
                harmony: 'custom' as const,
                customAccentHue: result.suggestedAccentHue,
              }
            : {}),
        });
      }

      setBrandLogo({
        url: result.previewUrl,
        name: result.brandLabel,
      });

      if (
        result.brandLabel !== 'Your Brand' &&
        (!brandName.trim() || brandName === DEFAULT_BRAND_NAME)
      ) {
        setBrandName(result.brandLabel);
      }
    } catch (err) {
      setExtractError(
        err instanceof Error ? err.message : 'Failed to read colors from image.'
      );
    } finally {
      setExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    void handleImageFile(file);
  };

  const handleCanvasPick = (e: ReactMouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const yRatio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    const px = Math.min(canvas.width - 1, Math.floor(xRatio * canvas.width));
    const py = Math.min(canvas.height - 1, Math.floor(yRatio * canvas.height));

    const pixel = ctx.getImageData(px, py, 1, 1).data;
    if (pixel[3] < 30) return; // ignore transparent background

    const swatch = rgbToExtractedSwatch(pixel[0], pixel[1], pixel[2]);
    setPickedPoint({
      xPct: xRatio * 100,
      yPct: yRatio * 100,
      hex: swatch.hex,
    });
    setSampledHex(swatch.hex);

    if (assignRole === 'primary') {
      setPrimaryIdx(null);
    } else {
      setAccentIdx(null);
    }
    applySwatchToRole(swatch, assignRole);
  };

  const handleSwapRoles = () => {
    const nextPrimaryHue = config.customAccentHue;
    const nextAccentHue = config.primaryHue;
    const prevPrimary = primaryIdx;
    setPrimaryIdx(accentIdx);
    setAccentIdx(prevPrimary);
    setSampledHex(null);
    updateConfig({
      harmony: 'custom',
      primaryHue: nextPrimaryHue,
      customAccentHue: nextAccentHue,
    });
  };

  const handleToggleLogoPreview = (checked: boolean) => {
    setShowLogoInPreview(checked);
    if (!extracted) return;
    setBrandLogo(
      checked ? { url: extracted.previewUrl, name: extracted.brandLabel } : null
    );
  };

  const handleClear = () => {
    setExtracted(null);
    setExtractError(null);
    setPickedPoint(null);
    setSampledHex(null);
    setPrimaryIdx(0);
    setAccentIdx(1);
    setBrandLogo(null);
  };

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
          <ImagePlus className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
          Extract from Image
        </h2>
        {extracted && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[10px] text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear extracted image"
              className="text-[10px] text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleImageFile(e.target.files?.[0])}
        className="hidden"
        aria-label="Upload logo or image to extract colors"
      />

      {!extracted ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed px-3 py-2.5 flex items-center gap-2.5 transition-colors cursor-pointer ${
            dragActive
              ? 'border-stone-500 dark:border-zinc-400 bg-stone-100 dark:bg-zinc-900'
              : 'border-stone-300 dark:border-zinc-800 bg-stone-50/50 dark:bg-zinc-900/30 hover:border-stone-400 dark:hover:border-zinc-700'
          }`}
        >
          <div className="w-8 h-8 rounded-md bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
            <ImagePlus className="w-4 h-4 text-stone-500 dark:text-zinc-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-stone-800 dark:text-zinc-200 truncate">
              {extracting ? 'Reading colors...' : 'Drop a logo or image'}
            </div>
            <div className="text-[10px] text-stone-500 dark:text-zinc-500 truncate">
              PNG, JPG, SVG, WebP
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border p-2.5 space-y-2.5 transition-colors ${
            dragActive
              ? 'border-stone-500 dark:border-zinc-400 bg-stone-100 dark:bg-zinc-900'
              : 'border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/40'
          }`}
        >
          {/* Interactive Click-to-Pick Eyedropper Canvas */}
          <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2 flex items-center justify-center overflow-hidden">
            <div className="relative inline-block max-w-full">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasPick}
                title={`Click anywhere to pick ${assignRole} color`}
                className="max-w-full max-h-28 w-auto h-auto block cursor-crosshair rounded-xs"
              />
              {pickedPoint && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/40"
                  style={{
                    left: `${pickedPoint.xPct}%`,
                    top: `${pickedPoint.yPct}%`,
                    backgroundColor: pickedPoint.hex,
                  }}
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] text-stone-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 truncate">
              <Pipette className="w-3 h-3 shrink-0" />
              <span>Click image to pick {assignRole}</span>
            </span>
            {sampledHex && (
              <span className="font-mono text-stone-700 dark:text-zinc-200 shrink-0">
                {sampledHex}
              </span>
            )}
          </div>

          {/* Assign Role Switcher + Swap */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center bg-stone-200/70 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-md p-0.5 flex-1">
              {(['primary', 'accent'] as const).map((role) => {
                const active = assignRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setAssignRole(role)}
                    aria-pressed={active}
                    className={`flex-1 py-1 text-[10px] font-medium capitalize rounded-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSwapRoles}
              title="Swap Primary and Accent colors"
              aria-label="Swap Primary and Accent colors"
              className="px-2 py-1 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-300 hover:text-stone-950 dark:hover:text-white text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3" />
              <span>Swap</span>
            </button>
          </div>

          {/* Labeled Extracted Swatches */}
          {extracted.swatches.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              {extracted.swatches.map((sw, idx) => {
                const isPrimary = idx === primaryIdx;
                const isAccent = idx === accentIdx;
                const roleTag = isPrimary
                  ? 'Primary'
                  : isAccent
                    ? 'Accent'
                    : null;

                return (
                  <button
                    key={`${sw.hex}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (assignRole === 'primary') {
                        setPrimaryIdx(idx);
                      } else {
                        setAccentIdx(idx);
                      }
                      setSampledHex(null);
                      applySwatchToRole(sw, assignRole);
                    }}
                    title={`Set ${sw.hex} as ${assignRole}`}
                    className={`color-swatch px-2 py-1.5 rounded-lg border text-left flex items-center justify-between gap-1.5 transition-transform cursor-pointer ${
                      isPrimary || isAccent
                        ? 'ring-1.5 ring-stone-900 dark:ring-zinc-100 border-transparent'
                        : 'border-black/10 dark:border-white/10 hover:-translate-y-0.5'
                    }`}
                    style={{
                      backgroundColor: sw.hex,
                      color: sw.textOnSwatch,
                    }}
                  >
                    <span className="text-[10px] font-mono font-medium truncate">
                      {sw.hex}
                    </span>
                    {roleTag && (
                      <span className="text-[9px] font-semibold uppercase tracking-wide px-1 py-0.5 rounded-xs bg-black/20 text-white shrink-0">
                        {roleTag}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Live Logo in Preview Toggle */}
          <label className="flex items-center gap-2 pt-0.5 text-[11px] text-stone-700 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showLogoInPreview}
              onChange={(e) => handleToggleLogoPreview(e.target.checked)}
              className="w-3.5 h-3.5 accent-stone-900 dark:accent-zinc-100 cursor-pointer"
            />
            <span>Show logo in preview</span>
          </label>
        </div>
      )}

      {extractError && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400">
          {extractError}
        </p>
      )}
    </section>
  );
}
