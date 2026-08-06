import { content, sceneOrder } from '../../data/content';
import type { Language } from '../../types';

export function ScrollNarrative({ language }: { language: Language }) {
  return (
    <main id="main">
      {sceneOrder.map((scene, index) => {
        const item = content[language][scene];
        return (
          <section id={scene} key={scene}>
            <div className="copy">
              <p className="eyebrow">{item.eyebrow}</p>
              {index === 0 ? <h1>{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.body}</p>
            </div>
          </section>
        );
      })}
      <footer className="site-footer">
        <a href="/attribution.html">
          {language === 'de' ? 'Quellen & Lizenzen' : 'Sources & licenses'}
        </a>
      </footer>
    </main>
  );
}
