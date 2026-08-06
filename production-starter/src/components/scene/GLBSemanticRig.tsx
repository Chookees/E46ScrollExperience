import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Group, Object3D } from 'three';
import type { QualityTier, SampledScene } from '../../types';

const BODY_NODES = [
  'BODY_SEDAN',
  'BODY_TOURING',
  'BODY_COUPE',
  'BODY_CABRIO',
  'BODY_COMPACT',
  'BODY_M3_COUPE',
  'BODY_M3_CABRIO',
  'BODY_CSL',
] as const;

const BODY_TO_WEIGHT = {
  BODY_SEDAN: 'sedan',
  BODY_TOURING: 'touring',
  BODY_COUPE: 'coupe',
  BODY_CABRIO: 'cabrio',
  BODY_COMPACT: 'compact',
  BODY_M3_COUPE: 'm3_coupe',
  BODY_M3_CABRIO: 'm3_cabrio',
  BODY_CSL: 'csl',
} as const;

function findNode(root: Object3D, name: string): Object3D | null {
  let found: Object3D | null = null;
  root.traverse((o) => {
    if (o.name === name) found = o;
  });
  return found;
}

/**
 * Binds semantic GLB nodes. Missing nodes no-op that channel (never crash).
 */
export function GLBSemanticRig({
  url,
  sample,
  quality,
}: {
  url: string;
  sample: SampledScene;
  quality: QualityTier;
}) {
  const { scene } = useGLTF(url, true, true);
  const root = useRef<Group>(null);
  const nodes = useMemo(() => {
    const hood = findNode(scene, 'HOOD');
    const frontPre = findNode(scene, 'FRONT_PREFACELIFT');
    const frontLift = findNode(scene, 'FRONT_FACELIFT');
    const bodies = Object.fromEntries(
      BODY_NODES.map((n) => [n, findNode(scene, n)]),
    ) as Record<(typeof BODY_NODES)[number], Object3D | null>;
    const engines = {
      '4cyl': findNode(scene, 'ENGINE_4CYL'),
      i6: findNode(scene, 'ENGINE_6CYL'),
      diesel: findNode(scene, 'ENGINE_DIESEL'),
      s54: findNode(scene, 'ENGINE_S54'),
    };
    return { hood, frontPre, frontLift, bodies, engines };
  }, [scene]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      for (const n of BODY_NODES) {
        if (!nodes.bodies[n]) console.warn(`[GLBSemanticRig] missing node ${n}`);
      }
      if (!nodes.hood) console.warn('[GLBSemanticRig] missing HOOD');
    }
  }, [nodes]);

  useFrame(() => {
    for (const n of BODY_NODES) {
      const obj = nodes.bodies[n];
      if (!obj) continue;
      const key = BODY_TO_WEIGHT[n];
      const w = sample.modelWeights[key];
      obj.visible = w > 0.02;
    }
    if (nodes.hood) {
      nodes.hood.rotation.x = -sample.hoodOpen * 0.85;
    }
    if (nodes.frontPre) {
      nodes.frontPre.visible = sample.faceliftBlend < 0.98;
      nodes.frontPre.traverse((o) => {
        const m = o as { material?: { opacity?: number; transparent?: boolean } | Array<{ opacity?: number; transparent?: boolean }> };
        const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
        for (const mat of mats) {
          if (mat && 'opacity' in mat) {
            mat.transparent = true;
            mat.opacity = 1 - sample.faceliftBlend;
          }
        }
      });
    }
    if (nodes.frontLift) {
      nodes.frontLift.visible = sample.faceliftBlend > 0.02;
      nodes.frontLift.traverse((o) => {
        const m = o as { material?: { opacity?: number; transparent?: boolean } | Array<{ opacity?: number; transparent?: boolean }> };
        const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
        for (const mat of mats) {
          if (mat && 'opacity' in mat) {
            mat.transparent = true;
            mat.opacity = sample.faceliftBlend;
          }
        }
      });
    }
    for (const [key, obj] of Object.entries(nodes.engines)) {
      if (!obj) continue;
      obj.visible = sample.hoodOpen >= 0.2 && sample.engineGroup === key;
    }
    void quality;
  });

  return (
    <group ref={root}>
      <primitive object={scene} />
    </group>
  );
}
