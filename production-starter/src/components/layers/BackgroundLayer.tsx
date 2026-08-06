import type { CSSProperties } from 'react';

export function BackgroundLayer({
  sceneColor,
  textBg,
}: {
  sceneColor: string;
  textBg: string;
}) {
  return (
    <>
      <div
        className="background"
        style={{ '--scene': sceneColor, '--scene-text-bg': textBg } as CSSProperties}
        aria-hidden="true"
      />
      <div className="grid" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />
    </>
  );
}
