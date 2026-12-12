import { FAMILY_LABEL, STAIN_TYPE, products, type Product } from "@/data";

/** Filter keys kept in the web address. Values are comma-separated. */
export const FILTERS = ["family", "fibre", "form", "application", "stain", "base", "standard"] as const;
export type FilterKey = (typeof FILTERS)[number];

export const FILTER_LABEL: Record<FilterKey, string> = {
  family: "Range",
  fibre: "Fibre",
  form: "Form",
  application: "Application",
  stain: "Stain type",
  base: "Base fabric",
  standard: "Standard",
};

/** Normalise a test-method string to its family: "ISO 105-X12" → "ISO 105". */
export const standardGroup = (s: string) => (s.match(/^(ISO \d+|AATCC|IS \d+)/)?.[1] ?? s).trim();

const formGroup = (f?: string) => {
  if (!f) return undefined;
  if (/skein|yarn|hank/i.test(f)) return "Yarn and skeins";
  if (/knit/i.test(f)) return "Knitted fabric";
  if (/towel/i.test(f)) return "Towel fabric";
  if (/woven|tape|strip/i.test(f)) return "Woven fabric";
  if (/swatch|sheet|monitor/i.test(f)) return "Stained swatches and monitors";
  if (/plate/i.test(f)) return "Plates";
  return "Reference materials";
};

/** Fibre facet: blends are listed under each fibre they contain. */
const fibres = (p: Product) =>
  p.fibre ? p.fibre.split("/").map((x) => x.trim().replace(/^Cationic polyester$/, "Cationic")) : [];

const applicationGroups = (p: Product) =>
  p.uses.map((u) => {
    if (/dye/i.test(u)) return "Dyeing";
    if (/shade card|presentation/i.test(u)) return "Shade cards";
    if (/print|padding/i.test(u)) return "Printing and padding";
    if (/stain/i.test(u) && p.family !== "stains") return "Staining (adjacent)";
    if (/auxiliar/i.test(u)) return "Auxiliary testing";
    if (/detergen|surfactant|enzyme|bleach|raw material/i.test(u)) return "Detergent and enzyme testing";
    if (/dishwasher/i.test(u)) return "Dishwashing";
    if (/fastness|assessment|yellowing|abrasion/i.test(u)) return "Colour fastness and physical tests";
    return "Other";
  });

export function facetValues(p: Product): Record<FilterKey, string[]> {
  return {
    family: [FAMILY_LABEL[p.family]],
    fibre: fibres(p),
    form: [formGroup(p.form)].filter(Boolean) as string[],
    application: [...new Set(applicationGroups(p))],
    stain: p.stainType ? [STAIN_TYPE[p.stainType].label] : [],
    base: p.baseFabric ? [p.baseFabric] : [],
    standard: [...new Set((p.standards ?? []).map(standardGroup))],
  };
}

const INDEX = products.map((p) => ({
  p,
  f: facetValues(p),
  text: [p.code, p.name, p.fibre, p.form, p.baseFabric, p.description, ...p.uses, ...(p.standards ?? []), p.stainType && STAIN_TYPE[p.stainType].label, p.asian && "asian indian"]
    .filter(Boolean)
    .join(" ")
    .toLowerCase(),
}));

export type Selection = Partial<Record<FilterKey, string[]>> & { q?: string };

export function parseSelection(sp: URLSearchParams): Selection {
  const sel: Selection = { q: sp.get("q") ?? "" };
  for (const k of FILTERS) {
    const v = sp.get(k);
    if (v) sel[k] = v.split(",").map((x) => x.trim()).filter(Boolean);
  }
  return sel;
}

function matchesQuery(text: string, code: string | null, q: string) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return 0;
  const c = (code ?? "").toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (c === t || c === `tfi-${t}`) score += 100;
    else if (c.startsWith(t)) score += 40;
    else if (text.includes(t)) score += 10;
    else return -1; // every term must match
  }
  return score;
}

/** Filter + facet counts. A facet's counts ignore its own selection (standard faceted search). */
export function runCatalogue(sel: Selection) {
  const q = (sel.q ?? "").trim();
  const passes = (f: Record<FilterKey, string[]>, skip?: FilterKey) =>
    FILTERS.every((k) => k === skip || !sel[k]?.length || sel[k]!.some((v) => f[k].includes(v)));

  const scored = INDEX.map((r) => ({ ...r, score: q ? matchesQuery(r.text, r.p.code, q) : 0 })).filter((r) => r.score >= 0);
  const results = scored.filter((r) => passes(r.f)).sort((a, b) => b.score - a.score).map((r) => r.p);

  const counts = {} as Record<FilterKey, Map<string, number>>;
  for (const k of FILTERS) {
    const m = new Map<string, number>();
    for (const r of INDEX) for (const v of r.f[k]) if (!m.has(v)) m.set(v, 0);
    for (const r of scored) if (passes(r.f, k)) for (const v of r.f[k]) m.set(v, (m.get(v) ?? 0) + 1);
    counts[k] = m;
  }
  return { results, counts };
}
