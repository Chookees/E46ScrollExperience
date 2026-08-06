export type Language = 'de' | 'en';

export type SceneId =
  | 'hero'
  | 'models'
  | 'engines'
  | 'facelift'
  | 'performance'
  | 'colors'
  | 'legacy';

export type BodyVariantId =
  | 'sedan'
  | 'touring'
  | 'coupe'
  | 'cabrio'
  | 'compact'
  | 'm3_coupe'
  | 'm3_cabrio'
  | 'csl';

export type EngineGroup = '4cyl' | 'i6' | 'diesel' | 's54' | null;

export type QualityTier = 'high' | 'medium' | 'low' | 'poster';

export type ReducedMotionMode = 'system' | 'on' | 'off';

export interface PaintStop {
  id: string;
  name_de: string;
  name_en: string;
  code: string;
  category: string;
  hex: string;
  position: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface CameraPose {
  position: Vec3;
  lookAt: Vec3;
  /** Orientation from authored path slerp (R-CAM-01) — not per-frame Euler. */
  quaternion: Quat;
}

export interface ExperienceState {
  progress: number;
  section: SceneId;
  modelWeights: Record<BodyVariantId, number>;
  faceliftBlend: number;
  hoodOpen: number;
  engineGroup: EngineGroup;
  colorIndex: number;
  colorBlend: number;
  language: Language;
  reducedMotion: boolean;
  quality: QualityTier;
}

export interface SampledScene {
  progress: number;
  section: SceneId;
  localT: number;
  modelWeights: Record<BodyVariantId, number>;
  hoodOpen: number;
  faceliftBlend: number;
  engineGroup: EngineGroup;
  engineLight: number;
  roofOpen: number;
  paintProgress: number;
  bgDesaturate: number;
  camera: CameraPose;
  envIntensity: number;
  compactBias: number;
  rimBoost: number;
}

export interface SectionCopy {
  eyebrow: string;
  title: string;
  body: string;
}

export interface NavLabels {
  overview: string;
  models: string;
  engines: string;
  facelift: string;
  performance: string;
  colors: string;
  legacy: string;
}

export interface LocalePack {
  nav: NavLabels;
  sections: Record<SceneId, SectionCopy>;
}
