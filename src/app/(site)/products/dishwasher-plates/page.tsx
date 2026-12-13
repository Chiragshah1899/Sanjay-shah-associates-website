import type { Metadata } from "next";
import { Confirm } from "@/components/Confirm";
import { FamilyHeader } from "@/components/FamilyList";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { SceneStill } from "@/components/story/SceneStill";
import { PageStory } from "@/components/pagestory/PageStory";
import { Film } from "@/components/film/Film";
import { plateReel } from "@/components/film/reels";

export const metadata: Metadata = {
  title: "Stained plates for dishwasher and dishwasher-detergent testing",
  description:
    "Test Fab India ceramic plates with dried food soil, for comparing the cleaning performance of dishwashers and dishwasher detergents.",
  alternates: { canonical: "/products/dishwasher-plates" },
};

const SPEC = [
  ["Soil types", "soil types for dishwasher plates"],
  ["Plate material", "plate material"],
  ["Plate sizes", "plate sizes"],
  ["Pack sizes", "pack sizes for dishwasher plates"],
  ["Used with test methods", "test methods for dishwasher plates"],
  ["Data sheet", "data sheet for dishwasher plates"],
];

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        <FamilyHeader
          kicker="Test Fab India · New range"
          title="Dishwasher plates"
          intro={
            <p>
              Ceramic plates soiled with dried food residue, for comparing how well dishwashers and dishwasher detergents clean. The same idea as our
              stained fabrics: a known soil, so the difference you measure comes from the product under test.
            </p>
          }
        >
          <figure>
            <PageStory
              story="plate"
              label={false}
              className="aspect-[4/3] border border-line bg-surface"
              fallback={
                <div className="aspect-[4/3] border border-line">
                  <SceneStill n={7} />
                </div>
              }
            />
            <figcaption className="mt-2 text-xs text-muted">Illustration. Photographs of the plates to follow.</figcaption>
          </figure>
        </FamilyHeader>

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
              <li>Dishwasher manufacturers comparing wash programmes</li>
              <li>Dishwasher-detergent and rinse-aid developers</li>
              <li>Independent test laboratories</li>
            </ul>
          </section>
          <section aria-labelledby="ask-h" className="lg:col-span-7">
            <h2 id="ask-h" className="font-display text-2xl font-semibold">Ask about dishwasher plates</h2>
            <p className="mt-2 mb-6 text-muted">Tell us your test method and the soils you need. We will reply with what we can supply.</p>
            <EnquiryForm
              form="enquiry"
              items={[{ slug: "stained-plates", qty: "" }]}
              messageLabel="Test method, soils and quantity"
              messagePlaceholder="e.g. method used, soils, number of plates per test"
              submitLabel="Send plate enquiry"
            />
          </section>
        </div>
      </div>
    </>
  );
}
