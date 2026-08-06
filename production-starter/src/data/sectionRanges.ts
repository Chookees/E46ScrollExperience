import type { SceneId } from '../types';

export interface SectionRange {
  id: SceneId;
  start: number;
  end: number;
}

/** R-TL-04 master progress windows */
export const SECTION_RANGES: readonly SectionRange[] = [
  { id: 'hero', start: 0.0, end: 0.12 },
  { id: 'models', start: 0.12, end: 0.3 },
  { id: 'engines', start: 0.3, end: 0.47 },
  { id: 'facelift', start: 0.47, end: 0.61 },
  { id: 'performance', start: 0.61, end: 0.75 },
  { id: 'colors', start: 0.75, end: 0.93 },
  { id: 'legacy', start: 0.93, end: 1.0 },
] as const;

export const SCENE_ORDER: SceneId[] = SECTION_RANGES.map((r) => r.id);

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function sectionAt(p: number): SceneId {
  const t = clamp01(p);
  for (let i = SECTION_RANGES.length - 1; i >= 0; i--) {
    if (t >= SECTION_RANGES[i].start) return SECTION_RANGES[i].id;
  }
  return 'hero';
}

export function rangeFor(id: SceneId): SectionRange {
  const found = SECTION_RANGES.find((r) => r.id === id);
  if (!found) throw new Error(`Unknown section: ${id}`);
  return found;
}

/** Local 0..1 within a section window */
export function sectionLocalT(p: number, id?: SceneId): number {
  const section = id ?? sectionAt(p);
  const { start, end } = rangeFor(section);
  const span = end - start || 1;
  return clamp01((clamp01(p) - start) / span);
}

export function sectionMidpoint(id: SceneId): number {
  const { start, end } = rangeFor(id);
  return (start + end) / 2;
}
