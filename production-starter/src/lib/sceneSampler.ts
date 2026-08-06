import { sectionAt, sectionLocalT, sectionMidpoint, clamp01 } from '../data/sectionRanges';
import { sampleCameraPath, compactCameraBias, lerp } from './cameraPath';
import type {
  BodyVariantId,
  EngineGroup,
  SampledScene,
  SceneId,
  Vec3,
} from '../types';

export const BODY_VARIANTS: readonly BodyVariantId[] = [
  'sedan',
  'touring',
  'coupe',
  'cabrio',
  'compact',
  'm3_coupe',
  'm3_cabrio',
  'csl',
] as const;

const zeroWeights = (): Record<BodyVariantId, number> =>
  Object.fromEntries(BODY_VARIANTS.map((id) => [id, 0])) as Record<BodyVariantId, number>;

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function setExclusive(
  weights: Record<BodyVariantId, number>,
  a: BodyVariantId,
  b: BodyVariantId,
  tToB: number,
): void {
  const t = smoothstep(tToB);
  weights[a] = 1 - t;
  weights[b] = t;
}

/**
 * Continuous body-weight trajectory across full p∈[0,1] (F-QA-001 / AC-SCENE-01).
 * Crossfades eight variants in models; transitions at section edges; never hard-cuts.
 */
export function modelWeightsAt(p: number): Record<BodyVariantId, number> {
  const weights = zeroWeights();
  const t = clamp01(p);

  // Hero: sedan hold
  if (t < 0.12) {
    weights.sedan = 1;
    return weights;
  }

  // Models 0.12–0.30: crossfade eight variants (ends on CSL)
  if (t < 0.3) {
    const local = (t - 0.12) / 0.18;
    const n = BODY_VARIANTS.length;
    const scaled = local * (n - 1);
    const i = Math.min(n - 2, Math.floor(scaled));
    const blend = smoothstep(scaled - i);
    weights[BODY_VARIANTS[i]] = 1 - blend;
    weights[BODY_VARIANTS[i + 1]] = blend;
    return weights;
  }

  // Engines entry: CSL → Coupé over ~0.03, then hold Coupé through facelift
  if (t < 0.33) {
    setExclusive(weights, 'csl', 'coupe', (t - 0.3) / 0.03);
    return weights;
  }
  if (t < 0.61) {
    weights.coupe = 1;
    return weights;
  }

  // Performance: Coupé → M3 Coupé → CSL
  if (t < 0.64) {
    setExclusive(weights, 'coupe', 'm3_coupe', (t - 0.61) / 0.03);
    return weights;
  }
  if (t < 0.75) {
    const local = (t - 0.64) / 0.11;
    if (local < 0.55) {
      setExclusive(weights, 'm3_coupe', 'csl', local / 0.55);
    } else {
      weights.csl = 1;
    }
    return weights;
  }

  // Colors entry: CSL → Coupé, then hold
  if (t < 0.78) {
    setExclusive(weights, 'csl', 'coupe', (t - 0.75) / 0.03);
    return weights;
  }
  if (t < 0.93) {
    weights.coupe = 1;
    return weights;
  }

  // Legacy: celebrate family — soft blend from coupe-dominant (continuous entry)
  const legacyT = (t - 0.93) / 0.07;
  weights.sedan = lerp(0.15, 0.5, legacyT);
  weights.touring = lerp(0.1, 0.2, legacyT);
  weights.coupe = lerp(0.75, 0.15, legacyT);
  weights.m3_coupe = lerp(0.0, 0.15, legacyT);
  const sum = BODY_VARIANTS.reduce((s, id) => s + weights[id], 0) || 1;
  for (const id of BODY_VARIANTS) weights[id] /= sum;
  return weights;
}

/**
 * Hood opens in engines ~0.34–0.42; holds open through facelift/performance/colors;
 * smooth-closes in legacy (F-QA-002 / R-SCENE-07). Never step-functions at 0.47.
 */
export function hoodOpenAt(p: number): number {
  const t = clamp01(p);
  if (t < 0.34) return 0;
  if (t < 0.42) return smoothstep((t - 0.34) / 0.08);
  if (t < 0.93) return 1;
  return 1 - smoothstep((t - 0.93) / 0.07);
}

/** Facelift blend — starts late in engines so VFL→FL arrives earlier in the chapter. */
export function faceliftBlendAt(p: number): number {
  // 0.44 → 0.54 (was full facelift window 0.47–0.61)
  if (p < 0.44) return 0;
  if (p < 0.54) return smoothstep((p - 0.44) / 0.1);
  return 1;
}

