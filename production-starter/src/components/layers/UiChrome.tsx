import { LanguageToggle } from '../controls/LanguageToggle';
import { SoundToggle } from '../controls/SoundToggle';
import { ReducedMotionControls } from '../controls/ReducedMotionControls';
import { SectionNav } from '../controls/SectionNav';
import { ColorLabel } from '../controls/ColorLabel';
import type { Language, PaintStop, ReducedMotionMode, SceneId } from '../../types';

export function UiChrome({
  language,
  onLanguage,
  paint,
  soundOn,
  onSound,
  reducedMotion,
  rmMode,
  onRmMode,
  section,
  hoodOpen,
  faceliftOn,
  onHood,
  onFacelift,
  skipLabel,
}: {
  language: Language;
  onLanguage: (l: Language) => void;
  paint: PaintStop;
  soundOn: boolean;
  onSound: (v: boolean) => void;
  reducedMotion: boolean;
  rmMode: ReducedMotionMode;
  onRmMode: (m: ReducedMotionMode) => void;
  section: SceneId;
  hoodOpen: boolean;
  faceliftOn: boolean;
  onHood: () => void;
  onFacelift: () => void;
  skipLabel: string;
}) {
  return (
    <>
      <a className="skip-link" href="#main">
        {skipLabel}
      </a>
      <header className="topbar">
        <div className="brand">
          E46 <span>1998—2006</span>
        </div>
        <SectionNav language={language} active={section} />
        <div className="topbar-controls">
          <LanguageToggle language={language} onChange={onLanguage} />
          <SoundToggle on={soundOn} onChange={onSound} language={language} />
          <ReducedMotionControls
            language={language}
            reducedMotion={reducedMotion}
            mode={rmMode}
            onMode={onRmMode}
            section={section}
            hoodOpen={hoodOpen}
            faceliftOn={faceliftOn}
            onHood={onHood}
            onFacelift={onFacelift}
          />
        </div>
      </header>
      <ColorLabel paint={paint} language={language} />
    </>
  );
}
