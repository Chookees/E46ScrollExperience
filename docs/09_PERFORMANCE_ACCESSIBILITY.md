# Performance and Accessibility

## Performance budgets

Recommended initial targets:

- Initial HTML/CSS/JS excluding 3D: under 350 KB compressed.
- Hero GLB: under 4–6 MB compressed.
- Deferred complete vehicle family: under 18–25 MB total, loaded by section.
- Texture maximum: generally 2K for body/trim, 1K for small parts; use 4K only when proven necessary.
- Desktop render scale: cap DPR around 1.5–1.75.
- Mobile render scale: cap DPR around 1.0–1.25.
- Aim for 60 fps on modern desktop and stable 30–60 fps on mainstream mobile.

## Adaptive quality

Reduce quality when:

- average frame time exceeds 24 ms for more than two seconds;
- device memory or GPU tier is low;
- the page is backgrounded;
- battery saver is detected where supported.

Adaptive actions:

- lower DPR;
- disable SSAO/bloom;
- reduce environment-map resolution;
- disable paint microflake normal;
- switch to static image sequence or poster.

## Accessibility

- All meaningful information exists in semantic HTML, not only in the canvas.
- Language toggle updates `lang` and visible copy.
- Controls are keyboard accessible.
- Paint names are announced only when explicitly focused or requested; do not spam screen readers on every scroll frame.
- Provide a reduced-motion path.
- Maintain WCAG AA text contrast through dynamic contrast correction and overlays.
- Canvas receives an accessible label but is otherwise decorative when equivalent HTML is present.

## Input behavior

- Never block native scrolling.
- Never require drag interaction to reach content.
- Avoid sound autoplay.
- Fullscreen and sound are optional enhancements, not requirements.
