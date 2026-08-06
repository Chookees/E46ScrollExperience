const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const srgbToLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

/** Relative luminance (WCAG) for sRGB 0–255 channels. */
export function relativeLuminance(r: number, g: number, b: number): number {
  const R = srgbToLinear(r / 255);
  const G = srgbToLinear(g / 255);
  const B = srgbToLinear(b / 255);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function parseRgb(css: string): [number, number, number] | null {
  const m = css.match(/rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)/i);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** Darken a CSS rgb() scene color toward near-black for AA text wash. */
export function darkerSceneDerivative(
  sceneRgb: string,
  mix = 0.28,
): string {
  const parsed = parseRgb(sceneRgb);
  if (!parsed) return 'rgb(8 10 12)';
  const [r, g, b] = parsed;
  const t = clamp(mix);
  const nr = Math.round(r * t + 3 * (1 - t));
  const ng = Math.round(g * t + 6 * (1 - t));
  const nb = Math.round(b * t + 9 * (1 - t));
  return `rgb(${nr} ${ng} ${nb})`;
}

/** True when body text (#f4f7f8) against derivative meets WCAG AA 4.5:1. */
export function meetsBodyAa(sceneRgb: string, textRgb = [244, 247, 248]): boolean {
  const der = darkerSceneDerivative(sceneRgb);
  const bg = parseRgb(der);
  if (!bg) return false;
  const lt = relativeLuminance(textRgb[0], textRgb[1], textRgb[2]);
  const lb = relativeLuminance(bg[0], bg[1], bg[2]);
  return contrastRatio(lt, lb) >= 4.5;
}
