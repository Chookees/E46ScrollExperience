# 3D Asset Preparation Prompt

You are a senior automotive 3D technical artist. Prepare a web-optimized BMW E46 GLB asset set for a scroll-driven editorial experience.

## Required variants

- Sedan
- Touring
- Coupé
- Convertible
- Compact
- M3 Coupé
- M3 Convertible
- M3 CSL
- historically appropriate pre-facelift/facelift front assemblies

## Required semantic nodes

Use the exact naming contract documented in `docs/08_TECH_ARCHITECTURE.md`. Add custom metadata for variant, model year range and visibility group.

## Rigging

- Correct hood pivot and authored open state.
- Correct wheel centers.
- Convertible roof states when feasible.
- Shared ground plane and consistent world scale.
- All variants face the same forward axis.
- Origin at a stable vehicle reference point, not an arbitrary Blender cursor location.

## Materials

Split paint, glass, lights, chrome/trim, rubber, wheels, interior and engine materials. Provide neutral paint parameters suitable for runtime recoloring. Avoid baked body-color reflections.

## Optimization

Produce:

- LOD0 hero quality;
- LOD1 standard desktop/tablet;
- LOD2 mobile/fallback;
- Meshopt or Draco geometry compression;
- KTX2/Basis textures;
- no duplicate hidden geometry;
- separate deferred files for alternate bodies and engines if this reduces initial payload.

## Output

- `e46-hero-low.glb`
- `e46-family-deferred.glb`
- `e46-engines-deferred.glb`
- node manifest JSON
- material manifest JSON
- triangle/texture/memory report
- attribution and source-license record
