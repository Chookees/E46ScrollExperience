import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  desktopCopyWidthVw,
  legacyDesktopCopyWidthVw,
  resolveCopyWidthVw,
} from './copyColumnWidth';

const stylesPath = resolve(dirname(fileURLToPath(import.meta.url)), '../styles.css');

function baseCopyRule(css: string): string {
  const match = css.match(/\.copy\s*\{[^}]+\}/);
  if (!match) throw new Error('missing base .copy rule');
  return match[0];
}

describe('desktop copy column (F-QA-005 / Design §4.2)', () => {
  it('resolves 34–40vw with no px ceiling (clamp preferred 38vw)', () => {
    expect(desktopCopyWidthVw()).toBe(38);
    expect(resolveCopyWidthVw(1440, 'desktop')).toBeGreaterThanOrEqual(34);
    expect(resolveCopyWidthVw(1440, 'desktop')).toBeLessThanOrEqual(40);
    expect(resolveCopyWidthVw(2560, 'desktop')).toBeGreaterThanOrEqual(34);
    expect(resolveCopyWidthVw(2560, 'desktop')).toBeLessThanOrEqual(40);
  });

  it('documents that the legacy 570px cap fails ultrawide', () => {
    expect(legacyDesktopCopyWidthVw(2560)).toBeLessThan(34);
    expect(legacyDesktopCopyWidthVw(1440)).toBeGreaterThanOrEqual(34);
  });

  it('keeps tablet/mobile distinct from desktop vw clamp', () => {
    expect(resolveCopyWidthVw(900, 'tablet')).toBe(42);
    expect(resolveCopyWidthVw(1179, 'tablet')).toBeCloseTo((480 / 1179) * 100, 5);
    expect(resolveCopyWidthVw(390, 'mobile')).toBe(100);
  });

  it('base .copy CSS uses vw clamp without a small px ceiling', () => {
    const css = readFileSync(stylesPath, 'utf8');
    const rule = baseCopyRule(css);
    expect(rule).not.toMatch(/570px/);
    expect(rule).toMatch(/width:\s*clamp\(\s*34vw\s*,\s*38vw\s*,\s*40vw\s*\)/);
  });
});
