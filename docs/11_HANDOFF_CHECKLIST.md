# Handoff Checklist

## Before implementation

- [ ] Confirm editorial/non-official status and legal disclaimer.
- [ ] Select and license the 3D source model.
- [ ] Verify that all body variants are available or can be modelled consistently.
- [ ] Confirm pre-facelift/facelift applicability by body style.
- [ ] Approve bilingual copy.
- [ ] Approve color order and screen approximations.

## 3D preparation

- [ ] Correct pivots for hood, wheels and convertible roof where used.
- [ ] Consistent world scale and wheel contact plane.
- [ ] Separate paint, glass, trim, lights and wheel materials.
- [ ] Stable semantic node names.
- [ ] LOD0/LOD1/LOD2.
- [ ] Meshopt or Draco compression.
- [ ] KTX2 textures.
- [ ] No hidden high-poly interior parts in exterior-only scenes.

## Implementation

- [ ] Desktop vehicle pinned upper-right.
- [ ] Mobile vehicle behind text.
- [ ] One normalized scroll timeline.
- [ ] Continuous perceptual color interpolation.
- [ ] Paint name updates discretely without flicker.
- [ ] Hood and facelift animations use real geometry.
- [ ] Language toggle works without page reload.
- [ ] Reduced motion works.
- [ ] Fallback works without WebGL.

## QA

- [ ] 360×640, 390×844, 768×1024, 1440×900 and ultrawide tested.
- [ ] No horizontal overflow.
- [ ] No text under unreadable vehicle highlights.
- [ ] Scroll progress remains stable after resize and orientation change.
- [ ] Page remains usable before 3D finishes loading.
- [ ] License attribution is included in the final deployment.
