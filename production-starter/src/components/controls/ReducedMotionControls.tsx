import type { Language, ReducedMotionMode, SceneId } from '../../types';

export function ReducedMotionControls({
  language,
  reducedMotion,
  mode,
  onMode,
  section,
  hoodOpen,
  faceliftOn,
  onHood,
  onFacelift,
}: {
  language: Language;
  reducedMotion: boolean;
  mode: ReducedMotionMode;
  onMode: (m: ReducedMotionMode) => void;
  section: SceneId;
  hoodOpen: boolean;
  faceliftOn: boolean;
  onHood: () => void;
  onFacelift: () => void;
}) {
  const cycle = () => {
    const order: ReducedMotionMode[] = ['system', 'on', 'off'];
    const i = order.indexOf(mode);
    onMode(order[(i + 1) % order.length]);
  };

  const modeLabel =
    language === 'de'
      ? mode === 'on'
        ? 'Bewegung reduziert: an'
        : mode === 'off'
          ? 'Bewegung reduziert: aus'
          : 'Bewegung: System'
      : mode === 'on'
        ? 'Reduced motion: on'
        : mode === 'off'
          ? 'Reduced motion: off'
          : 'Motion: system';

  return (
    <div className="rm-controls">
      <button type="button" className="text-btn" onClick={cycle} aria-label={modeLabel}>
        {language === 'de' ? 'RM' : 'RM'}
      </button>
      {reducedMotion && (section === 'engines' || section === 'facelift' || true) && (
        <>
          <button type="button" className="text-btn" onClick={onHood}>
            {language === 'de'
              ? hoodOpen
                ? 'Haube schließen'
                : 'Haube öffnen'
              : hoodOpen
                ? 'Close hood'
                : 'Open hood'}
          </button>
          <button type="button" className="text-btn" onClick={onFacelift}>
            {language === 'de'
              ? faceliftOn
                ? 'Vorfacelift'
                : 'Facelift zeigen'
              : faceliftOn
                ? 'Pre-facelift'
                : 'Show facelift'}
          </button>
        </>
      )}
    </div>
  );
}
