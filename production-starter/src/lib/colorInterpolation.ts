import type { PaintStop } from '../types';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
};

const srgbToLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

const linearToSrgb = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

const rgbToOklab = (rgb: number[]) => {
  const [r, g, b] = rgb.map(srgbToLinear);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l3 = Math.cbrt(l);
  const m3 = Math.cbrt(m);
  const s3 = Math.cbrt(s);
  return [
    0.2104542553 * l3 + 0.793617785 * m3 - 0.0040720468 * s3,
    1.9779984951 * l3 - 2.428592205 * m3 + 0.4505937099 * s3,
    0.0259040371 * l3 + 0.7827717662 * m3 - 0.808675766 * s3,
  ];
};

const oklabToRgb = ([L, a, b]: number[]) => {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map(linearToSrgb)
    .map((v) => Math.round(clamp(v) * 255));
};

/** Desaturate OKLab toward L axis by amount 0..1 */
export function desaturateOklabRgb(rgbCss: string, amount: number): string {
  const m = rgbCss.match(/rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)/i);
  if (!m) return rgbCss;
  const rgb = [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
  const lab = rgbToOklab(rgb);
  const t = clamp(amount);
  lab[1] *= 1 - t;
  lab[2] *= 1 - t;
  const out = oklabToRgb(lab);
  return `rgb(${out.join(' ')})`;
}

export function interpolatePaint(stops: PaintStop[], p: number): string {
  if (!stops.length) return 'rgb(9 10 12)';
  let i = 0;
  while (i < stops.length - 2 && p > stops[i + 1].position) i++;
  const a = stops[i];
  const b = stops[Math.min(stops.length - 1, i + 1)];
  const t = smooth(clamp((p - a.position) / (b.position - a.position || 1)));
  const A = rgbToOklab(hexToRgb(a.hex));
  const B = rgbToOklab(hexToRgb(b.hex));
  const rgb = oklabToRgb(A.map((v, index) => v + (B[index] - v) * t));
  return `rgb(${rgb.join(' ')})`;
}

export function nearestPaint(stops: PaintStop[], p: number): PaintStop {
  return stops.reduce(
    (best, c) => (Math.abs(c.position - p) < Math.abs(best.position - p) ? c : best),
    stops[0],
  );
}

export function paintIndexAndBlend(
  stops: PaintStop[],
  p: number,
): { colorIndex: number; colorBlend: number } {
  if (!stops.length) return { colorIndex: 0, colorBlend: 0 };
  let i = 0;
  while (i < stops.length - 2 && p > stops[i + 1].position) i++;
  const a = stops[i];
  const b = stops[Math.min(stops.length - 1, i + 1)];
  const colorBlend = clamp((p - a.position) / (b.position - a.position || 1));
  return { colorIndex: i, colorBlend };
}

/** Exported for tests — proves OKLab path vs naive sRGB. */
export function interpolatePaintChannelsOklab(
  hexA: string,
  hexB: string,
  t: number,
): [number, number, number] {
  const A = rgbToOklab(hexToRgb(hexA));
  const B = rgbToOklab(hexToRgb(hexB));
  const u = smooth(clamp(t));
  return oklabToRgb(A.map((v, index) => v + (B[index] - v) * u)) as [number, number, number];
}

export function interpolatePaintChannelsSrgb(
  hexA: string,
  hexB: string,
  t: number,
): [number, number, number] {
  const a = hexToRgb(hexA).map((c) => c * 255);
  const b = hexToRgb(hexB).map((c) => c * 255);
  const u = clamp(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u),
  ];
}
