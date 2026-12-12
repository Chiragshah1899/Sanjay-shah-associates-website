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
};

export function whatsappHref(product?: string | null) {
  const text = product
    ? `Hello, I would like to ask about ${product}.`
    : "Hello, I would like to ask about your test materials.";
  return `https://wa.me/${SITE.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

export const NAV = [
  { href: "/products", label: "Products" },
  { href: "/stain-library", label: "Stain Library" },
  { href: "/find-by-standard", label: "Find by Standard" },
  { href: "/custom-stain-monitor", label: "Custom Monitor" },
  { href: "/quality", label: "Quality" },
  { href: "/dealers", label: "Become a Dealer" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
