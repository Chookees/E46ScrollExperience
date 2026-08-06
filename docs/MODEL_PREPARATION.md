# Model Preparation — E46 Scroll Experience

This document defines the GLB node contract, pivots, LODs, and loading split required by the production app (`production-starter/`). Aligns with `docs/08_TECH_ARCHITECTURE.md` and `prompts/3D_ASSET_PREPARATION_PROMPT_EN.md`.

## Deliverable assets

| File | Budget | When loaded |
|---|---|---|
| `public/assets/models/e46-hero-low.glb` | ~4–6 MB Meshopt | After first paint |
| `public/assets/models/e46-family-deferred.glb` | part of 18–25 MB total | Prefetch ~`p ≥ 0.08` |
| `public/assets/models/e46-engines-deferred.glb` | part of 18–25 MB total | Prefetch ~`p ≥ 0.25` |
| `public/assets/models/poster.webp` | small | WebGL fail / quality=poster |

Until assets exist, `MODEL_URL` / `MODEL_HERO_URL` remain `null` and the app uses `PlaceholderSemanticRig` with the same control API.

## Required semantic nodes

Exact names (case-sensitive):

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

Optional roof nodes for convertibles: authored open/closed states (never scale-to-zero the cabin).

## Pivots

| Node | Pivot rule |
|---|---|
| `HOOD` | Hinge at rear edge of hood (local X rotation opens upward/back). Origin at hinge, not mesh AABB center. |
| `FRONT_*` | Matched world transforms between pre and facelift assemblies. |
| `WHEELS_*` | Contact plane aligned across body variants (shared wheelbase). |
| Bodies | Common floor contact; Compact may need shorter rear — camera bias handled in `sceneSampler`. |

## Materials

- `PAINT`: MeshPhysicalMaterial params — metallic ~0.65–0.9, roughness ~0.18–0.34, clearcoat + clearcoatRoughness; optional flake shader when quality=high.
- Do not rely on anonymous Blender-generated names.

## Compression

- Prefer **Meshopt** GLB; Draco optional via drei `useGLTF(url, draco?, meshopt?)`.
- KTX2 textures where authored.

## Wiring

1. Place files under `production-starter/public/assets/models/`.
2. Set `VITE_MODEL_HERO_URL` / `MODEL_HERO_URL` in `src/config.ts`.
3. Optionally set family/engines deferred URLs.
4. Missing nodes: feature channel no-ops; app must not crash.

## Verification checklist

- [ ] All eight `BODY_*` present and crossfade-safe
- [ ] Hood opens about hinge in engines window
- [ ] Facelift changes only `FRONT_*`
- [ ] Engine groups visible after hood ≥ 20% travel
- [ ] Hero GLB ≤ ~6 MB compressed
