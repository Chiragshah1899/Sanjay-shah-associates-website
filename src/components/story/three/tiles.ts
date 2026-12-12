/**
 * The six stains in scene 5 (and the six multifibre bands in scene 4 that
 * become them). Kept free of three.js so the HTML label can import it.
 * kind: 0 soaks in, 1 leaves a ring, 2 sits on the surface as particles,
 * 3 faint greasy sheen, 4 spreads. resist: how much remains after the
 * illustrated wash in scene 6 (illustrative only, not test data).
 */
export const TILES = [
  { band: "Acetate", affinity: 0.35, fibre: "#f4f2ec", code: "TFI-57", name: "Tea, for bleach", slug: "tfi-57", stain: "#8a5a2b", kind: 1, resist: 0.3 },
  { band: "Cotton", affinity: 0.92, fibre: "#f7f7f3", code: "In-house", name: "Red soil", slug: "red-soil-stain", stain: "#a4472a", kind: 2, resist: 0.45 },
  { band: "Polyamide", affinity: 0.7, fibre: "#f2f2ef", code: "TFI-22", name: "Indian curry", slug: "tfi-22", stain: "#d69a12", kind: 0, resist: 0.6 },
  { band: "Polyester", affinity: 0.14, fibre: "#f6f6f6", code: "TFI-60", name: "Red beet, for bleach", slug: "tfi-60", stain: "#8e1f4a", kind: 0, resist: 0.35 },
  { band: "Acrylic", affinity: 0.26, fibre: "#f3f3f1", code: "TFI-29", name: "Sebum", slug: "tfi-29", stain: "#c9b77a", kind: 3, resist: 0.2 },
  { band: "Wool", affinity: 0.82, fibre: "#efe9dc", code: "TFI-55", name: "Dirty motor oil", slug: "tfi-55", stain: "#2b2a28", kind: 4, resist: 0.85 },
] as const;
