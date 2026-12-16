import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { People } from "@/components/firms/People";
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
  { y: "Today", t: "Third generation", d: "Sanjay Shah is Managing Director, Karan Shah is CEO and Akshat Katiyar heads research and development. The company is looking for customers and dealers outside India, starting with Bangladesh, Vietnam, Sri Lanka and the Gulf." },
];

/** The about page's own timeline scene, one part per year. */
const TIMELINE_SCENES: [number, number][] = [[0, 0.2], [0.2, 0.45], [0.45, 0.7], [0.7, 1]];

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
          stations={TIMELINE_SCENES.map((range) => ({ scene: "timeline" as const, range }))}
          captions={TIMELINE.map((e) => ({ kicker: e.y, title: e.t, body: e.d }))}
        />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

        <section aria-labelledby="people-h" className="mt-16 grid gap-8 md:grid-cols-12">
          <h2 id="people-h" className="font-display text-3xl font-semibold md:col-span-4">People</h2>
          <div className="md:col-span-8">
            <People />
          </div>
        </section>

        <section className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
          <p className="max-w-xl text-lg">Want to represent us in your country?</p>
          <Link href="/dealers" className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink">Become a dealer</Link>
        </section>
      </div>
    </>
  );
}
