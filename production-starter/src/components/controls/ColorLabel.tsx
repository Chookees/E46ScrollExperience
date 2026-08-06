import { useEffect, useRef, useState } from 'react';
import type { Language, PaintStop } from '../../types';

export function ColorLabel({ paint, language }: { paint: PaintStop; language: Language }) {
  const [announce, setAnnounce] = useState('');
  const lastKey = useRef('');

  useEffect(() => {
    const key = `${paint.id}:${paint.code}`;
    if (key === lastKey.current) return;
    lastKey.current = key;
    const name = language === 'de' ? paint.name_de : paint.name_en;
    const t = window.setTimeout(() => setAnnounce(name), 150);
    return () => window.clearTimeout(t);
  }, [paint.id, paint.code, paint.name_de, paint.name_en, language]);

  return (
    <aside className="paint-label" aria-hidden={false}>
      <small>{language === 'de' ? 'AKTUELLE FARBE' : 'CURRENT COLOR'}</small>
      <strong>{language === 'de' ? paint.name_de : paint.name_en}</strong>
      <span>
        {paint.code} · {paint.category.toUpperCase()}
      </span>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </aside>
  );
}
