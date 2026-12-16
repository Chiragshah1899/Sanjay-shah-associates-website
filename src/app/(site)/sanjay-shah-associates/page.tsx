import type { Metadata } from "next";
import Link from "next/link";
import { Film } from "@/components/film/Film";
import { FamilyList } from "@/components/FamilyList";
import { RangeList, SisterFirm, UseCaseBlock } from "@/components/firms/Firms";
import { PageStory } from "@/components/pagestory/PageStory";
import { RANGES, itemsOf } from "@/lib/firms";
import { FIRMS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sanjay Shah & Associates: ready-for-dyeing test fabrics, yarns and standard materials",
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
        title="From cone to shade card"
        intro="How our materials travel through a dye laboratory. Scroll to move from yarn to the grey scale."
        stations={[{ scene: "yarn" }, { scene: "weave" }, { scene: "catalogue" }, { scene: "multifibre" }, { scene: "greyscale" }]}
        captions={[
          { kicker: "Yarn", title: "Cone yarns and skeins", body: "Cotton, viscose, wool, silk, polyester and acrylic, for yarn dyeing.", href: "#yarn", linkLabel: "See the yarns" },
          { kicker: "Cloth", title: "Ready for dyeing", body: "Woven, knitted and terry fabrics, prepared so the dye goes on evenly.", href: "#rfd", linkLabel: "See the fabrics" },
          { kicker: "Shade cards", title: "Cloth for presentation", body: "Fabrics for shade cards and dye presentations.", href: "/products?application=Shade+cards", linkLabel: "Shade card fabrics" },
          { kicker: "Fastness", title: "Multifibre and adjacent fabrics", body: "To see how much colour moves onto other fibres in a fastness test.", href: "#standards", linkLabel: "Standard materials" },
          { kicker: "Assessment", title: "Grey scales and Blue Wool", body: "For grading change in colour and staining.", href: "/find-by-standard", linkLabel: "Find by standard" },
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
