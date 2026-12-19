import Link from "next/link";
import { Confirm } from "@/components/Confirm";
import { Certificates } from "@/components/Certificates";
import { CERTIFICATES } from "@/lib/certificates";
import { FIRMS, PEOPLE, SITE } from "@/lib/site";

const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SITE.address.street}, Vapi, Gujarat ${SITE.address.postal}`)}`;

/**
 * Facts a buyer can check without taking our word for them, in plain HTML
 * (never only inside the 3D). Certificates and registration numbers appear
 * only once the owner has sent them.
 */
export function CheckUs() {
  const rows: { k: string; v: React.ReactNode }[] = [
    {
      k: "Where we are",
      v: (
        <>
          <span className="block">{SITE.address.lines.join(", ")}</span>
          <a href={MAP} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-accent underline underline-offset-4">
            Open the address in Google Maps
          </a>
        </>
      ),
    },
    {
      k: "Who answers",
      v: (
        <>
          <span className="block">{PEOPLE.map((p) => `${p.name}, ${p.role}`).join("; ")}.</span>
          <span className="mt-1 block">
            Call <a className="tnum underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a> or WhatsApp{" "}
            <a className="tnum underline" href={`https://wa.me/${SITE.whatsapp.number}`}>{SITE.whatsapp.display}</a>.
          </span>
        </>
      ),
    },
    { k: "How long", v: <>{FIRMS.ssa.name} since 1982. {FIRMS.tfi.name} since 2020. One family runs both.</> },
    {
      k: "What we sell, in writing",
      v: (
        <>
          Every material has a product code, listed in the{" "}
          <a className="underline" href="/downloads/SSA-product-guide.pdf" download>
            product guide
          </a>{" "}
          and the{" "}
          <a className="underline" href="/downloads/TFI-stain-list.pdf" download>
            stain list
          </a>
          , so you can reorder exactly the same thing.
        </>
      ),
    },
    {
      k: "Registration",
      v:
        SITE.legal.gstin || SITE.legal.udyam ? (
          <>
            {SITE.legal.gstin && <span className="block tnum">GSTIN {SITE.legal.gstin}</span>}
            {SITE.legal.udyam && <span className="block tnum">Udyam {SITE.legal.udyam}</span>}
          </>
        ) : (
          <span className="flex flex-wrap items-center gap-2">
            GSTIN and Udyam numbers <Confirm ask="GSTIN and Udyam registration numbers" />
          </span>
        ),
    },
    {
      k: "How each batch is checked",
      v: (
        <>
          In our own laboratory in Vapi.{" "}
          <Link href="/quality" className="underline">
            What we check, and who checks it
          </Link>
        </>
      ),
    },
  ];
  return (
    <section id="check-us" aria-labelledby="check-h" className="relative mt-24 scroll-mt-16 border-y border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-16 sm:px-6 md:grid-cols-12 lg:px-10">
        <div className="md:col-span-4">
          <h2 id="check-h" className="font-display text-4xl font-semibold leading-tight">
            Check us before you order
          </h2>
          <p className="mt-4 text-muted">Everything here can be checked without taking our word for it.</p>
        </div>
        <dl className="border-t-2 border-ink md:col-span-8">
          {rows.map((r) => (
            <div key={r.k} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
              <dt className="font-semibold">{r.k}</dt>
              <dd className="text-muted [&_a]:text-ink">{r.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {CERTIFICATES.length > 0 && (
        <div className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10">
          <div className="md:ms-[33.333%] md:ps-8">
            <Certificates />
          </div>
        </div>
      )}
    </section>
  );
}
