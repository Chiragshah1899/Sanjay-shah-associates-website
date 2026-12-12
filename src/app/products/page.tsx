import type { Metadata } from "next";
import Link from "next/link";
import { FAMILY_LABEL, FAMILY_PATH, STAIN_TYPE, displayCode, products, type Family } from "@/data";

export const metadata: Metadata = {
  title: "Product catalogue",
  description: "All Sanjay Shah & Associates and Test Fab India codes: test fabrics, yarns, standard test materials, stained fabrics and dishwasher plates.",
  alternates: { canonical: "/products" },
};

// Direction preview: full server-rendered list. Phase 2 adds search and
// URL-kept filters (fibre, form, application, stain type, base fabric, standard).
export default function ProductsPage() {
  const fams = Object.keys(FAMILY_LABEL) as Family[];
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Products</h1>
      <p className="mt-3 text-muted tnum">{products.length} items. Search and filters arrive in the next build.</p>
      {fams.map((f) => (
        <section key={f} aria-labelledby={`h-${f}`} className="mt-12">
          <h2 id={`h-${f}`} className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">
            <Link href={FAMILY_PATH[f]} className="hover:underline">{FAMILY_LABEL[f]}</Link>
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="w-28 py-2 font-normal">Code</th>
                <th scope="col" className="py-2 font-normal">Name</th>
                <th scope="col" className="hidden py-2 font-normal md:table-cell">{f === "stains" ? "Type" : "Material"}</th>
                <th scope="col" className="hidden py-2 font-normal md:table-cell">Use</th>
              </tr>
            </thead>
            <tbody>
              {products
                .filter((p) => p.family === f)
                .map((p) => (
                  <tr key={p.slug} className="border-b border-line hover:bg-surface">
                    <td className="code py-2">{displayCode(p)}</td>
                    <td className="py-2">
                      <Link href={`/products/${p.slug}`} className="underline-offset-4 hover:underline">{p.name}</Link>
                    </td>
                    <td className="hidden py-2 md:table-cell">{p.stainType ? STAIN_TYPE[p.stainType].label : p.fibre}</td>
                    <td className="hidden py-2 md:table-cell">{p.uses.join(", ")}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
