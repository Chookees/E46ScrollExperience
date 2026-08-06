import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Box3, Vector3, type Group, type Mesh } from 'three';
import { MODEL_VARIANT_SLOTS } from '../../config';
import { clamp01 } from '../../data/sectionRanges';
import type { QualityTier, SampledScene } from '../../types';

const TARGET_LENGTH = 7.2;
const FLOOR_Y = -1.35;

/**
 * Lineup L→R: Limousine, Touring, Coupé (VFL), M3
 * Indices match MODEL_VARIANT_SLOTS order in config.
 */
export const LINEUP_X = [-10.0, -3.3, 3.3, 10.0] as const;

const ID = {
  limousine: 'limousine',
  touring: 'touring',
  coupe: 'coupe',
  m3: 'm3',
} as const;

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function FittedCar({
  url,
  visible,
  opacity,
  offsetX,
  yaw,
  quality,
}: {
  url: string;
  visible: boolean;
  opacity: number;
  offsetX: number;
  yaw: number;
  quality: QualityTier;
}) {
  const { scene } = useGLTF(url);
  const wrap = useRef<Group>(null);
  const fit = useRef({ s: 1, cx: 0, minY: 0, cz: 0 });
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useLayoutEffect(() => {
    if (!wrap.current) return;
    wrap.current.scale.set(1, 1, 1);
    wrap.current.position.set(0, 0, 0);
    wrap.current.rotation.set(0, 0, 0);
    wrap.current.updateMatrixWorld(true);

    const box = new Box3().setFromObject(cloned);
    const size = new Vector3();
    const center = new Vector3();
    box.getSize(size);
    box.getCenter(center);
    const longest = Math.max(size.x, size.z, 1e-3);
    const s = TARGET_LENGTH / longest;
    fit.current = { s, cx: center.x, minY: box.min.y, cz: center.z };

    wrap.current.scale.setScalar(s);
    wrap.current.position.set(-center.x * s, -box.min.y * s + FLOOR_Y, -center.z * s);

    cloned.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = quality === 'high';
      mesh.receiveShadow = quality !== 'low';
      mesh.frustumCulled = true;
    });
  }, [cloned, quality]);

  useFrame(() => {
    if (!wrap.current) return;
    const { s, cx, minY, cz } = fit.current;
    wrap.current.visible = visible && opacity > 0.04;
    wrap.current.position.set(-cx * s + offsetX, -minY * s + FLOOR_Y, -cz * s);
    wrap.current.rotation.y = yaw;
    wrap.current.renderOrder = opacity >= 0.5 ? 2 : 1;

    cloned.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      mesh.renderOrder = wrap.current!.renderOrder;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!mat || !('opacity' in mat)) continue;
        const m = mat as {
          transparent: boolean;
          opacity: number;
          depthWrite: boolean;
          needsUpdate?: boolean;
        };
        m.transparent = opacity < 0.999;
        m.opacity = opacity;
        // Soft dissolve: avoid z-fight while both cars overlap during crossfade
        m.depthWrite = opacity >= 0.92;
        m.needsUpdate = true;
      }
    });
  });

  return (
    <group ref={wrap}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Section → GLB plan (authoring):
 * hero:       FL Limousine focus (all present in lineup for soft zoom-out)
 * models:     all lineup
 * engines:    VFL Coupe only (3rd from left, keep lineup X)
 * facelift:   VFL Coupe → FL Limousine (earlier blend via sample.faceliftBlend)
 * performance:M3 only (never flash Coupe)
 * colors+legacy: FL Touring + 360° yaw to end
 */
function slotState(
  slotId: string,
  index: number,
  sample: SampledScene,
): { visible: boolean; opacity: number; offsetX: number; yaw: number } {
  const p = sample.progress;
  const fl = sample.faceliftBlend;
  const lineupX = LINEUP_X[index] ?? 0;
  const coupeX = LINEUP_X[2];

  // Collapse Coupe from lineup X → stage center before the dissolve starts (done by ~0.44)
  const collapse = smoothstep((p - 0.4) / 0.04);
  const coupeStageX = coupeX * (1 - collapse);

  // Touring spin: colors (0.75) → end (1.0)
  const spin = p >= 0.75 ? ((p - 0.75) / 0.25) * Math.PI * 2 : 0;

  // Soft intro: hero/models — full lineup
  if (p < 0.3) {
    return { visible: true, opacity: 1, offsetX: lineupX, yaw: 0 };
  }

  // Engines: only VFL Coupe (slides toward stage center late; no FL yet)
  if (fl <= 0.02) {
    if (sample.section === 'engines' || (sample.section === 'facelift' && fl <= 0.02)) {
      return {
        visible: slotId === ID.coupe,
        opacity: slotId === ID.coupe ? 1 : 0,
        offsetX: slotId === ID.coupe ? coupeStageX : 0,
        yaw: 0,
      };
    }
  }

  // Facelift dissolve: both cars stacked at the same stage position — opacity only
  if (fl > 0.02 && fl < 0.98) {
    if (slotId === ID.coupe) {
      return { visible: true, opacity: 1 - fl, offsetX: 0, yaw: 0 };
    }
    if (slotId === ID.limousine) {
      return { visible: true, opacity: fl, offsetX: 0, yaw: 0 };
    }
    return { visible: false, opacity: 0, offsetX: 0, yaw: 0 };
  }

  if (sample.section === 'facelift' || (fl >= 0.98 && p < 0.61)) {
    return {
      visible: slotId === ID.limousine,
      opacity: slotId === ID.limousine ? 1 : 0,
      offsetX: 0,
      yaw: 0,
    };
  }

  // Performance: soft dissolve FL Limousine → M3 (no hard cut, no Coupe flash)
  if (sample.section === 'performance' || (p >= 0.61 && p < 0.75)) {
    const t = smoothstep((p - 0.61) / 0.05); // ~0.61→0.66 — M3 settles earlier
    if (slotId === ID.limousine) {
      return { visible: t < 0.98, opacity: 1 - t, offsetX: 0, yaw: 0 };
    }
    if (slotId === ID.m3) {
      return { visible: t > 0.02, opacity: t, offsetX: 0, yaw: 0 };
    }
    return { visible: false, opacity: 0, offsetX: 0, yaw: 0 };
  }

  if (sample.section === 'colors' || sample.section === 'legacy') {
    return {
      visible: slotId === ID.touring,
      opacity: slotId === ID.touring ? 1 : 0,
      offsetX: 0,
      yaw: spin,
    };
  }

  return { visible: false, opacity: 0, offsetX: 0, yaw: 0 };
}

export function MultiVariantRig({
  sample,
  quality,
}: {
  sample: SampledScene;
  quality: QualityTier;
}) {
  // Always mount all four — avoids load pops during section changes
  const mountAll = useMemo(() => MODEL_VARIANT_SLOTS.map((s) => s.id), []);

  return (
    <group>
      {MODEL_VARIANT_SLOTS.map((slot, index) => {
        if (!mountAll.includes(slot.id)) return null;
        const { visible, opacity, offsetX, yaw } = slotState(slot.id, index, sample);
        return (
          <FittedCar
            key={slot.id}
            url={slot.url}
            visible={visible}
            opacity={opacity}
            offsetX={offsetX}
            yaw={yaw}
            quality={quality}
          />
        );
      })}
    </group>
  );
}

for (const slot of MODEL_VARIANT_SLOTS) {
  useGLTF.preload(slot.url);
}
