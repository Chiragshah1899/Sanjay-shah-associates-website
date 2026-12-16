import type { Metadata } from "next";
import { Confirm } from "@/components/Confirm";
import { FamilyHeader } from "@/components/FamilyList";
import { TileMatrix } from "@/components/firms/Firms";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageStory } from "@/components/pagestory/PageStory";
import { Film } from "@/components/film/Film";
import { plateReel } from "@/components/film/reels";

export const metadata: Metadata = {
  title: { absolute: "Stain tiles for hand and machine dishwashing tests | Test Fab India" },
  description:
    "Test Fab India stain tiles and soiled ceramic plates, sorted by wash method (hand or machine) and tile material (glass, steel, melamine, ceramic), for comparing dishwashing products.",
  alternates: { canonical: "/products/stain-tiles" },
};

const SPEC = [
  ["Soil types", "soil types for stain tiles"],
  ["Tile materials available", "which tile materials are available"],
  ["Tile sizes", "stain tile sizes"],
  ["Pack sizes", "pack sizes for stain tiles"],
  ["Used with test methods", "test methods for stain tiles"],
  ["Data sheet", "data sheet for stain tiles"],
];

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        <FamilyHeader
          kicker="Test Fab India · New range"
          title="Stain tiles"
          intro={
            <p>
              Tiles and plates carrying a known food soil, for comparing how well hand dishwashing liquids, dishwashers and dishwasher detergents clean. The
              same idea as our stained fabrics: a known soil, so the difference you measure comes from the product under test.
            </p>
          }
        >
          <figure>
            <PageStory
              story="tiles"
              label={false}
              className="aspect-[4/3] border border-line bg-surface"
              fallback={
                <div className="flex aspect-[4/3] items-center justify-center gap-[4%] border border-line bg-surface p-6" role="img" aria-label="Illustration: glass, steel and melamine tiles, each with one even round layer of food soil">
                  {[["#cfdde4", "Glass"], ["#b5b8bb", "Steel"], ["#f1efe7", "Melamine"]].map(([c, n]) => (
                    <svg key={n} viewBox="0 0 100 116" className="w-[28%]" aria-hidden>
                      <rect width="100" height="100" fill={c} stroke="#8b918f" strokeWidth="1" />
                      <circle cx="50" cy="50" r="34" fill="#d9a637" opacity="0.9" />
                      <text x="50" y="114" textAnchor="middle" fontSize="10" fill="currentColor">{n}</text>
                    </svg>
                  ))}
                </div>
              }
            />
            <figcaption className="mt-2 text-xs text-muted">Illustration. Photographs of the tiles to follow.</figcaption>
          </figure>
        </FamilyHeader>

        <section aria-labelledby="matrix-h" className="mt-14">
          <h2 id="matrix-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">By wash method and material</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Choose how the dishes are washed, then what the tile is made of. Where we have not yet listed a product, ask us and we will tell you what we can
            supply.
          </p>
          <div className="mt-6 max-w-3xl">
            <TileMatrix />
          </div>
        </section>
      </div>
      <Film id="plate-film" label="Film" title="One plate, three moments" {...plateReel()} />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <section aria-labelledby="spec-h" className="lg:col-span-5">
            <h2 id="spec-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">Specification</h2>
            <dl>
              {SPEC.map(([k, ask]) => (
                <div key={k} className="grid grid-cols-[11rem_1fr] gap-4 border-b border-line py-3">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd><Confirm ask={ask} /></dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-10 font-display text-xl font-semibold">Who uses them</h3>
            <ul className="mt-3 list-disc ps-5 text-muted">
              <li>Hand dishwashing liquid developers</li>
              <li>Dishwasher manufacturers comparing wash programmes</li>
              <li>Dishwasher-detergent and rinse-aid developers</li>
              <li>Independent test laboratories</li>
            </ul>
          </section>
          <section aria-labelledby="ask-h" className="lg:col-span-7">
            <h2 id="ask-h" className="font-display text-2xl font-semibold">Ask about stain tiles</h2>
            <p className="mt-2 mb-6 text-muted">Tell us your test method, the wash method, the tile material and the soils you need. We will reply with what we can supply.</p>
            <EnquiryForm
              form="enquiry"
              items={[{ slug: "stained-plates", qty: "" }]}
              messageLabel="Test method, tile material, soils and quantity"
              messagePlaceholder="e.g. method used, hand or machine wash, glass / steel / melamine, soils, tiles per test"
              submitLabel="Send stain tile enquiry"
            />
          </section>
        </div>
      </div>
    </>
  );
}
