import type { SampledScene } from '../../types';

export function SceneLights({ sample }: { sample: SampledScene }) {
  const engine = sample.engineLight;
  const rim = 1.15 * sample.rimBoost;
  return (
    <>
      <ambientLight intensity={0.32 * sample.envIntensity} />
      <directionalLight position={[5, 8, 6]} intensity={2.6 * sample.envIntensity} />
      <directionalLight position={[-5, 2.2, -3]} intensity={rim} color="#c8d4dc" />
      <pointLight
        position={[0.4, 1.1, 0.2]}
        intensity={engine * 4.5}
        distance={4}
        color="#fff2d8"
      />
    </>
  );
}
