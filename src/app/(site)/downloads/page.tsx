import type { Metadata } from "next";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Downloads: product guide and stain list",
  description: "Download the Sanjay Shah & Associates product guide and the Test Fab India stain list as PDF, or the full product list as a spreadsheet. No sign-up needed.",
  alternates: { canonical: "/downloads" },
};

const FILES = [
  { href: "/downloads/SSA-product-guide.pdf", title: "Product guide", note: "Test fabrics, yarns and standard test materials, with codes and uses.", type: "PDF" },
  { href: "/downloads/TFI-stain-list.pdf", title: "Stain list", note: "All coded and in-house Test Fab India stains, with stain type and base fabric.", type: "PDF" },
  { href: "/downloads-data/product-list.csv", title: "Full product list", note: "Every code in one spreadsheet, with links to each product page.", type: "CSV" },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Downloads</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Free to download. No email needed. Generated from the same data as this website, so they match.</p>
        </div>
        <PageStory story="book" range={[0, 0.5]} className="h-64 md:h-[360px] md:col-span-5" />
      </div>
      <ul className="mt-10 border-t-2 border-ink">
        {FILES.map((f) => (
          <li key={f.href} className="grid items-center gap-3 border-b border-line py-5 md:grid-cols-12">
            <span className="code text-sm text-muted md:col-span-1">{f.type}</span>
            <span className="md:col-span-7">
              <span className="block font-display text-xl font-semibold">{f.title}</span>
              <span className="text-muted">{f.note}</span>
            </span>
            <span className="md:col-span-4 md:text-end">
              <a href={f.href} download data-track="download" data-track-label={f.title} className="inline-flex min-h-11 items-center border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-bg">
                Download {f.type}
              </a>
            </span>
          </li>
        ))}
      </ul>
      <section {...chapter("book", [0.5, 1])} aria-labelledby="upd-h" className="mt-16 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="upd-h" className="font-display text-2xl font-semibold">Hear about new editions</h2>
          <p className="mt-2 text-muted">Optional. Leave your email and we will tell you when the lists change.</p>
        </div>
        <div className="lg:col-span-8">
          <EnquiryForm form="brochure" fields={["company"]} required={[]} submitLabel="Keep me informed" event="download" />
        </div>
      </section>
    </div>
  );
}
