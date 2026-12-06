// Pure, Node-safe Color Wheel, Harmony & Luminance helpers for Sketchcraft Studio.

export type HarmonyMode =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split_comp'
  | 'monochrome';

export const HARMONY_LABELS: Record<HarmonyMode, string> = {
  complementary: 'Komplementär',
  analogous: 'Analog',
  triadic: 'Triade (Dreiklang)',
  split_comp: 'Split-Komplementär',
  monochrome: 'Monochrom (Tonwerte)',
};

const normHue = (h: number): number => ((Math.round(h) % 360) + 360) % 360;

export function hslToHex(h: number, s: number, l: number): string {
  const hue = normHue(h);
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/** Perceptual relative luminance (0 = pure black, 1 = pure white) for checking tonal values. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export type PaletteSwatch = {
  hex: string;
  label: string;
  valuePct: number;
};

export function computeHarmonyPalette(
  baseHue: number,
  sat: number,
  light: number,
  mode: HarmonyMode,
): PaletteSwatch[] {
  const mk = (h: number, s: number, l: number, label: string): PaletteSwatch => {
    const hex = hslToHex(h, s, l);
    return { hex, label, valuePct: Math.round(relativeLuminance(hex) * 100) };
  };

  if (mode === 'complementary') {
    return [
      mk(baseHue, sat, Math.min(82, light + 16), 'Licht'),
      mk(baseHue, sat, light, 'Hauptton'),
      mk(baseHue, sat, Math.max(18, light - 18), 'Schatten'),
      mk(baseHue + 180, sat, light, 'Gegenfarbe'),
      mk(baseHue + 180, Math.max(25, sat - 20), Math.max(20, light - 15), 'Akzent'),
    ];
  }
  if (mode === 'analogous') {
    return [
      mk(baseHue - 36, sat, light, '−36°'),
      mk(baseHue - 18, sat, light, '−18°'),
      mk(baseHue, sat, light, 'Basis'),
      mk(baseHue + 18, sat, light, '+18°'),
      mk(baseHue + 36, sat, light, '+36°'),
    ];
  }
  if (mode === 'triadic') {
    return [
      mk(baseHue, sat, light, 'Basis'),
      mk(baseHue + 120, sat, light, 'Triade 1'),
      mk(baseHue + 240, sat, light, 'Triade 2'),
      mk(baseHue, Math.max(15, sat - 30), Math.max(18, light - 22), 'Tiefe'),
      mk(baseHue + 120, Math.max(20, sat - 20), Math.min(88, light + 20), 'Highlight'),
    ];
  }
  if (mode === 'split_comp') {
    return [
      mk(baseHue, sat, light, 'Basis'),
      mk(baseHue + 150, sat, light, 'Split 1'),
      mk(baseHue + 210, sat, light, 'Split 2'),
      mk(baseHue, sat, Math.max(16, light - 22), 'Kernschatten'),
      mk(baseHue, Math.max(10, sat - 25), 90, 'Glanz'),
    ];
  }
  return [
    mk(baseHue, sat, 86, 'Highlight'),
    mk(baseHue, sat, 68, 'Halbton hell'),
    mk(baseHue, sat, light, 'Mittelton'),
    mk(baseHue, sat, 32, 'Schatten'),
    mk(baseHue, Math.min(100, sat + 8), 16, 'Tiefe'),
  ];
}
