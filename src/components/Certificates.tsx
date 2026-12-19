import Image from "next/image";
import { CERTIFICATES, type Certificate } from "@/lib/certificates";
import { FIRMS } from "@/lib/site";

const holder = (c: Certificate) => (c.firm === "both" ? `${FIRMS.ssa.name} and ${FIRMS.tfi.name}` : FIRMS[c.firm].name);

/**
 * The firms' management-system certificates, shown the way a buyer checks
 * them: standard and edition, body, number, scope, sites, dates and a link to
 * verify. Renders nothing until a certificate is confirmed in
 * content/certificates.json.
 */
export function Certificates({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  if (!CERTIFICATES.length) return null;
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
      {CERTIFICATES.map((c) => (
        <li key={c.number} className="flex flex-col gap-4 bg-panel p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <H className="font-display text-2xl font-semibold">Certified to {c.standard}</H>
              <p className="mt-1 text-muted">
                {holder(c)}, certified by {c.body}
              </p>
            </div>
            {c.mark && <Image src={c.mark} alt={`${c.body} certification mark`} width={96} height={96} className="h-16 w-auto shrink-0" />}
          </div>
          <dl className="grid grid-cols-[8.5rem_1fr] gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
            <dt className="text-muted">Certificate</dt>
            <dd className="tnum">{c.number}</dd>
            <dt className="text-muted">Scope</dt>
            <dd>{c.scope}</dd>
            <dt className="text-muted">Sites</dt>
            <dd>{c.sites}</dd>
            <dt className="text-muted">Valid</dt>
            <dd className="tnum">
              {c.issued} to {c.validUntil}
            </dd>
            {c.accreditation && (
              <>
                <dt className="text-muted">Accreditation</dt>
                <dd>{c.accreditation}</dd>
              </>
            )}
          </dl>
          <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
              Verify certificate {c.number}
            </a>
            {c.file && (
              <a href={c.file} download className="underline underline-offset-4">
                Download the certificate (PDF)
              </a>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** One line per certificate, for the footer. Nothing until one is confirmed. */
export function CertificateLine() {
  if (!CERTIFICATES.length) return null;
  return (
    <ul className="grid gap-1">
      {CERTIFICATES.map((c) => (
        <li key={c.number}>
          {holder(c)}: certified to {c.standard} by {c.body}, certificate <span className="tnum">{c.number}</span>.{" "}
          <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="underline">
            Verify
          </a>
        </li>
      ))}
    </ul>
  );
}
