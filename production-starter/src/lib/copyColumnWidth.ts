/** Desktop ≥1180 copy column width as vw (Design §4.2 / F-QA-005). */
export function desktopCopyWidthVw(): number {
  return clampVw(34, 38, 40);
}

/**
 * Resolves copy column width in vw for a viewport.
 * Desktop uses vw-only clamp (no px ceiling). Tablet keeps min(42vw, 480px).
 */
export function resolveCopyWidthVw(
  viewportWidthPx: number,
  breakpoint: 'desktop' | 'tablet' | 'mobile',
): number {
  if (breakpoint === 'mobile') return 100;
  if (breakpoint === 'tablet') {
    return Math.min(42, (480 / viewportWidthPx) * 100);
  }
  return desktopCopyWidthVw();
}

/** Pre-fix formula that collapsed ultrawide to ~22vw (F-QA-005). */
export function legacyDesktopCopyWidthVw(viewportWidthPx: number): number {
  return (Math.min(0.38 * viewportWidthPx, 570) / viewportWidthPx) * 100;
}

function clampVw(min: number, preferred: number, max: number): number {
  return Math.min(max, Math.max(min, preferred));
}
