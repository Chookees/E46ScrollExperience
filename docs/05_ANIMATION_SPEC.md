# Animation Specification

## Master principle

Create one master animation model driven by normalized page progress `p ∈ [0,1]`. Sections provide semantic markers, but they do not own isolated timelines. This prevents the visible reset that occurs when separate ScrollTriggers fight each other.

## Scroll behavior

- Desktop: smooth scrub equivalent to approximately `1.0–1.4 seconds` of catch-up.
- Touch devices: direct but damped progress; do not add synthetic inertial scrolling that conflicts with native touch.
- Use requestAnimationFrame for scene updates.
- Interpolate camera and rig values with critically damped motion or quaternion/vector lerp.
- Never map raw wheel delta directly to animation state.

## Vehicle placement

### Desktop

```text
visual-layer: fixed; inset: 0; pointer-events: none
vehicle target center: 74vw / 31vh
vehicle max width: 54vw
vehicle max height: 62vh
copy max width: 36rem or 38vw
```

The vehicle may move within the upper-right quadrant during close-up scenes, but it should return to the same spatial anchor after each close-up.

### Mobile

```text
visual-layer: fixed; inset: 0; z-index below content
vehicle width: 125–160vw
vehicle center x: 54–64vw
vehicle center y: 31–46vh
content layer: z-index above visual layer
```

Use per-section masks and gradients to preserve text contrast. Avoid blurring the entire car.

## Camera keyframes

| Progress | Position intent | Look-at intent |
|---:|---|---|
| 0.00 | front three-quarter, medium distance | grille/left headlight |
| 0.16 | side-biased family framing | cabin center |
| 0.32 | approach front-left hood corner | hood seam |
| 0.42 | close engine reveal | engine center |
| 0.50 | symmetrical front | badge/grille midpoint |
| 0.66 | low M3 three-quarter | front axle / shoulder line |
| 0.82 | calm color showcase | body side reflection |
| 1.00 | opening composition, slightly wider | vehicle center |

Use Catmull-Rom or authored cubic Bézier curves for position, with independent look-at interpolation. Do not rotate the camera by Euler angles across large arcs.

## Hood animation

- Model hood as a separate object with a correct hinge pivot.
- Progress window: approximately 0.34–0.42.
- Rotation: authored from closed state to real opening angle.
- Add slight secondary movement to gas struts only when the model supports it.
- Engine light should rise after the hood has cleared the first 20–30% of travel.

## Facelift transition

Preferred implementation order:

1. Use dedicated pre-facelift and facelift front assemblies.
2. Match their transforms precisely.
3. Crossfade materials only for the first 20% of the transition.
4. Morph or swap geometry through a controlled mask.
5. Finish with the facelift assembly fully opaque and the pre-facelift assembly disabled.

Do not dissolve the entire vehicle. Only the changed front-end components should transition.

## Model transitions

- Shared wheelbase alignment where possible.
- Crossfade duration equivalent to 4–7% of total page progress.
- Door/window silhouettes may morph only when topology permits.
- Cabrio roof state should be authored, not scaled away.
- Compact requires its own camera correction due to shorter rear body.

## Text motion

- 12–24 px vertical travel maximum.
- Opacity and blur may be used sparingly.
- No flying characters, oversized kinetic type or scroll-jacking.
- Current paint label may use a 150–250 ms crossfade once the nearest named stop changes.

## Reduced motion

When `prefers-reduced-motion: reduce` is active:

- disable continuous camera travel;
- show one static vehicle composition per section;
- keep the color sequence as gentle 400–700 ms crossfades;
- disable hood and facelift morphing unless initiated by a button;
- preserve all content and model navigation.
