// Single source of truth for product shape. Edited by the team via
// src/data/*.ts today and via the CMS (Keystatic) in phase 2.

export type Family = "fabrics" | "standards" | "stains" | "plates";

export type StainType =
  | "starch"
  | "fat"
  | "sebum"
  | "protein"
  | "bleachable"
  | "particulate"
  | "cosmetic"
  | "dye"
  | "food";

export interface Product {
  /** Code exactly as printed by the company. null = no published code yet. */
  code: string | null;
  /** URL segment, unique. */
  slug: string;
  name: string;
  family: Family;
  /** Fibre or base for the textile. */
  fibre?: string;
  /** woven | knitted | yarn | skein | tape | towel | plate | monitor | scale | sheet */
  form?: string;
  /** RFD = ready for dyeing; greige; dyed */
  state?: "RFD" | "Greige" | "Dyed" | "Stained";
  /** "Specially used for" column from the product guide. */
  uses: string[];
  /** For stains. */
  stainType?: StainType;
  baseFabric?: string;
  asian?: boolean;
  inHouse?: boolean;
  /** Test methods this is commonly used with. Every entry needs owner check. */
  standards?: string[];
  /** Pack formats offered (if known). */
  formats?: string[];
  /** Short plain description, only from known facts. */
  description?: string;
  /** Real photograph in /public/photos, if we have one. */
  photo?: string;
  /** Illustrative swatch colour (not a measured value). */
  tint?: string;
  /** Internal: name as printed in source PDF (not rendered when it contains a brand). */
  sourceName?: string;
  /** Internal data-quality notes: PDF disagreements etc. Shown in owner list, not on the page. */
  confirm?: string[];
}

export const FAMILY_LABEL: Record<Family, string> = {
  fabrics: "Test fabrics and yarns",
  standards: "Standard test materials",
  stains: "Stained fabrics",
  plates: "Dishwasher plates",
};

export const FAMILY_PATH: Record<Family, string> = {
  fabrics: "/products/test-fabrics-and-yarns",
  standards: "/products/standard-test-materials",
  stains: "/products/stained-fabrics",
  plates: "/products/dishwasher-plates",
};

export const STAIN_TYPE: Record<StainType, { label: string; color: string; note: string }> = {
  starch: { label: "Starches", color: "#C9A85C", note: "Amylase-sensitive" },
  fat: { label: "Fats and oils", color: "#B9852A", note: "Lipase and surfactant-sensitive" },
  sebum: { label: "Sebum", color: "#9C7B52", note: "Body soils" },
  protein: { label: "Proteins", color: "#B88E6E", note: "Protease-sensitive" },
  bleachable: { label: "Bleachable", color: "#7A4424", note: "Tea, coffee, fruit, beet" },
  particulate: { label: "Particulate soils", color: "#A2462A", note: "Clay, dust, soil" },
  cosmetic: { label: "Cosmetics", color: "#B8456A", note: "Lipstick, make-up" },
  dye: { label: "Dyes and inks", color: "#34407F", note: "Hair dye, ink, dyestuffs" },
  food: { label: "Mixed food", color: "#D49A16", note: "Curries, sauces, desserts" },
};
