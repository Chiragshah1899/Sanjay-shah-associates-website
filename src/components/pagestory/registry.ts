/**
 * The 3D storylines a page can place with <PageStory story="…" />. The
 * homepage has its own film (src/components/story). Scenes: ./scenes.tsx.
 *  catalogue  /products: a sample book fans open and pages through
 *  yarn       test fabrics: a cone unwinds; the yarn weaves into cloth
 *  multifibre standard materials: dye climbs a multifibre strip; a grey scale assembles
 *  stains     stained fabrics: nine stains soak in, then a wash passes
 *  plate      dishwasher plates: a soiled plate turns in, half comes clean
 *  product    product pages: the product itself, scanned by a ring
 *  wall       Stain Library: a carousel of stained swatches
 *  monitor    custom stain monitor: stains drop into the carrier's cells
 *  greyscale  find by standard: a grey scale, then a multifibre strip
 *  lab        quality: Blue Wool references fade under the lamp
 *  timeline   about: 1976 cone, 1982 cloth, 2020 stain, today
 *  routes     dealers: arcs from Vapi to the target markets
 *  vapi       contact: the globe closes in on Vapi
 *  book       downloads: the guide's pages turn
 *  weave      knowledge: a macro weave
 *  ambient    enquiry: a swatch on its clip
 *  thanks     thank-you: a drop lands and soaks in
 *  washout    404: the stain washes out
 *  dyebath    Sanjay Shah & Associates: four RFD swatches dip and come out dyed, then fan
 *  apply      Test Fab India: cloth runs under a stencil; each stain goes on as one even circle
 *  pair       home: an RFD swatch dyes evenly beside a swatch that takes an even circular stain
 *  tiles      stain tiles: glass, steel and melamine tiles, soiled, then washed
 */
export type StoryId =
  | "catalogue"
  | "yarn"
  | "multifibre"
  | "stains"
  | "plate"
  | "product"
  | "wall"
  | "monitor"
  | "greyscale"
  | "lab"
  | "timeline"
  | "routes"
  | "vapi"
  | "book"
  | "weave"
  | "ambient"
  | "thanks"
  | "washout"
  | "dyebath"
  | "apply"
  | "pair"
  | "tiles";
