import type { Language } from '../../types';

export function LanguageToggle({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <button
      className="language"
      type="button"
      onClick={() => onChange(language === 'de' ? 'en' : 'de')}
      aria-label={language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
    >
      <span className={language === 'de' ? 'is-active' : ''}>DE</span>
      <i />
      <span className={language === 'en' ? 'is-active' : ''}>EN</span>
    </button>
  );
}
