import { products, STAIN_TYPE, type Product, type StainType } from "@/data";
import { runCatalogue, type Selection } from "./catalogue";
import type { FirmId } from "./site";

/*
 * How each firm's range is classified on the home page and the firm pages.
 * Every count comes from the product data, and every link opens the same
 * selection in the catalogue, so the number on the card is the number of
 * results the visitor will see.
 */

type Sel = Omit<Selection, "q">;

export const catalogueHref = (sel: Sel) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sel)) if (v?.length) qs.set(k, v.join(","));
  return `/products?${qs.toString()}`;
};

export const countOf = (sel: Sel) => runCatalogue(sel).results.length;
export const itemsOf = (sel: Sel) => runCatalogue(sel).results;

export type UseCase = { label: string; note: string; sel: Sel };
export type Range = {
  id: string;
  firm: FirmId;
  title: string;
  note: string;
  /** The range as a whole, as a catalogue selection. Absent when the range has no coded items yet. */
  sel?: Sel;
  href: string;
  uses: UseCase[];
};

const RFD_FORMS = ["Woven fabric", "Knitted fabric", "Towel fabric"];
const FABRICS = ["Test fabrics and yarns"];
const stain = (...t: StainType[]): Sel => ({ family: ["Stained fabrics"], stain: t.map((k) => STAIN_TYPE[k].label) });
const rfd = (application: string): Sel => ({ family: FABRICS, form: RFD_FORMS, application: [application] });

export const RANGES: Range[] = [
  {
    id: "rfd",
    firm: "ssa",
    title: "Ready-for-dyeing fabrics",
    note: "Woven, knitted and terry fabrics, scoured and bleached so dye goes on evenly.",
    sel: { family: FABRICS, form: RFD_FORMS },
    href: "/sanjay-shah-associates#rfd",
    uses: [
      { label: "Dyeing trials", note: "Lab dyeing of dyes and dye recipes", sel: rfd("Dyeing") },
      { label: "Shade cards and presentation", note: "Cloth for shade cards and dye presentations", sel: rfd("Shade cards") },
      { label: "Auxiliary and finishing tests", note: "Levelling, softening and other auxiliaries", sel: rfd("Auxiliary testing") },
      { label: "Printing and padding", note: "Pigment printing and padding trials", sel: rfd("Printing and padding") },
    ],
  },
  {
    id: "yarn",
    firm: "ssa",
    title: "Yarns and skeins",
    note: "Cone yarns, weighed skeins and hanks for yarn dyeing.",
    sel: { family: FABRICS, form: ["Yarn and skeins"] },
    href: "/sanjay-shah-associates#yarn",
    uses: [{ label: "Yarn dyeing", note: "Cotton, viscose, wool, silk, polyester, acrylic", sel: { family: FABRICS, form: ["Yarn and skeins"], application: ["Dyeing"] } }],
  },
  {
    id: "standards",
    firm: "ssa",
    title: "Standard test materials",
    note: "Multifibre, adjacent fabrics, crocking cloth, Blue Wool and grey scales.",
    sel: { family: ["Standard test materials"] },
    href: "/sanjay-shah-associates#standards",
    uses: [
      { label: "Colour fastness and staining", note: "Multifibre, adjacent fabrics, crocking cloth", sel: { family: ["Standard test materials"], application: ["Staining (adjacent)", "Colour fastness and physical tests"] } },
    ],
  },
  {
    id: "stains",
    firm: "tfi",
    title: "Stained fabrics and monitors",
    note: "Coded stains on cotton, polycotton and knitted cotton, and custom multi-stain monitors.",
    sel: { family: ["Stained fabrics"] },
    href: "/test-fab-india#stains",
    uses: [
      { label: "Enzyme testing", note: "Starch, protein and fat soils for amylase, protease and lipase", sel: stain("starch", "protein", "fat") },
      { label: "Bleach testing", note: "Tea, coffee, fruit and other bleachable stains", sel: stain("bleachable") },
      { label: "General detergency", note: "Mixed food, particulate, sebum, cosmetic and dye soils", sel: stain("food", "particulate", "sebum", "cosmetic", "dye") },
    ],
  },
  {
    id: "tiles",
    firm: "tfi",
    title: "Stain tiles",
    note: "Soiled tiles and plates for hand and machine dishwashing tests.",
    sel: { family: ["Stain tiles"] },
    href: "/products/stain-tiles",
    uses: [],
  },
];

export const rangesOf = (firm: FirmId) => RANGES.filter((r) => r.firm === firm);

/** Which enzyme or chemistry a soil is mainly there to test. Shown as a hint, not a claim about any one product. */
export const SOIL_TARGET: Partial<Record<StainType, string>> = {
  starch: "Amylase",
  protein: "Protease",
  fat: "Lipase and surfactant",
  sebum: "Surfactant",
  bleachable: "Bleach",
  particulate: "Surfactant and builder",
};

export const soilGroups = () =>
  (Object.keys(STAIN_TYPE) as StainType[])
    .map((t) => ({ type: t, ...STAIN_TYPE[t], target: SOIL_TARGET[t], count: products.filter((p) => p.family === "stains" && p.stainType === t).length }))
    .filter((g) => g.count > 0);

export const baseFabrics = () => {
  const m = new Map<string, number>();
  for (const p of products) if (p.family === "stains" && p.baseFabric) m.set(p.baseFabric, (m.get(p.baseFabric) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

export const standardStains = (): Product[] => products.filter((p) => p.family === "stains" && (p.standards ?? []).some((s) => /^IS /.test(s)));
