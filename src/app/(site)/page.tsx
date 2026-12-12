import Image from "next/image";
import Link from "next/link";
import { Scene1, Scene7 } from "@/components/story/SceneArt";
import { StoryStills } from "@/components/story/StoryStills";
import { Swatch } from "@/components/Swatch";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { allStains, products, FAMILY_LABEL, FAMILY_PATH, type Family } from "@/data";

const FAMILY_COPY: Record<Family, { note: string; photo: string }> = {
  fabrics: { note: "Cotton, viscose, wool, silk, nylon, polyester, acrylic. Woven, knitted, yarn and pre-weighed pieces.", photo: "/photos/cotton-fabric.jpg" },
  standards: { note: "Multifibre, adjacent fabrics, crocking cloth, Blue Wool, grey scales.", photo: "/photos/yarn-cones.jpg" },
  stains: { note: "105 coded stains plus in-house stains and custom multi-stain monitors.", photo: "/photos/multistain-sheet.jpg" },
  plates: { note: "Ceramic plates with dried food soil, for dishwashers and their detergents.", photo: "" },
};

export default function Home() {
  const asian = allStains.filter((s) => s.asian).slice(0, 12);
  const counts = products.reduce<Record<string, number>>((m, p) => ((m[p.family] = (m[p.family] ?? 0) + 1), m), {});

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Sanjay Shah & Associates",
            alternateName: "Test Fab India",
            url: "https://www.sanjayshahassociates.com",
            logo: "https://www.sanjayshahassociates.com/brand/ssa-logo.png",
            foundingDate: "1982",
            email: "karan@sanjayshahassociates.com",
            telephone: "+91 70169 27135",
            address: { "@type": "PostalAddress", streetAddress: "Plot No. A1/47, 100 Shed Area, Degam Road, GIDC", addressLocality: "Vapi", addressRegion: "Gujarat", postalCode: "396195", addressCountry: "IN" },
          }),
        }}
      />
      {/* ── Scene 1: opening screen ─────────────────────────────── */}
      <section aria-labelledby="hero-h" className="relative">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 pt-6 pb-10 sm:px-6 md:grid-cols-12 md:pt-10 lg:px-10">
          <div className="flex items-center justify-between md:col-span-12">
            <p className="tnum text-xs uppercase tracking-[0.16em] text-muted">01 / 08 · Swatch</p>
            <a href="#products" className="text-sm font-semibold underline underline-offset-4">
              Skip to products ↓
            </a>
          </div>
          <div className="md:col-span-7 md:pt-8 lg:pt-14">
            <h1 id="hero-h" className="font-display text-[clamp(3.2rem,8.4vw,7.6rem)] font-bold leading-[0.88] tracking-[-0.045em]">
              Stained
              <br />
              on purpose.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed sm:text-xl">
              Test fabrics, stain swatches and dishwasher plates for labs that develop dyes, pigments, auxiliaries and detergents. From Vapi, India, since 1982.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink hover:opacity-90">
                Find a test material
              </Link>
              <Link
                href="/enquiry?type=samples"
                data-track="sample-request"
                className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg"
              >
                Request samples
              </Link>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="relative mx-auto aspect-[4/3] max-w-xl md:mt-6 md:aspect-[4/5]">
              {/* Phase 3: the 3D canvas mounts here and replaces this still. */}
              <div className="absolute inset-0 overflow-hidden border border-line bg-surface">
                <div className="absolute inset-0 scale-[1.25] md:scale-[1.45]">
                  <Scene1 />
                </div>
              </div>
              <p className="absolute -bottom-7 start-0 text-xs text-muted">
                <span className="code">TFI-22</span> Indian curry on cotton
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Scenes 2–8 (still version; 3D replaces in phase 3) ───── */}
      <section aria-label="The story" className="mt-12">
        <StoryStills />
      </section>

      {/* ── Product finder ────────────────────────────────────────── */}
      <section id="products" aria-labelledby="finder-h" className="mx-auto mt-16 max-w-[1440px] scroll-mt-20 px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 border-t-2 border-ink pt-8 md:grid-cols-12">
          <h2 id="finder-h" className="font-display text-4xl font-semibold md:col-span-5">
            Find a test material
          </h2>
          <form action="/products" className="flex gap-2 md:col-span-7" role="search">
            <label htmlFor="home-q" className="sr-only">
              Search by code, fibre or stain
            </label>
            <input
              id="home-q"
              name="q"
              placeholder="Code, fibre or stain — e.g. 104, wool, curry"
              className="min-h-12 flex-1 border border-line-strong bg-panel px-4 text-base placeholder:text-muted"
            />
            <button className="min-h-12 bg-ink px-6 font-semibold text-bg">Search</button>
          </form>
        </div>
        <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(FAMILY_LABEL) as Family[]).map((f) => (
            <li key={f} className="bg-panel">
              <Link href={FAMILY_PATH[f]} className="group block h-full">
                <div className="relative aspect-[4/3] overflow-hidden">
                  {FAMILY_COPY[f].photo ? (
                    <Image src={FAMILY_COPY[f].photo} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="absolute inset-0 bg-surface">
                      <Scene7 />
                      <span className="absolute end-2 bottom-2 bg-panel px-1.5 text-[11px] text-muted">Illustration</span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="tnum text-xs text-muted">{f === "plates" ? "New range" : `${counts[f] ?? 0} items`}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold group-hover:underline">{FAMILY_LABEL[f]}</h3>
                  <p className="mt-2 text-sm text-muted">{FAMILY_COPY[f].note}</p>
                </div>
              </Link>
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
                ["Today", "Sanjay H. Shah, Managing Director. Karan Shah, CEO."],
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
