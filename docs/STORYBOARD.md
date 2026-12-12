# Homepage story: "Stained on purpose"

One continuous 3D scene, driven by scroll position (GSAP ScrollTrigger scrubbing a single timeline into React Three Fiber). Scroll position maps to timeline progress, so scrolling up plays every transition in reverse exactly. The page scrolls normally the whole time: no scroll-jacking. Captions are real HTML beside the canvas.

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

## Three versions, one text

- **Desktop 3D.** Canvas is fixed beside scrolling caption blocks. Loaded after first paint (dynamic import when idle), so text and buttons appear first. Rendering pauses when the canvas leaves the viewport or the tab is hidden. Draco/Meshopt-compressed geometry, KTX2 textures, a total 3D budget of about 600 KB.
- **Mobile 3D (lighter, not shrunk).** Canvas above captions, square. Fewer instances in the weave, no displacement, lower pixel ratio (max 1.5). Scenes 2 and 3 merge into one. Cursor sway becomes a slow idle sway.
- **Stills.** For reduced motion, for no WebGL, and as the server-rendered HTML under the canvas. The eight SVG frames now on the homepage are these stills, and they already respond to the light switch.

## Direction summary

- **Colour.** Cabinet greys (`#e3e4e2` wall, `#f6f6f4` panel), near-black blue-grey text (`#1a222b`), one accent: indigo dye blue `#253585`. Strong colour comes only from the materials (turmeric, tea, beetroot, red soil, motor oil), and the same colours code stain types in the catalogue.
- **Light modes.** D65 neutral, A warm (`#e9e0cf`), UV dark violet with light text. Every pair is AA or better.
- **Type.** Archivo at semi-expanded width (headings: technical, wide and distinctive), IBM Plex Sans (text), IBM Plex Mono with tabular figures (codes).
- **Layout.** Sample book: hairline rules, specification rows, pinked swatch edges, codes set in mono.
- **Motion.** The story is the one big moment. Elsewhere: swatches lift on hover, filters rearrange the grid. Nothing fades in on scroll.
