export function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return !!gl;
  } catch {
    return false;
  }
}

export function isTouchPreferred(): boolean {
  if (typeof window === 'undefined') return false;
  return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
}
