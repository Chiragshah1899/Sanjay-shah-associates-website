import type { Metadata } from "next";
import Link from "next/link";
import { Confirm } from "@/components/Confirm";
import { Film } from "@/components/film/Film";
import { RangeList, SisterFirm, TileMatrix, UseCaseBlock } from "@/components/firms/Firms";
import { PageStory } from "@/components/pagestory/PageStory";
import { Swatch } from "@/components/Swatch";
import { displayCode } from "@/data";
import { catalogueHref, RANGES, soilGroups, standardStains } from "@/lib/firms";
import { FIRMS } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Test Fab India: stained fabrics, stain monitors and stain tiles" },
  description:
    "Coded stained fabrics for detergent, enzyme and bleach testing, sorted by soil type, standard or customised multi-stain monitors, and stain tiles for hand and machine dishwashing tests. Vapi, India.",
  alternates: { canonical: "/test-fab-india" },
};

const F = FIRMS.tfi;

export default function Page() {
  const stains = RANGES.find((r) => r.id === "stains")!;
  const soils = soilGroups();
  const standard = standardStains();
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <header className="grid gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <p className="code text-sm font-semibold text-tfi">{F.short}</p>
            <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">{F.name}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              The stains and soils that detergents are tested against. Coded stained fabrics, multi-stain monitors and stain tiles, so the difference you measure
              comes from the product under test. {F.since}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/stain-library" className="inline-flex min-h-12 items-center px-6 font-semibold text-bg" style={{ background: "var(--tfi)" }}>
                Open the Stain Library
              </Link>
              <a href="/downloads/TFI-stain-list.pdf" download data-track="download" data-track-label="Stain list" className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">
                Download the stain list (PDF)
              </a>
            </div>
          </div>
          <PageStory story="apply" className="h-80 md:col-span-6 md:h-[30rem]" />
        </header>

        <section aria-labelledby="ranges-h" className="mt-16">
          <h2 id="ranges-h" className="font-display text-3xl font-semibold">Two ranges, by what you test</h2>
          <div className="mt-6">
            <RangeList firm="tfi" />
          </div>
        </section>

        {/* ── Stained fabrics: by soil, then standard or customised ── */}
        <section id="stains" aria-labelledby="stains-h" className="mt-20 scroll-mt-24">
          <h2 id="stains-h" className="border-b-2 border-ink pb-2 font-display text-3xl font-semibold">Stained fabrics</h2>
          <p className="mt-3 max-w-2xl text-muted">{stains.note}</p>

          <h3 className="mt-10 font-display text-2xl font-semibold">By soil type</h3>
          <p className="mt-1 max-w-2xl text-sm text-muted">The tag shows what a soil is mainly used to test. It is a guide, not a claim about any one stain.</p>
          <ul className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {soils.map((g) => (
              <li key={g.type} className="bg-panel">
                <Link href={catalogueHref({ family: ["Stained fabrics"], stain: [g.label] })} className="flex h-full items-start gap-3 p-4 hover:bg-surface">
                  <span aria-hidden className="mt-1 h-5 w-5 shrink-0" style={{ background: g.color }} />
                  <span className="flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">{g.label}</span>
                      <span className="tnum text-sm text-muted">{g.count}</span>
                    </span>
                    <span className="block text-sm text-muted">{g.note}</span>
                    {g.target && <span className="mt-2 inline-block border border-line-strong px-1.5 text-xs">Tests: {g.target}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-px border border-line bg-line lg:grid-cols-2">
            <div className="bg-panel p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold">Standard</h3>
              <p className="mt-2 text-muted">Stains made to a published protocol, for laboratories that need to follow one.</p>
              <dl className="mt-6 border-t border-line">
                <div className="grid gap-2 border-b border-line py-4 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-semibold">India</dt>
                  <dd>
                    {standard.map((p) => (
                      <Link key={p.slug} href={`/products/${p.slug}`} className="flex items-center gap-3 underline-offset-4 hover:underline">
                        <Swatch product={p} size="sm" showPhoto={false} className="w-10" />
                        <span>
                          {p.code && <span className="code block text-xs text-muted">{displayCode(p)}</span>}
                          {p.name}
                        </span>
                      </Link>
                    ))}
                  </dd>
                </div>
                <div className="grid gap-2 border-b border-line py-4 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-semibold">Europe</dt>
                  <dd className="text-muted">
                    AISE and IKW protocols: tell us the protocol and we will say which of our stains suit it. <Confirm ask="which stains suit AISE and IKW protocols" />
                  </dd>
                </div>
              </dl>
            </div>
            <div className="bg-panel p-6 sm:p-8">
              <h3 className="font-display text-2xl font-semibold">Customised</h3>
              <p className="mt-2 text-muted">
                Your own selection of stains on one carrier: a multi-stain monitor built around the soils your product is meant to remove.
              </p>
              <ol className="mt-6 border-t border-line">
                {["Choose the base fabric", "Place the stains on the grid", "Send the layout; we reply with feasibility and a quotation"].map((t, i) => (
                  <li key={t} className="grid grid-cols-[2rem_1fr] border-b border-line py-3">
                    <span className="tnum text-muted">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <Link href="/custom-stain-monitor" className="mt-6 inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">
                Build a custom monitor
              </Link>
            </div>
          </div>

          <div className="mt-10">
            {stains.uses.map((u) => (
              <UseCaseBlock key={u.label} title={u.label} note={u.note} sel={u.sel} />
            ))}
          </div>
        </section>
      </div>

      <Film
        id="tfi-film"
        label="Film"
        title="How a stained fabric is made"
        intro="Illustration of the idea, not of our machinery: clean cloth goes in, and each stain is applied as one even circle."
        stations={[{ scene: "apply", range: [0, 0.2] }, { scene: "apply", range: [0.15, 0.45] }, { scene: "apply", range: [0.4, 0.75] }, { scene: "apply", range: [0.7, 1] }]}
        captions={[
          { kicker: "Cloth", title: "Clean base fabric", body: "Cotton, polycotton or knitted cotton, chosen for the test." },
          { kicker: "Stain", title: "Applied evenly", body: "Each stain goes on as one uniform circle, so every swatch starts the same.", href: "#stains", linkLabel: "Stains by soil type" },
          { kicker: "Range", title: "Nine kinds of soil", body: "Starch, protein, fat, bleachable, food, particulate, sebum, cosmetic and dye stains, each coded.", href: "/stain-library", linkLabel: "Open the Stain Library" },
          { kicker: "Test", title: "Ready for your wash", body: "Single stains, or many on one carrier as a multi-stain monitor.", href: "/custom-stain-monitor", linkLabel: "Build a monitor" },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <section id="tiles" aria-labelledby="tiles-h" className="scroll-mt-24">
          <h2 id="tiles-h" className="border-b-2 border-ink pb-2 font-display text-3xl font-semibold">Stain tiles</h2>
          <p className="mt-3 max-w-2xl text-muted">Sorted by how the dishes are washed, then by what the tile is made of.</p>
          <div className="mt-6 max-w-3xl">
            <TileMatrix />
          </div>
          <Link href="/products/stain-tiles" className="mt-4 inline-block font-semibold text-accent underline underline-offset-4">
            More about stain tiles
          </Link>
        </section>
        <SisterFirm firm="ssa" />
      </div>
    </>
  );
}
