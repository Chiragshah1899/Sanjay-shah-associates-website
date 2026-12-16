import type { Metadata } from "next";
import { Suspense } from "react";
import { Builder } from "./Builder";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: { absolute: "Custom stain monitor builder | Test Fab India" },
  description:
    "Design a multi-stain monitor: choose cotton, polycotton or knitted cotton, pick from 105 coded stains and in-house stains, arrange them on a grid, set size and quantity, and send the design.",
  alternates: { canonical: "/custom-stain-monitor" },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Test Fab India</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">Custom stain monitor</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Several stains on one carrier, so you measure many soils in a single wash. Choose the base fabric and stains, arrange them, and send us the
            design. The web address keeps your design, so you can share it with a colleague.
          </p>
        </div>
        <PageStory story="stains" range={[0, 0.5]} className="h-64 md:h-[360px] md:col-span-5" />
      </div>
      <div {...chapter("monitor")} className="mt-10">
        <Suspense fallback={<p>Loading the builder…</p>}>
          <Builder />
        </Suspense>
      </div>
    </div>
  );
}
