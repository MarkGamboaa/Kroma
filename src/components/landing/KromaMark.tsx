interface KromaMarkProps {
  hue: number;
  chroma?: number;
  className?: string;
}

export function KromaMark({
  hue,
  chroma = 0.18,
  className = 'w-6 h-6',
}: KromaMarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {[86, 68, 48].map((l, i) => (
        <rect
          key={l}
          x="2"
          y={2 + i * 7.33}
          width="20"
          height="6"
          rx="2"
          fill={`oklch(${l}% ${(chroma * (i === 0 ? 0.5 : 1)).toFixed(3)} ${hue})`}
        />
      ))}
    </svg>
  );
}
