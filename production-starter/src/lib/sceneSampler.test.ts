import { describe, expect, it } from 'vitest';
import {
  BODY_VARIANTS,
  engineLightAt,
  faceliftBlendAt,
  hoodOpenAt,
  modelWeightsAt,
  roofProxyTransformAt,
  sampleScene,
} from './sceneSampler';
import { sectionAt } from '../data/sectionRanges';
import type { BodyVariantId } from '../types';

function weightL1(
  a: Record<BodyVariantId, number>,
  b: Record<BodyVariantId, number>,
): number {
  return BODY_VARIANTS.reduce((s, id) => s + Math.abs(a[id] - b[id]), 0);
}

describe('sceneSampler', () => {
  it('is a pure function of p — scrubbing reverse keeps continuous sections', () => {
    const forward = [0, 0.2, 0.4, 0.55, 0.7, 0.85, 1].map((p) => sampleScene(p).section);
    const reverse = [1, 0.85, 0.7, 0.55, 0.4, 0.2, 0].map((p) => sampleScene(p).section);
    expect(forward).toEqual([...reverse].reverse());
  });

  it('crossfades eight model variants without hard cuts', () => {
    const seen = new Set<string>();
    for (let i = 0; i <= 40; i++) {
      const p = 0.12 + (0.18 * i) / 40;
      const w = modelWeightsAt(p);
      const sum = BODY_VARIANTS.reduce((s, id) => s + w[id], 0);
      expect(sum).toBeCloseTo(1, 5);
      const active = BODY_VARIANTS.filter((id) => w[id] > 0.05);
      expect(active.length).toBeLessThanOrEqual(2);
      active.forEach((id) => seen.add(id));
    }
    expect(seen.size).toBe(8);
  });

  // F-QA-001: no hard body teleports at section boundaries
  it('keeps continuous model weights across section edges (no hard cuts)', () => {
    const edges = [0.3, 0.61, 0.75];
    for (const edge of edges) {
      const before = modelWeightsAt(edge - 0.001);
      const after = modelWeightsAt(edge);
      const l1 = weightL1(before, after);
      expect(l1, `weight L1@${edge}`).toBeLessThan(0.15);
    }
    // Dense scrub: consecutive samples stay continuous (hard cuts ≈ L1 2)
    for (let i = 1; i <= 200; i++) {
      const p0 = (i - 1) / 200;
      const p1 = i / 200;
      expect(weightL1(modelWeightsAt(p0), modelWeightsAt(p1))).toBeLessThan(0.75);
    }
  });

  it('opens hood about engines hinge and lights after 20% travel', () => {
    expect(hoodOpenAt(0.32)).toBe(0);
    expect(hoodOpenAt(0.38)).toBeGreaterThan(0.2);
    expect(hoodOpenAt(0.42)).toBe(1);
    expect(engineLightAt(0.1)).toBe(0);
    expect(engineLightAt(0.2)).toBe(0);
    expect(engineLightAt(0.6)).toBeGreaterThan(0.3);
  });

  // F-QA-002: hood must not snap closed at engines→facelift; close in legacy
  it('holds hood open past engines and closes smoothly in legacy', () => {
    expect(Math.abs(hoodOpenAt(0.469) - hoodOpenAt(0.47))).toBeLessThan(0.15);
    expect(hoodOpenAt(0.5)).toBeGreaterThan(0.85);
    expect(hoodOpenAt(0.7)).toBeGreaterThan(0.85);
    expect(hoodOpenAt(0.85)).toBeGreaterThan(0.85);
    expect(hoodOpenAt(0.93)).toBeGreaterThan(0.85);
    expect(hoodOpenAt(1)).toBeLessThan(0.05);
    for (let i = 1; i <= 100; i++) {
      const p0 = 0.4 + (0.6 * (i - 1)) / 100;
      const p1 = 0.4 + (0.6 * i) / 100;
      expect(Math.abs(hoodOpenAt(p0) - hoodOpenAt(p1))).toBeLessThan(0.15);
    }
  });

  it('facelift blend starts late in engines and completes early in facelift', () => {
    expect(faceliftBlendAt(0.43)).toBe(0);
    expect(faceliftBlendAt(0.49)).toBeGreaterThan(0.3);
    expect(faceliftBlendAt(0.54)).toBe(1);
    expect(faceliftBlendAt(0.61)).toBe(1);
  });

  it('reduced motion uses static section midpoint', () => {
    const a = sampleScene(0.31, { reducedMotion: true });
    const b = sampleScene(0.45, { reducedMotion: true });
    expect(sectionAt(0.31)).toBe('engines');
    expect(sectionAt(0.45)).toBe('engines');
    expect(a.progress).toBeCloseTo(b.progress, 5);
    expect(a.hoodOpen).toBe(0);
    expect(a.camera.position.x).toBeCloseTo(b.camera.position.x, 5);
  });

  // F-QA-004: convertible roof uses authored open/closed, not scale-to-zero
  it('roof proxy keeps authored rest scale (no scale-to-zero)', () => {
    for (const open of [0, 0.25, 0.5, 0.85, 1]) {
      const t = roofProxyTransformAt(open);
      expect(t.scale.x).toBeCloseTo(1, 5);
      expect(t.scale.y).toBeCloseTo(1, 5);
      expect(t.scale.z).toBeCloseTo(1, 5);
      expect(t.scale.y).toBeGreaterThanOrEqual(0.99);
    }
    const closed = roofProxyTransformAt(0);
    const opened = roofProxyTransformAt(1);
    expect(Math.abs(opened.rotationX - closed.rotationX)).toBeGreaterThan(0.2);
  });
});
