# Homepage story: "Stained on purpose"

One continuous 3D scene in React Three Fiber, driven by scroll position. Each caption block's centre is a keyframe: progress is a pure function of scroll, so scrolling up plays every transition in reverse exactly. The page scrolls normally the whole time: no scroll-jacking. Captions are real HTML beside the canvas.

The setting throughout is the inside of a colour viewing cabinet: neutral grey walls, even top light, the sample as the only strong colour. The header light switch (D65 / A / UV) changes the scene's light colour and the page background. Under UV, white fabric glows blue (optical brightener).

| # | Scene | What the visitor sees | Transition to next (and back) | Caption |
|---|---|---|---|---|
| 1 | **Swatch** | A white pinked cotton swatch hangs from a clip on a rail, swaying slightly with the cursor. A turmeric-curry drop falls and soaks out along warp and weft (shader: stain front driven by a noise texture, faster along the yarn direction). | Camera dollies into the stain's edge. | **Stained on purpose.** Test fabrics, stain swatches and dishwasher plates for labs that develop dyes, pigments, auxiliaries and detergents. From Vapi, India, since 1982. Buttons: Find a test material / Request samples. "Skip to products" link. |
| 2 | **Thread** | Weave fills the screen, then individual twisted yarns, then one yarn alone, fibres catching light. | The single yarn is joined by others, which begin to interlace. | **It starts with the yarn.** Fibres, yarns, skeins and pre-weighed hanks. |
| 3 | **Weave** | Yarns go over and under into plain-weave cloth as you scroll (instanced tubes, weave progress bound to scroll). | Cloth pulls back and is cut into a strip. | **Woven and knitted, ready for dyeing.** RFD cloth; greige and dyed for auxiliary work. |
| 4 | **Dye** | A six-band multifibre strip: acetate, cotton, polyamide, polyester, acrylic, wool. Indigo dye rises from the bottom; each band takes a different depth. Band names labelled in HTML. | Strip slides apart into separate swatches that arrange into a grid. | **Six fibres. One dyebath.** Speaks to dye, pigment and auxiliary labs. |
| 5 | **Stain** | Grid of six swatches. Tea (leaves a ring), red soil (sits on the surface as particles), curry (soaks), beetroot, sebum (faint, greasy sheen), dirty motor oil (spreads). Tapping a swatch shows its name and TFI code in HTML. | Water sheet sweeps in from the left. | **Every stain behaves differently.** Link: Stain Library. |
| 6 | **Wash** *(Illustration)* | Water passes through the grid; some stains fade, others stay. | Water settles to a flat surface, from which a plate rises. | **A good test stain doesn't vanish. It tells you the difference.** Labelled "Illustration". |
| 7 | **Plate** | A white ceramic plate turns into view with dried egg, spinach and oat residue. Spray jets clean the left half. | Plate tilts flat; a measuring ring descends. | **The same idea, on a plate.** Link: Dishwasher plates. |
| 8 | **Measure** *(Illustration)* | A ring of light passes over a stained swatch; a reflectance curve (400–700 nm) draws itself beside it, before and after. Resolves into three choices. | End. Scrolling up reverses to scene 1. | **Then you measure.** Three choices: Dyes, pigments and auxiliaries / Laundry detergents / Dishwashing. Labelled "Illustration". |

## Three versions, one text (as built)

- **Desktop 3D.** The canvas is pinned in the right column beside the scrolling captions. It loads after first paint, when the browser is idle (`src/components/story/StoryStage.tsx`), so text and buttons appear first. Rendering stops when the stage is off screen and when the tab is hidden. All geometry and textures are generated in code: nothing is downloaded except the script, about 250 KB gzipped.
- **Phone 3D (lighter, not shrunk).** The canvas is pinned across the top of the screen and the captions scroll beneath it. It uses lower pixel density (max 1.5×), no antialiasing, fewer yarns in the weave, fewer tube segments and fewer spray particles. The swatch has an idle sway instead of following the cursor. Vertical swipes over the canvas scroll the page.
- **Stills.** Server-rendered captions with the eight SVG frames. Shown with reduced motion, without WebGL, with Data Saver, without JavaScript, if the 3D scene fails, and to anyone who presses "Show still images" (remembered on that device; "Show the 3D version of this story" switches back).
- **Light switch.** D65 / A tint the scene. Under UV, white cloth and yarn glow blue (optical brightener) while stains, dye and the ceramic plate go dark.
- **Honesty.** Scenes 6 and 8 carry an "Illustration" label in both the caption and the stage. The reflectance curves are illustrative shapes, not measurements. Scene 5 swatches link to the real product codes (TFI-57, red soil, TFI-22, TFI-60, TFI-29, TFI-55).

Code: `src/components/story/three/` (StoryCanvas, scenes, materials, tiles).

## Direction summary

- **Colour.** Cabinet greys (`#e3e4e2` wall, `#f6f6f4` panel), near-black blue-grey text (`#1a222b`), one accent: indigo dye blue `#253585`. Strong colour comes only from the materials (turmeric, tea, beetroot, red soil, motor oil), and the same colours code stain types in the catalogue.
- **Light modes.** D65 neutral, A warm (`#e9e0cf`), UV dark violet with light text. Every pair is AA or better.
- **Type.** Archivo at semi-expanded width (headings: technical, wide and distinctive), IBM Plex Sans (text), IBM Plex Mono with tabular figures (codes).
- **Layout.** Sample book: hairline rules, specification rows, pinked swatch edges, codes set in mono.
- **Motion.** The story is the one big moment. Elsewhere: swatches lift on hover, filters rearrange the grid. Nothing fades in on scroll.
