import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FamilyHeader, FamilyList } from "@/components/FamilyList";
import { inHouseStains, stains, STAIN_TYPE, type StainType } from "@/data";
import { Film } from "@/components/film/Film";
import { stainReel } from "@/components/film/reels";

export const metadata: Metadata = {
  title: { absolute: "Stained fabrics for detergent and enzyme testing | Test Fab India" },
  description:
    "Test Fab India stained fabrics: 105 coded stains on cotton, polycotton and knitted cotton, Indian and Asian food stains, in-house stains and custom multi-stain monitors.",
  alternates: { canonical: "/products/stained-fabrics" },
};

export default function Page() {
  const types = Object.keys(STAIN_TYPE) as StainType[];
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        <FamilyHeader
          kicker="Test Fab India"
          title="Stained fabrics"
          story="stains"
          intro={
            <>
              <p>
                Stains applied to cotton, polycotton and knitted cotton for laundry detergent and enzyme testing. 105 coded stains, plus Indian and
                Asian food and lifestyle stains, and stains developed in our own lab.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/stain-library" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink">Open the Stain Library</Link>
                <Link href="/custom-stain-monitor" className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">Build a custom monitor</Link>
              </div>
            </>
          }
        >
          <div className="relative aspect-[4/3] overflow-hidden border border-line">
            <Image src="/photos/multistain-sheet.jpg" alt="A sheet of fabric with rows of round stains in many colours" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" priority />
          </div>
        </FamilyHeader>

        <section className="mt-12" aria-labelledby="types-h">
          <h2 id="types-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">By stain type</h2>
          <ul className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
            {types.map((t) => (
              <li key={t} className="bg-panel">
                <Link href={`/stain-library?type=${t}#wall`} className="flex h-full items-start gap-3 p-4 hover:bg-surface">
                  <span aria-hidden className="mt-1 h-4 w-4 shrink-0" style={{ background: STAIN_TYPE[t].color }} />
                  <span>
                    <span className="block font-semibold">{STAIN_TYPE[t].label}</span>
                    <span className="text-sm text-muted">{STAIN_TYPE[t].note} · {stains.filter((s) => s.stainType === t).length}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Grouping is a working draft pending confirmation.</p>
        </section>

      </div>
      <Film id="stain-film" label="Film" title="Nine stain types, one at a time" intro="One coded stain from every type in the library. Scroll to bring each swatch into the light." {...stainReel()} />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <FamilyList title="In-house and named products" items={inHouseStains} />
        <FamilyList title="Coded stains TFI-1 to TFI-105" items={stains} />
      </div>
    </>
  );
}
