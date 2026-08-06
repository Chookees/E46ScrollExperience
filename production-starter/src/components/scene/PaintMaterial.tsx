import { MeshPhysicalMaterial, Color } from 'three';
import { useLayoutEffect, useMemo } from 'react';
import type { QualityTier } from '../../types';

export function usePaintMaterial(
  hex: string,
  quality: QualityTier,
  metallic = 0.78,
) {
  const mat = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(hex),
        metalness: metallic,
        roughness: quality === 'high' ? 0.22 : 0.3,
        clearcoat: 1,
        clearcoatRoughness: quality === 'high' ? 0.12 : 0.22,
        envMapIntensity: quality === 'low' || quality === 'poster' ? 0.55 : 1,
      }),
    // recreate when quality tier changes materially
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quality],
  );

  useLayoutEffect(() => {
    mat.color.set(hex);
    mat.needsUpdate = true;
  }, [hex, mat]);

  useLayoutEffect(() => () => mat.dispose(), [mat]);

  return mat;
}

export function PaintMeshMaterial({
  hex,
  quality,
}: {
  hex: string;
  quality: QualityTier;
}) {
  const flake = quality === 'high';
  return (
    <meshPhysicalMaterial
      color={hex}
      metalness={0.78}
      roughness={flake ? 0.2 : 0.3}
      clearcoat={1}
      clearcoatRoughness={flake ? 0.1 : 0.2}
      envMapIntensity={quality === 'low' ? 0.5 : 1}
    />
  );
}
