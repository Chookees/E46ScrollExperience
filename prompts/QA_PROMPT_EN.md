# QA Prompt

Audit the E46 scroll experience as a senior front-end, WebGL, accessibility and performance QA engineer.

Verify:

1. Desktop vehicle stays upper-right except intentional close-ups.
2. Mobile vehicle remains behind text and visible through local overlays.
3. All scene values derive from one normalized progress value.
4. Slow scrolling reveals no camera, model or color discontinuities.
5. Background interpolation is perceptual and color labels do not flicker.
6. Hood pivot and facelift geometry are correct.
7. All eight vehicle variants are reachable.
8. German/English switching preserves progress.
9. Reduced-motion mode is complete.
10. WebGL failure still exposes all content.
11. No sound autoplay.
12. Dynamic text contrast remains WCAG AA.
13. Frame pacing and memory are acceptable on desktop and mainstream mobile.
14. Attribution and independent-project disclaimer are visible.

Test at 360×640, 390×844, 768×1024, 1440×900 and 2560×1080. Return a severity-ranked issue list with exact reproduction steps and recommended fixes.
