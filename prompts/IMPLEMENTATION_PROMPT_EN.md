# Implementation Prompt — E46 Scroll Experience

You are a senior creative developer, real-time 3D engineer, interaction designer and front-end architect. Build a production-grade, bilingual, scroll-driven editorial website about the BMW E46 generation.

Read every file in this package before implementing. Treat the requirements below as binding unless a technical limitation is documented with a superior alternative.

## 1. Goal

Create one continuous, cinematic web experience in which a photoreal BMW E46 remains present while the user scrolls through the model family, engines, facelift evolution, M3/CSL and paint colors. The result must feel experimental and futuristic while carrying restrained visual references to the E46 release period from 1998 to 2006.

This is not a conventional card-based product site. It is one fluid scene controlled by scrolling.

## 2. Mandatory composition

### Desktop

- Keep the vehicle in the **upper-right portion of the viewport**.
- Never center the car as a full-screen hero object.
- Keep the main copy in a readable left column.
- Target vehicle footprint: approximately 46–54vw wide and 48–62vh high.
- Target visual center: approximately 74–78vw horizontally and 28–36vh vertically.
- Allow subtle right-edge bleed, but do not crop identifying features.
- The vehicle may temporarily move for engine/facelift close-ups, then return to the upper-right anchor.

### Mobile

- Put the vehicle **behind the text**, inside a fixed full-screen visual layer.
- Do not place it above the copy as a normal hero image.
- Scale the vehicle to approximately 125–160vw so it remains immersive.
- Use controlled opacity, local gradients and contrast correction so text remains legible.
- Avoid large opaque cards that completely hide the vehicle.

## 3. Technology

Use:

- Vite
- React
- TypeScript
- Three.js through `@react-three/fiber`
- `@react-three/drei`
- GSAP and ScrollTrigger
- GLB/GLTF with Meshopt or Draco compression
- KTX2/Basis textures where practical
- semantic HTML and native CSS

Do not add a heavy UI framework. Do not introduce smooth-scroll libraries unless they demonstrably improve the experience without breaking native scrolling, accessibility or mobile behavior.

## 4. Layer architecture

Create four coordinated fixed/flow layers:

1. Full-screen background shader.
2. Transparent fixed WebGL vehicle canvas.
3. Semantic scrolling content in normal document flow.
4. Fixed UI layer for navigation, language, current color, sound and reduced-motion controls.

The content layer must remain functional if WebGL fails.

## 5. Single master timeline

Drive the entire experience from one normalized progress value `p` between 0 and 1.

Do not create independent section timelines that reset camera, color or vehicle transforms. Section markers may calculate ranges, but camera position, look-at, vehicle rig, hood angle, facelift blend, model blend, lights and background color must all be functions of the same progress value.

Use damped interpolation between raw scroll progress and rendered progress. Desktop can use a scrub feel equivalent to roughly 1.0–1.4 seconds. Touch devices must preserve native scroll and use lighter damping.

Suggested progress allocation:

- 0.00–0.12 Hero
- 0.12–0.30 Models
- 0.30–0.47 Engines
- 0.47–0.61 Facelift
- 0.61–0.75 M3 / CSL
- 0.75–0.93 Colors
- 0.93–1.00 Legacy

## 6. Required scenes

### Hero

Show a calm front three-quarter view. The car enters and settles into the upper-right desktop anchor. The background begins in Black II and moves toward Carbon Black Metallic. Use restrained grid lines, technical labels and subtle scanline/noise texture.

### Model family

Include:

- Sedan
- Touring
- Coupé
- Convertible
- Compact
- M3 Coupé
- M3 Convertible
- M3 CSL

Transition models while maintaining a common floor plane, wheel contact and coherent camera. Use crossfade plus matched transforms, or topology-aware morphs where appropriate. Never teleport or hard cut. The Compact requires separate framing correction because of its shorter rear body. The convertible roof must be an authored state rather than a mesh scaled to zero.

### Engines

Move the camera toward the hood. Establish the hinge area before the hood begins opening. Animate the hood around a correct physical pivot. Reveal the engine bay and present four-cylinder petrol, inline-six petrol, diesel and S54 performance groupings.

Raise engine-bay lighting only after the hood has cleared the initial travel. Reduce background saturation slightly so mechanical detail remains readable.

### Facelift

Lock the camera to a symmetrical front view. Transition only the historically changed front components, including lights, indicators, bumper/intake and relevant panel details. Do not dissolve the entire vehicle.

Use pre-facelift and facelift assemblies with matched transforms. A brief comparison divider is allowed, but the actual change must remain a continuous geometry/material transition.

