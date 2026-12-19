# Showing ISO certificates on the site

Nothing ISO-related is shown until a certificate is sent and checked. Background: reports/Lab supplier trust and ISO display.md.

## What to send, per certificate

- The certificate PDF.
- The standard and edition exactly as printed, e.g. ISO 9001:2015 or ISO 14001:2015. ISO 9000 cannot be certified; the certifiable standards are ISO 9001 (quality) and ISO 14001 (environment).
- The certification body, and its accreditation (in India usually NABCB, with its number).
- Certificate number, scope wording, sites covered, issue and expiry dates.
- The certification body's own mark artwork and its rules for using it, if you want the mark shown.

## How to publish it

Add an entry to `content/certificates.json` (fields in `src/lib/certificates.ts`), put the PDF and mark in `public/certificates/`, set `verifyUrl` to the record on IAF CertSearch or the body's register, and set `confirmed` to true. It then appears on the Quality page, in the home page's "Check us" band and in the footer.

## Rules

- No ISO logo, anywhere. Say "Certified to ISO 9001:2015 by <body>", never "ISO certified".
- Not on product pages, packs, test reports or certificates of conformity: it certifies the management system, not the products.
- Never the IAF MLA mark. The NABCB symbol only beside the body's mark, and only if the body allows it.
- ISO 9001 is not laboratory accreditation (ISO/IEC 17025, NABL). Do not claim NABL unless the lab holds it.
- Replace the entry when the certificate is renewed or moved to the 2026 edition; remove it if it lapses.
