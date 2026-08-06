# Asset Acquisition and Preparation

## Included custom assets

All custom assets are individual files under `assets/`:

- color data in JSON and CSV;
- bilingual content data;
- storyboard data;
- UI icons and overlays in SVG;
- background and paint shaders in GLSL;
- vector vehicle placeholder for prototypes;
- licensed reference photography.

## Photoreal 3D model

A production-quality E46 family model is the one asset that should not be improvised. Candidate Creative Commons sources are listed in `assets/sources/THIRD_PARTY_ASSET_MANIFEST.*`.

Before production use:

1. Recheck the source page and exact license.
2. Download from the original source account.
3. Preserve author attribution.
4. Confirm that commercial use is permitted for the intended project.
5. Audit texture licenses separately.
6. Remove any unrelated tuning parts unless intentionally featured.
7. Retopologize and split the model according to `docs/08_TECH_ARCHITECTURE.md`.
8. Create LODs and compressed GLBs.

## Reference photography

The included reference images are for editorial/reference use and model identification. They are not cut-out hero renders. Their licenses and source links are documented in `assets/reference-photos/ATTRIBUTION.md`.

## Required final rendered assets

The production implementation should ultimately contain:

- `e46-hero-low.glb`
- `e46-family-deferred.glb`
- `e46-engines-deferred.glb`
- `e46-mobile-poster.avif`
- `e46-mobile-fallback.mp4` or an AVIF/WebP sequence
- `studio-neutral-1k.hdr` or an equivalent licensed environment
- `paint-flake.ktx2`
- optional subtle engine and ambience audio with explicit user activation