### M3 and CSL

Return to a low three-quarter view. Emphasize stance, arches, wheels, front intake and CSL-specific reduction. Make this chapter more focused and precise, not simply louder or faster.

### Colors

Continuously animate the page background through `assets/data/e46-colors.json`. Use OKLab or OKLCH interpolation. Never interpolate directly in sRGB.

The sequence must begin with standard neutral colors, continue through metallic neutrals and dark blues, then brighter blues, greens, yellows, reds and violets, and return through deep blue-black to black.

Each named paint receives a short hold zone. Show the nearest paint name discreetly. Background color changes must remain continuous even when the label changes.

Use darker derivatives of paint colors in the full background when necessary for contrast. Use the stronger exact color in rim lighting, floor reflection, small chips and optional vehicle paint.

### Legacy

Close any open components, return to the opening three-quarter composition, reduce chroma and finish in a deep neutral. The final message must celebrate the complete E46 family, not only the M3.

## 7. Camera and rigging

- Use authored camera paths, preferably Catmull-Rom or cubic Bézier for position.
- Interpolate look-at separately from position.
- Use quaternions for large rotations.
- Avoid raw Euler interpolation through major arcs.
- Keep wheel contact stable.
- Use semantic GLB node names defined in `docs/08_TECH_ARCHITECTURE.md`.
- Hood, wheels, roof and relevant panels need correct pivots.

## 8. Paint and lighting

Implement a credible automotive paint material with metallic/roughness, clearcoat, controlled clearcoat roughness and subtle microflake response. Do not use excessive bloom or mirror-like roughness.

Use a neutral studio environment plus authored key/rim lights. Environment intensity may change by scene. Color transitions should affect background, rim light and reflection in a coordinated way.

## 9. UI and period references

Use a minimal technical interface inspired by late-1990s/early-2000s instrumentation:

- thin rules and grid lines;
- small section indices;
- restrained monospaced metadata;
- compact bilingual labels;
- subtle scanline/noise texture;
- no fake Windows interface, no obvious Y2K cliché and no oversized neon HUD.

Do not use an official BMW roundel unless the project owner explicitly confirms trademark usage. A text-only E46 wordmark is provided.

## 10. Bilingual behavior

Support German and English without reloading. Store content in structured data. The language toggle must:

- update visible copy;
- update document `lang`;
- preserve scroll position and scene state;
- use accessible button labels;
- persist the choice locally.

## 11. Accessibility

- Keep all information in semantic HTML.
- Treat the canvas as decorative where equivalent copy exists.
- Support keyboard navigation.
- Provide `prefers-reduced-motion` behavior.
- Avoid screen-reader announcements on every color-frame update.
- Maintain WCAG AA contrast during dynamic colors.
- Do not autoplay sound.

Reduced-motion mode should show static compositions per section and gentle color crossfades, with hood/facelift transitions available through optional explicit controls.

## 12. Performance

Target:

- immediate semantic content render;
- hero GLB below roughly 4–6 MB compressed;
- deferred family/engine assets below roughly 18–25 MB total;
- adaptive DPR capped around 1.5–1.75 desktop and 1.0–1.25 mobile;
- automatic degradation of post-processing, environment resolution and paint flake when frame time remains high;
- a poster or image/video fallback for weak devices and failed WebGL.

Lazy-load alternate body variants and engine assemblies before their scene starts. Do not load the complete family before first meaningful paint.

## 13. Deliverables

Produce:

1. Complete source code.
2. Clear component and folder architecture.
3. A model-preparation document listing required GLB nodes and pivots.
4. Asset attribution page.
5. German/English content files.
6. Responsive implementation matching the mandatory composition.
7. Reduced-motion and WebGL fallback.
8. Performance diagnostics and adaptive-quality logic.
9. README with setup, build and deployment instructions.
10. A QA report covering 360×640, 390×844, 768×1024, 1440×900 and ultrawide layouts.

## 14. Acceptance criteria

The implementation is rejected if any of the following are true:

- the desktop car is centered instead of upper-right;
- the mobile car is placed above the text instead of behind it;
- background colors jump abruptly;
- color interpolation uses plain sRGB;
- sections visibly reset the camera or scene;
- model changes hard cut or teleport;
- the hood rotates around an incorrect pivot;
- the facelift dissolves the entire car;
- content becomes inaccessible without WebGL;
- sound autoplays;
- no reduced-motion path exists;
- licensing and attribution are omitted.

Start from the production starter in this package, but refactor it where necessary. The prototype is a behavioral reference, not a visual quality target.
