import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FAMILY_LABEL, STAIN_TYPE, allStains, fabrics, standardMaterials, type Product } from "@/data";
import { SITE } from "@/lib/site";

// Print-ready lists. scripts/make-pdfs.ts turns these into the PDFs on /downloads.
export const metadata: Metadata = { robots: { index: false, follow: false } };
export function generateStaticParams() {
  return [{ list: "product-guide" }, { list: "stain-list" }];
}

function Table({ items, stain }: { items: Product[]; stain?: boolean }) {
  return (
    <table className="w-full border-collapse text-[10.5px]">
      <thead>
        <tr className="border-b-2 border-black text-start">
          <th className="w-20 py-1">Code</th>
          <th className="py-1">Name</th>
          <th className="py-1">{stain ? "Stain type" : "Fibre"}</th>
          <th className="py-1">{stain ? "Base fabric" : "Used for"}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((p) => (
          <tr key={p.slug} className="break-inside-avoid border-b border-neutral-300">
            <td className="code py-0.5">{p.code ?? "In-house"}</td>
            <td className="py-0.5">{p.name}</td>
            <td className="py-0.5">{stain ? (p.stainType ? STAIN_TYPE[p.stainType].label : "") : p.fibre}</td>
            <td className="py-0.5">{stain ? (p.baseFabric ?? "Ask us") : p.uses.join(", ")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function Print({ params }: PageProps<"/print/[list]">) {
  const { list } = await params;
  if (list !== "product-guide" && list !== "stain-list") notFound();
  const guide = list === "product-guide";
  return (
    <div className="mx-auto max-w-[190mm] bg-white p-6 text-black [print-color-adjust:exact]">
      <header className="flex items-end justify-between border-b-2 border-black pb-3">
        <div>
          <p className="font-display text-xl font-semibold">{guide ? "Sanjay Shah & Associates" : "Test Fab India"}</p>
          <p className="text-sm">{guide ? "Test fabrics, yarns and standard test materials" : "Stained fabrics: coded stain list"}</p>
        </div>
        <p className="text-end text-[10px] leading-snug">
          {SITE.address.street}, {SITE.address.city} {SITE.address.postal}, India
          <br />
          {SITE.phone.display} · {SITE.emails.join(" · ")}
          <br />
          sanjayshahassociates.com · Edition {process.env.NEXT_PUBLIC_LIST_EDITION ?? "2026"}
        </p>
      </header>
      {guide ? (
        <>
          <h2 className="mt-5 mb-1 font-display text-base font-semibold">{FAMILY_LABEL.fabrics}</h2>
          <p className="mb-2 text-[10px]">All yarns and fabrics can be supplied as ready-made skeins or pieces of 2, 2.5, 5 or 10 g.</p>
          <Table items={fabrics} />
          <h2 className="mt-5 mb-1 font-display text-base font-semibold">{FAMILY_LABEL.standards} (supplied)</h2>
          <Table items={standardMaterials} />
        </>
      ) : (
        <>
          <p className="mt-3 text-[10px]">Product names use generic terms. Colours on screen are illustrative. Ask us for base fabric and pack sizes where not listed.</p>
          <div className="mt-3"><Table items={allStains} stain /></div>
        </>
      )}
    </div>
  );
}
