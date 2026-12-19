---
name: page-scroll-world
description: How this site's full-page 3D scroll movies work and how to give a page its story. Use whenever a page of the Sanjay Shah & Associates / Test Fab India site needs new or changed 3D, scroll motion, a "movie", story chapters, a new scene, or when 3D looks wrong (covers text, sits in one place, wrong scene, stain not round), even if the request only says "make this page more cinematic" or "add motion".
---

# Page scroll world

Every page is one 3D movie. A single world (`src/components/world/`) is fixed behind the whole page, from the top to the footer. The page's own sections are its chapters: as each chapter's centre crosses mid-screen, the camera arrives at that chapter's scene; between chapters it travels down a rail, and the haze thickens while lists, tables and forms fill the screen. Native scroll is the only driver, so scrolling up replays everything in reverse.

This follows the "one persistent world + one reversible scroll state" method (community skill `mengto/skills@build-threejs-scroll-worlds`), adapted to this codebase.

## Pieces

| File | Role |
| --- | --- |
| `world/chapter.ts` | `chapter(scene, range?, look?)` returns data attributes that mark any element as a chapter. Works in server components. |
| `world/Beat.tsx` | A story caption: one screen tall while 3D is on, text column on the left. Use for narrative pages (the home story). |
| `world/PageWorld.tsx` | In the site layout. Collects `main [data-chapter]` in document order, measures them only on layout change, maps scroll to `p` (chapter i at p = i) and `clear` (haze), and where each scene should stand. |
| `world/WorldCanvas.tsx` | The world: rail, fog in the page colour, camera rig, one station per chapter. Draws on demand only. |
| `pagestory/scenes.tsx` | The scenes (`SCENES`), each a function of `S.p` (0–1 story progress) and `S.t`. Ids and one-line descriptions in `pagestory/registry.ts`. |
| `pagestory/PageStory.tsx` | An open space in a layout that is also a chapter: the scene is framed inside that space. |
| `film/Film.tsx` | A run of captions, each a chapter (`stations[i]`). |

## Give a page its story

1. Decide the beats: 3–8 for most pages, each a real fact about the material or the firm, in the page's own order. A beat that only repeats the previous scene with new words is not a beat.
2. Pick a scene per beat from `registry.ts`. Split one scene across beats with `range` (e.g. `stains [0, 0.6]` soak in, then `stains [0.6, 1]` the wash) so the story moves forward.
3. Mark the elements: the hero space with `<PageStory story=… range=… className="h-…" />`, later sections with `{...chapter("scene", [a, b])}`, or write `<Beat>`s.
4. Where the scene appears: a `PageStory` slot frames its scene inside the slot (position and size measured); any other chapter is treated as text and its scene stands to the right (desktop) or above the text (phones). Leave the right side of a text chapter open.
5. Dense content (tables, product grids, forms) needs no special handling: the haze rises when no chapter is near mid-screen. Opaque bands (`bg-ink`, firm panels) simply cover the world, like a title card.
6. A framed box that should show the world (the product picture) gets `world-window`, which drops its background while 3D is on.

## New scenes

Add to `SCENES` and `StoryId`. Design inside a 2.4-unit box; drive everything from `S.p` so it reverses exactly; read `S.light` for D65 / A / UV and `S.dark` (false on this light world). Keep geometry light: every station of a page exists in one canvas.

## Rules that are not negotiable

- **Stains are one even circle.** Test Fab India applies stains uniformly; never draw blobs, splashes or irregular soils. Use the `stain` shader's circle or a `CircleGeometry`, and keep swatches facing the camera enough that circles do not read as ovals.
- **Illustration.** The world carries an "Illustration, scene i of n" label; never present a scene as a photograph, a measurement or real machinery. Captions state only facts from the data or the owner (see `docs/CONFIRM_WITH_OWNER.md`); no invented clients, results or certifications.
- **3D off is first class.** Reduced motion, no WebGL, Data Saver, no JavaScript and the footer's "Show still images" all set `html[data-three-d="off"]` before paint: the world is not rendered, `page-story-slot` spaces collapse, `page-story-fallback` stills show, and `.story-beat` returns to normal spacing. Check a page in that mode too.
- **Never block navigation.** Do not remount the canvas per route; PageWorld swaps stations in an idle transition. Read layout only in the ResizeObserver path, never in the scroll handler.

## The instrument layer

The HUD over the world (brackets, scan line, illuminant readout, spectrum bar) is driven from PageWorld's scroll handler. A beat that belongs to a firm passes `firm` to `<Beat>`, which sets `data-tone` so the frame takes that firm's colour. Never add made-up readings to the HUD (delta E, reflectance curves, pass/fail): only real properties such as the illuminant, the scene index and the scene name. Proof (address, people, certificates) goes in plain HTML sections with a solid background, never only inside the canvas.

## Check your work

Build, start (`npx next start -p 3100`), then scroll each changed page at 1440×900 and 390×844 and look at screenshots (Playwright with `--use-angle=swiftshader`): the scene sits beside, not on, the text; each chapter shows its own scene; the haze rises over lists; stains are round. Also run the repository's form tests: a click right after a page change must still navigate.
