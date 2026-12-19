import data from "../../content/certificates.json";

/**
 * Management-system certificates (ISO 9001, ISO 14001). Nothing is shown on
 * the site until the owner has sent the certificate and `confirmed` is true.
 *
 * Display rules (reports/Lab supplier trust and ISO display.md):
 * - Never the ISO logo. ISO certifies no one; the mark shown, if any, is the
 *   certification body's own artwork (`mark`), used as that body allows.
 * - Wording is "Certified to ISO 9001:2015 by <body>", with the edition printed
 *   on the certificate. Never "ISO certified" or "ISO 9000 certified".
 * - Never on product pages, packs, test reports or certificates of conformity:
 *   it certifies the management system, not the products.
 * - Never the IAF MLA mark (NABCB 010). The NABCB symbol only beside the
 *   body's mark and only if the body allows it.
 */
export type Certificate = {
  /** Exactly as printed, e.g. "ISO 9001:2015" or "ISO 14001:2015". */
  standard: string;
  /** Which firm holds it. */
  firm: "ssa" | "tfi" | "both";
  /** The certification body, e.g. its registered name. */
  body: string;
  /** The body's accreditation, e.g. "NABCB, accreditation no. …". */
  accreditation?: string;
  number: string;
  /** The scope wording exactly as on the certificate. */
  scope: string;
  /** Sites covered. */
  sites: string;
  issued: string;
  validUntil: string;
  /** Where a buyer can check it: IAF CertSearch or the body's register. */
  verifyUrl: string;
  /** A PDF of the certificate in /public. */
  file?: string;
  /** The certification body's mark, in /public, as supplied by the body. */
  mark?: string;
  /** True only once the owner has sent the certificate and it has been checked. */
  confirmed: boolean;
};

export const CERTIFICATES = (data as Certificate[]).filter((c) => c.confirmed);
