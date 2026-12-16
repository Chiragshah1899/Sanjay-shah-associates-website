# 3D scenes: one per page

The home page opens with two swatches side by side: on the left, a white ready-for-dyeing swatch takes up indigo dye (Sanjay Shah & Associates); on the right, a swatch carries one even, circular stain that a passing sheet of water washes lighter (Test Fab India). Every stain drawn anywhere on the site is a uniform circle, because that is how the stains are applied on cloth.

Visitors can turn 3D off with "Show still images" in the footer (remembered on that device, and "Show 3D scenes" turns it back on). 3D is also off with reduced motion, without WebGL, with Data Saver or without JavaScript.

## Firm focus

Pages belong to one firm or to both (`src/lib/firm-route.ts`). On Sanjay Shah & Associates pages (ready-for-dyeing fabrics, yarns, standard materials, find by standard) the header shows that firm's name and logo with an indigo rule, the browser title ends in "Sanjay Shah & Associates", and the breadcrumb starts with it. On Test Fab India pages (stained fabrics, stain tiles, Stain Library, custom stain monitor and every stain or plate product) the header, title, breadcrumb and accent colour switch to Test Fab India's turmeric. Home, About, Quality and the other shared pages show both names.

Code: `src/components/story/three/` (shared materials, camera and atmosphere), `src/components/pagestory/scenes.tsx` (each page's scene).

## Direction summary

- **Colour.** Cabinet greys (`#e3e4e2` wall, `#f6f6f4` panel), near-black blue-grey text (`#1a222b`). Two firm colours: indigo dye blue `#253585` for Sanjay Shah & Associates and turmeric (`#8a5508` for text, `#b0700f` for marks) for Test Fab India.
- **Light modes.** D65 neutral, A warm (`#e9e0cf`), UV dark violet with light text. Every pair is AA or better.
- **Type.** Archivo at semi-expanded width (headings), IBM Plex Sans (text), IBM Plex Mono with tabular figures (codes).
- **Layout.** Sample book: hairline rules, specification rows, pinked swatch edges, codes set in mono.

## Every other page: one storyline each (as built)

Each page places a 3D scene in its own layout with `<PageStory story="…" />` (`src/components/pagestory/`): in the empty column beside the heading, or in a band under the introduction where a real photograph already fills that column. The scene plays as its slot crosses the screen and runs a short opening animation on load. It never sits behind text, tables or forms. Every slot is labelled "Illustration".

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

The same rules apply everywhere: no 3D with reduced motion, without WebGL, with Data Saver, without JavaScript, or after "Show still images". A boot script in the root layout sets `html[data-three-d]` before first paint, so a slot that will stay empty takes no space. Stain tiles and product pages show their still image instead. Scenes are drawn only when something moves (`frameloop="demand"`) and load after the page is idle.

## Films: 3D through the whole page (as built)

Long pages also carry a scroll film (`src/components/film/`): a full-width, pinned dark stage where products stand on a rail running into the haze. Scrolling flies the camera from one product to the next; each turns to face you, plays its own short scene (a stain soaking in, dye climbing a strip, a plate being washed), and fades once the camera has passed. Captions are ordinary HTML that scroll over the stage. Product captions come straight from the product data (code, name, stain type, base fabric, uses) and link to the product page.

| Page | Film |
| --- | --- |
| Products | The ranges, in the catalogue scene |
| Stained fabrics | Nine stain types, one coded stain of each |
| Test fabrics and yarns | One material of each form: yarn, skein, woven, knitted, towel, tape |
| Standard test materials | Every reference material we supply |
| Sanjay Shah & Associates | From white cloth to shade card, in the page's own dye-bath scene |
| Test Fab India | How a stained fabric is made: cloth, stain applied evenly, the range, ready for the wash |
| Stain tiles | One plate, three moments |
| About | The timeline scene: 1976, 1982, 2020, today |
| Quality | Make, check, label, trace, in the lab scene |

A "Skip the film" link comes first for keyboard users. With 3D off the film is a plain list on the same dark band, with an illustrated swatch beside each product. The stage loads when the film comes near and unloads when it is far, so a page holds at most two 3D canvases. To add a film, build its stations and captions (see `reels.tsx`) and place `<Film />` outside the page container.

The catalogue also opens with "Start from your test": laundry and detergents, dyeing and auxiliaries, colour fastness, dishwashing. Each is a filtered view or the matching page, with a live count. The idea of organising by test comes from how established test-material suppliers group their ranges; nothing else was taken.


## Backdrop and lens effects (as built)

- **Page backdrop** (`src/components/backdrop/`): faint outlined swatches with a stain dot, and loose threads, hang in depth behind every page. Scrolling moves the camera down through them (half page speed at the middle plane), so near ones pass faster and each swatch turns as it goes by. Colours come from the page's light theme. It loads when the browser is idle, draws only while the page scrolls (`frameloop="demand"`), rests while a film fills the screen, and follows the same 3D switch as the stories (off for reduced motion, Data Saver, no WebGL or "Show still images").
- **Lens effects** (`PostFX` in `story/three/cinema.tsx`), on the home story and the films: a soft glow on the brightest highlights, stronger under UV, and on desktop a shallow depth of field focused on the subject (the camera rig sets `S.focus`). Beams, dust and the floor grid are left out of the focus depth. If frames run long, the blur goes first, then the glow, then the home story drops to 1× pixels.
- **Scroll cost**: films measure caption positions only when layout changes (ResizeObserver), not on every scroll event; the dark-header flag is written only when it flips; the film grain is static and unblended on phones.
