import type { Product, StainType } from "./types";

// Source: TFI-1 … TFI-105 from both PDFs (they agree on codes and names).
// `name` is the public name: brand names replaced by generic ones.
// `src` is the name as printed, kept for the owner to verify. It is never rendered
// when it contains a brand (see `brand: true`).
// Stain-type grouping is a first draft by the web team: [CONFIRM WITH OWNER].
// `tint` is an illustrative colour for the swatch wall, not a measured value.

type S = {
  n: number;
  name: string;
  type: StainType;
  tint: string;
  src?: string;
  brand?: boolean;
  asian?: boolean;
  confirm?: string;
};

const s: S[] = [
  { n: 1, name: "Corn starch, coloured", type: "starch", tint: "#D9C27A" },
  { n: 2, name: "Potato starch", type: "starch", tint: "#D8CBA0", src: "Potato starch on cotton" },
  { n: 3, name: "Rice starch", type: "starch", tint: "#DCD3B4", src: "Rice starch on cotton" },
  { n: 4, name: "Tapioca starch, coloured", type: "starch", tint: "#CFB06A" },
  { n: 5, name: "Baby food, carrot and potato", type: "starch", tint: "#E0A25A", src: "Baby food carrot potato on Cotton" },
  { n: 6, name: "Starch", type: "starch", tint: "#D7CCA8", src: "Starch on Cotton" },
  { n: 7, name: "Potato sabji", type: "food", tint: "#D6A63A", asian: true },
  { n: 8, name: "Fresh baby food", type: "starch", tint: "#D9A866" },
  { n: 9, name: "Dal rice", type: "food", tint: "#DDB43C", asian: true },
  { n: 10, name: "Soy sauce with starch", type: "starch", tint: "#8C5A2E", asian: true },
  { n: 11, name: "Tomato sauce", type: "food", tint: "#C0442C" },
  { n: 12, name: "Cocoa oatmeal", type: "food", tint: "#8E6A4E", src: "Cocoa Oatmeal on knitted cotton" },
  { n: 13, name: "Chocolate porridge oats", type: "food", tint: "#7E5A40" },
  { n: 14, name: "Butterfat with colorant", type: "fat", tint: "#D9B24C" },
  { n: 15, name: "Pigment and vegetable fat", type: "fat", tint: "#6E675C", src: "Pigment Vegetable fat on Pe/cotton" },
  { n: 16, name: "Pigment and sebum", type: "sebum", tint: "#6B6256", src: "Pigment sebum on cotton" },
  { n: 17, name: "Lipstick, diluted, pink", type: "cosmetic", tint: "#D98AA0", src: "Lipstick, diluted, pink on cotton" },
  { n: 18, name: "Fluid make-up", type: "cosmetic", tint: "#D7A587", src: "Fluid make-up on Cotton" },
  { n: 19, name: "Sebum with carbon black", type: "sebum", tint: "#55504A", src: "Sebum BEY with carbon black on Cotton", confirm: "Meaning of 'BEY' in TFI-19." },
  { n: 20, name: "Lipstick", type: "cosmetic", tint: "#B8304F", src: "Lipstick on cotton" },
  { n: 21, name: "Asian food stain (soy sauce, soy oil)", type: "fat", tint: "#8A5B2D", asian: true },
  { n: 22, name: "Indian curry", type: "food", tint: "#D69A12", asian: true },
  { n: 23, name: "Pigment and vegetable fat", type: "fat", tint: "#736B5F", src: "Pigment Vegetable fat on cotton" },
  { n: 24, name: "Collar stain", type: "sebum", tint: "#A89070" },
  { n: 25, name: "Red palm oil", type: "fat", tint: "#D9701E", src: "Red pam oil on polycotton", confirm: "TFI-25 printed 'Red pam oil'; read as red palm oil." },
  { n: 26, name: "Chocolate milk with carbon black", type: "protein", tint: "#6A5444", src: "Chocolate milk with carbon black on P/Co" },
  { n: 27, name: "Paneer makhani", type: "food", tint: "#D2702E", asian: true },
  { n: 28, name: "Palak paneer", type: "food", tint: "#5F7A2C", asian: true },
  { n: 29, name: "Sebum", type: "sebum", tint: "#B59A6C", src: "Sebum on Cotton" },
  { n: 30, name: "Gravy", type: "food", tint: "#7B5432" },
  { n: 31, name: "Egg", type: "protein", tint: "#E0C46A", src: "Egg on cotton" },
  { n: 32, name: "Grass", type: "bleachable", tint: "#557A2E", src: "Grass on cotton" },
  { n: 33, name: "Scrubbed grass", type: "bleachable", tint: "#62803A", src: "Scrubbed grass on polycotton" },
  { n: 34, name: "Cocoa with milk", type: "protein", tint: "#8C6A50" },
  { n: 35, name: "Pigment, oil, milk", type: "protein", tint: "#7C746A" },
  { n: 36, name: "Cocoa", type: "food", tint: "#6E4A33" },
  { n: 37, name: "Chocolate drink, pure", type: "food", tint: "#6A4630" },
  { n: 38, name: "Whole egg with carbon black", type: "protein", tint: "#7B7158", src: "Full egg with carbon black" },
  { n: 39, name: "Chocolate mousse", type: "food", tint: "#5E3E2C" },
  { n: 40, name: "Strawberry ice cream", type: "food", tint: "#E09AA4" },
  { n: 41, name: "Sebum, high discrimination", type: "sebum", tint: "#A68C62", src: "High Discriminative Sebum" },
  { n: 42, name: "Mayonnaise with carbon black", type: "fat", tint: "#7D776A" },
  { n: 43, name: "Chocolate ice cream, aged", type: "food", tint: "#6B4A36" },
  { n: 44, name: "Chocolate pudding", type: "food", tint: "#634231" },
  { n: 45, name: "Forest fruit ice cream", type: "food", tint: "#9A4C70" },
  { n: 46, name: "Household dust", type: "particulate", tint: "#8C8478" },
  { n: 47, name: "Mineral oil with carbon black", type: "fat", tint: "#45423E" },
  { n: 48, name: "Olive oil with carbon black", type: "fat", tint: "#4E4A3C", src: "Olive oil with carbon black with TA", confirm: "Meaning of 'TA' in TFI-48." },
  { n: 49, name: "Salad dressing with natural black", type: "fat", tint: "#5A5446" },
  { n: 50, name: "Tomato", type: "food", tint: "#C4482E" },
  { n: 51, name: "Spinach concentrate", type: "bleachable", tint: "#3F6A2A" },
  { n: 52, name: "Black laboratory clay", type: "particulate", tint: "#4A4642" },
  { n: 53, name: "Standard clay", type: "particulate", tint: "#9C8466" },
  { n: 54, name: "Cola drink, aged", type: "bleachable", tint: "#7A4A26", src: "Coca Cola, aged", brand: true },
  { n: 55, name: "Dirty motor oil", type: "fat", tint: "#2E2B27", src: "Dirty Motor Oil (DMO)" },
  { n: 56, name: "Mustard", type: "food", tint: "#D9B21E" },
  { n: 57, name: "Tea, for bleach (medium/high temperature)", type: "bleachable", tint: "#8A4F22" },
  { n: 58, name: "Coffee, for bleach", type: "bleachable", tint: "#6E4528" },
  { n: 59, name: "Red wine", type: "bleachable", tint: "#7A2A44", src: "Wine", confirm: "TFI-59 printed as 'Wine'; red wine assumed." },
  { n: 60, name: "Red beet, for bleach", type: "bleachable", tint: "#8E1F4A" },
  { n: 61, name: "Strawberry, for bleach", type: "bleachable", tint: "#C24660" },
  { n: 62, name: "Redcurrant juice, aged", type: "bleachable", tint: "#B23A4E" },
  { n: 63, name: "Blackcurrant juice", type: "bleachable", tint: "#5A2440" },
  { n: 64, name: "Apple juice, aged", type: "bleachable", tint: "#C99A4A" },
  { n: 65, name: "Cherry juice, aged", type: "bleachable", tint: "#8C2438" },
  { n: 66, name: "Bilberry (blueberry) juice", type: "bleachable", tint: "#4A2A5A", src: "Bil(blue)berry juice" },
  { n: 67, name: "Peach juice, aged", type: "bleachable", tint: "#DFA06A" },
  { n: 68, name: "Blackberry juice, aged", type: "bleachable", tint: "#4E2238" },
  { n: 69, name: "Kiwi juice, aged", type: "bleachable", tint: "#9AA048" },
  { n: 70, name: "Mango juice, aged", type: "bleachable", tint: "#E3A42A" },
  { n: 71, name: "Curry", type: "food", tint: "#C98A1A", asian: true, confirm: "How does TFI-71 'Curry' differ from TFI-22 'Indian Curry'?" },
  { n: 72, name: "Coffee, black, aged", type: "bleachable", tint: "#5A3A24" },
  { n: 73, name: "Coffee with milk, aged", type: "bleachable", tint: "#9A7050" },
  { n: 74, name: "Coffee with cream, aged", type: "bleachable", tint: "#A47E5C" },
  { n: 75, name: "Orange juice, aged", type: "bleachable", tint: "#E39A2A" },
  { n: 76, name: "Tobacco", type: "bleachable", tint: "#7C5A34" },
  { n: 77, name: "Forest fruit jam", type: "bleachable", tint: "#7A2848", src: "Jam, forest fruit" },
  { n: 78, name: "Grape juice", type: "bleachable", tint: "#5C2A4C" },
  { n: 79, name: "Lipstick, dark pink", type: "cosmetic", tint: "#B23866" },
  { n: 80, name: "Lipstick, light pink", type: "cosmetic", tint: "#D47C98" },
  { n: 81, name: "Lipstick, dark pink, on polycotton", type: "cosmetic", tint: "#B03A68", src: "Lipstick dark pink P/C" },
  { n: 82, name: "Lipstick, light pink, on polycotton", type: "cosmetic", tint: "#D27E9A", src: "Lipstick light pink P/C" },
  { n: 83, name: "Black tea, without milk (Indian blend A)", type: "bleachable", tint: "#7E4320", src: "Waghbakri Tea W/O Milk", brand: true, asian: true, confirm: "Generic names for TFI-83 / TFI-84 (two Indian tea brands)." },
  { n: 84, name: "Black tea, without milk (Indian blend B)", type: "bleachable", tint: "#86491F", src: "Tata Tea W/O Milk", brand: true, asian: true, confirm: "Generic names for TFI-83 / TFI-84 (two Indian tea brands)." },
  { n: 85, name: "Instant coffee, without milk (A)", type: "bleachable", tint: "#5C3A22", src: "Nescafe Coffee W/O Milk", brand: true, confirm: "Generic names for TFI-85 / TFI-86 (two coffee brands)." },
  { n: 86, name: "Instant coffee, without milk (B)", type: "bleachable", tint: "#553520", src: "Davidoff Coffee W/O Milk", brand: true, confirm: "Generic names for TFI-85 / TFI-86 (two coffee brands)." },
  { n: 87, name: "Jaggery lemon juice", type: "food", tint: "#B9823A", asian: true },
  { n: 88, name: "Hair dye, dark black", type: "dye", tint: "#1F1E22", src: "Godrej hair dye D. black", brand: true },
  { n: 89, name: "Hair dye, light black", type: "dye", tint: "#3A383C", src: "Godrej hair dye L. black", brand: true },
  { n: 90, name: "Hair dye, dark brown", type: "dye", tint: "#3E2A20", src: "Godrej hair dye D. brown", brand: true },
  { n: 91, name: "Hair dye, light brown", type: "dye", tint: "#5E4230", src: "Godrej hair dye L. brown", brand: true },
  { n: 92, name: "Milk chocolate", type: "food", tint: "#7A5238" },
  { n: 93, name: "White chocolate", type: "food", tint: "#E6D8B8" },
  { n: 94, name: "Dark chocolate", type: "food", tint: "#4A3024" },
  { n: 95, name: "Green chutney", type: "food", tint: "#4E7A28", asian: true },
  { n: 96, name: "Coconut red chilli chutney", type: "food", tint: "#C2502A", asian: true, src: "Coconut red chilly chutney" },
  { n: 97, name: "Brown chutney", type: "food", tint: "#6A3E22", asian: true },
  { n: 98, name: "Fountain pen ink", type: "dye", tint: "#26386E", src: "Fountain ink" },
  { n: 99, name: "Cola drink (Indian style)", type: "bleachable", tint: "#6A3C20", src: "Thumps up", brand: true, asian: true, confirm: "Generic name for TFI-99 (an Indian cola brand)." },
  { n: 100, name: "Kokum juice", type: "bleachable", tint: "#7A1F4A", src: "Cocum juice", asian: true },
  { n: 101, name: "Ballpoint pen ink", type: "dye", tint: "#2A3A8A", src: "Ball point ink" },
  { n: 102, name: "Methylene blue (light)", type: "dye", tint: "#3A7CB8" },
  { n: 103, name: "Congo red (light)", type: "dye", tint: "#C23A3A" },
  { n: 104, name: "Maize starch with methylene blue", type: "starch", tint: "#6A9AC4", src: "Maize Starch+Methylene" },
  { n: 105, name: "Maize starch with Congo red", type: "starch", tint: "#D47070", src: "Maize Starch+Congo red" },
];

