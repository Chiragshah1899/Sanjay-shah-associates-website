import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { SITE, whatsappHref } from "@/lib/site";
import { PageStory } from "@/components/pagestory/PageStory";
import { People } from "@/components/firms/People";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Sanjay Shah & Associates and Test Fab India, GIDC Vapi, Gujarat, India. Phone +91 70169 27135, WhatsApp +91 97143 35596.",
  alternates: { canonical: "/contact" },
};

async function NoJsError({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const error = (await searchParams).error;
  return typeof error === "string" ? <p role="alert" className="mt-4 border-l-4 border-[#b42318] bg-panel p-3 font-semibold">{error}</p> : null;
}

export default function Page({ searchParams }: PageProps<"/contact">) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Contact</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Sanjay Shah &amp; Associates and Test Fab India share one office in GIDC Vapi. Write, call or send a WhatsApp message, and the right person will reply.
          </p>
        </div>
        <PageStory story="vapi" range={[0, 0.6]} className="h-56 md:h-[260px] md:col-span-5" />
      </div>
      <section {...chapter("timeline", [0.5, 1])} aria-labelledby="people-h" className="mt-10">
        <h2 id="people-h" className="font-display text-2xl font-semibold">People</h2>
        <div className="mt-4">
          <People contact />
        </div>
      </section>
      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <dl className="border-t-2 border-ink">
            <div className="border-b border-line py-4">
              <dt className="text-sm text-muted">Phone</dt>
              <dd className="tnum text-lg"><a className="underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a></dd>
            </div>
            <div className="border-b border-line py-4">
              <dt className="text-sm text-muted">WhatsApp</dt>
              <dd className="tnum text-lg"><a className="underline" href={whatsappHref()} data-track="whatsapp">{SITE.whatsapp.display}</a></dd>
            </div>
            <div className="border-b border-line py-4">
              <dt className="text-sm text-muted">Email</dt>
              {SITE.emails.map((e) => (
                <dd key={e}><a className="underline" href={`mailto:${e}`}>{e}</a></dd>
              ))}
            </div>
            <div className="border-b border-line py-4">
              <dt className="text-sm text-muted">Address</dt>
              <dd>
                <address className="not-italic">
                  {SITE.address.lines.map((l) => <span key={l} className="block">{l}</span>)}
                </address>
                <a className="mt-2 inline-block text-sm underline" href="https://www.google.com/maps/search/?api=1&query=GIDC+Vapi+Degam+Road+A1%2F47">Open in maps</a>
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">India Standard Time (UTC+5:30).</p>
        </div>
        <div className="lg:col-span-8">
          <h2 className="font-display text-2xl font-semibold">Send a message</h2>
          <Suspense>
            <NoJsError searchParams={searchParams} />
          </Suspense>
          <div className="mt-6">
            <EnquiryForm form="contact" fields={["company", "phone", "country", "application", "message"]} required={["country", "message"]} submitLabel="Send message" event="contact-sent" />
          </div>
        </div>
      </div>
    </div>
  );
}
