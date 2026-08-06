import type { Quat, Vec3 } from '../types';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) };
}

/** Uniform Catmull-Rom spline through control points; t in [0,1] along the path. */
export function catmullRomVec3(points: readonly Vec3[], t: number): Vec3 {
  if (points.length === 0) return { x: 0, y: 0, z: 0 };
  if (points.length === 1) return { ...points[0] };
  const n = points.length - 1;
  const u = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const local = u - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[Math.min(n, i + 1)];
  const p3 = points[Math.min(n, i + 2)];
  const t2 = local * local;
  const t3 = t2 * local;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * local +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * local +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    z:
      0.5 *
      (2 * p1.z +
        (-p0.z + p2.z) * local +
        (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
        (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

/** Build camera quaternion looking from eye toward target (Y-up). */
export function quatLookAt(eye: Vec3, target: Vec3, up: Vec3 = { x: 0, y: 1, z: 0 }): Quat {
  const zAxis = normalize({ x: eye.x - target.x, y: eye.y - target.y, z: eye.z - target.z });
  let xAxis = cross(normalize(up), zAxis);
  if (Math.hypot(xAxis.x, xAxis.y, xAxis.z) < 1e-8) {
    xAxis = cross({ x: 0, y: 0, z: 1 }, zAxis);
  }
  xAxis = normalize(xAxis);
  const yAxis = cross(zAxis, xAxis);
  const m00 = xAxis.x;
  const m01 = yAxis.x;
  const m02 = zAxis.x;
  const m10 = xAxis.y;
  const m11 = yAxis.y;
  const m12 = zAxis.y;
  const m20 = xAxis.z;
  const m21 = yAxis.z;
  const m22 = zAxis.z;
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    return { w: 0.25 / s, x: (m21 - m12) * s, y: (m02 - m20) * s, z: (m10 - m01) * s };
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return { w: (m21 - m12) / s, x: 0.25 * s, y: (m01 + m10) / s, z: (m02 + m20) / s };
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return { w: (m02 - m20) / s, x: (m01 + m10) / s, y: 0.25 * s, z: (m12 + m21) / s };
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return { w: (m10 - m01) / s, x: (m02 + m20) / s, y: (m12 + m21) / s, z: 0.25 * s };
}

function quatDot(a: Quat, b: Quat): number {
  return a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
}

function normalizeQuat(q: Quat): Quat {
  const len = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  return { x: q.x / len, y: q.y / len, z: q.z / len, w: q.w / len };
}

/** Spherical linear interpolation; takes shortest arc. */
export function slerpQuat(a: Quat, b: Quat, t: number): Quat {
  let ax = a.x;
  let ay = a.y;
  let az = a.z;
  let aw = a.w;
  let dot = quatDot(a, b);
  let bx = b.x;
  let by = b.y;
  let bz = b.z;
  let bw = b.w;
  if (dot < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    dot = -dot;
  }
  if (dot > 0.9995) {
    return normalizeQuat({
      x: ax + t * (bx - ax),
      y: ay + t * (by - ay),
      z: az + t * (bz - az),
      w: aw + t * (bw - aw),
    });
  }
  const theta0 = Math.acos(Math.min(1, dot));
  const theta = theta0 * t;
  const s0 = Math.cos(theta) - (dot * Math.sin(theta)) / Math.sin(theta0);
  const s1 = Math.sin(theta) / Math.sin(theta0);
  return {
    x: s0 * ax + s1 * bx,
    y: s0 * ay + s1 * by,
    z: s0 * az + s1 * bz,
    w: s0 * aw + s1 * bw,
  };
}

/** Shortest angular distance in radians between two unit quaternions. */
export function quatAngularDistance(a: Quat, b: Quat): number {
  const d = Math.min(1, Math.abs(quatDot(normalizeQuat(a), normalizeQuat(b))));
  return 2 * Math.acos(d);
}

export interface CameraKeyframe {
  p: number;
  position: Vec3;
  lookAt: Vec3;
}

/** Authored camera path — section beats from editorial brief. */
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Hero — frame FL Limousine (lineup left x:-10)
  { p: 0.0, position: { x: -3.5, y: 2.9, z: 8.2 }, lookAt: { x: -10.0, y: 0.55, z: 1.0 } },
  // Models — pull out to full lineup
  { p: 0.12, position: { x: -2.0, y: 5.2, z: 20.0 }, lookAt: { x: -4.0, y: 0.35, z: 0.0 } },
  { p: 0.18, position: { x: 0.0, y: 8.2, z: 36.0 }, lookAt: { x: 0.0, y: 0.1, z: 0.0 } },
  { p: 0.26, position: { x: 1.2, y: 7.6, z: 33.0 }, lookAt: { x: 0.5, y: 0.15, z: 0.0 } },
  // Engines — zoom to VFL Coupe (x:3.3), bias right; finish early
  { p: 0.3, position: { x: 6.2, y: 2.6, z: 9.0 }, lookAt: { x: 3.3, y: 0.45, z: 2.1 } },
  { p: 0.335, position: { x: 4.6, y: 2.05, z: 6.4 }, lookAt: { x: 3.3, y: 0.5, z: 2.5 } },
  { p: 0.42, position: { x: 4.4, y: 2.0, z: 6.2 }, lookAt: { x: 3.2, y: 0.5, z: 2.45 } },
  // Facelift — front lock while VFL→FL
  { p: 0.47, position: { x: 1.2, y: 2.15, z: 8.6 }, lookAt: { x: 0.8, y: 0.55, z: 1.6 } },
  { p: 0.52, position: { x: 0.0, y: 2.2, z: 9.2 }, lookAt: { x: 0.0, y: 0.55, z: 1.5 } },
  { p: 0.58, position: { x: 0.0, y: 2.35, z: 10.2 }, lookAt: { x: 0.0, y: 0.55, z: 1.4 } },
  // Performance — pull back from FL Limousine, then M3
  { p: 0.61, position: { x: 2.5, y: 2.8, z: 11.5 }, lookAt: { x: 0.0, y: 0.5, z: 0.8 } },
  { p: 0.66, position: { x: 5.6, y: 1.4, z: 6.4 }, lookAt: { x: 0.4, y: 0.35, z: 0.2 } },
  { p: 0.72, position: { x: 6.0, y: 1.6, z: 6.8 }, lookAt: { x: 0.3, y: 0.35, z: 0.15 } },
  // Colors / legacy — Touring; car spins 360 in rig
  { p: 0.75, position: { x: 7.2, y: 2.4, z: 7.0 }, lookAt: { x: 0.0, y: 0.45, z: 0.0 } },
  { p: 0.88, position: { x: 7.6, y: 2.7, z: 8.0 }, lookAt: { x: 0.0, y: 0.45, z: 0.0 } },
  { p: 1.0, position: { x: 8.0, y: 3.0, z: 9.2 }, lookAt: { x: 0.0, y: 0.4, z: 0.0 } },
];

const KEYFRAME_QUATS: readonly Quat[] = CAMERA_KEYFRAMES.map((k) =>
  quatLookAt(k.position, k.lookAt),
);

function segmentIndex(p: number): number {
  const t = clamp(p);
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    if (t <= CAMERA_KEYFRAMES[i + 1].p) return i;
  }
  return CAMERA_KEYFRAMES.length - 2;
}

export function sampleCameraPath(p: number): { position: Vec3; lookAt: Vec3; quaternion: Quat } {
  const t = clamp(p);
  const positions = CAMERA_KEYFRAMES.map((k) => k.position);
  const i = segmentIndex(t);
  const a = CAMERA_KEYFRAMES[i];
  const b = CAMERA_KEYFRAMES[i + 1];
  const local = (t - a.p) / (b.p - a.p || 1);
  const splineT = (i + local) / (CAMERA_KEYFRAMES.length - 1);
  const position = catmullRomVec3(positions, splineT);
  const lookAt = lerpVec3(a.lookAt, b.lookAt, local);
  const quaternion = slerpQuat(KEYFRAME_QUATS[i], KEYFRAME_QUATS[i + 1], local);
  return { position, lookAt, quaternion };
}

/** Compact body framing correction offset (camera push). */
export function compactCameraBias(weight: number): Vec3 {
  const w = clamp(weight);
  return { x: -0.35 * w, y: 0.12 * w, z: 0.55 * w };
}
