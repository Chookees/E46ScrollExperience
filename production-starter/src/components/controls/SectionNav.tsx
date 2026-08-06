import { navLabels } from '../../data/content';
import type { Language, SceneId } from '../../types';

const NAV_SCENES: { id: SceneId | 'hero'; key: keyof ReturnType<typeof navLabels> }[] = [
  { id: 'hero', key: 'overview' },
  { id: 'models', key: 'models' },
  { id: 'engines', key: 'engines' },
  { id: 'facelift', key: 'facelift' },
  { id: 'performance', key: 'performance' },
  { id: 'colors', key: 'colors' },
  { id: 'legacy', key: 'legacy' },
];

export function SectionNav({
  language,
  active,
}: {
  language: Language;
  active: SceneId;
}) {
  const labels = navLabels(language);
  return (
    <nav className="section-nav" aria-label={language === 'de' ? 'Abschnitte' : 'Sections'}>
      {NAV_SCENES.map(({ id, key }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? 'true' : undefined}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          {labels[key]}
        </a>
      ))}
    </nav>
  );
}
