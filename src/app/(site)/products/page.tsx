import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FAMILY_LABEL, FAMILY_PATH, products, type Family } from "@/data";
import { CatalogueInteractive, CatalogueView } from "./Catalogue";

export const metadata: Metadata = {
  title: "Product catalogue: test fabrics, stains and plates",
  description:
    "Search every Sanjay Shah & Associates and Test Fab India code. Filter test fabrics, yarns, standard test materials, stained fabrics and dishwasher plates by fibre, form, application, stain type, base fabric and standard.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  const fams = Object.keys(FAMILY_LABEL) as Family[];
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Products</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            <span className="tnum text-ink">{products.length}</span> coded and named materials. Filters stay in the web address, so you can share a
            result.
          </p>
        </div>
        <nav aria-label="Product ranges">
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
      <div className="mt-10">
        <Suspense fallback={<CatalogueView query="" />}>
          <CatalogueInteractive />
        </Suspense>
      </div>
    </div>
  );
}
