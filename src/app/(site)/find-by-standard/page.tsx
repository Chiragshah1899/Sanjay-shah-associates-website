import type { Metadata } from "next";
import Link from "next/link";
import { getProduct, productTitle } from "@/data";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Find test materials by standard: ISO 105, AATCC, IS 5785, dishwashing",
  description:
    "Which of our test fabrics, standard materials, stained fabrics and plates are used with ISO 105 and AATCC colour fastness methods, laundry detergency methods including IS 5785, and dishwasher tests.",
  alternates: { canonical: "/find-by-standard" },
};

type Row = { method: string; title: string; products: string[]; note?: string };
const GROUPS: { id: string; title: string; intro: string; rows: Row[] }[] = [
  {
    id: "colour-fastness",
    title: "Colour fastness: ISO 105",
    intro: "Adjacent and multifibre fabrics, grey scales and references for ISO 105 test methods.",
    rows: [
      { method: "ISO 105-A02", title: "Grey scale for assessing change in colour", products: ["grey-scales"] },
      { method: "ISO 105-A03", title: "Grey scale for assessing staining", products: ["grey-scales"] },
      { method: "ISO 105-B02", title: "Colour fastness to artificial light (xenon arc)", products: ["blue-wool-standards"] },
      { method: "ISO 105-C06", title: "Colour fastness to domestic and commercial laundering", products: ["multifibre-fabric", "adjacent-fabrics", "104", "130", "301", "412"] },
      { method: "ISO 105-E04", title: "Colour fastness to perspiration", products: ["multifibre-fabric", "adjacent-fabrics", "104", "301"] },
      { method: "ISO 105-F series", title: "Specifications for standard adjacent fabrics", products: ["adjacent-fabrics", "104", "130", "301", "412", "551"], note: "Conformity of coded fabrics to ISO 105-F not yet confirmed." },
      { method: "ISO 105-X12", title: "Colour fastness to rubbing", products: ["crocking-cloth"] },
      { method: "ISO 105-X18", title: "Assessment of the potential to phenolic yellowing", products: ["phenolic-yellowing-control-fabric"] },
    ],
  },
  {
    id: "aatcc",
    title: "Colour fastness: AATCC",
    intro: "Materials used with common AATCC test methods.",
    rows: [
      { method: "AATCC 8", title: "Colorfastness to crocking", products: ["crocking-cloth"] },
      { method: "AATCC 15", title: "Colorfastness to perspiration", products: ["multifibre-fabric"] },
      { method: "AATCC 16", title: "Colorfastness to light", products: ["blue-wool-standards"] },
      { method: "AATCC 61", title: "Colorfastness to laundering, accelerated", products: ["multifibre-fabric", "104"] },
      { method: "AATCC 116", title: "Colorfastness to crocking, rotary vertical", products: ["crocking-cloth"] },
    ],
  },
  {
    id: "detergency",
    title: "Laundry detergency",
    intro: "Stained fabrics and monitors for comparing laundry detergents and enzymes.",
    rows: [
      { method: "IS 5785", title: "Indian Standard method for detergency (soiled fabric formulated as per IS 5785)", products: ["is-5785-artificial-oil-stain"], note: "Edition and part to confirm." },
      { method: "ISO 6330", title: "Domestic washing and drying procedures for textile testing", products: ["multi-stain-monitor", "104"] },
      { method: "IEC 60456", title: "Clothes washing machines: methods for measuring performance", products: ["multi-stain-monitor"], note: "No claim of equivalence to the stain strips the method specifies." },
      { method: "ASTM D4265", title: "Guide for evaluating stain removal performance in home laundering", products: ["multi-stain-monitor", "tfi-57", "tfi-55", "tfi-22"] },
    ],
  },
  {
    id: "dishwashing",
    title: "Dishwashing",
    intro: "Soiled plates for dishwasher and dishwasher-detergent tests.",
    rows: [
      { method: "IEC 60436", title: "Electric dishwashers: methods for measuring performance", products: ["stained-plates"] },
      { method: "EN 50242", title: "Electric dishwashers for household use: methods for measuring performance", products: ["stained-plates"] },
      { method: "IKW method", title: "Method for evaluating dishwasher detergent cleaning performance", products: ["stained-plates"] },
    ],
  },
  {
    id: "physical",
    title: "Physical tests",
    intro: "Reference fabrics for physical tests.",
    rows: [{ method: "ISO 12947", title: "Abrasion resistance by the Martindale method", products: ["wool-abradent-fabric"] }],
  },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">Find by standard</h1>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Which of our materials are used with which test methods. This table shows use only. It is not a claim of certification, accreditation or
            equivalence to any other supplier&apos;s material. Every row is being checked by our technical head.
          </p>
          <nav aria-label="Sections" className="mt-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {GROUPS.map((g) => (
                <li key={g.id}><a href={`#${g.id}`} className="underline underline-offset-4">{g.title}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <PageStory story="greyscale" range={[0, 0.5]} className="h-64 md:h-[360px] md:col-span-5" />
      </div>
      {GROUPS.map((g, i) => (
        <section key={g.id} {...chapter(i % 2 ? "greyscale" : "multifibre", i % 2 ? [0.5, 1] : undefined)} id={g.id} aria-labelledby={`${g.id}-h`} className="mt-14 scroll-mt-24">
          <h2 id={`${g.id}-h`} className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">{g.title}</h2>
          <p className="mt-2 text-muted">{g.intro}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-start text-sm">
              <caption className="sr-only">{g.title}: test methods and matching products</caption>
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th scope="col" className="w-36 py-2 pe-4 font-normal">Method</th>
                  <th scope="col" className="py-2 pe-4 font-normal">What it tests</th>
                  <th scope="col" className="py-2 pe-4 font-normal">Our materials</th>
                  <th scope="col" className="w-48 py-2 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.method} className="border-b border-line align-top">
                    <th scope="row" className="code py-3 pe-4 font-medium">{r.method}</th>
                    <td className="py-3 pe-4">{r.title}{r.note && <span className="mt-1 block text-xs text-muted">{r.note}</span>}</td>
                    <td className="py-3 pe-4">
                      <ul className="grid gap-1">
                        {r.products.map((s) => {
                          const p = getProduct(s);
                          return p ? <li key={s}><Link href={`/products/${s}`} className="underline underline-offset-4">{productTitle(p)}</Link></li> : null;
                        })}
                      </ul>
                    </td>
                    <td className="py-3">
                      <span className="code inline-block border border-dashed border-current px-1.5 text-xs text-muted">[CONFIRM WITH OWNER]</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <p className="mt-12 text-muted">
        Working to a method that is not listed? <Link href="/enquiry?ask=materials%20for%20a%20test%20method" className="text-accent underline">Tell us the method</Link> and we will say what we can supply.
      </p>
    </div>
  );
}
