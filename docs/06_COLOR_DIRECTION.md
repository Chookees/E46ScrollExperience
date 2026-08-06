# Color Direction

## Important limitation

The RGB/OKLCH values in this package are **screen-direction approximations**, not paint-matching data. Real automotive paint depends on metallic flake, clear coat, lighting, viewing angle and color-managed photography.

## Required behavior

- Color change is continuous across the entire page.
- Use perceptual interpolation in OKLCH or OKLab, not straight sRGB interpolation.
- Each named paint receives a short hold zone where its exact display value is reached and its name is shown.
- Between named paints, the background travels through intermediate perceptual values without jumping.
- Keep the background darker than the raw paint sample where required for white text contrast.
- Use the exact paint sample more strongly in rim light, bloom halo, floor reflection and small UI chips.

## Ordered paint journey

The sequence begins with simple neutrals, moves through metallic neutrals and dark blues, then brighter blues, greens, yellows, reds and violets, finally returning through deep blue-black to black.

The full machine-readable sequence is in:

- `assets/data/e46-colors.json`
- `assets/data/e46-colors.csv`

## Interpolation

For progress `p`, find the surrounding paint stops and apply:

1. smoothstep to local segment progress;
2. OKLab/OKLCH interpolation;
3. optional cubic easing of lightness separate from hue/chroma;
4. contrast correction against foreground text;
5. low-frequency noise and vignette overlays after color calculation.

## Color name presentation

Desktop:

```text
CURRENT COLOR / AKTUELLE FARBE
Laguna Seca Blue
Individual · 448
```

Mobile:

```text
Laguna Seca Blue · 448
```

The label should be small, persistent and placed away from the main heading. It may sit bottom-right or near the vehicle, depending on local contrast.
