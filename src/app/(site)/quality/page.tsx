import type { Metadata } from "next";
import Image from "next/image";
import certificates from "../../../../content/certificates.json";
import { PageStory } from "@/components/pagestory/PageStory";

export const metadata: Metadata = {
  title: "Quality: how batches are made, checked and traced",
  description: "How Sanjay Shah & Associates and Test Fab India make, check and trace each batch of test material, and the in-house laboratory in Vapi.",
  alternates: { canonical: "/quality" },
};

type Cert = { name: string; issuer: string; number: string; validUntil: string; file?: string };

const STEPS = [
  { n: "01", t: "Make", d: "Yarn and fabric are prepared to the material's state: ready for dyeing, greige or dyed. Stains are applied to the specified base fabric.", c: "Process steps and their controls per range." },
  { n: "02", t: "Check", d: "Batches are checked in our own laboratory, which has GSM testers, colour fastness machines and spectrophotometers.", c: "Which checks are run on every batch, and the acceptance limits." },
  { n: "03", t: "Label", d: "Every material we sell has a product code.", c: "Whether packs also carry a batch or lot number, and what else is on the label." },
  { n: "04", t: "Trace", d: "Codes let you reorder the same material.", c: "How long batch records and retained samples are kept." },
];

export default function Page() {
  const certs = certificates as Cert[];
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">Quality</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            A test material is only useful if the next batch behaves like the last one. This is how we make, check and trace ours.
          </p>
          <PageStory story="lab" className="mt-8 h-56 md:h-64" />
        </div>
        <figure className="md:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden border border-line">
            <Image src="/photos/lab-apparatus.jpg" alt="Laboratory glassware on a heating mantle" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" priority />
          </div>
          <figcaption className="mt-2 text-xs text-muted">Laboratory, Vapi.</figcaption>
        </figure>
      </div>

      <ol className="mt-14 grid gap-px border border-line bg-line md:grid-cols-4">
        {STEPS.map((s) => (
          <li key={s.n} className="bg-panel p-6">
            <p className="tnum text-sm text-muted">{s.n}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{s.t}</h2>
            <p className="mt-3">{s.d}</p>
            <p className="mt-4 text-xs text-muted">
              <span className="code border border-dashed border-current px-1">[CONFIRM WITH OWNER]</span> {s.c}
            </p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="lab-h" className="mt-16 grid gap-8 md:grid-cols-12">
        <h2 id="lab-h" className="font-display text-3xl font-semibold md:col-span-4">The in-house laboratory</h2>
        <div className="md:col-span-8">
          <dl className="border-t-2 border-ink">
            {[
              ["GSM testers", "Fabric weight per square metre"],
              ["Colour fastness machines", "Fastness testing of our own materials"],
              ["Spectrophotometers", "Colour and whiteness measurement"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[14rem_1fr] gap-4 border-b border-line py-3">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted">
            <span className="code border border-dashed border-current px-1">[CONFIRM WITH OWNER]</span> Instrument makes and models, calibration routine.
          </p>
        </div>
      </section>

      {/* Certificates: hidden until there are real ones in content/certificates.json */}
      {certs.length > 0 && (
        <section aria-labelledby="cert-h" className="mt-16">
          <h2 id="cert-h" className="font-display text-3xl font-semibold">Certificates</h2>
          <ul className="mt-6 border-t-2 border-ink">
            {certs.map((c) => (
              <li key={c.number} className="grid gap-2 border-b border-line py-3 sm:grid-cols-4">
                <span className="font-semibold">{c.name}</span>
                <span>{c.issuer}</span>
                <span className="code">{c.number}</span>
                <span>Valid until {c.validUntil}{c.file && <> · <a className="underline" href={c.file}>PDF</a></>}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
