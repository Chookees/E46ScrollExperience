import type { Language, LocalePack, SceneId } from '../types';
import { SCENE_ORDER } from './sectionRanges';
import de from './i18n.de.json';
import en from './i18n.en.json';

const packs: Record<Language, LocalePack> = {
  de: de as LocalePack,
  en: en as LocalePack,
};

export function loadLocale(lang: Language): LocalePack {
  return packs[lang];
}

export function sectionCopy(lang: Language, scene: SceneId) {
  return packs[lang].sections[scene];
}

export function navLabels(lang: Language) {
  return packs[lang].nav;
}

export { SCENE_ORDER };

/** Thin adapter used by narrative — prefers package JSON (A7). */
export const content: Record<Language, Record<SceneId, { eyebrow: string; title: string; body: string }>> = {
  de: packs.de.sections,
  en: packs.en.sections,
};

export const sceneOrder = SCENE_ORDER;
