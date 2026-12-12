/** The eight-scene homepage story. Same text in 3D, mobile and still versions. */
export type Scene = {
  id: string;
  n: number;
  title: string;
  heading: string;
  body: string;
  illustration?: boolean;
  link?: { href: string; label: string };
};

export const SCENES: Scene[] = [
  {
    id: "swatch",
    n: 1,
    title: "Swatch",
    heading: "Stained on purpose.",
    body: "Test fabrics, stain swatches and dishwasher plates for labs that develop dyes, pigments, auxiliaries and detergents. From Vapi, India, since 1982.",
  },
  {
    id: "thread",
    n: 2,
    title: "Thread",
    heading: "It starts with the yarn.",
    body: "Cotton, viscose, wool, silk, nylon 6, polyamide 6.6, polyester, acrylic and acetate. As yarn, skeins and pre-weighed hanks.",
    link: { href: "/products?form=Yarn+and+skeins", label: "Yarns and skeins" },
  },
  {
    id: "weave",
    n: 3,
    title: "Weave",
    heading: "Woven and knitted, ready for dyeing.",
    body: "Woven and knitted cloth prepared ready for dyeing (RFD). Greige and dyed unfinished cloth for testing auxiliaries, detergents and enzymes.",
    link: { href: "/products/test-fabrics-and-yarns", label: "Test fabrics" },
  },
  {
    id: "dye",
    n: 4,
    title: "Dye",
    heading: "Six fibres. One dyebath.",
    body: "Acetate, cotton, polyamide, polyester, acrylic, wool. Multifibre and adjacent fabrics show where a dye goes and where it should not.",
    link: { href: "/products/standard-test-materials", label: "Standard test materials" },
  },
  {
    id: "stain",
    n: 5,
    title: "Stain",
    heading: "Every stain behaves differently.",
    body: "Oil spreads. Soil sits on the surface. Tea leaves a ring. Each stain has a code, so you can order the same one again.",
    link: { href: "/stain-library", label: "Open the Stain Library" },
  },
  {
    id: "wash",
    n: 6,
    title: "Wash",
    heading: "A good test stain doesn't vanish. It tells you the difference.",
    body: "Some stains fade in the wash, some stay. The gap between two detergents is what you are measuring.",
    illustration: true,
  },
  {
    id: "plate",
    n: 7,
    title: "Plate",
    heading: "The same idea, on a plate.",
    body: "Ceramic plates with dried food soil, for testing dishwashers and dishwasher detergents.",
    link: { href: "/products/dishwasher-plates", label: "Dishwasher plates" },
  },
  {
    id: "measure",
    n: 8,
    title: "Measure",
    heading: "Then you measure.",
    body: "Reflectance before and after tells you how much came out. Choose where you work.",
    illustration: true,
  },
];

export const CHOICES = [
  { href: "/products?application=Dyeing", label: "Dyes, pigments and auxiliaries", note: "Fabrics, yarns, multifibre, adjacent fabrics" },
  { href: "/stain-library", label: "Laundry detergents", note: "105 coded stains, custom monitors" },
  { href: "/products/dishwasher-plates", label: "Dishwashing", note: "Stained plates by soil type" },
];
