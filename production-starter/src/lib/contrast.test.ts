import { describe, expect, it } from 'vitest';
import { contrastRatio, darkerSceneDerivative, meetsBodyAa, relativeLuminance } from './contrast';

describe('contrast', () => {
  it('computes WCAG contrast for light text on dark wash', () => {
    const lt = relativeLuminance(244, 247, 248);
    const lb = relativeLuminance(8, 10, 12);
    expect(contrastRatio(lt, lb)).toBeGreaterThan(4.5);
  });

  it('darkerSceneDerivative helps AA on bright paints', () => {
    const bright = 'rgb(216 190 60)';
    expect(meetsBodyAa(bright)).toBe(true);
    expect(darkerSceneDerivative(bright)).toMatch(/^rgb\(/);
  });
});
