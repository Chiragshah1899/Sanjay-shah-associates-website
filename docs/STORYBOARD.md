# 3D: every page is one scroll movie

One 3D world is fixed behind the whole page, from the top to the footer (`src/components/world/`). The page's own sections are its chapters. As a chapter comes to the middle of the screen the camera arrives at its scene; between chapters it travels down a rail that runs back into a haze in the page's own colour, so the scenes seem to come out of the page. While lists, tables and forms fill the screen the haze thickens and the world recedes; it clears again for the next chapter. Scrolling up plays everything in reverse. How to add or change a page's story: `.claude/skills/page-scroll-world/SKILL.md`.

Every stain drawn anywhere is one even circle, because that is how Test Fab India applies stains on cloth. Every scene is labelled "Illustration, scene i of n".

Visitors can turn 3D off with "Show still images" in the footer (remembered on that device; "Show 3D scenes" turns it back on). 3D is also off with reduced motion, without WebGL, with Data Saver or without JavaScript; then the page reads as normal text with still illustrations.

## The home story

| Chapter | Scene | Caption |
| --- | --- | --- |
| Hero | Two swatches: white cloth dyes indigo; beside it one even circular stain washes lighter | White cloth for dyeing tests. Stained cloth for wash tests. |
| Yarn | A cone unwinds | It starts with yarn. |
| Weave | The yarn weaves into cloth | Woven into cloth that takes dye evenly. |
| Dye bath | Swatches dip and come out dyed, then fan out like a shade card | Into the dye bath. |
| Standards | Dye climbs a multifibre strip; a grey scale assembles | Judged against the standards. |
| Apply | Clean cloth runs under a ring that presses on one even circular stain | Then the stain goes on, as one even circle. |
| Soils | Nine stains soak in | Nine kinds of soil. |
| Wash | A wash passes; some stains fade, others hold | The wash shows the difference. |
| Tiles | Glass, steel and melamine tiles take food soil, then wash | The same idea, on a tile. |
| Vapi | The globe closes in on Vapi | Made in GIDC Vapi, India. |
| Family | 1976 cone, 1982 cloth, 2020 stain | A family business in Vapi, since 1982 |
| Dealers | Routes arc out from Vapi | Represent us |
| Enquiry | A swatch on its clip | Ask us about a material |

## Firm focus

Pages belong to one firm or to both (`src/lib/firm-route.ts`). On Sanjay Shah & Associates pages (ready-for-dyeing fabrics, yarns, standard materials, find by standard) the header shows that firm's name and logo with an indigo rule, the browser title ends in "Sanjay Shah & Associates", and the breadcrumb starts with it. On Test Fab India pages (stained fabrics, stain tiles, Stain Library, custom stain monitor and every stain or plate product) the header, title, breadcrumb and accent colour switch to Test Fab India's turmeric. Home, About, Quality and the other shared pages show both names.

Code: `src/components/story/three/` (shared materials, camera and atmosphere), `src/components/pagestory/scenes.tsx` (each page's scene).

## Direction summary

- **Colour.** Cabinet greys (`#e3e4e2` wall, `#f6f6f4` panel), near-black blue-grey text (`#1a222b`). Two firm colours: indigo dye blue `#253585` for Sanjay Shah & Associates and turmeric (`#8a5508` for text, `#b0700f` for marks) for Test Fab India.
- **Light modes.** D65 neutral, A warm (`#e9e0cf`), UV dark violet with light text. Every pair is AA or better.
- **Type.** Archivo at semi-expanded width (headings), IBM Plex Sans (text), IBM Plex Mono with tabular figures (codes).
- **Layout.** Sample book: hairline rules, specification rows, pinked swatch edges, codes set in mono.

## Every other page: its own story

Each page opens on its own scene, framed in the open space beside its heading (`<PageStory />` marks that space), and its later sections are further chapters (`chapter()` from `src/components/world/chapter.ts`). The table gives each page's opening scene; product pages and the lists that follow add more.

| Page | Story |
| --- | --- |
| Products | A sample book fans open and pages through |
| Test fabrics and yarns | A cone unwinds and the yarn weaves into cloth |
| Standard test materials | Dye climbs a multifibre strip; a grey scale assembles |
| Stained fabrics | Nine stains soak in one by one, then a wash passes |
| Home | A white swatch dyes indigo beside a swatch with one even, circular stain that washes lighter |
| Sanjay Shah & Associates | Four ready-for-dyeing swatches dip in turn into a dye bath, come out indigo, red, teal and black, then fan out like a shade card |
| Test Fab India | Clean cloth feeds under a ring that presses one even, circular stain onto each length, then winds on |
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

A boot script in the root layout sets `html[data-three-d]` before first paint, so a space that will stay empty takes no room when 3D is off. Stain tiles and product pages show their still image instead. The world draws only while something moves (`frameloop="demand"`), keeps one canvas across page changes and swaps in the new page's scenes when the browser is idle.

## The instrument

The world is seen as through a colour-measuring instrument (PageWorld, `.hud-*` in globals.css). Every element carries real information, nothing is decoration:

- Corner brackets frame the scene of the chapter now in view: indigo for a Sanjay Shah & Associates beat, turmeric for a Test Fab India beat (`data-tone` on the chapter), the page accent otherwise. They show only while a chapter is on screen.
- One scan line passes through the frame when a new scene comes up (skipped with reduced motion).
- The readout names the light source from the header switch (D65 daylight 6504 K, illuminant A 2856 K, UV 365 nm), shows the visible spectrum 400 to 700 nm with a marker for how far through the page's scenes you are, and names the scene ("Illustration, scene 7 of 13: Stained swatches").
- On the world's first frame the brackets close in on the sample, the one load-time motion.

No invented measurements (no ΔE, curves or pass/fail): every number shown is a real property.

## Proof outside the 3D

Facts a buyer can check sit in plain HTML, never only in the canvas: the home page's "Check us before you order" band (`src/components/CheckUs.tsx`), the Quality page and the footer. ISO certificates (`content/certificates.json`, `src/components/Certificates.tsx`) and GSTIN/Udyam numbers (`SITE.legal`) render only once the owner has sent them; see docs/CERTIFICATES.md.

## Films: runs of chapters

Long pages also have a film (`src/components/film/Film.tsx`): a run of captions, each a chapter of the page's movie, one screen tall while 3D is on. With 3D off it is a plain list with a still beside each caption.

| Page | Film |
| --- | --- |
| Products | The ranges, in the catalogue scene |
| Stained fabrics | Nine stain types, one coded stain of each |
| Test fabrics and yarns | One material of each form: yarn, skein, woven, knitted, towel, tape |
| Standard test materials | Every reference material we supply |
| Sanjay Shah & Associates | From white cloth to shade card, in the dye-bath scene |
| Test Fab India | How a stained fabric is made: cloth, stain applied evenly, the range, ready for the wash |
| Stain tiles | One plate, three moments |
| About | The timeline: 1976, 1982, 2020, today |
| Quality | Make, check, label, trace, in the lab scene |

The catalogue also opens with "Start from your test": laundry and detergents, dyeing and auxiliaries, colour fastness, dishwashing. Each is a filtered view or the matching page, with a live count. The idea of organising by test comes from how established test-material suppliers group their ranges; nothing else was taken.
