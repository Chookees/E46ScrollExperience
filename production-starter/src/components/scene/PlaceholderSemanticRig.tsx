import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';
import { BODY_VARIANTS, roofProxyTransformAt } from '../../lib/sceneSampler';
import type { BodyVariantId, QualityTier, SampledScene } from '../../types';
import { PaintMeshMaterial } from './PaintMaterial';

const BODY_SCALE: Record<BodyVariantId, [number, number, number]> = {
  sedan: [3.5, 0.58, 1.45],
  touring: [3.65, 0.6, 1.45],
  coupe: [3.35, 0.55, 1.48],
  cabrio: [3.35, 0.5, 1.48],
  compact: [3.05, 0.58, 1.42],
  m3_coupe: [3.4, 0.54, 1.55],
  m3_cabrio: [3.4, 0.5, 1.55],
  csl: [3.38, 0.52, 1.58],
};

/**
 * Procedural stand-in exposing the same control surface as GLBSemanticRig:
 * body weights, hood hinge, facelift front swap, roof state, paint.
 */
export function PlaceholderSemanticRig({
  sample,
  paintHex,
  quality,
}: {
  sample: SampledScene;
  paintHex: string;
  quality: QualityTier;
}) {
  const root = useRef<Group>(null);
  const hood = useRef<Group>(null);
  const frontPre = useRef<Mesh>(null);
  const frontLift = useRef<Mesh>(null);
  const roof = useRef<Mesh>(null);
  const bodyRefs = useMemo(
    () => Object.fromEntries(BODY_VARIANTS.map((id) => [id, { current: null as Group | null }])) as Record<
      BodyVariantId,
      { current: Group | null }
    >,
    [],
  );

  useFrame(() => {
    for (const id of BODY_VARIANTS) {
      const g = bodyRefs[id].current;
      if (!g) continue;
      const w = sample.modelWeights[id];
      g.visible = w > 0.02;
      g.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh && mesh.material && 'opacity' in mesh.material) {
          const mat = mesh.material as { transparent: boolean; opacity: number; depthWrite: boolean };
          mat.transparent = true;
          mat.opacity = w;
          mat.depthWrite = w > 0.5;
        }
      });
    }
    if (hood.current) {
      // Authored hinge: rotate about local rear edge (hood pivot)
      hood.current.rotation.x = -sample.hoodOpen * 0.85;
    }
    if (frontPre.current) {
      const mat = frontPre.current.material as { opacity: number; transparent: boolean };
      mat.transparent = true;
      mat.opacity = 1 - sample.faceliftBlend;
      frontPre.current.visible = sample.faceliftBlend < 0.98;
    }
    if (frontLift.current) {
      const mat = frontLift.current.material as { opacity: number; transparent: boolean };
      mat.transparent = true;
      mat.opacity = sample.faceliftBlend;
      frontLift.current.visible = sample.faceliftBlend > 0.02;
    }
    if (roof.current) {
      // F-QA-004: authored rotate/translate roof — keep rest scale (never scale-to-zero)
      const roofT = roofProxyTransformAt(sample.roofOpen);
      roof.current.visible = roofT.visible;
      roof.current.scale.set(roofT.scale.x, roofT.scale.y, roofT.scale.z);
      roof.current.rotation.x = roofT.rotationX;
      roof.current.position.set(roofT.position.x, roofT.position.y, roofT.position.z);
    }
  });

  return (
    <group ref={root} position={[0, -0.72, 0]}>
      {BODY_VARIANTS.map((id) => (
        <group
          key={id}
          ref={(el) => {
            bodyRefs[id].current = el;
          }}
          scale={BODY_SCALE[id]}
        >
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <PaintMeshMaterial hex={paintHex} quality={quality} />
          </mesh>
          <mesh position={[0.05, 0.95, 0]} scale={[0.55, 0.95, 0.86]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshPhysicalMaterial color="#26343e" roughness={0.18} transmission={0.12} transparent opacity={0.85} />
          </mesh>
        </group>
      ))}

      {/* HOOD — hinge at rear (+z local of hood group offset) */}
      <group ref={hood} position={[0.55, 0.35, 0.55]}>
        <mesh position={[0.55, 0, 0]}>
          <boxGeometry args={[1.1, 0.08, 1.2]} />
          <PaintMeshMaterial hex={paintHex} quality={quality} />
        </mesh>
      </group>

      {/* FRONT assemblies only — facelift crossfade */}
      <mesh ref={frontPre} position={[1.65, 0.15, 0]} name="FRONT_PREFACELIFT">
        <boxGeometry args={[0.35, 0.45, 1.35]} />
        <meshStandardMaterial color="#9aa3a9" metalness={0.7} roughness={0.28} transparent />
      </mesh>
      <mesh ref={frontLift} position={[1.65, 0.15, 0]} name="FRONT_FACELIFT">
        <boxGeometry args={[0.38, 0.5, 1.4]} />
        <meshStandardMaterial color="#b8c0c6" metalness={0.75} roughness={0.24} transparent />
      </mesh>

      {/* Convertible roof proxy */}
      <mesh ref={roof} position={[-0.2, 0.75, 0]} name="ROOF_CABRIO">
        <boxGeometry args={[1.6, 0.12, 1.2]} />
        <meshStandardMaterial color="#1a1e22" roughness={0.6} />
      </mesh>

      {/* Engine bay volume (visible when hood open) */}
      <mesh position={[0.7, 0.05, 0]} scale={[1, Math.max(0.05, sample.hoodOpen), 1]} name="ENGINE_BAY">
        <boxGeometry args={[0.9, 0.35, 1.0]} />
        <meshStandardMaterial color="#2a3036" roughness={0.7} />
      </mesh>

      {/* Wheels — stable contact */}
      {([-1.2, 1.2] as const).flatMap((x) =>
        ([-0.72, 0.72] as const).map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -0.42, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.28, 28]} />
            <meshStandardMaterial color="#15191c" metalness={0.3} roughness={0.55} />
          </mesh>
        )),
      )}
    </group>
  );
}
