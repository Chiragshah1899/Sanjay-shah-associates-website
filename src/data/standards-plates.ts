import type { Product } from "./types";

// Group B: "we supply" — not "we manufacture" — until the owner confirms which
// items are made in-house. Source: Product Guide "special products" list.
const C = "[CONFIRM WITH OWNER]";

export const standardMaterials: Product[] = [
  {
    code: null,
    slug: "multifibre-fabric",
    name: "Multifibre fabric",
    family: "standards",
    form: "Woven strip",
    uses: ["Colour fastness staining assessment"],
    standards: ["ISO 105 (multifibre DW / TV)", "AATCC (multifibre No. 1 / No. 10)"],
    description: "Strip fabric with bands of different fibres woven side by side, used to assess staining in colour fastness tests.",
    tint: "#EDEBE4",
    confirm: ["Which multifibre types are supplied (ISO DW, ISO TV, AATCC No. 1, No. 10)?", "Supplied or manufactured in-house?"],
  },
  {
    code: null,
    slug: "adjacent-fabrics",
    name: "Standard adjacent fabrics",
    family: "standards",
    form: "Woven",
    uses: ["Colour fastness staining assessment"],
    standards: ["ISO 105-F series", "AATCC test methods"],
    description: "Single-fibre undyed fabrics placed next to the specimen in colour fastness tests. See also our coded adjacent fabrics: 104 cotton, 130 viscose, 301 polyester, 412 acrylic.",
    tint: "#F2F0EA",
    confirm: ["Do the coded adjacent fabrics (104, 130, 301, 412) meet ISO 105-F specifications?", "Wool adjacent fabric: code?"],
  },
  {
    code: null,
    slug: "crocking-cloth",
    name: "Crocking (rubbing) cloth and squares",
    family: "standards",
    form: "Squares",
    uses: ["Colour fastness to rubbing"],
    standards: ["ISO 105-X12", "AATCC 8", "AATCC 116"],
    tint: "#F3F1EB",
    confirm: ["Square sizes and pack sizes.", "Supplied or manufactured in-house?"],
  },
  {
    code: null,
    slug: "blue-wool-standards",
    name: "Blue Wool light fastness standards",
    family: "standards",
    form: "Reference set",
    uses: ["Colour fastness to light"],
    standards: ["ISO 105-B01 / B02", "AATCC 16"],
    tint: "#3A4E8C",
    confirm: ["ISO references 1–8 or AATCC L2–L9?", "Supplied or manufactured in-house?"],
  },
  {
    code: null,
    slug: "grey-scales",
    name: "Grey scales for change in colour and staining",
    family: "standards",
    form: "Scale",
    uses: ["Visual assessment"],
    standards: ["ISO 105-A02", "ISO 105-A03"],
    tint: "#8D9096",
    confirm: ["Origin of the grey scales supplied (ISO/SDC)."],
  },
  {
    code: null,
    slug: "phenolic-yellowing-control-fabric",
    name: "Phenolic yellowing control fabric",
    family: "standards",
    form: "Woven",
    uses: ["Phenolic yellowing test"],
    standards: ["ISO 105-X18"],
    tint: "#EFE9D2",
    confirm: ["Supplied or manufactured in-house?"],
  },
  {
    code: null,
    slug: "wool-abradent-fabric",
    name: "Wool abradent fabric",
    family: "standards",
    form: "Woven",
    uses: ["Abrasion testing"],
    standards: ["ISO 12947 (Martindale)"],
    tint: "#D9D2C3",
    confirm: ["Supplied or manufactured in-house?"],
  },
];

export const plates: Product[] = [
  {
    code: null,
    slug: "stained-plates",
    name: "Stained ceramic plates",
    family: "plates",
    form: "Plate",
    state: "Stained",
    uses: ["Dishwasher testing", "Dishwasher detergent testing"],
    description:
      "Ceramic plates soiled with dried food residue, for comparing the cleaning performance of dishwashers and dishwasher detergents.",
    tint: "#F4F3EF",
    confirm: [
      `Dishwasher plates: soil types ${C}`,
      `Dishwasher plates: plate material ${C}`,
      `Dishwasher plates: sizes ${C}`,
      `Dishwasher plates: pack sizes ${C}`,
      `Dishwasher plates: which test methods they are used with ${C}`,
    ],
  },
];
