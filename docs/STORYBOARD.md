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
| 7 | **Plate** | A white ceramic plate turns into view with dried egg, spinach and oat residue. Spray jets clean the left half. | Plate tilts flat; a measuring ring descends. | **The same idea, on a plate.** Link: Stain tiles. |
| 8 | **Measure** *(Illustration)* | A ring of light passes over a stained swatch; a reflectance curve (400–700 nm) draws itself beside it, before and after. Resolves into three choices. | End. Scrolling up reverses to scene 1. | **Then you measure.** Three choices: Dyes, pigments and auxiliaries / Laundry detergents / Dishwashing. Labelled "Illustration". |

## Three versions, one text (as built)

- **Cinematic 3D (desktop).** A full-screen canvas is pinned behind the story and the captions scroll over it like title cards. It is one continuous world: the camera opens with a slow push-in on the swatch, then dives through the cloth into the yarn with a widening lens. It crane-arcs over the weave, across to the dye strip and stain tiles, down to the plate and on to the measuring ring. Dust drifts in the lamp's light beams over a faint measuring grid, with haze, a vignette and film grain. Subjects are framed to the right of the captions.
- **Overlay.** Viewfinder corners, a timeline bar under the header, scene name and number, jump links to each scene (large screens), and the light source as a lab would label it: D65 · 6504 K, A · 2856 K, UV · 365 nm. While you are inside the story the header turns dark.
- **Phone 3D.** The same film, framed with the subject in the upper half and captions at the bottom. Lower pixel density, no antialiasing, fewer particles, thinner haze. Vertical swipes scroll the page. On slow devices the pixel density drops to 1× automatically.
- **Stills.** Server-rendered captions with eight stills rendered from the 3D scenes (one per light source, `public/story/`), in the same dark setting. Shown with reduced motion, without WebGL, with Data Saver, without JavaScript, if the 3D scene fails, and to anyone who presses "Show still images" (remembered on that device).
- **Light switch.** D65 / A tint the scene and the room. Under UV, white cloth and yarn glow blue while stains, dye and ceramic go dark.
- **Honesty.** Scenes 6 and 8 carry an "Illustration" label in the caption and the overlay. The reflectance curves are illustrative shapes, not measurements. Scene 5 swatches link to real product codes.

Code: `src/components/story/three/` (StoryCanvas, cinema = camera path and atmosphere, scenes, materials, tiles).

## Direction summary

- **Colour.** Cabinet greys (`#e3e4e2` wall, `#f6f6f4` panel), near-black blue-grey text (`#1a222b`), one accent: indigo dye blue `#253585`. Strong colour comes only from the materials (turmeric, tea, beetroot, red soil, motor oil), and the same colours code stain types in the catalogue.
- **Light modes.** D65 neutral, A warm (`#e9e0cf`), UV dark violet with light text. Every pair is AA or better.
- **Type.** Archivo at semi-expanded width (headings: technical, wide and distinctive), IBM Plex Sans (text), IBM Plex Mono with tabular figures (codes).
- **Layout.** Sample book: hairline rules, specification rows, pinked swatch edges, codes set in mono.
- **Motion.** The story is the one big moment. Elsewhere: swatches lift on hover, filters rearrange the grid. Nothing fades in on scroll.

## Every other page: one storyline each (as built)

Each page places a 3D scene in its own layout with `<PageStory story="…" />` (`src/components/pagestory/`): in the empty column beside the heading, or in a band under the introduction where a real photograph already fills that column. The scene plays as its slot crosses the screen and runs a short opening animation on load. It never sits behind text, tables or forms. Every slot is labelled "Illustration".

