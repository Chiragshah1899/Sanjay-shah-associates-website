import Image from "next/image";
import Link from "next/link";
import { Story } from "@/components/story/Story";
import { Swatch } from "@/components/Swatch";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { FirmMark } from "@/components/FirmMark";
import { FirmTag, RangeList, Statements } from "@/components/firms/Firms";
import { allStains } from "@/data";

export default function Home() {
  const asian = allStains.filter((s) => s.asian).slice(0, 12);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Sanjay Shah & Associates",
            subOrganization: { "@type": "Organization", name: "Test Fab India", url: "https://www.sanjayshahassociates.com/test-fab-india" },
            url: "https://www.sanjayshahassociates.com",
            logo: "https://www.sanjayshahassociates.com/brand/ssa-logo.png",
            foundingDate: "1982",
            email: "karan@sanjayshahassociates.com",
            telephone: "+91 70169 27135",
            address: { "@type": "PostalAddress", streetAddress: "Plot No. A1/47, 100 Shed Area, Degam Road, GIDC", addressLocality: "Vapi", addressRegion: "Gujarat", postalCode: "396195", addressCountry: "IN" },
          }),
        }}
      />
      <Story />

      {/* ── Our associates: the two firms ─────────────────────────── */}
      <section id="associates" aria-labelledby="assoc-h" className="mx-auto mt-16 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <h2 id="assoc-h" className="font-display text-4xl font-semibold leading-tight md:col-span-6 sm:text-5xl">
            Two firms, one family business in Vapi
          </h2>
          <p className="text-lg text-muted md:col-span-5 md:col-start-8">
            Sanjay Shah &amp; Associates supplies the cloth and yarn that dyes are tested on. Test Fab India supplies the stains and soils that detergents are tested
            against.
          </p>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <FirmTag firm="ssa" />
          <FirmTag firm="tfi" />
        </div>
      </section>

      {/* ── Vision, mission, aim ──────────────────────────────────── */}
      <section aria-label="Vision, mission and what we aim for" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Statements />
      </section>

      {/* ── Our products, classified by use ───────────────────────── */}
      <section id="products" aria-labelledby="finder-h" className="mx-auto mt-24 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <h2 id="finder-h" className="font-display text-4xl font-semibold">
              Our products
            </h2>
            <p className="mt-3 text-muted">Five ranges, sorted by what you test with them. Each number is the count you will find in the catalogue.</p>
          </div>
          <form action="/products" className="flex gap-2 md:col-span-7" role="search">
            <label htmlFor="home-q" className="sr-only">
              Search by code, fibre or stain
            </label>
            <input
              id="home-q"
              name="q"
              placeholder="Code, fibre or stain, e.g. 104, wool, curry"
              className="min-h-12 min-w-0 flex-1 border border-line-strong bg-panel px-4 text-base placeholder:text-muted"
            />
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

      {/* ── Asian stain library teaser ────────────────────────────── */}
      <section aria-labelledby="asian-h" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">Test Fab India</p>
            <h2 id="asian-h" className="mt-2 font-display text-4xl font-semibold leading-tight">
              Stains from Indian and Asian kitchens.
            </h2>
            <p className="mt-4 text-muted">
              Curry, dal rice, paneer makhani, palak paneer, chutneys, gutka and red soil. Everyday soils from South and South-East Asian homes, coded and made to repeat.
            </p>
            <Link href="/stain-library?collection=asian" className="mt-6 inline-block font-semibold text-accent underline underline-offset-4">
              See the Asian collection →
            </Link>
          </div>
          <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:col-span-8 md:grid-cols-6">
            {asian.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group block">
                  <Swatch product={p} size="sm" showPhoto={false} className="transition-transform group-hover:-translate-y-1" />
                  <p className="mt-2 code text-[11px] text-muted">{p.code ?? "In-house"}</p>
                  <p className="text-sm leading-tight group-hover:underline">{p.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── How a batch is made and checked ───────────────────────── */}
      <section aria-labelledby="batch-h" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 border-t-2 border-ink pt-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="batch-h" className="font-display text-4xl font-semibold leading-tight">How a batch is made and checked</h2>
            <p className="mt-4 text-muted">The point of a test material is that the next batch behaves like the last.</p>
            <Link href="/quality" className="mt-5 inline-block font-semibold text-accent underline underline-offset-4">Quality and our laboratory →</Link>
          </div>
          <ol className="grid gap-px border border-line bg-line sm:grid-cols-2 md:col-span-8 lg:grid-cols-4">
            {[
              ["01", "Prepare", "Yarn and cloth prepared ready for dyeing, or kept greige or dyed for auxiliary work."],
              ["02", "Stain", "For Test Fab India: each stain applied to its specified base fabric."],
              ["03", "Check", "In our own lab: GSM testers, colour fastness machines, spectrophotometers."],
              ["04", "Code", "Every material has a code, so you can order the same one again."],
            ].map(([n, h, d]) => (
              <li key={n} className="bg-panel p-5">
                <p className="tnum text-sm text-muted">{n}</p>
                <h3 className="mt-1 font-display text-xl font-semibold">{h}</h3>
                <p className="mt-2 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Company story ─────────────────────────────────────────── */}
      <section aria-labelledby="story-h" className="mx-auto mt-24 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="relative aspect-[4/3] overflow-hidden border border-line md:col-span-5">
            <Image src="/photos/yarn-cones.jpg" alt="White yarn cones on a creel" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h2 id="story-h" className="font-display text-4xl font-semibold leading-tight">A family business in Vapi, since 1982</h2>
            <ol className="mt-6 border-t border-line">
              {[
                ["1976", "Hasmukh M. Shah starts Kiran Threads, bleaching and mercerizing yarn."],
                ["1982", "We begin supplying fabrics for dye testing."],
                ["2020", "Karan Shah founds Test Fab India for stain fabrics."],
                ["Today", "Sanjay Shah, Managing Director. Karan Shah, CEO. Akshat Katiyar, Head of Research and Development."],
              ].map(([y, d]) => (
                <li key={y} className="grid grid-cols-[5rem_1fr] gap-4 border-b border-line py-3">
                  <span className="tnum font-semibold">{y}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
            <Link href="/about" className="mt-5 inline-block font-semibold text-accent underline underline-offset-4">Our story →</Link>
          </div>
        </div>
      </section>

      {/* ── Dealer invitation ─────────────────────────────────────── */}
      <section aria-labelledby="dealer-h" className="mt-24 bg-ink text-bg">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-10">
          <div className="md:col-span-7">
            <p className="text-xs uppercase tracking-[0.16em] opacity-80">Dealers wanted</p>
            <h2 id="dealer-h" className="mt-2 font-display text-4xl font-semibold leading-tight">Represent us in Bangladesh, Vietnam, Sri Lanka or the Gulf.</h2>
            <p className="mt-4 max-w-xl opacity-85">We are looking for partners who know the dye, textile and detergent laboratories in their market. Turkey and Europe follow.</p>
          </div>
          <div className="flex items-end md:col-span-5 md:justify-end">
            <Link href="/dealers" className="inline-flex min-h-12 items-center bg-bg px-6 font-semibold text-ink">Apply to become a dealer</Link>
          </div>
        </div>
      </section>

      {/* ── Enquiry ──────────────────────────────────────────────── */}
      <section id="enquire" aria-labelledby="enq-h" className="mx-auto mt-24 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="enq-h" className="font-display text-4xl font-semibold leading-tight">Ask us about a material</h2>
            <p className="mt-4 text-muted">Tell us what you test and we will suggest the right fabric, stain or plate. Or call {" "}
              <a className="tnum underline" href="tel:+917016927135">+91 70169 27135</a>.</p>
          </div>
          <div className="lg:col-span-8">
            <EnquiryForm form="contact" fields={["company", "country", "application", "message"]} required={["country", "message"]} messageLabel="What do you need?" submitLabel="Send" event="contact-sent" />
          </div>
        </div>
      </section>
    </>
  );
}
