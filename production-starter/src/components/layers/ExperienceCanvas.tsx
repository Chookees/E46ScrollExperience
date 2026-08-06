import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, PerspectiveCamera } from '@react-three/drei';
import { Suspense, useRef, useState, type MutableRefObject } from 'react';
import type { PerspectiveCamera as PerspCam } from 'three';
import { CarRig } from '../scene/CarRig';
import { SceneLights } from '../scene/SceneLights';
import { sampleScene } from '../../lib/sceneSampler';
import { nearestPaint } from '../../lib/colorInterpolation';
import { colors } from '../../data/colors';
import { MODEL_RIG_MODE, POSTER_URL } from '../../config';
import type { QualityTier, SampledScene } from '../../types';

function RigHost({
  progressRef,
  reducedMotion,
  quality,
  modelUrl,
  hoodOverride,
  faceliftOverride,
}: {
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  quality: QualityTier;
  modelUrl: string | null;
  hoodOverride: number | null;
  faceliftOverride: number | null;
}) {
  const { camera } = useThree();
  const [sample, setSample] = useState<SampledScene>(() => sampleScene(0));
  const lastBump = useRef(0);

  useFrame(() => {
    const base = sampleScene(progressRef.current, { reducedMotion });
    // Raw GLB has no HOOD pivot — keep closed; engines chapter is camera-only.
    if (MODEL_RIG_MODE === 'raw') {
      base.hoodOpen = 0;
      base.engineLight = 0;
    } else if (hoodOverride != null) {
      base.hoodOpen = hoodOverride;
      base.engineLight = hoodOverride < 0.2 ? 0 : (hoodOverride - 0.2) / 0.8;
    }
    if (faceliftOverride != null) base.faceliftBlend = faceliftOverride;

    const cam = camera as PerspCam;
    cam.position.set(base.camera.position.x, base.camera.position.y, base.camera.position.z);
    // R-CAM-01 / F-QA-003: apply slerped path quaternion (no per-frame lookAt)
    const q = base.camera.quaternion;
    cam.quaternion.set(q.x, q.y, q.z, q.w);

    const now = performance.now();
    if (now - lastBump.current > 33) {
      lastBump.current = now;
      setSample(base);
    }
  });

  const paint = nearestPaint(colors, progressRef.current);

  return (
    <>
      <SceneLights sample={sample} />
      <CarRig modelUrl={modelUrl} sample={sample} paintHex={paint.hex} quality={quality} />
      {quality !== 'low' && (
        <Suspense fallback={null}>
          <Environment preset="warehouse" />
        </Suspense>
      )}
      {quality === 'high' && (
        <ContactShadows position={[0, -1.35, 0]} opacity={0.48} scale={12} blur={2.8} far={5} />
      )}
    </>
  );
}

export function ExperienceCanvas({
  modelUrl,
  progressRef,
  reducedMotion,
  quality,
  dprCap,
  webglOk,
  hoodOverride,
  faceliftOverride,
  statusLabel,
}: {
  modelUrl: string | null;
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  quality: QualityTier;
  dprCap: number;
  webglOk: boolean;
  hoodOverride: number | null;
  faceliftOverride: number | null;
  statusLabel?: string;
}) {
  const showPoster = !webglOk || quality === 'poster';

  if (showPoster) {
    return (
      <div className="canvas-layer poster-layer" aria-hidden="true">
        <img className="poster" src={POSTER_URL} alt="" />
        {statusLabel ? <span className="poster-status">{statusLabel}</span> : null}
      </div>
    );
  }

  return (
    <div className="canvas-layer" aria-hidden="true">
      <Canvas dpr={[1, dprCap]} gl={{ alpha: true, antialias: quality === 'high' }}>
        <PerspectiveCamera makeDefault position={[7, 3.3, 8.5]} fov={31} />
        <RigHost
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          quality={quality}
          modelUrl={modelUrl}
          hoodOverride={hoodOverride}
          faceliftOverride={faceliftOverride}
        />
      </Canvas>
    </div>
  );
}