| Page | Story |
| --- | --- |
| Products | A sample book fans open and pages through |
| Test fabrics and yarns | A cone unwinds and the yarn weaves into cloth |
| Standard test materials | Dye climbs a multifibre strip; a grey scale assembles |
| Stained fabrics | Nine stains soak in one by one, then a wash passes |
| Sanjay Shah & Associates | Four ready-for-dyeing swatches dip in turn into a dye bath, come out indigo, red, teal and black, then fan out like a shade card |
| Test Fab India | Nine soils settle into a grid, then sort into three columns by what they test: enzyme, bleach, detergency |
| Stain tiles | Glass, steel and melamine tiles turn in, take a food soil, then wash clean one after another |
| Each product page | The product itself (swatch or plate), scanned by a ring as you scroll |
| Stain Library | A carousel of stained swatches |
| Custom stain monitor | Stains drop into the cells of a carrier |
| Find by standard | A grey scale, then a multifibre strip slides in |
| Quality | Blue Wool references fade above a cover strip |
| About | 1976 cone, 1982 cloth, 2020 stain, today's range |
| Dealers | Routes arc from Vapi to the target markets |
| Contact | The globe closes in on Vapi |
| Downloads | The guide's pages turn |
| Knowledge | A macro weave builds pick by pick |
| Enquiry | A swatch on its clip |
| Thank you | A drop lands and soaks in |
| 404 | The stain washes out |

The same rules as the homepage apply: no 3D with reduced motion, without WebGL, with Data Saver, without JavaScript, or after "Show still images". A boot script in the root layout sets `html[data-three-d]` before first paint, so a slot that will stay empty takes no space. Stain tiles and product pages show their still image instead. Scenes are drawn only when something moves (`frameloop="demand"`) and load after the page is idle.

To re-render the homepage stills after changing a scene, see `scripts/render-story-stills.cjs`.

## Films: 3D through the whole page (as built)

Long pages also carry a scroll film (`src/components/film/`): a full-width, pinned dark stage where products stand on a rail running into the haze. Scrolling flies the camera from one product to the next; each turns to face you, plays its own short scene (a stain soaking in, dye climbing a strip, a plate being washed), and fades once the camera has passed. Captions are ordinary HTML that scroll over the stage. Product captions come straight from the product data (code, name, stain type, base fabric, uses) and link to the product page.

| Page | Film |
| --- | --- |
| Products | The four ranges (after the catalogue) |
| Stained fabrics | Nine stain types, one coded stain of each |
| Test fabrics and yarns | One material of each form: yarn, skein, woven, knitted, towel, tape |
| Standard test materials | Every reference material we supply |
| Sanjay Shah & Associates | From cone to shade card: yarn, cloth, sample book, multifibre, grey scale |
| Test Fab India | From one stain to a full test: stains, monitor, stain library, stain tiles |
| Stain tiles | One plate, three moments |
| About | The timeline: 1976, 1982, 2020, today |
| Quality | Make, check, label, trace |

A "Skip the film" link comes first for keyboard users. With 3D off the film is a plain list on the same dark band, with an illustrated swatch beside each product. The stage loads when the film comes near and unloads when it is far, so a page holds at most two 3D canvases. To add a film, build its stations and captions (see `reels.tsx`) and place `<Film />` outside the page container.

The catalogue also opens with "Start from your test": laundry and detergents, dyeing and auxiliaries, colour fastness, dishwashing. Each is a filtered view or the matching page, with a live count. The idea of organising by test comes from how established test-material suppliers group their ranges; nothing else was taken.


## Backdrop and lens effects (as built)

- **Page backdrop** (`src/components/backdrop/`): faint outlined swatches with a stain dot, and loose threads, hang in depth behind every page. Scrolling moves the camera down through them (half page speed at the middle plane), so near ones pass faster and each swatch turns as it goes by. Colours come from the page's light theme. It loads when the browser is idle, draws only while the page scrolls (`frameloop="demand"`), rests while a film or the home story fills the screen, and follows the same 3D switch as the stories (off for reduced motion, Data Saver, no WebGL or "Show still images").
- **Lens effects** (`PostFX` in `story/three/cinema.tsx`), on the home story and the films: a soft glow on the brightest highlights, stronger under UV, and on desktop a shallow depth of field focused on the subject (the camera rig sets `S.focus`). Beams, dust and the floor grid are left out of the focus depth. If frames run long, the blur goes first, then the glow, then the home story drops to 1× pixels.
- **Scroll cost**: films measure caption positions only when layout changes (ResizeObserver), not on every scroll event; the dark-header flag is written only when it flips; the film grain is static and unblended on phones.
