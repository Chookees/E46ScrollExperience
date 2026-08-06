import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { MODEL_HERO_URL, MODEL_FAMILY_URL, MODEL_ENGINES_URL, PREFETCH_FAMILY_AT, PREFETCH_ENGINES_AT } from './config';
import { colors } from './data/colors';
import { desaturateOklabRgb, interpolatePaint, nearestPaint, paintIndexAndBlend } from './lib/colorInterpolation';
import { darkerSceneDerivative } from './lib/contrast';
import { sampleScene } from './lib/sceneSampler';
import { detectWebGL } from './lib/webglSupport';
import { useScrollProgress } from './hooks/useScrollProgress';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useLanguage } from './hooks/useLanguage';
import { useAdaptiveQuality } from './hooks/useAdaptiveQuality';
import { BackgroundLayer } from './components/layers/BackgroundLayer';
import { ScrollNarrative } from './components/layers/ScrollNarrative';
import { UiChrome } from './components/layers/UiChrome';
import { PerfHud } from './components/diagnostics/PerfHud';
import { sectionAt } from './data/sectionRanges';

const ExperienceCanvas = lazy(() =>
  import('./components/layers/ExperienceCanvas').then((m) => ({ default: m.ExperienceCanvas })),
);

function useDebugPerf() {
  return useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('debug') === 'perf';
  }, []);
}

export default function App() {
  const { language, setLanguage } = useLanguage();
  const { reducedMotion, mode: rmMode, setMode: setRmMode } = usePrefersReducedMotion();
  const { progress, progressRef } = useScrollProgress(reducedMotion);
  const webglOk = useMemo(() => detectWebGL(), []);
  const { quality, setQuality, dprCap, forcePoster } = useAdaptiveQuality(webglOk);
  const [soundOn, setSoundOn] = useState(false);
  const [hoodOverride, setHoodOverride] = useState<number | null>(null);
  const [faceliftOverride, setFaceliftOverride] = useState<number | null>(null);
  const debugPerf = useDebugPerf();
  const [fps, setFps] = useState(60);

  const sample = useMemo(
    () => sampleScene(progress, { reducedMotion }),
    [progress, reducedMotion],
  );
  const section = sectionAt(progress);
  const paint = nearestPaint(colors, progress);
  const { colorIndex, colorBlend } = paintIndexAndBlend(colors, progress);

  let sceneColor = interpolatePaint(colors, progress);
  if (sample.bgDesaturate > 0) {
    sceneColor = desaturateOklabRgb(sceneColor, sample.bgDesaturate);
  }
  // Gentle RM color: CSS transition handles 400–700ms via class
  const textBg = darkerSceneDerivative(sceneColor, 0.28);

  useEffect(() => {
    if (!webglOk) forcePoster();
  }, [webglOk, forcePoster]);

  // Deferred asset prefetch hooks (no-op until URLs set)
  useEffect(() => {
    if (progress >= PREFETCH_FAMILY_AT && MODEL_FAMILY_URL) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = MODEL_FAMILY_URL;
      document.head.appendChild(link);
    }
  }, [progress]);

  useEffect(() => {
    if (progress >= PREFETCH_ENGINES_AT && MODEL_ENGINES_URL) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = MODEL_ENGINES_URL;
      document.head.appendChild(link);
    }
  }, [progress]);

  useEffect(() => {
    if (!debugPerf) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      frames++;
      if (now - last >= 500) {
        setFps((frames * 1000) / (now - last));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [debugPerf]);

  // Reset RM overrides when leaving RM
  useEffect(() => {
    if (!reducedMotion) {
      setHoodOverride(null);
      setFaceliftOverride(null);
    }
  }, [reducedMotion]);

  const statusLabel =
    quality === 'poster' || !webglOk
      ? language === 'de'
        ? 'Darstellung vereinfacht'
        : 'Simplified view'
      : undefined;

  void colorIndex;
  void colorBlend;
  void setQuality;

  return (
    <div
      className={`app${reducedMotion ? ' is-reduced-motion' : ''}`}
      style={{ '--scene': sceneColor, '--scene-text-bg': textBg } as CSSProperties}
    >
      <BackgroundLayer sceneColor={sceneColor} textBg={textBg} />
      <Suspense fallback={null}>
        <ExperienceCanvas
          modelUrl={MODEL_HERO_URL}
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          quality={quality}
          dprCap={dprCap}
          webglOk={webglOk}
          hoodOverride={hoodOverride}
          faceliftOverride={faceliftOverride}
          statusLabel={statusLabel}
        />
      </Suspense>
      <UiChrome
        language={language}
        onLanguage={setLanguage}
        paint={paint}
        soundOn={soundOn}
        onSound={setSoundOn}
        reducedMotion={reducedMotion}
        rmMode={rmMode}
        onRmMode={setRmMode}
        section={section}
        hoodOpen={(hoodOverride ?? 0) > 0.5}
        faceliftOn={(faceliftOverride ?? 0) > 0.5}
        onHood={() => setHoodOverride((h) => ((h ?? 0) > 0.5 ? 0 : 1))}
        onFacelift={() => setFaceliftOverride((f) => ((f ?? 0) > 0.5 ? 0 : 1))}
        skipLabel={language === 'de' ? 'Zum Inhalt' : 'Skip to content'}
      />
      <ScrollNarrative language={language} />
      <div className="progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      {debugPerf && (
        <PerfHud fps={fps} dpr={dprCap} quality={quality} section={section} p={progress} />
      )}
    </div>
  );
}
