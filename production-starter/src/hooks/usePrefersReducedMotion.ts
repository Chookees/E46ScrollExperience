import { useEffect, useState } from 'react';
import { RM_STORAGE_KEY } from '../config';
import type { ReducedMotionMode } from '../types';

function readMode(): ReducedMotionMode {
  const stored = localStorage.getItem(RM_STORAGE_KEY) as ReducedMotionMode | null;
  if (stored === 'on' || stored === 'off' || stored === 'system') return stored;
  return 'system';
}

function systemPrefers(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function usePrefersReducedMotion() {
  const [mode, setMode] = useState<ReducedMotionMode>(() =>
    typeof window === 'undefined' ? 'system' : readMode(),
  );
  const [system, setSystem] = useState(() =>
    typeof window === 'undefined' ? false : systemPrefers(),
  );

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setSystem(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    localStorage.setItem(RM_STORAGE_KEY, mode);
  }, [mode]);

  const reducedMotion = mode === 'on' || (mode === 'system' && system);

  return { reducedMotion, mode, setMode };
}
