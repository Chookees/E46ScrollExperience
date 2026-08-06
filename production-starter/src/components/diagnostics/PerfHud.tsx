import type { QualityTier, SceneId } from '../../types';

export function PerfHud({
  fps,
  dpr,
  quality,
  section,
  p,
}: {
  fps: number;
  dpr: number;
  quality: QualityTier;
  section: SceneId;
  p: number;
}) {
  return (
    <div className="perf-hud" aria-hidden="true">
      <div>fps {fps.toFixed(0)}</div>
      <div>dpr {dpr.toFixed(2)}</div>
      <div>q {quality}</div>
      <div>{section}</div>
      <div>p {p.toFixed(3)}</div>
    </div>
  );
}