function baseFabricFrom(src: string): string | undefined {
  const t = src.toLowerCase();
  if (/knitted cotton/.test(t)) return "Knitted cotton";
  if (/pe\/cotton|p\/co|polycotton|\bp\/c\b/.test(t)) return "Polycotton";
  if (/on cotton/.test(t)) return "Cotton";
  return undefined;
}

export const stains: Product[] = s.map((x) => {
  const printed = x.src ?? x.name;
  const confirm: string[] = [];
  if (x.confirm) confirm.push(x.confirm);
  const base = baseFabricFrom(printed);
  if (!base) confirm.push(`Base fabric for TFI-${x.n} not stated in the list.`);
  return {
    code: `TFI-${x.n}`,
    slug: `tfi-${x.n}`,
    name: x.name,
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    uses: ["Detergency testing"],
    stainType: x.type,
    baseFabric: base,
    asian: x.asian,
    tint: x.tint,
    sourceName: x.brand ? undefined : x.src,
    confirm: confirm.length ? confirm : undefined,
  } satisfies Product;
});

// In-house developed stains. They have no published TFI code yet.
export const inHouseStains: Product[] = [
  {
    code: null,
    slug: "gutka-stain",
    name: "Gutka stain",
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    stainType: "bleachable",
    uses: ["Detergency testing", "Bleach testing"],
    asian: true,
    inHouse: true,
    tint: "#B0702E",
    photo: "/photos/stain-gutka.jpg",
    description:
      "Developed in-house to test detergents made for South Asian markets. Gutka is a chewed tobacco and areca-nut product; its stain is a familiar laundry problem across the region.",
    confirm: ["TFI code for the Gutka stain.", "Base fabric for Gutka stain."],
  },
  {
    code: null,
    slug: "red-soil-used-motor-oil-stain",
    name: "Red soil with used motor oil",
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    stainType: "particulate",
    uses: ["Detergency testing", "Surfactant testing"],
    asian: true,
    inHouse: true,
    tint: "#7A3A22",
    description:
      "A composite stain developed in-house: red soil combined with used motor oil, to reproduce the mixed mineral and oily soiling found on work wear.",
    confirm: ["TFI code for Red soil with used motor oil.", "Base fabric for Red soil with used motor oil."],
  },
  {
    code: null,
    slug: "starch-acai-stain",
    name: "Starch with açaí",
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    stainType: "starch",
    uses: ["Enzyme testing", "Bleach testing"],
    inHouse: true,
    tint: "#5A2E4E",
    photo: "/photos/stain-berry.jpg",
    description:
      "Developed in-house: starch coloured with açaí berry, so both amylase action and bleach response show as a visible change.",
    confirm: ["TFI code for Starch with açaí.", "Base fabric for Starch with açaí.", "Is the photo 'berry.JPG' from the old site this stain?"],
  },
  {
    code: null,
    slug: "red-soil-stain",
    name: "Red soil",
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    stainType: "particulate",
    uses: ["Detergency testing"],
    asian: true,
    tint: "#A9472B",
    description: "Clay and mineral soil of the kind common across South Asia, applied to fabric as a particulate test soil.",
    confirm: ["TFI code for Red soil stain (separate from the composite with motor oil?).", "Base fabric for Red soil stain.", "The old-site photo 'redsoil.JPG' shows a yellow swatch. Is it really red soil? Not used until confirmed."],
  },
  {
    code: null,
    slug: "is-5785-artificial-oil-stain",
    name: "Artificial oil stain, formulated as per IS 5785",
    family: "stains",
    state: "Stained",
    form: "Swatch / sheet",
    stainType: "fat",
    uses: ["Detergency testing"],
    standards: ["IS 5785"],
    tint: "#6E6A62",
    photo: "/photos/stain-is5785.jpg",
    description: "Artificially soiled fabric formulated as per IS 5785, for comparing the detergency of laundry detergents.",
    confirm: ["TFI code for IS 5785 soiled fabric.", "Which part of IS 5785 applies?"],
  },
  {
    code: null,
    slug: "multi-stain-monitor",
    name: "Multi-stain monitor",
    family: "stains",
    state: "Stained",
    form: "Monitor",
    uses: ["Detergency testing", "Raw material screening"],
    tint: "#C9A85C",
    photo: "/photos/stain-multistain.jpg",
    description:
      "Several stains on one carrier fabric, so protein, starch, oil, bleachable and particulate soils are measured in a single wash. Stain choice, swatch size and quantity are set to your design.",
    confirm: ["Standard monitor layouts on offer (if any).", "Minimum order for custom monitors."],
  },
];
