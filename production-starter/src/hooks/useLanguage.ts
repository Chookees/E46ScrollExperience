import { useCallback, useEffect, useState } from 'react';
import { LANG_STORAGE_KEY } from '../config';
import type { Language } from '../types';

function readLang(): Language {
  const stored = localStorage.getItem(LANG_STORAGE_KEY);
  return stored === 'en' ? 'en' : 'de';
}

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(() =>
    typeof window === 'undefined' ? 'de' : readLang(),
  );

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
  }, []);

  const toggle = useCallback(() => {
    setLanguageState((prev) => (prev === 'de' ? 'en' : 'de'));
  }, []);

  return { language, setLanguage, toggle };
}
