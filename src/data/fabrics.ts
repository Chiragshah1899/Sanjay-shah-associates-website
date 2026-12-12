import type { Product } from "./types";

// Source: "Sanjay_Shah_&_Associates.pdf" (Product Guide, primary) cross-checked
// against "Product_List_With_Stains.pdf" (List). Where the two disagree the
// Product Guide wins and the disagreement is written into `confirm`.

type Row = [
  code: string,
  name: string,
  uses: string,
  fibre: string,
  form: string,
  state: "RFD" | "Greige" | "Dyed",
  confirm?: string,
];

const rows: Row[] = [
  // Cotton, ready for dyeing
  ["151", "Cotton skeins", "Dyeing", "Cotton", "Skein", "RFD"],
  ["101", "Cotton fabric", "Dyeing / Shade card", "Cotton", "Woven", "RFD"],
  ["103", "Cotton unmercerized fabric", "Exporters / Substitute for knitted fabric", "Cotton", "Woven", "RFD"],
  ["104", "Cotton adjacent fabric", "Staining", "Cotton", "Woven", "RFD"],
  ["105", "Cotton tussar fabric", "Pigment printing", "Cotton", "Woven", "RFD"],
  ["106", "Cotton twill fabric", "Pigment padding", "Cotton", "Woven", "RFD", "Guide says 'Pigment padding'; List says 'Padding / Printing'."],
  ["1061", "Cotton twill fine fabric", "Dyeing / Presentation", "Cotton", "Woven", "RFD"],
  ["107", "Cotton drill fabric", "Dyeing", "Cotton", "Woven", "RFD"],
  ["1071", "Cotton heavy drill fabric", "Dyeing", "Cotton", "Woven", "RFD"],
  ["120", "Cotton / elastane woven fabric", "Dyeing", "Cotton / elastane", "Woven", "RFD", "Printed as 'Cotton/Lycra'. Lycra is a trademark; shown as elastane."],
  ["108", "Cotton thin single jersey knit fabric", "Dyeing / Shade card", "Cotton", "Knitted", "RFD"],
  ["109", "Cotton thick double jersey knit fabric", "Dyeing / Shade card", "Cotton", "Knitted", "RFD"],
  ["110", "Cotton P knit fabric", "Dyeing", "Cotton", "Knitted", "RFD", "What does 'P knit' stand for?"],
  ["111", "Cotton pique knit fabric", "Dyeing", "Cotton", "Knitted", "RFD"],
  ["112", "Cotton towel fabric", "Terry towel", "Cotton", "Towel", "RFD"],
  ["1121", "Cotton towel thick fabric", "Terry towel", "Cotton", "Towel", "RFD", "Only in the Product Guide, not in the List."],
  ["1161", "Cotton satin fine fabric", "Shade card", "Cotton", "Woven", "RFD"],
  ["1085", "Cotton / elastane knit fabric", "Dyeing", "Cotton / elastane", "Knitted", "RFD", "Printed as 'Cotton/Lycra'."],

  // Cotton greige / dyed, unfinished
  ["118", "Cotton denim, indigo blue", "Auxiliaries", "Cotton", "Woven", "Dyed"],
  ["106/D", "Cotton dyed twill fabric", "Auxiliaries", "Cotton", "Woven", "Dyed"],
  ["107/D", "Cotton dyed drill fabric", "Auxiliaries", "Cotton", "Woven", "Dyed"],
  ["101/D", "Cotton dyed fabric", "Auxiliaries", "Cotton", "Woven", "Dyed"],
  ["101/B", "Cotton black dyed fabric", "Auxiliaries", "Cotton", "Woven", "Dyed"],
  ["108/D", "Cotton dyed single jersey knit fabric", "Auxiliaries", "Cotton", "Knitted", "Dyed", "Printed only as 'Cotton Dyed Knit fabric'; construction inferred from base code 108."],
  ["110/D", "Cotton dyed P knit fabric", "Auxiliaries", "Cotton", "Knitted", "Dyed", "Printed only as 'Cotton Dyed Knit fabric'; construction inferred from base code 110."],
  ["111/D", "Cotton dyed pique knit fabric", "Auxiliaries", "Cotton", "Knitted", "Dyed", "Printed only as 'Cotton Dyed Knit fabric'; construction inferred from base code 111."],
  ["112/D", "Cotton dyed towel fabric", "Auxiliaries", "Cotton", "Towel", "Dyed", "Guide prints '112D'; List prints '112/D'."],
  ["1121/D", "Cotton dyed thick towel fabric", "Auxiliaries", "Cotton", "Towel", "Dyed", "Guide prints '1121D'. Only in the Product Guide."],
  ["153", "Cotton greige yarn / weighed skeins", "Auxiliaries", "Cotton", "Yarn", "Greige"],
  ["113", "Cotton greige drill fabric", "Auxiliaries", "Cotton", "Woven", "Greige"],
  ["1131", "Cotton greige sized fabric", "Auxiliaries", "Cotton", "Woven", "Greige", "1131 and 1133 have the same name. What is the difference?"],
  ["1133", "Cotton greige sized fabric", "Auxiliaries", "Cotton", "Woven", "Greige", "1131 and 1133 have the same name. What is the difference?"],
  ["108/G", "Cotton greige single jersey knit fabric", "Auxiliaries", "Cotton", "Knitted", "Greige"],
  ["109/G", "Cotton greige double jersey knit fabric", "Auxiliaries", "Cotton", "Knitted", "Greige"],
  ["111/G", "Cotton greige pique knit fabric", "Auxiliaries", "Cotton", "Knitted", "Greige"],
  ["112/G", "Cotton greige towel fabric", "Auxiliaries", "Cotton", "Towel", "Greige"],
  ["1121/G", "Cotton greige heavy towel fabric", "Auxiliaries", "Cotton", "Towel", "Greige", "Only in the Product Guide."],

  // Viscose
  ["130", "Viscose adjacent fabric", "Dyeing / Shade card", "Viscose", "Woven", "RFD"],
  ["135", "Viscose yarn / weighed hank", "Dyeing", "Viscose", "Yarn", "RFD"],

  // Wool
  ["251", "Wool 2-ply fine skeins", "Dyeing", "Wool", "Skein", "RFD", "Guide: 251 = 2-ply fine skeins, 252 = 4-ply yarn. List has them the other way round."],
  ["252", "Wool 4-ply yarn", "Shade card", "Wool", "Yarn", "RFD", "Guide: 251 = 2-ply fine skeins, 252 = 4-ply yarn. List has them the other way round."],
  ["222", "Wool twill fabric", "Dyeing / Shade card", "Wool", "Woven", "RFD"],
  ["2022", "Wool plain fine fabric", "Dyeing / Shade card", "Wool", "Woven", "RFD"],
  ["320", "Wool / polyester 45:55 fabric", "Dyeing", "Wool / polyester", "Woven", "RFD"],

  // Silk
  ["203", "Silk plain fabric", "Dyeing / Shade card", "Silk", "Woven", "RFD"],
  ["204", "Silk crepe fabric", "Shade card", "Silk", "Woven", "RFD"],
  ["2031", "Silk satin fabric", "Shade card / Presentation", "Silk", "Woven", "RFD", "List adds 'Dyeing' as a use."],
  ["205", "Silk degummed yarn / hank", "Shade card", "Silk", "Yarn", "RFD"],

  // Nylon 6 / Polyamide 6.6
  ["2066", "Nylon 6 knitted thin fabric", "Dyeing / Shade card", "Nylon 6", "Knitted", "RFD", "Guide: 2066 = thin. List: 2066 = thick."],
  ["2077", "Polyamide 6.6 knitted fabric", "Dyeing / Shade card", "Polyamide 6.6", "Knitted", "RFD", "Only in the Product Guide."],
  ["2065", "Nylon 6 woven fabric", "Dyeing / Printing", "Nylon 6", "Woven", "RFD"],
  ["2068", "Nylon 6 knitted thick fabric", "", "Nylon 6", "Knitted", "RFD", "Guide gives no use. Only in the Product Guide."],
  ["2063", "Nylon 6 knitted thick fabric", "Dyeing / Shade card", "Nylon 6", "Knitted", "RFD", "Only in the List. Is 2063 still offered, or replaced by 2068?"],
  ["2060", "Nylon narrow tape", "Shade card / Presentation", "Nylon 6", "Tape", "RFD", "Only in the List. Still offered?"],

  // Polyester and blends
  ["351", "Polyester spun skeins", "Dyeing / Shade card", "Polyester", "Skein", "RFD"],
  ["352", "Polyester textured skeins", "Dyeing", "Polyester", "Skein", "RFD", "Printed as 'Tex'; read as textured filament."],
  ["301", "Polyester adjacent fabric", "Whiteness / Shade card", "Polyester", "Woven", "RFD", "Printed 'White R'. Meaning to confirm (whiteness? white reference?)."],
  ["302", "Polyester textured fabric", "Dyeing", "Polyester", "Woven", "RFD"],
  ["303", "Polyester textured tussar fabric", "Printing", "Polyester", "Woven", "RFD", "Printed 'Tex Tsr', uses 'Printing / Printing'."],
  ["304", "Polyester crepe fabric", "Dyeing / Shade card", "Polyester", "Woven", "RFD"],
  ["3081", "Polyester knitted thick fabric", "Dyeing", "Polyester", "Knitted", "RFD"],
  ["305", "Polyester / cotton 67:33 plain fabric", "Dyeing", "Polyester / cotton", "Woven", "RFD"],
  ["3051", "Polyester / cotton 67:33 twill fabric", "Dyeing", "Polyester / cotton", "Woven", "RFD"],
  ["3055", "Polyester / cotton 50:50 fabric", "Dyeing", "Polyester / cotton", "Woven", "RFD"],
  ["306", "Polyester carbonized fabric", "Dyeing", "Polyester", "Woven", "RFD"],
  ["307", "Polyester / viscose 67:33 fabric", "Dyeing", "Polyester / viscose", "Woven", "RFD"],
  ["3071", "Polyester / viscose 50:50 fabric", "Dyeing", "Polyester / viscose", "Woven", "RFD"],
  ["309", "Polyester / cotton 50:50 knitted fabric", "Dyeing", "Polyester / cotton", "Knitted", "RFD"],
  ["3091", "Polyester / cotton plaited knit fabric", "Dyeing", "Polyester / cotton", "Knitted", "RFD"],

  // Cationic, acetate, acrylic, polypropylene
  ["232", "Cationic dyeable yarn", "Dyeing", "Cationic polyester", "Yarn", "RFD", "Base polymer of 'cationic' (polyester?) to confirm."],
  ["231", "Cationic dyeable fabric", "Dyeing", "Cationic polyester", "Woven", "RFD", "Base polymer of 'cationic' (polyester?) to confirm."],
  ["551", "Acetate fabric", "Staining", "Acetate", "Woven", "RFD", "Guide: Acetate fabric. List: Acetate yarn."],
  ["452", "Acrylic 2-ply yarn", "Dyeing / Shade card", "Acrylic", "Yarn", "RFD", "List uses 452 for both the yarn and the adjacent fabric."],
  ["412", "Acrylic adjacent fabric", "Dyeing", "Acrylic", "Woven", "RFD", "Guide: 412 = acrylic adjacent. List: 412 = polypropylene and 452 = acrylic adjacent."],
  ["401", "Polypropylene fabric", "Undyeable reference", "Polypropylene", "Woven", "RFD", "Guide: 401. List: 412."],
];

const slugify = (code: string) => code.toLowerCase().replace(/\//g, "-");

const COTTON_TINT: Record<string, string> = { RFD: "#F4F2EC", Greige: "#E3DAC6", Dyed: "#5B6B8A" };

export const fabrics: Product[] = rows.map(([code, name, uses, fibre, form, state, confirm]) => ({
  code,
  slug: slugify(code),
  name,
  family: "fabrics",
  fibre,
  form,
  state,
  uses: uses ? uses.split(" / ").map((u) => u.trim()) : [],
  formats:
    form === "Skein" || form === "Yarn"
      ? ["Yarn / skeins", "Ready-made skeins of 2, 2.5, 5 or 10 g"]
      : ["Fabric", "Ready-made pieces of 2, 2.5, 5 or 10 g"],
  tint: code === "118" ? "#2C3F6B" : code === "101/B" ? "#26282B" : COTTON_TINT[state],
  confirm: confirm ? [confirm] : undefined,
}));
