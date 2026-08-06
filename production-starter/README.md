# E46 Scroll Experience

Production bilingual (DE/EN) scroll-driven editorial experience about the BMW E46. Built with Vite, React, TypeScript, React Three Fiber, drei, and GSAP ScrollTrigger.

## Setup

```bash
cd production-starter
npm install
npm run dev
```

Open the printed local URL. Semantic HTML content paints immediately; the WebGL layer uses a procedural placeholder until a prepared GLB is configured.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm run preview` | Preview `dist/` |
| `npm test` | Unit tests (sampler, color, ranges, contrast, camera) |

## Deploy

Static hosting: run `npm run build` and publish `dist/`. No backend required.

Optional env:

- `VITE_MODEL_HERO_URL` — hero GLB path
- `VITE_MODEL_FAMILY_URL` — deferred family GLB
- `VITE_MODEL_ENGINES_URL` — deferred engines GLB

## Architecture (four layers)

1. Background (OKLab `--scene` + grid)
2. Fixed transparent WebGL canvas / poster (`pointer-events: none`)
3. Scrolling semantic content (`<main><section>`)
4. Fixed UI chrome (nav, language, color label, sound stub, reduced-motion)

Single damped progress `p ∈ [0,1]` drives camera, rig, hood, facelift, paint, and lights via `sceneSampler`.

## Accessibility

- Content usable without WebGL (poster fallback)
- `prefers-reduced-motion` → static section poses; hood/facelift via explicit controls
- Language toggle updates copy + `document.lang`, preserves scroll/`p`
- Sound stub never autoplays
- Color name announced only on discrete change (`aria-live`)

Debug: append `?debug=perf` for FPS / DPR / quality / section / `p`.

## Content & data

- Colors: `src/data/e46-colors.json` (from package `assets/data/e46-colors.json`) — OKLab interpolation
- i18n: `src/data/i18n.de.json`, `src/data/i18n.en.json` (from package)

## Documentation

| Doc | Path |
|---|---|
| Model preparation (nodes / pivots) | [`../docs/MODEL_PREPARATION.md`](../docs/MODEL_PREPARATION.md) |
| Attribution / licenses | [`/attribution.html`](./public/attribution.html) (also linked in footer) |
| QA report (runtime) | [`../inDev/qa/QA_REPORT.md`](../inDev/qa/QA_REPORT.md) — written by QA |
| License notes | [`../LICENSE_NOTES.md`](../LICENSE_NOTES.md) |

## Adding the production model

See [`docs/MODEL_PREPARATION.md`](../docs/MODEL_PREPARATION.md). Place Meshopt GLBs under `public/assets/models/` and set URLs in `src/config.ts`.
