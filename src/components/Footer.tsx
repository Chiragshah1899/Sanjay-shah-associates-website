import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-10">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-semibold">Stained on purpose.</p>
          <p className="mt-3 max-w-md text-muted">
            Test fabrics, stain swatches and dishwasher plates for laboratories. Made in Vapi, India, since 1982.
          </p>
          <address className="mt-6 not-italic text-sm leading-6">
            {SITE.address.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Pages</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            {[...NAV, { href: "/knowledge", label: "Knowledge" }, { href: "/downloads", label: "Downloads" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Contact</h2>
          <ul className="mt-4 grid gap-2 text-sm [overflow-wrap:anywhere]">
            <li>
              Phone <a className="tnum underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
            </li>
            <li>
              WhatsApp <a className="tnum underline" href={`https://wa.me/${SITE.whatsapp.number}`}>{SITE.whatsapp.display}</a>
            </li>
            {SITE.emails.map((e) => (
              <li key={e}>
                <a className="underline" href={`mailto:${e}`}>
                  {e}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-4 px-4 py-5 text-xs text-muted sm:px-6 lg:px-10">
          <p>© Sanjay Shah &amp; Associates, Vapi. Test Fab India is a brand of Sanjay Shah &amp; Associates.</p>
          <Link href="/privacy" className="underline">
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
