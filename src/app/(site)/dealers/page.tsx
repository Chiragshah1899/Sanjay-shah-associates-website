import type { Metadata } from "next";
import { Confirm } from "@/components/Confirm";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Become a dealer: test fabrics and stained materials",
  description:
    "We are looking for dealers in Bangladesh, Vietnam, Sri Lanka, the UAE and the Gulf, then Turkey and Europe, to supply our test fabrics, standard test materials and Test Fab India stained materials.",
  alternates: { canonical: "/dealers" },
};

const MARKETS = [
  { phase: "Now", list: ["Bangladesh", "Vietnam", "Sri Lanka", "UAE and the Gulf"] },
  { phase: "Next", list: ["Turkey"] },
  { phase: "Later", list: ["Europe"] },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Dealers</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">Sell our test materials in your country</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            We make test fabrics and stained materials in Vapi, India, and supply laboratories across India. We now want partners who know the dye,
            textile and detergent laboratories in their own market.
          </p>
          <PageStory story="routes" range={[0, 0.5]} className="mt-8 h-56 md:h-64" />
        </div>
        <div className="md:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Target markets</h2>
          <ol className="mt-3 border-t-2 border-ink">
            {MARKETS.map((m) => (
              <li key={m.phase} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-line py-3">
                <span className="font-semibold">{m.phase}</span>
                <span>{m.list.join(", ")}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted">Applications from other countries are welcome too.</p>
        </div>
      </div>

      <div className="mt-16 grid gap-px border border-line bg-line md:grid-cols-2">
        <section {...chapter("vapi", [0.4, 1])} className="bg-panel p-6 sm:p-8" aria-labelledby="who-h">
          <h2 id="who-h" className="font-display text-2xl font-semibold">Who we are looking for</h2>
          <ul className="mt-4 grid gap-2">
            <li>Distributors of laboratory consumables, dyes, chemicals or testing equipment</li>
            <li>Existing customers among dye, auxiliary and detergent laboratories</li>
            <li>Technical sales staff who can explain a test method to a lab manager</li>
            <li>Ability to hold stock and ship locally</li>
          </ul>
        </section>
        <section className="bg-panel p-6 sm:p-8" aria-labelledby="get-h">
          <h2 id="get-h" className="font-display text-2xl font-semibold">What dealers get</h2>
          <ul className="mt-4 grid gap-2">
            <li>The full range: test fabrics, yarns, standard test materials, stained fabrics and stain tiles</li>
            <li>Direct contact with the people who make the materials</li>
            <li>Custom stains and monitors for your customers&apos; markets</li>
            <li>Sample sets, price lists, territory and terms: <Confirm ask="dealer terms" /></li>
          </ul>
        </section>
      </div>

      <section {...chapter("routes", [0.5, 1])} aria-labelledby="apply-h" className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="apply-h" className="font-display text-3xl font-semibold">Apply</h2>
          <p className="mt-3 text-muted">Tell us about your company. We read every application and reply by email.</p>
        </div>
        <div className="lg:col-span-8">
          <EnquiryForm
            form="dealer"
            fields={["company", "phone", "country", "message"]}
            required={["company", "country"]}
            extraFieldNames={["Business type", "Customers served", "Website"]}
            messageLabel="About your company"
            messagePlaceholder="Products you sell now, laboratories you work with, cities covered"
            submitLabel="Send application"
            event="dealer-sent"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Business type
                <select name="Business type" className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-3 font-normal" defaultValue="">
                  <option value="">Choose…</option>
                  <option>Distributor of lab consumables</option>
                  <option>Dye or chemical trader</option>
                  <option>Testing equipment supplier</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Company website <span className="font-normal text-muted">(optional)</span>
                <input name="Website" type="url" inputMode="url" className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-3 font-normal" />
              </label>
            </div>
            <fieldset>
              <legend className="text-sm font-semibold">Customers you serve <span className="font-normal text-muted">(optional)</span></legend>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {["Dye and pigment labs", "Textile mills", "Detergent makers", "Test laboratories", "Universities"].map((c) => (
                  <label key={c} className="inline-flex min-h-9 items-center gap-2 text-sm">
                    <input type="checkbox" name="Customers served" value={c} className="h-4 w-4 accent-[var(--accent)]" /> {c}
                  </label>
                ))}
              </div>
            </fieldset>
          </EnquiryForm>
        </div>
      </section>
    </div>
  );
}
