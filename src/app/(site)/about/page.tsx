import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageStory } from "@/components/pagestory/PageStory";
import { Film } from "@/components/film/Film";

export const metadata: Metadata = {
  title: "About: a family business in Vapi since 1982",
  description:
    "Sanjay Shah & Associates is a third-generation family business in GIDC Vapi, Gujarat, supplying test fabrics since 1982. Test Fab India, its stained-materials brand, was founded in 2020.",
  alternates: { canonical: "/about" },
};

const TIMELINE = [
  { y: "1976", t: "Kiran Threads", d: "Hasmukh M. Shah starts Kiran Threads in Vapi, bleaching and mercerizing yarn." },
  { y: "1982", t: "Fabrics for dye testing", d: "The company begins supplying fabrics to laboratories for dye testing. This is the start of Sanjay Shah & Associates' work in test materials." },
  { y: "2020", t: "Test Fab India", d: "Karan Shah founds Test Fab India to make stained fabrics for detergent and enzyme testing, including stains from Indian and Asian kitchens." },
  { y: "Today", t: "Third generation", d: "Sanjay H. Shah is Managing Director and Karan Shah is CEO. The company is looking for customers and dealers outside India, starting with Bangladesh, Vietnam, Sri Lanka and the Gulf." },
];

/** The 3D scene standing beside each date: yarn, cloth, stains, today's range. */
const TIMELINE_SCENES = ["yarn", "ambient", "stains", "catalogue"] as const;

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">Three generations of making test materials</h1>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              Sanjay Shah &amp; Associates is a family business in GIDC Vapi, Gujarat. We have supplied fabrics to testing laboratories since 1982.
              Test Fab India is our brand for stained materials.
            </p>
            <PageStory story="timeline" className="mt-8 h-56 md:h-64" />
          </div>
          <figure className="md:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden border border-line">
              <Image src="/photos/skein-reeling.jpg" alt="Workers reeling white yarn into skeins" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" priority />
            </div>
            <figcaption className="mt-2 text-xs text-muted">Reeling yarn into skeins.</figcaption>
          </figure>
        </div>

      </div>
        <Film
          id="history-film"
          label="Film"
          title="From a yarn mill to Test Fab India"
          stations={TIMELINE_SCENES.map((scene) => ({ scene }))}
          captions={TIMELINE.map((e) => ({ kicker: e.y, title: e.t, body: e.d }))}
        />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

        <section aria-labelledby="people-h" className="mt-16 grid gap-8 md:grid-cols-12">
          <h2 id="people-h" className="font-display text-3xl font-semibold md:col-span-4">People</h2>
          <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 md:col-span-8">
            {[
              ["Sanjay H. Shah", "Managing Director", "sanjay@sanjayshahassociates.com"],
              ["Karan Shah", "CEO, founder of Test Fab India", "karan@sanjayshahassociates.com"],
            ].map(([n, r, e]) => (
              <div key={n} className="bg-panel p-6">
                <dt className="font-display text-xl font-semibold">{n}</dt>
                <dd className="mt-1 text-muted">{r}</dd>
                <dd className="mt-3"><a className="underline [overflow-wrap:anywhere]" href={`mailto:${e}`}>{e}</a></dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
          <p className="max-w-xl text-lg">Want to represent us in your country?</p>
          <Link href="/dealers" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink">Become a dealer</Link>
        </section>
      </div>
    </>
  );
}
