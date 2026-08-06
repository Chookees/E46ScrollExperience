# Technical Architecture

## Recommended stack

- Vite + React + TypeScript
- Three.js through React Three Fiber
- React Three Drei for loaders, environment helpers and contact shadows
- GSAP ScrollTrigger for DOM timing and the global scroll timeline
- Native CSS for layout, type and responsive behavior
- GLTF/GLB with Draco or Meshopt compression and KTX2/Basis textures

This stack is appropriate because it separates page structure from real-time rendering while keeping the animation timeline controllable and debuggable.

## Runtime layers

1. **Background shader layer** — full viewport color field, vignette, noise and subtle release-era grid.
2. **3D vehicle layer** — fixed canvas, transparent background.
3. **Content layer** — semantic HTML sections in normal flow.
4. **UI layer** — navigation, language toggle, paint label, sound/reduced-motion controls.

## Scene state

Derive all state from a single progress object:

```ts
interface ExperienceState {
  progress: number;
  section: 'hero' | 'models' | 'engines' | 'facelift' | 'performance' | 'colors' | 'legacy';
  modelVariant: string;
  faceliftBlend: number;
  hoodOpen: number;
  colorIndex: number;
  colorBlend: number;
  language: 'de' | 'en';
}
```

## Model preparation contract

The final GLB should expose stable names or metadata for:

```text
BODY_SEDAN
BODY_TOURING
BODY_COUPE
BODY_CABRIO
BODY_COMPACT
BODY_M3_COUPE
BODY_M3_CABRIO
BODY_CSL
HOOD
ENGINE_4CYL
ENGINE_6CYL
ENGINE_DIESEL
ENGINE_S54
FRONT_PREFACELIFT
FRONT_FACELIFT
WHEELS_STANDARD
WHEELS_M3
WHEELS_CSL
GLASS
LIGHTS
TRIM
PAINT
```

Do not depend on anonymous Blender-generated node names.

## Paint material

Use a layered PBR material or MeshPhysicalMaterial extension with:

- base color;
- metallic approximately 0.65–0.9 for metallic paints;
- roughness 0.18–0.34 depending on lighting;
- clearcoat and clearcoat roughness;
- normal-scale microflake or a dedicated flake shader;
- environment intensity controlled per scene.

## Loading strategy

- Display HTML immediately.
- Load the lowest-cost hero model first.
- Defer alternate body variants and engine assemblies.
- Use a poster/fallback image for weak devices or failed WebGL.
- Do not block first content paint on the full 3D family.
