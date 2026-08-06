import { describe, expect, it } from 'vitest';
import {
  interpolatePaint,
  interpolatePaintChannelsOklab,
  interpolatePaintChannelsSrgb,
  nearestPaint,
} from './colorInterpolation';
import { colors } from '../data/colors';

describe('colorInterpolation OKLab', () => {
  it('returns continuous rgb strings across the path', () => {
    const a = interpolatePaint(colors, 0);
    const b = interpolatePaint(colors, 0.5);
    const c = interpolatePaint(colors, 1);
    expect(a).toMatch(/^rgb\(/);
    expect(b).toMatch(/^rgb\(/);
    expect(c).toMatch(/^rgb\(/);
  });

  it('differs from naive sRGB lerp mid-blend (R-REJ-04)', () => {
    const oklab = interpolatePaintChannelsOklab('#B52A2F', '#2868A0', 0.5);
    const srgb = interpolatePaintChannelsSrgb('#B52A2F', '#2868A0', 0.5);
    const delta =
      Math.abs(oklab[0] - srgb[0]) +
      Math.abs(oklab[1] - srgb[1]) +
      Math.abs(oklab[2] - srgb[2]);
    expect(delta).toBeGreaterThan(5);
  });

  it('nearest paint tracks discrete stops', () => {
    expect(nearestPaint(colors, 0).id).toBe('black-ii');
    expect(nearestPaint(colors, 0.5).id).toBe('estoril-blue');
  });
});
