import type { StoryId } from "@/components/pagestory/registry";
import type { Light } from "@/lib/stores";

/** What the instrument readout calls each scene: the sample under the lamp. */
export const SCENE_NAME: Record<StoryId, string> = {
  catalogue: "Sample book",
  yarn: "Yarn to cloth",
  multifibre: "Multifibre strip",
  stains: "Stained swatches",
  plate: "Soiled plate",
  product: "Product",
  wall: "Stain wall",
  monitor: "Stain monitor",
  greyscale: "Grey scale",
  lab: "Blue Wool under the lamp",
  timeline: "Since 1982",
  routes: "Routes from Vapi",
  vapi: "Vapi, Gujarat",
  book: "Product guide",
  weave: "Weave, close up",
  ambient: "Swatch on its clip",
  thanks: "One drop",
  washout: "Washed out",
  dyebath: "Dye bath",
  apply: "Stain applied",
  pair: "RFD and stained swatch",
  tiles: "Stain tiles",
};

/**
 * The light source the page is viewed under, as a viewing cabinet names it.
 * Real values: CIE D65 is 6504 K, CIE illuminant A is 2856 K, and cabinet
 * UV tubes peak near 365 nm.
 */
export const ILLUMINANT: Record<Light, string> = {
  d65: "D65 daylight, 6504 K",
  a: "Illuminant A, 2856 K",
  uv: "UV, 365 nm",
};
