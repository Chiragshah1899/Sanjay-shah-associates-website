import Link from "next/link";
import { FIRMS, NAV, SITE, type FirmId } from "@/lib/site";
import { FirmMark } from "./FirmMark";
import { MotionToggle } from "./MotionToggle";
import { CertificateLine } from "./Certificates";

const FIRM_LINKS: Record<FirmId, { href: string; label: string }[]> = {
  ssa: [
    { href: "/products/test-fabrics-and-yarns", label: "Test fabrics and yarns" },
    { href: "/products/standard-test-materials", label: "Standard test materials" },
    { href: "/find-by-standard", label: "Find by standard" },
  ],
  tfi: [
    { href: "/products/stained-fabrics", label: "Stained fabrics" },
    { href: "/stain-library", label: "Stain Library" },
    { href: "/custom-stain-monitor", label: "Custom stain monitor" },
    { href: "/products/stain-tiles", label: "Stain tiles" },
  ],
};

export function Footer() {
  const pages = [...NAV.filter((n) => !n.firm && !Object.values(FIRM_LINKS).flat().some((l) => l.href === n.href)), { href: "/knowledge", label: "Knowledge" }];
  return (
    <footer className="relative z-[1] mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-10">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-semibold">Stained on purpose.</p>
          <p className="mt-3 max-w-md text-muted">
            Two firms in Vapi, India: test fabrics and yarns since 1982, and stained test materials since 2020.
          </p>
          <address className="mt-6 not-italic text-sm leading-6">
            {SITE.address.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <ul className="mt-6 grid gap-1 text-sm [overflow-wrap:anywhere]">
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
          {(SITE.legal.gstin || SITE.legal.udyam) && (
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {SITE.legal.gstin && (
                <>
                  <dt className="text-muted">GSTIN</dt>
                  <dd className="tnum">{SITE.legal.gstin}</dd>
                </>
              )}
              {SITE.legal.udyam && (
                <>
                  <dt className="text-muted">Udyam</dt>
                  <dd className="tnum">{SITE.legal.udyam}</dd>
                </>
              )}
            </dl>
          )}
          <div className="mt-4 text-sm">
            <CertificateLine />
          </div>
        </div>
        {(Object.keys(FIRMS) as FirmId[]).map((f) => (
          <div key={f}>
            <h2 className="flex items-center gap-2 font-display text-base font-semibold">
              <FirmMark firm={f} />
              <Link href={FIRMS[f].href} className="hover:underline">
                {FIRMS[f].name}
              </Link>
            </h2>
            <ul className="mt-4 grid gap-2 text-sm">
              {FIRM_LINKS[f].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="font-display text-base font-semibold">Pages</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            {pages.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-4 px-4 py-5 text-xs text-muted sm:px-6 lg:px-10">
          <p>© Sanjay Shah &amp; Associates and Test Fab India, Vapi.</p>
          <div className="flex gap-5">
            <MotionToggle />
            <Link href="/privacy" className="underline">
              Privacy policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
