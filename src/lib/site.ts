export const SITE = {
  name: "Sanjay Shah & Associates",
  brand: "Test Fab India",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.sanjayshahassociates.com",
  address: {
    lines: ["Plot No. A1/47, 100 Shed Area", "Degam Road, GIDC", "Vapi, Gujarat 396195", "India"],
    street: "Plot No. A1/47, 100 Shed Area, Degam Road, GIDC",
    city: "Vapi",
    region: "Gujarat",
    postal: "396195",
    country: "IN",
  },
  phone: { display: "+91 70169 27135", tel: "+917016927135" },
  whatsapp: { display: "+91 97143 35596", number: "919714335596" },
  emails: ["karan@sanjayshahassociates.com", "sanjay@sanjayshahassociates.com"],
  /** Registration numbers a buyer can look up (GST portal, Udyam portal). Shown once the owner sends them. */
  legal: { gstin: null as string | null, udyam: null as string | null },
};

export function whatsappHref(product?: string | null) {
  const text = product
    ? `Hello, I would like to ask about ${product}.`
    : "Hello, I would like to ask about your test materials.";
  return `https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/** The two firms. SSA: ready-for-dyeing fabrics, yarns and standard materials. TFI: stained fabrics and stain tiles. */
export type FirmId = "ssa" | "tfi";
export const FIRMS: Record<FirmId, { id: FirmId; name: string; short: string; href: string; line: string; since: string }> = {
  ssa: {
    id: "ssa",
    name: "Sanjay Shah & Associates",
    short: "SSA",
    href: "/sanjay-shah-associates",
    line: "Ready-for-dyeing test fabrics, yarns and standard test materials.",
    since: "Supplying fabrics for dye testing since 1982",
  },
  tfi: {
    id: "tfi",
    name: "Test Fab India",
    short: "TFI",
    href: "/test-fab-india",
    line: "Stained fabrics, stain monitors and stain tiles for detergent testing.",
    since: "Founded 2020",
  },
};

/** The people named on the site. Personal phones and photos follow from the owner. */
export const PEOPLE = [
  { name: "Sanjay Shah", initials: "SS", role: "Managing Director", email: "sanjay@sanjayshahassociates.com" },
  { name: "Karan Shah", initials: "KS", role: "CEO", email: "karan@sanjayshahassociates.com" },
  { name: "Akshat Katiyar", initials: "AK", role: "Head of Research and Development", email: null },
] as const;

/** firm: shown with that firm's colour mark in the header. The header shows the first six. */
export const NAV: { href: string; label: string; firm?: FirmId }[] = [
  { href: "/sanjay-shah-associates", label: "RFD & Yarns", firm: "ssa" },
  { href: "/test-fab-india", label: "Stain Fabrics & Tiles", firm: "tfi" },
  { href: "/stain-library", label: "Stain Library" },
  { href: "/quality", label: "Quality" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/products", label: "All products" },
  { href: "/find-by-standard", label: "Find by Standard" },
  { href: "/custom-stain-monitor", label: "Custom Monitor" },
  { href: "/products/stain-tiles", label: "Stain Tiles" },
  { href: "/dealers", label: "Become a Dealer" },
  { href: "/downloads", label: "Downloads" },
];
