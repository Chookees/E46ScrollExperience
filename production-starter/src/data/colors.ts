import type { PaintStop } from '../types';
import raw from './e46-colors.json';

/** Canonical paint path from package `assets/data/e46-colors.json`. */
export const colors = raw as PaintStop[];
