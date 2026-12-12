import { fabrics } from "./fabrics";
import { stains, inHouseStains } from "./stains";
import { standardMaterials, plates } from "./standards-plates";
import type { Product } from "./types";

export * from "./types";

export const products: Product[] = [...fabrics, ...standardMaterials, ...inHouseStains, ...stains, ...plates];

const bySlug = new Map(products.map((p) => [p.slug, p]));
if (bySlug.size !== products.length) throw new Error("Duplicate product slug in src/data");

export const getProduct = (slug: string) => bySlug.get(slug.toLowerCase());

export const displayCode = (p: Product) => p.code ?? (p.inHouse ? "In-house" : "—");

/** Related products: same family and same fibre / stain type, then same family. */
export function related(p: Product, n = 4): Product[] {
  const same = products.filter(
    (q) =>
      q.slug !== p.slug &&
      q.family === p.family &&
      ((p.stainType && q.stainType === p.stainType) || (p.fibre && q.fibre === p.fibre)),
  );
  const fill = products.filter((q) => q.slug !== p.slug && q.family === p.family && !same.includes(q));
  return [...same, ...fill].slice(0, n);
}

export const allStains = [...inHouseStains, ...stains];
export { inHouseStains, stains, fabrics, standardMaterials, plates };