export function engineGroupAt(p: number): EngineGroup {
  if (sectionAt(p) !== 'engines') return null;
  const local = sectionLocalT(p, 'engines');
  if (local < 0.25) return '4cyl';
  if (local < 0.5) return 'i6';
  if (local < 0.75) return 'diesel';
  return 's54';
}

/** Engine bay light rises after ≥20% hood travel (AC-SCENE-02). */
export function engineLightAt(hoodOpen: number): number {
  if (hoodOpen < 0.2) return 0;
  return smoothstep((hoodOpen - 0.2) / 0.8);
}

export function roofOpenAt(weights: Record<BodyVariantId, number>): number {
  // Authored open state for convertible bodies — not scale-to-zero
  return clamp01(weights.cabrio * 0.85 + weights.m3_cabrio * 0.9);
}

/**
 * Authored convertible roof proxy: rotate/translate to open/stow.
 * Scale stays at rest pose (F-QA-004 / R-SCENE-02) — never scale-to-zero.
 */
export function roofProxyTransformAt(roofOpen: number): {
  scale: Vec3;
  rotationX: number;
  position: Vec3;
  visible: boolean;
} {
  const o = clamp01(roofOpen);
  const k = smoothstep(o);
  return {
    scale: { x: 1, y: 1, z: 1 },
    rotationX: -k * 1.2,
    position: {
      x: -0.2,
      y: 0.75 - k * 0.42,
      z: -k * 0.55,
    },
    visible: o > 0.05,
  };
}

export interface SamplerOptions {
  reducedMotion?: boolean;
  /** Override progress used for static RM poses (section midpoint). */
  forceProgress?: number;
}

/**
 * Pure scene sampler: all scene-driving values are functions of p (AC-TL-01).
 * When reducedMotion, sample section midpoint static pose.
 */
export function sampleScene(p: number, options: SamplerOptions = {}): SampledScene {
  const section = sectionAt(p);
  let sampleP = clamp01(p);
  if (options.reducedMotion) {
    sampleP = options.forceProgress ?? sectionMidpoint(section);
  }
  const modelWeights = modelWeightsAt(sampleP);
  const hoodOpen = options.reducedMotion ? 0 : hoodOpenAt(sampleP);
  const faceliftBlend = options.reducedMotion ? 0 : faceliftBlendAt(sampleP);
  const engineGroup = engineGroupAt(sampleP);
  const engineLight = engineLightAt(hoodOpen);
  const roofOpen = roofOpenAt(modelWeights);
  const camera = sampleCameraPath(sampleP);
  const compactBias = modelWeights.compact;
  const bias = compactCameraBias(compactBias);
  camera.position = {
    x: camera.position.x + bias.x,
    y: camera.position.y + bias.y,
    z: camera.position.z + bias.z,
  };

  const sampleSection = sectionAt(sampleP);
  let bgDesaturate = 0;
  if (sampleSection === 'engines') bgDesaturate = 0.22 * sectionLocalT(sampleP, 'engines');
  if (sampleSection === 'legacy') bgDesaturate = 0.35 + 0.25 * sectionLocalT(sampleP, 'legacy');

  let envIntensity = 1;
  if (sampleSection === 'engines') envIntensity = 0.75;
  if (sampleSection === 'performance') envIntensity = 1.1;
  if (sampleSection === 'colors') envIntensity = 1.2;
  if (sampleSection === 'legacy') envIntensity = 0.7;

  const rimBoost = sampleSection === 'colors' ? 1.35 : sampleSection === 'performance' ? 1.15 : 1;

  return {
    progress: sampleP,
    section,
    localT: sectionLocalT(p, section),
    modelWeights,
    hoodOpen,
    faceliftBlend,
    engineGroup,
    engineLight,
    roofOpen,
    paintProgress: clamp01(p),
    bgDesaturate,
    camera,
    envIntensity,
    compactBias,
    rimBoost,
  };
}

export function activeBody(weights: Record<BodyVariantId, number>): BodyVariantId {
  let best: BodyVariantId = 'sedan';
  let max = -1;
  for (const id of BODY_VARIANTS) {
    if (weights[id] > max) {
      max = weights[id];
      best = id;
    }
  }
  return best;
}

export function sampleSectionStatic(id: SceneId): SampledScene {
  return sampleScene(sectionMidpoint(id), { reducedMotion: true, forceProgress: sectionMidpoint(id) });
}
