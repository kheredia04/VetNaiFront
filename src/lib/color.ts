/**
 * Minimal WCAG 2.x color utilities used to keep white-label brand
 * colors accessible (AA) on interactive surfaces.
 */

function normalizeHex(hex: string): string | null {
  const value = hex.trim();
  const short = /^#([0-9a-f]{3})$/i.exec(value);
  if (short) {
    const [r, g, b] = short[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return /^#[0-9a-f]{6}$/i.test(value) ? value : null;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex) ?? '#000000';
  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
  return `#${[r, g, b]
    .map((value) => clamp(value).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

/** WCAG relative luminance of a #RRGGBB / #RGB color (0 = black, 1 = white). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colors (1..21). */
export function contrastRatio(foreground: string, background: string): number {
  const fg = relativeLuminance(foreground);
  const bg = relativeLuminance(background);
  const [lighter, darker] = fg >= bg ? [fg, bg] : [bg, fg];
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Returns a primary color that reaches `minRatio` contrast against
 * `onColor` (white by default). Accessible colors come back unchanged;
 * lighter ones are darkened in small steps until they pass.
 */
export function ensureAccessiblePrimary(
  color: string,
  onColor = '#ffffff',
  minRatio = 4.5,
): string {
  if (contrastRatio(color, onColor) >= minRatio) {
    return color;
  }

  const normalized = normalizeHex(color);
  if (!normalized) {
    return color;
  }

  let [r, g, b] = hexToRgb(normalized);
  for (let step = 0; step < 40; step += 1) {
    r *= 0.92;
    g *= 0.92;
    b *= 0.92;
    const candidate = rgbToHex(r, g, b);
    if (contrastRatio(candidate, onColor) >= minRatio) {
      return candidate;
    }
  }

  return '#000000';
}
