import type { Metadata } from "next";
import Link from "next/link";
import { Film } from "@/components/film/Film";
import { FamilyList } from "@/components/FamilyList";
import { RangeList, SisterFirm, UseCaseBlock } from "@/components/firms/Firms";
import { PageStory } from "@/components/pagestory/PageStory";
import { RANGES, itemsOf } from "@/lib/firms";
import { FIRMS } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Sanjay Shah & Associates: ready-for-dyeing test fabrics, yarns and standard materials" },
  description:
    "Ready-for-dyeing woven, knitted and terry test fabrics, yarns and skeins, and standard colour fastness materials, sorted by use: dyeing trials, shade cards, auxiliary tests, printing and padding. Vapi, India, since 1982.",
  alternates: { canonical: "/sanjay-shah-associates" },
};

const F = FIRMS.ssa;

export default function Page() {
  const rfd = RANGES.find((r) => r.id === "rfd")!;
  const yarns = itemsOf(RANGES.find((r) => r.id === "yarn")!.sel!);
  const standards = itemsOf(RANGES.find((r) => r.id === "standards")!.sel!);
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <header className="grid gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <p className="code text-sm font-semibold text-ssa">{F.short}</p>
            <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">{F.name}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              The cloth and yarn that dyes are tested on. Ready-for-dyeing fabrics, yarns and skeins for dye, pigment and auxiliary laboratories, and the standard
              materials used to assess colour fastness. {F.since}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/downloads/SSA-product-guide.pdf" download data-track="download" data-track-label="Product guide" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink">
                Download the product guide (PDF)
              </a>
              <Link href="/enquiry" className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">
                Ask for a sample
              </Link>
            </div>
          </div>
          <PageStory story="dyebath" className="h-80 md:col-span-6 md:h-[30rem]" />
        </header>

        <section aria-labelledby="ranges-h" className="mt-16">
          <h2 id="ranges-h" className="font-display text-3xl font-semibold">Three ranges, by what you test</h2>
          <div className="mt-6">
            <RangeList firm="ssa" />
          </div>
        </section>

        <section id="rfd" aria-labelledby="rfd-h" className="mt-20 scroll-mt-24">
          <h2 id="rfd-h" className="border-b-2 border-ink pb-2 font-display text-3xl font-semibold">Ready-for-dyeing fabrics</h2>
          <p className="mt-3 max-w-2xl text-muted">{rfd.note} A fabric can serve more than one use, so it may appear under more than one heading.</p>
          {rfd.uses.map((u) => (
            <UseCaseBlock key={u.label} title={u.label} note={u.note} sel={u.sel} />
          ))}
        </section>
      </div>

      <Film
        id="ssa-film"
        label="Film"
        title="From white cloth to shade card"
        intro="What our cloth is for, in four moments of a dye laboratory."
        stations={[{ scene: "dyebath", range: [0, 0.1] }, { scene: "dyebath", range: [0.05, 0.3] }, { scene: "dyebath", range: [0.3, 0.75] }, { scene: "dyebath", range: [0.75, 1] }]}
        captions={[
          { kicker: "Ready for dyeing", title: "Clean, even cloth", body: "Scoured and bleached so nothing on the fabric changes the result.", href: "#rfd", linkLabel: "See the fabrics" },
          { kicker: "Dyeing trials", title: "Into the dye bath", body: "Lab dyeing of dyes and recipes on woven, knitted and terry fabric.", href: "/products?application=Dyeing", linkLabel: "Dyeing fabrics" },
          { kicker: "Every colour", title: "Swatch after swatch", body: "The same cloth every time, so the colour you see comes from the dye.", href: "#yarn", linkLabel: "Yarns and skeins" },
          { kicker: "Shade cards", title: "Cloth for presentation", body: "Fabrics for shade cards and dye presentations.", href: "/products?application=Shade+cards", linkLabel: "Shade card fabrics" },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div id="yarn" className="scroll-mt-24">
          <FamilyList title="Yarns and skeins" items={yarns} note="Cone yarns, weighed skeins and hanks." />
        </div>
        <div id="standards" className="scroll-mt-24">
          <FamilyList title="Standard test materials" items={standards} note="For colour fastness, rubbing, light fastness, phenolic yellowing and abrasion tests." />
          <Link href="/find-by-standard" className="mt-4 inline-block font-semibold text-accent underline underline-offset-4">
            Find a material by test standard
          </Link>
        </div>
        <SisterFirm firm="tfi" />
      </div>
    </>
  );
}
