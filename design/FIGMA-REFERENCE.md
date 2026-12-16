# Premium Stays reference — landing implementation

Required Figma reference (from the Phase 1 handout):
https://www.figma.com/design/WzLfmx2oVEO1WPInGR5ZkZ/Premium-Stays-website-Template--Community-?node-id=0-1

The team supplied CSS exports for the light and dark desktop frames. Their original contents are retained in `figma-light-export.txt` and `figma-dark-export.txt`. The landing page was rebuilt in `frontend/index.html`, `frontend/css/figma-home.css`, and `frontend/js/home.js` using the exported geometry. Other pages continue to use the original shared styles.

| Reference element | Position / size in CSS pixels |
|---|---|
| Both desktop frames | 1280 × 4888 |
| Hero image | x 0, y 0, 1280 × 785 |
| Intro title | x 333, y 954, 288 × 126 |
| Intro paragraph | x 677, y 885, 519 × 220 |
| Four photo cards | x 75 / 367 / 659 / 951, y 1263, 254 × 373 each |
| Features | y 1748 and 1975; third row in light at y 2221 |
| FAQ image | x 70, y 2491, 471 × 438 |
| FAQ rows | x 588, y 2596 / 2668 / 2740 / 2812, 622px wide |
| Review cards | x 80 / 658, y 3146, 542 × 229 each |
| Gallery center image | x 398, y 3782, 663 × 467 |
| CTA panel | x 112, y 4446, 1056 × 222 |
| Footer | x 0, y 4612, 1280 × 276 |

Light background: `#F7F7F7`; dark background: `#23262D`; gold accents: `#FFA600` / `#FEA500`. Fonts requested by the export are Roslindale, Manrope, EB Garamond, Raleway and Playfair Display SC. The latter four are requested via Google Fonts; Roslindale uses the local installed family when available and Georgia otherwise. No proprietary font is distributed. The original image references and vector outlines are missing from the CSS export. Existing Yummy food illustrations and Font Awesome icons are used in their place, with a new composite hero illustration. Text is adapted to the delivery concept. Illustrative testimonials are explicitly labeled as samples, not actual customer reviews. The extra duplicate light feature group at y=1037 overlaps the introductory content; it was not repeated. Some navigation controls, gallery controls, and the logo are interpretations necessary to retain the functional food delivery application. The reference CTA overlaps the footer by 56px; the same geometry is retained. The 1280px desktop frame is deliberately fixed, so smaller displays scroll horizontally rather than reflowing the graded desktop layout.

The original Figma frame image was not provided, so visual pixel-perfect matching is not certified. Compare the two generated screenshots against the actual original Figma frames before submitting. This is an HTML/CSS/JS implementation of the reference, not a new editable `.fig` file.

## Verification

Chromium rendered both frames at exactly 1280 × 4888. Using intercepted fetch responses from the same seed restaurant dataset, four API cards appeared, the light/dark theme toggle, FAQ accordion, review controls, and gallery controls worked, and no JavaScript page errors occurred. The preview environment blocked normal browser navigation and remote fonts; screenshots use local fallback fonts. The live Node/MongoDB integration still needs the local test described in README.
