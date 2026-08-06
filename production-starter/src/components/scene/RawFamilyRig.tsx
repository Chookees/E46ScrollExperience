import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Box3, Vector3, type Group, type Mesh, type Object3D } from 'three';
import { BODY_VARIANTS } from '../../lib/sceneSampler';
import type { QualityTier, SampledScene } from '../../types';

/** World-space length matching authored camera distance (~FOV 31, eye ~7–9). */
const TARGET_LENGTH = 7.2;
const FLOOR_Y = -1.35;

type VariantFit = {
  root: Object3D;
  center: Vector3;
  minY: number;
  length: number;
};

function countMeshes(root: Object3D): number {
  let n = 0;
  root.traverse((o) => {
    if ((o as Mesh).isMesh) n += 1;
  });
  return n;
}

/** Largest sibling pack of substantial mesh groups ≈ Sketchfab multi-body dump. */
function findVariantRoots(root: Object3D): Object3D[] {
  let bestParent: Object3D | null = null;
  let bestScore = 0;

  root.traverse((o) => {
    if (o.children.length < 6) return;
    let substantial = 0;
    for (const child of o.children) {
      if (countMeshes(child) >= 20) substantial += 1;
    }
    if (substantial > bestScore) {
      bestScore = substantial;
      bestParent = o;
    }
  });

  if (!bestParent || bestScore < 2) return [];
  const parent: Object3D = bestParent;
  return parent.children.filter((c: Object3D) => countMeshes(c) >= 20);
}

function measureVariant(root: Object3D): VariantFit {
  const box = new Box3().setFromObject(root);
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);
  return {
    root,
    center,
    minY: box.min.y,
    length: Math.max(size.x, size.z, 1e-3),
  };
}

function mapBodyIndexToVariant(bodyIndex: number, variantCount: number): number {
  if (variantCount <= 1) return 0;
  const maxBody = BODY_VARIANTS.length - 1;
  return Math.min(
    variantCount - 1,
    Math.round((bodyIndex / maxBody) * (variantCount - 1)),
  );
}

/**
 * Unprepared Sketchfab-style family GLB: camera-driven only.
 * Scales from a *single* body group (not the whole family AABB — that made cars microscopic).
 */
export function RawFamilyRig({
  url,
  sample,
  quality,
}: {
  url: string;
  sample: SampledScene;
  quality: QualityTier;
}) {
  const { scene } = useGLTF(url);
  const wrap = useRef<Group>(null);
  const scaleRef = useRef(1);
  const fitsRef = useRef<VariantFit[]>([]);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const variants = useMemo(() => findVariantRoots(cloned), [cloned]);

  useLayoutEffect(() => {
    if (!wrap.current) return;

    wrap.current.scale.set(1, 1, 1);
    wrap.current.position.set(0, 0, 0);
    wrap.current.updateMatrixWorld(true);

    const roots = variants.length > 0 ? variants : [cloned];
    const fits = roots.map(measureVariant);
    fitsRef.current = fits;

    const longest = Math.max(...fits.map((f) => f.length), 1e-3);
    const s = TARGET_LENGTH / longest;
    scaleRef.current = s;

    // Initial placement from largest body (typical hero stand-in)
    const primary = fits.reduce((a, b) => (b.length > a.length ? b : a), fits[0]);
    wrap.current.scale.setScalar(s);
    wrap.current.position.set(
      -primary.center.x * s,
      -primary.minY * s + FLOOR_Y,
      -primary.center.z * s,
    );

    // Start with only the primary body visible to avoid stacked miniature clutter
    if (variants.length > 0) {
      for (const v of variants) v.visible = v === primary.root;
    }

    cloned.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = quality === 'high';
        mesh.receiveShadow = quality !== 'low';
        mesh.frustumCulled = true;
      }
    });
  }, [cloned, variants, quality]);

  useFrame(() => {
    const fits = fitsRef.current;
    if (!wrap.current || fits.length === 0) return;

    const s = scaleRef.current;
    let aIdx = 0;
    let bIdx = 0;
    let tToB = 0;

    if (variants.length > 0) {
      const ranked = BODY_VARIANTS.map((id, i) => ({ i, w: sample.modelWeights[id] })).sort(
        (a, b) => b.w - a.w,
      );
      aIdx = mapBodyIndexToVariant(ranked[0].i, variants.length);
      bIdx = mapBodyIndexToVariant(ranked[1]?.i ?? ranked[0].i, variants.length);
      const sum = ranked[0].w + (ranked[1]?.w ?? 0) || 1;
      tToB = (ranked[1]?.w ?? 0) / sum;

      for (let i = 0; i < variants.length; i++) {
        const w =
          i === aIdx && i === bIdx
            ? 1
            : i === aIdx
              ? 1 - tToB
              : i === bIdx
                ? tToB
                : 0;
        variants[i].visible = w > 0.04;
      }
    }

    // Keep the active body centered (variants may be authored side-by-side in the dump)
    const fitA = fits[Math.min(aIdx, fits.length - 1)];
    const fitB = fits[Math.min(bIdx, fits.length - 1)];
    const cx = fitA.center.x * (1 - tToB) + fitB.center.x * tToB;
    const cz = fitA.center.z * (1 - tToB) + fitB.center.z * tToB;
    const minY = fitA.minY * (1 - tToB) + fitB.minY * tToB;
    wrap.current.position.set(-cx * s, -minY * s + FLOOR_Y, -cz * s);
  });

  return (
    <group ref={wrap}>
      <primitive object={cloned} />
    </group>
  );
}
