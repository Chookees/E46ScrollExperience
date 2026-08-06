# Responsive Specification

## Breakpoints

Use content-driven breakpoints rather than device names:

- `>= 1180px`: full desktop composition.
- `760–1179px`: compact desktop/tablet composition.
- `< 760px`: mobile layered composition.

## Desktop

- Navigation may be horizontal.
- Copy occupies the left 34–40%.
- Vehicle remains upper-right.
- Current paint label sits right or bottom-right.
- Section copy should never cover the grille, engine bay or facelift comparison line.

## Tablet

- Vehicle remains biased right but may move down by 5–10vh.
- Navigation collapses to section index plus language control.
- Close-up engine and facelift scenes may temporarily occupy more width.

## Mobile

- Vehicle moves behind the text.
- Use a fixed visual layer with `pointer-events: none`.
- Keep copy in normal document flow.
- Each copy block has generous top and bottom spacing so the background visual can breathe.
- Local overlay example:

```css
background: linear-gradient(
  90deg,
  color-mix(in oklab, var(--scene-color) 28%, rgba(4,7,10,.90)),
  rgba(4,7,10,.48) 70%,
  transparent
);
```

- Do not hide the vehicle entirely behind opaque panels.
- Do not place the vehicle above text as a conventional mobile hero image.

## Orientation changes

On orientation change:

- recompute camera framing and DPR;
- cancel stale GSAP/ScrollTrigger measurements;
- refresh section offsets after fonts and model bounds have settled;
- preserve normalized progress.
