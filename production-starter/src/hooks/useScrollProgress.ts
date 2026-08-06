import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DAMPING_DESKTOP, DAMPING_REDUCED, DAMPING_TOUCH } from '../config';
import { isTouchPreferred } from '../lib/webglSupport';

gsap.registerPlugin(ScrollTrigger);

export function useScrollProgress(reducedMotion: boolean) {
  const target = useRef(0);
  const rendered = useRef(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    let lastPublished = -1;
    const touch = isTouchPreferred();

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        target.current = self.progress;
      },
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    const tick = () => {
      const damping = reducedMotion ? DAMPING_REDUCED : touch ? DAMPING_TOUCH : DAMPING_DESKTOP;
      rendered.current += (target.current - rendered.current) * damping;
      if (Math.abs(rendered.current - lastPublished) > 0.001) {
        lastPublished = rendered.current;
        setDisplay(rendered.current);
      }
      raf = requestAnimationFrame(tick);
    };

    ScrollTrigger.refresh();
    tick();

    return () => {
      trigger.kill();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [reducedMotion]);

  return { progress: display, progressRef: rendered, targetRef: target };
}
