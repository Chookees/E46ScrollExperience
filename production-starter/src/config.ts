import type { BodyVariantId } from './types';

/**
 * raw — unprepared GLBs: camera path + multi-variant swap, no hood/facelift nodes.
 * semantic — prepared GLB with BODY_*, HOOD, FRONT_* contract (docs/MODEL_PREPARATION.md).
 */
export const MODEL_RIG_MODE: 'raw' | 'semantic' =
  (import.meta.env.VITE_MODEL_RIG_MODE as 'raw' | 'semantic' | undefined) || 'raw';

/** Unique assets from assets/e46_glb — mapped onto scroll body weights. */
export const MODEL_VARIANT_SLOTS: readonly {
  id: string;
  url: string;
  bodies: readonly BodyVariantId[];
}[] = [
  {
    id: 'limousine',
    url: '/assets/models/E46_FL_Limousine.glb',
    bodies: ['sedan', 'compact'],
  },
  {
    id: 'touring',
    url: '/assets/models/E46_FL_Touring.glb',
    bodies: ['touring'],
  },
  {
    id: 'coupe',
    url: '/assets/models/E46_VFL_Coupe.glb',
    bodies: ['coupe', 'cabrio'],
  },
  {
    id: 'm3',
    url: '/assets/models/E46_M3.glb',
    bodies: ['m3_coupe', 'm3_cabrio', 'csl'],
  },
] as const;

export const MODEL_URL: string | null = MODEL_VARIANT_SLOTS[0].url;
export const MODEL_HERO_URL: string | null =
  (import.meta.env.VITE_MODEL_HERO_URL as string | undefined) || MODEL_URL;
export const MODEL_FAMILY_URL: string | null =
  (import.meta.env.VITE_MODEL_FAMILY_URL as string | undefined) ||
  '/assets/models/E46_FL_Touring.glb';
export const MODEL_ENGINES_URL: string | null =
  (import.meta.env.VITE_MODEL_ENGINES_URL as string | undefined) ||
  '/assets/models/E46_M3.glb';

export const POSTER_URL = '/assets/ui/e46-vehicle-placeholder.svg';

export const DESKTOP_BREAKPOINT = 760;
export const DESKTOP_COMPOSITION_BP = 1180;

/** Desktop damping ≈ 0.085–0.12 → ~1.0–1.4s scrub feel */
export const DAMPING_DESKTOP = 0.095;
/** Touch: lighter damping, preserves native scroll */
export const DAMPING_TOUCH = 0.22;
export const DAMPING_REDUCED = 1;

export const DPR_CAP_DESKTOP = 1.65;
export const DPR_CAP_MOBILE = 1.15;

export const LANG_STORAGE_KEY = 'e46-language';
export const RM_STORAGE_KEY = 'e46-reduced-motion';

export const PREFETCH_FAMILY_AT = 0.08;
export const PREFETCH_ENGINES_AT = 0.25;
