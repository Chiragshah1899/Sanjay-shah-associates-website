import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FAMILY_LABEL, FAMILY_PATH, products, type Family } from "@/data";
import { CatalogueInteractive, CatalogueView } from "./Catalogue";
import { PageStory } from "@/components/pagestory/PageStory";
import { Film } from "@/components/film/Film";
import { rangeReel } from "@/components/film/reels";
import { facetValues } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Product catalogue: test fabrics, stains and plates",
  description:
    "Search every Sanjay Shah & Associates and Test Fab India code. Filter test fabrics, yarns, standard test materials, stained fabrics and dishwasher plates by fibre, form, application, stain type, base fabric and standard.",
  alternates: { canonical: "/products" },
};

const app = (a: string) => (list: typeof products) => list.filter((p) => facetValues(p).application.includes(a)).length;

/** Entry points by the test a laboratory runs, each a filtered view of the catalogue. */
const BY_TEST = [
  { label: "Laundry and detergents", note: "Stains, enzymes, bleach", href: `/products?application=${encodeURIComponent("Detergent and enzyme testing")}`, mark: "#D69A12", count: app("Detergent and enzyme testing") },
  { label: "Dyeing and auxiliaries", note: "RFD fabrics and yarns", href: `/products?application=${encodeURIComponent("Dyeing")}`, mark: "#253585", count: app("Dyeing") },
  { label: "Colour fastness", note: "Adjacent fabrics, scales, Blue Wool", href: "/find-by-standard", mark: "#8D9096", count: (l: typeof products) => l.filter((p) => p.family === "standards").length },
  { label: "Dishwashing", note: "Soiled ceramic plates", href: "/products/dishwasher-plates", mark: "#4E7A3A", count: (l: typeof products) => l.filter((p) => p.family === "plates").length },
];

export default function ProductsPage() {
  const fams = Object.keys(FAMILY_LABEL) as Family[];
  const counts = Object.fromEntries(fams.map((f) => [f, products.filter((p) => p.family === f).length])) as Record<Family, number>;
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Products</h1>
            <p className="mt-3 max-w-2xl text-lg text-muted">
              <span className="tnum text-ink">{products.length}</span> coded and named materials. Filters stay in the web address, so you can share a
              result.
            </p>
          </div>
          <PageStory story="catalogue" className="h-56 md:col-span-5 md:row-span-2 md:h-[300px]" />
          <nav aria-label="Product ranges" className="md:col-span-7">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {fams.map((f) => (
                <li key={f}>
                  <Link href={FAMILY_PATH[f]} className="underline underline-offset-4">
                    {FAMILY_LABEL[f]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <nav aria-labelledby="by-test-h" className="mt-8">
          <h2 id="by-test-h" className="text-xs uppercase tracking-[0.16em] text-muted">Start from your test</h2>
          <ul className="mt-3 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {BY_TEST.map((t) => (
              <li key={t.label} className="bg-panel">
                <Link href={t.href} className="group flex h-full items-start gap-3 p-4 hover:bg-surface">
                  <span aria-hidden className="mt-1.5 h-3 w-3 shrink-0" style={{ background: t.mark }} />
                  <span>
                    <span className="block font-semibold group-hover:underline">{t.label}</span>
                    <span className="text-sm text-muted">
                      {t.note} · <span className="tnum">{t.count(products)}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10">
          <Suspense fallback={<CatalogueView query="" />}>
            <CatalogueInteractive />
          </Suspense>
        </div>
      </div>
      <Film id="range-film" label="Film" title="The four ranges" intro="A tour of everything we make and supply." {...rangeReel(counts)} />
    </>
  );
}
