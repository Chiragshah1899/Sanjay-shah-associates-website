import { Swatch } from "@/components/Swatch";
import type { ProductLook } from "@/components/pagestory/store";
import { FAMILY_LABEL, FAMILY_PATH, products, STAIN_TYPE, getProduct, type Family, type Product, type StainType } from "@/data";
import type { FilmCaption } from "./Film";
import type { FilmStation } from "./types";

/* The films' casts, drawn from the product data. Captions only say what the data says. */

/** How each stain type sits on cloth in the illustration: 0 soaks in, 1 ring, 2 particles, 3 sheen, 4 spreads. */
const KIND: Partial<Record<StainType, number>> = { bleachable: 1, particulate: 2, fat: 3, sebum: 3, dye: 4 };

export function lookFor(p: Product): ProductLook {
  const st = p.stainType ? STAIN_TYPE[p.stainType] : null;
  return { family: p.family, tint: p.tint, stain: p.family === "stains" ? (p.tint ?? st?.color) : undefined, kind: KIND[p.stainType as StainType] ?? 0, code: p.code ?? undefined };
}

type Reel = { stations: FilmStation[]; captions: FilmCaption[] };

const still = (p: Product) => <Swatch product={p} size="sm" />;
const kickerOf = (p: Product, extra?: string) => [p.code ?? (p.inHouse ? "In-house" : null), extra].filter(Boolean).join(" · ");

function productStop(p: Product, scene: FilmStation["scene"] = "product", extra?: string, body?: React.ReactNode): [FilmStation, FilmCaption] {
  return [
    { scene, look: lookFor(p) },
    {
      kicker: kickerOf(p, extra),
      title: p.name,
      body: body ?? (p.uses.length ? `For ${p.uses.join(", ").toLowerCase()}.` : undefined),
      href: `/products/${p.slug}`,
      linkLabel: `View ${p.code ?? "this product"}`,
      still: still(p),
    },
  ];
}

const reel = (stops: [FilmStation, FilmCaption][]): Reel => ({ stations: stops.map((s) => s[0]), captions: stops.map((s) => s[1]) });

/** Stained fabrics: one coded stain of every type. */
export function stainReel(): Reel {
  const types = Object.keys(STAIN_TYPE) as StainType[];
  const stops = types.flatMap((t) => {
    const p = products.find((x) => x.family === "stains" && x.code && x.stainType === t);
    if (!p) return [];
    const base = p.baseFabric ? ` On ${p.baseFabric.toLowerCase()}.` : "";
    return [productStop(p, "product", STAIN_TYPE[t].label, `${STAIN_TYPE[t].note}.${base}`)];
  });
  return reel(stops);
}

/** Test fabrics and yarns: one of each form, from yarn to tape. */
export function fabricReel(): Reel {
  const forms = ["Yarn", "Skein", "Woven", "Knitted", "Towel", "Tape"];
  const stops = forms.flatMap((f) => {
    const p = products.find((x) => x.family === "fabrics" && x.form === f);
    if (!p) return [];
    const what = [p.fibre, f.toLowerCase(), p.state === "RFD" ? "ready for dyeing" : p.state?.toLowerCase()].filter(Boolean).join(", ");
    return [productStop(p, f === "Yarn" || f === "Skein" ? "yarn" : "product", what)];
  });
  return reel(stops);
}

/** Standard test materials: every reference material we supply. */
export function standardsReel(): Reel {
  const scene: Record<string, FilmStation["scene"]> = { "multifibre-fabric": "multifibre", "blue-wool-standards": "lab", "grey-scales": "greyscale" };
  return reel(products.filter((p) => p.family === "standards").map((p) => productStop(p, scene[p.slug] ?? "product", p.form ?? undefined)));
}

/** The catalogue: the four ranges. */
export function rangeReel(counts: Record<Family, number>): Reel {
  // The catalogue page's own scene: the sample book, one opening per range.
  const range: Record<Family, [number, number]> = { fabrics: [0, 0.25], standards: [0.25, 0.5], stains: [0.5, 0.75], plates: [0.75, 1] };
  const note: Record<Family, string> = {
    fabrics: "Yarns, skeins and fabrics for dye, pigment and auxiliary laboratories.",
    standards: "Multifibre and adjacent fabrics, crocking cloth, Blue Wool and grey scales.",
    stains: "Coded stains on cotton, polycotton and knitted cotton, plus our own developments.",
    plates: "Soiled tiles and plates for hand and machine dishwashing tests.",
  };
  const fams = Object.keys(FAMILY_LABEL) as Family[];
  return reel(
    fams.map((f) => [
      { scene: "catalogue", range: range[f] },
      { kicker: f === "plates" ? "New range" : `${counts[f]} items`, title: FAMILY_LABEL[f], body: note[f], href: FAMILY_PATH[f], linkLabel: "Open the range" },
    ]),
  );
}

/** Dishwasher plates: one plate, three moments. */
export function plateReel(): Reel {
  const p = getProduct("stained-plates");
  return {
    stations: [
      { scene: "plate", range: [0, 0.2] },
      { scene: "plate", range: [0.15, 0.65] },
      { scene: "plate", range: [0.6, 1] },
    ],
    captions: [
      { kicker: "01", title: "A known soil", body: "The plates are soiled with dried food residue: a known soil.", still: p && still(p) },
      { kicker: "02", title: "Into the machine", body: "The dishwasher and detergent under test do their work." },
      { kicker: "03", title: "Compare what is left", body: "Because the soil is known, the difference you measure comes from the product under test." },
    ],
  };
}
