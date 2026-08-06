import { describe, expect, it } from 'vitest';
import { catmullRomVec3, quatAngularDistance, sampleCameraPath } from './cameraPath';

describe('cameraPath', () => {
  it('Catmull-Rom stays continuous at endpoints', () => {
    const pts = [
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 2, z: 0 },
      { x: 2, y: 0, z: 1 },
      { x: 3, y: 1, z: 0 },
    ];
    const a = catmullRomVec3(pts, 0);
    const b = catmullRomVec3(pts, 1);
    expect(a.x).toBeCloseTo(0, 5);
    expect(b.x).toBeCloseTo(3, 5);
  });

  it('samples authored path without NaN', () => {
    for (let i = 0; i <= 20; i++) {
      const pose = sampleCameraPath(i / 20);
      expect(Number.isFinite(pose.position.x)).toBe(true);
      expect(Number.isFinite(pose.lookAt.y)).toBe(true);
      expect(Number.isFinite(pose.quaternion.w)).toBe(true);
    }
  });

  // F-QA-003: orientation via quaternion slerp — continuous through major arcs
  it('interpolates camera orientation with continuous quaternions', () => {
    for (let i = 1; i <= 200; i++) {
      const a = sampleCameraPath((i - 1) / 200);
      const b = sampleCameraPath(i / 200);
      expect(a.quaternion).toBeDefined();
      expect(b.quaternion).toBeDefined();
      const ang = quatAngularDistance(a.quaternion, b.quaternion);
      // Dense scrub must not produce orientation pops (R-CAM-01)
      expect(ang, `quat jump at p=${i / 200}`).toBeLessThan(0.35);
    }
    // Major arc into facelift frontal lock (engines→facelift)
    for (let i = 1; i <= 40; i++) {
      const p0 = 0.42 + (0.13 * (i - 1)) / 40;
      const p1 = 0.42 + (0.13 * i) / 40;
      const ang = quatAngularDistance(
        sampleCameraPath(p0).quaternion,
        sampleCameraPath(p1).quaternion,
      );
      expect(ang).toBeLessThan(0.35);
    }
  });
});
