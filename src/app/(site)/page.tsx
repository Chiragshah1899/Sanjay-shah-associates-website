import Link from "next/link";
import { Confirm } from "@/components/Confirm";
import { FirmMark } from "@/components/FirmMark";
import { FirmPanel, RangeList, STATEMENTS } from "@/components/firms/Firms";
import { People } from "@/components/firms/People";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageStory } from "@/components/pagestory/PageStory";
import { FIRMS, SITE } from "@/lib/site";

/** Shown when 3D is off: the same two swatches, drawn flat. */
function PairStill() {
  return (
    <figure className="flex h-full items-center justify-center gap-6 border border-line bg-surface p-8" aria-label="Illustration: a swatch dyed indigo beside a white swatch with one even turmeric-coloured circular stain">
      <svg viewBox="0 0 100 130" className="w-[38%]" aria-hidden>
        <rect width="100" height="130" fill="#253585" />
      </svg>
      <svg viewBox="0 0 100 130" className="w-[38%]" aria-hidden>
        <rect width="100" height="130" fill="var(--fabric)" />
        <circle cx="50" cy="65" r="27" fill="#b0700f" opacity="0.9" />
      </svg>
      <figcaption className="sr-only">Illustration</figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Sanjay Shah & Associates",
            url: SITE.url,
            logo: `${SITE.url}/brand/ssa-logo.png`,
            foundingDate: "1982",
            email: SITE.emails[0],
            telephone: SITE.phone.display,
            subOrganization: { "@type": "Organization", name: "Test Fab India", url: `${SITE.url}/test-fab-india` },
            address: { "@type": "PostalAddress", streetAddress: SITE.address.street, addressLocality: "Vapi", addressRegion: "Gujarat", postalCode: "396195", addressCountry: "IN" },
          }),
        }}
      />

      {/* ── Hero: the two firms, as two swatches ─────────────────── */}
      <section aria-labelledby="hero-h" className="mx-auto grid max-w-[1440px] gap-10 px-4 pt-10 pb-6 sm:px-6 md:grid-cols-12 md:items-center lg:min-h-[calc(100svh-4rem)] lg:px-10">
        <div className="md:col-span-6">
          <h1 id="hero-h" className="font-display text-[2.6rem] font-bold leading-[0.98] tracking-tight sm:text-6xl xl:text-7xl">
            White cloth for dyeing tests.
            <span className="mt-2 block text-tfi">Stained cloth for wash tests.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Two family firms in GIDC Vapi, India. Sanjay Shah &amp; Associates supplies the fabrics, yarns and standard materials that dyes are tested on. Test Fab
            India makes the stained fabrics and stain tiles that detergents are tested against.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {(["ssa", "tfi"] as const).map((f) => (
              <Link
                key={f}
                href={FIRMS[f].href}
                className="group flex min-h-24 flex-col justify-between p-4 text-white"
                style={{ background: f === "ssa" ? "#253585" : "#7a4806" }}
              >
                <span className="font-display text-lg font-semibold leading-tight group-hover:underline">{FIRMS[f].name}</span>
                <span className="mt-2 text-sm opacity-85">{f === "ssa" ? "RFD fabrics, yarns, standards" : "Stain fabrics, monitors, tiles"}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="md:col-span-6">
          <PageStory story="pair" className="h-[22rem] sm:h-[28rem] lg:h-[36rem]" fallback={<div className="h-[22rem] sm:h-[28rem]"><PairStill /></div>} />
        </div>
      </section>

      {/* ── Vision, mission, purpose ─────────────────────────────── */}
      <section id="vision" aria-labelledby="vmp-h" className="mt-10 scroll-mt-20 bg-ink text-bg">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <h2 id="vmp-h" className="font-display text-3xl font-semibold sm:text-4xl">
            Vision, mission and purpose
          </h2>
          <dl className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
            {STATEMENTS.map((s) => (
              <div key={s.title} className="border-t-2 border-bg/40 pt-5">
                <dt className="font-display text-lg font-semibold opacity-75">{s.title}</dt>
                <dd className="mt-4 font-display text-2xl leading-snug sm:text-3xl">{s.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 flex flex-wrap items-center gap-2 text-xs opacity-75 [&_.code]:text-bg">
            <Confirm ask="approval of the vision, mission and purpose wording" /> Draft wording, to be approved.
          </p>
        </div>
      </section>

      {/* ── The two firms ───────────────────────────────────────── */}
      <section id="associates" aria-labelledby="assoc-h" className="scroll-mt-20">
        <h2 id="assoc-h" className="sr-only">
          Our associates
        </h2>
        <div className="grid md:grid-cols-2">
          <FirmPanel firm="ssa" />
          <FirmPanel firm="tfi" />
        </div>
      </section>

      {/* ── Our products, by use ─────────────────────────────────── */}
      <section id="products" aria-labelledby="finder-h" className="mx-auto mt-24 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <h2 id="finder-h" className="font-display text-4xl font-semibold">
              Our products, by what you test
            </h2>
            <p className="mt-3 text-muted">Each number is the count you will find behind the link.</p>
          </div>
          <form action="/products" className="flex gap-2 md:col-span-7" role="search">
            <label htmlFor="home-q" className="sr-only">
              Search by code, fibre or stain
            </label>
            <input id="home-q" name="q" placeholder="Code, fibre or stain, e.g. 104, wool, curry" className="min-h-12 min-w-0 flex-1 border border-line-strong bg-panel px-4 text-base placeholder:text-muted" />
            <button className="min-h-12 bg-ink px-6 font-semibold text-bg">Search</button>
          </form>
        </div>
        <div className="mt-8">
          <RangeList />
        </div>
        <ul className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2">
          {[
            { href: "/downloads/SSA-product-guide.pdf", firm: "ssa" as const, title: "Product guide", note: "Fabrics, yarns and standard materials with codes" },
            { href: "/downloads/TFI-stain-list.pdf", firm: "tfi" as const, title: "Stain list", note: "Every Test Fab India stain with type and base fabric" },
          ].map((d) => (
            <li key={d.href} className="bg-panel">
              <a href={d.href} download data-track="download" data-track-label={d.title} className="flex items-center gap-4 p-5 hover:bg-surface">
                <FirmMark firm={d.firm} className="h-8 w-2" />
                <span className="flex-1">
                  <span className="block font-semibold">Download the {d.title.toLowerCase()} (PDF)</span>
                  <span className="text-sm text-muted">{d.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ── People ───────────────────────────────────────────────── */}
      <section aria-labelledby="people-h" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="people-h" className="font-display text-4xl font-semibold leading-tight">A family business in Vapi, since 1982</h2>
            <p className="mt-4 text-muted">Supplying fabrics for dye testing since 1982. Test Fab India was founded in 2020 for stained fabrics.</p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/about" className="font-semibold text-accent underline underline-offset-4">Our story</Link>
              <Link href="/quality" className="font-semibold text-accent underline underline-offset-4">Quality and testing</Link>
            </div>
          </div>
          <div className="md:col-span-8">
            <People />
          </div>
        </div>
      </section>

      {/* ── Dealer invitation ─────────────────────────────────────── */}
      <section aria-labelledby="dealer-h" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-y-2 border-ink py-10">
          <div className="max-w-2xl">
            <h2 id="dealer-h" className="font-display text-3xl font-semibold leading-tight">Represent us in Bangladesh, Vietnam, Sri Lanka or the Gulf.</h2>
            <p className="mt-3 text-muted">We are looking for partners who know the dye, textile and detergent laboratories in their market.</p>
          </div>
          <Link href="/dealers" className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg">Apply to become a dealer</Link>
        </div>
      </section>

      {/* ── Enquiry ──────────────────────────────────────────────── */}
      <section id="enquire" aria-labelledby="enq-h" className="mx-auto mt-24 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="enq-h" className="font-display text-4xl font-semibold leading-tight">Ask us about a material</h2>
            <p className="mt-4 text-muted">
              Tell us what you test and we will suggest the right fabric, stain or tile. Or call{" "}
              <a className="tnum underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>.
            </p>
          </div>
          <div className="lg:col-span-8">
            <EnquiryForm form="contact" fields={["company", "country", "application", "message"]} required={["country", "message"]} messageLabel="What do you need?" submitLabel="Send" event="contact-sent" />
          </div>
        </div>
      </section>
    </>
  );
}
