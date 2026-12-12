import generated from "./products.generated.json";
import type { Product } from "./types";

export * from "./types";

/**
 * All products, in catalogue order. Source of truth: content/products/*.json
 * (edit at /keystatic). Compiled by scripts/build-data.ts before dev/build.
 */
export const products = generated as unknown as Product[];

const bySlug = new Map(products.map((p) => [p.slug, p]));

export const getProduct = (slug: string) => bySlug.get(slug.toLowerCase());

export const displayCode = (p: Product) => p.code ?? (p.inHouse ? "In-house" : "—");
export const productTitle = (p: Product) => (p.code ? `${p.code} ${p.name}` : p.name);

/** Related products: same family and same fibre / stain type first. */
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

export const fabrics = products.filter((p) => p.family === "fabrics");
export const standardMaterials = products.filter((p) => p.family === "standards");
export const plates = products.filter((p) => p.family === "plates");
export const stains = products.filter((p) => p.family === "stains" && p.code);
export const inHouseStains = products.filter((p) => p.family === "stains" && !p.code);
export const allStains = [...inHouseStains, ...stains];
