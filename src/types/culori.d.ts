declare module 'culori' {
  export interface Oklch {
    mode: 'oklch';
    l: number;
    c: number;
    h?: number;
    alpha?: number;
  }

  export interface Color {
    mode: string;
    [key: string]: unknown;
  }

  export function clampChroma(
    color: Oklch | Color | string,
    mode?: 'oklch' | 'lch',
    gamut?: 'rgb' | 'p3' | 'rec2020'
  ): Oklch;

  export function converter(
    targetMode: 'oklch'
  ): (color: Color | string) => Oklch | undefined;

  export function formatHex(color: Color | Oklch | string): string | undefined;
  export function parse(color: string): Color | undefined;
  export function wcagContrast(
    a: Color | Oklch | string,
    b: Color | Oklch | string
  ): number;
}
