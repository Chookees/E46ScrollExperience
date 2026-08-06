import { useEffect, useRef, useState } from 'react';
import type { QualityTier } from '../types';
import { DESKTOP_BREAKPOINT, DPR_CAP_DESKTOP, DPR_CAP_MOBILE } from '../config';

const FRAME_BUDGET_MS = 24;
const DEGRADE_AFTER_MS = 2000;

export function useAdaptiveQuality(enabled: boolean) {
  const [quality, setQuality] = useState<QualityTier>('high');
  const [dprCap, setDprCap] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < DESKTOP_BREAKPOINT
      ? DPR_CAP_MOBILE
      : DPR_CAP_DESKTOP,
  );
  const highSince = useRef<number | null>(null);
  const last = useRef(performance.now());

  useEffect(() => {
    const onResize = () => {
      setDprCap(window.innerWidth < DESKTOP_BREAKPOINT ? DPR_CAP_MOBILE : DPR_CAP_DESKTOP);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!enabled || quality === 'poster') return;
    let raf = 0;
    const tick = (now: number) => {
      const dt = now - last.current;
      last.current = now;
      if (dt > FRAME_BUDGET_MS) {
        if (highSince.current == null) highSince.current = now;
        else if (now - highSince.current > DEGRADE_AFTER_MS) {
          setQuality((q) => {
            if (q === 'high') return 'medium';
            if (q === 'medium') return 'low';
            return 'poster';
          });
          highSince.current = null;
          setDprCap((c) => Math.max(1, c - 0.25));
        }
      } else {
        highSince.current = null;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, quality]);

  const forcePoster = () => setQuality('poster');

  return { quality, setQuality, dprCap, forcePoster };
}
