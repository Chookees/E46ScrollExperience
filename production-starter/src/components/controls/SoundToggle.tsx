import type { Language } from '../../types';

export function SoundToggle({
  on,
  onChange,
  language,
}: {
  on: boolean;
  onChange: (next: boolean) => void;
  language: Language;
}) {
  const label =
    language === 'de'
      ? on
        ? 'Ton an (Platzhalter)'
        : 'Ton aus (Platzhalter)'
      : on
        ? 'Sound on (stub)'
        : 'Sound off (stub)';

  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <img src="/assets/ui/sound-icon.svg" alt="" width={18} height={18} />
    </button>
  );
}
