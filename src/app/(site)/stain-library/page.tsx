import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { allStains, inHouseStains } from "@/data";
import { pinkedClip } from "@/lib/pinked";
import { StainWallInteractive, StainWallView } from "./StainWall";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: { absolute: "Stain Library: 105 coded test stains | Test Fab India" },
  description:
    "Browse 105 coded TFI test stains on cotton, polycotton and knitted cotton, plus in-house stains such as gutka and red soil. Filter by soil type and base fabric.",
  alternates: { canonical: "/stain-library" },
};

const FEATURE = [
  { slug: "gutka-stain", kicker: "In-house" },
  { slug: "tfi-22", kicker: "TFI-22" },
  { slug: "tfi-27", kicker: "TFI-27" },
  { slug: "tfi-28", kicker: "TFI-28" },
  { slug: "red-soil-used-motor-oil-stain", kicker: "In-house" },
  { slug: "tfi-95", kicker: "TFI-95" },
];

const clip = pinkedClip(20, 1.6);

export default function StainLibraryPage() {
  const coded = allStains.filter((s) => s.code).length;
  const feature = FEATURE.map((f) => ({ ...f, p: allStains.find((s) => s.slug === f.slug)! }));
  const gutka = inHouseStains.find((s) => s.slug === "gutka-stain")!;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <header className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Test Fab India</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">Stain Library</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            <span className="tnum text-ink">{coded}</span> coded stains and <span className="tnum text-ink">{inHouseStains.length}</span> in-house products.
            Starches, fats, sebum, proteins, bleachables, particulate soils, cosmetics and dyes, on cotton, polycotton and knitted cotton.
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3 md:col-span-5 md:items-end">
          <PageStory story="wall" range={[0, 0.5]} className="h-56 w-full md:h-[280px]" />
          <Link href="/custom-stain-monitor" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink">
            Build a custom stain monitor
          </Link>
          <Link href="/downloads" className="text-sm underline">
            Download the stain list
          </Link>
        </div>
      </header>

      {/* Featured: Indian and Asian collection */}
      <section {...chapter("stains", [0, 0.6])} aria-labelledby="asian-h" className="mt-14 border border-line bg-surface">
        <div className="grid md:grid-cols-12">
          <div className="relative p-6 md:col-span-4 md:p-8">
            <h2 id="asian-h" className="font-display text-3xl font-semibold leading-tight">The Indian and Asian collection</h2>
            <p className="mt-3 text-muted">
              Curry, dal rice, paneer makhani, palak paneer, chutneys, kokum, gutka and red soil. Stains from South and South-East Asian homes, coded so you can reorder the same one.
            </p>
            <Link href="/stain-library?collection=asian#wall" className="mt-5 inline-block font-semibold text-accent underline underline-offset-4">
              Show only this collection
            </Link>
            <figure className="mt-8 hidden md:block">
              <div className="relative aspect-square w-40" style={{ clipPath: clip }}>
                <Image src={gutka.photo!} alt="Photograph of a gutka stain swatch" fill sizes="160px" className="scale-[1.6] object-cover" />
              </div>
              <figcaption className="mt-2 text-xs text-muted">Gutka stain, developed in-house. Photograph.</figcaption>
            </figure>
          </div>
          <ul className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-3 md:col-span-8 md:border-t-0 md:border-l">
            {feature.map(({ p, kicker }) => (
              <li key={p.slug} className="bg-panel">
                <Link href={`/products/${p.slug}`} className="group flex h-full flex-col p-5">
                  <div className="relative aspect-[5/4] overflow-hidden">
                    <div className="absolute inset-0 transition-transform duration-300 group-hover:-translate-y-1" style={{ clipPath: clip, background: p.tint }}>
                      <div className="absolute inset-0 opacity-30 [background:repeating-linear-gradient(0deg,#0000_0_2px,#0001_2px_3px),repeating-linear-gradient(90deg,#fff0_0_2px,#fff2_2px_3px)]" />
                    </div>
                  </div>
                  <p className="mt-3 code text-xs text-muted">{kicker}</p>
                  <p className="font-display text-lg font-semibold leading-tight group-hover:underline">{p.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section {...chapter("wall", [0.5, 1])} id="wall" aria-labelledby="wall-h" className="mt-16 scroll-mt-20">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="wall-h" className="font-display text-3xl font-semibold">All stains</h2>
          <p className="hidden text-xs text-muted sm:block">Swatch colours are indicative illustrations, not measured values.</p>
        </div>
        <Suspense fallback={<StainWallView query="" />}>
          <StainWallInteractive />
        </Suspense>
      </section>

      <section {...chapter("monitor")} className="mt-20 grid gap-6 border-t-2 border-ink pt-8 md:grid-cols-12">
        <h2 className="font-display text-3xl font-semibold md:col-span-5">Need a stain that is not here?</h2>
        <div className="md:col-span-7">
          <p className="text-lg text-muted">
            We develop stains in our own lab for specific markets and soils. Gutka, red soil with used motor oil, and starch with açaí were all developed in-house.
          </p>
          <Link href="/enquiry?ask=custom%20stain" className="mt-5 inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">
            Ask for a custom stain
          </Link>
        </div>
      </section>
    </div>
  );
}
