import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToEnquiry, WhatsAppContext } from "@/components/EnquiryButtons";
import { Swatch } from "@/components/Swatch";
import { ProductViewer } from "@/components/pagestory/ProductViewer";
import {
  FAMILY_LABEL,
  FAMILY_PATH,
  STAIN_TYPE,
  displayCode,
  getProduct,
  products,
  related,
  type Product,
} from "@/data";
import { SITE, whatsappHref } from "@/lib/site";
import { chapter } from "@/components/world/chapter";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** How each stain type sits on cloth in the illustration: 0 soaks in, 1 ring, 2 particles, 3 sheen, 4 spreads. */
const KIND: Record<string, number> = { bleachable: 1, particulate: 2, fat: 3, sebum: 3, dye: 4 };

const title = (p: Product) => (p.code ? `${p.code} ${p.name}` : p.name);

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const fam = FAMILY_LABEL[p.family].toLowerCase();
  const bits = [p.fibre, p.form, p.baseFabric && `on ${p.baseFabric.toLowerCase()}`].filter(Boolean).join(", ");
  return {
    title: p.family === "stains" || p.family === "plates" ? { absolute: `${title(p)} | Test Fab India` } : title(p),
    description: `${title(p)}: ${bits ? bits + ". " : ""}${p.uses.length ? "For " + p.uses.join(", ").toLowerCase() + ". " : ""}From the ${fam} range of ${p.family === "stains" || p.family === "plates" ? "Test Fab India" : "Sanjay Shah & Associates"}, Vapi, India.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { images: p.photo ? [p.photo] : undefined },
  };
}

function Ask({ p, what }: { p: Product; what: string }) {
  return (
    <Link
      href={`/enquiry?add=${p.slug}&ask=${encodeURIComponent(what)}`}
      className="text-accent underline underline-offset-4"
    >
      Ask us for this specification
    </Link>
  );
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const t = title(p);
  const st = p.stainType ? STAIN_TYPE[p.stainType] : null;
  const rel = related(p);

  const rows: { k: string; v: React.ReactNode }[] = [
    { k: "Code", v: <span className="code">{p.code ?? (p.inHouse ? "In-house development, code to follow" : <Ask p={p} what="code" />)}</span> },
    { k: "Range", v: <Link className="underline" href={FAMILY_PATH[p.family]}>{FAMILY_LABEL[p.family]}</Link> },
  ];
  if (p.family === "stains") {
    rows.push({ k: "Stain type", v: st ? <span className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3" style={{ background: st.color }} />{st.label}</span> : <Ask p={p} what="stain type" /> });
    rows.push({ k: "Base fabric", v: p.baseFabric ?? <Ask p={p} what="base fabric" /> });
  } else if (p.family !== "plates") {
    rows.push({ k: "Base material", v: p.fibre ?? <Ask p={p} what="base material" /> });
    rows.push({ k: "Construction", v: p.form ?? <Ask p={p} what="construction" /> });
    if (p.state) rows.push({ k: "Supplied as", v: p.state === "RFD" ? "Ready for dyeing (RFD)" : p.state === "Greige" ? "Greige, unfinished" : "Dyed, unfinished" });
  } else {
    rows.push({ k: "Plate material", v: <Ask p={p} what="plate material" /> });
    rows.push({ k: "Soil types", v: <Ask p={p} what="soil types" /> });
    rows.push({ k: "Sizes", v: <Ask p={p} what="plate sizes" /> });
  }
  rows.push({ k: "Intended use", v: p.uses.length ? p.uses.join(", ") : <Ask p={p} what="intended use" /> });
  rows.push({
    k: "Related standard",
    v: p.standards?.length ? (
      <span>
        {p.standards.join("; ")}
        <span className="mt-1 block text-xs text-muted">Commonly used with these methods. Confirmation from our technical team is pending.</span>
      </span>
    ) : (
      <Ask p={p} what="related test standard" />
    ),
  });
  rows.push({ k: "Available formats", v: p.formats?.length ? p.formats.join("; ") : <Ask p={p} what="formats and pack sizes" /> });
  rows.push({ k: "Data sheet", v: <Ask p={p} what="data sheet" /> });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t,
    sku: p.code ?? undefined,
    category: FAMILY_LABEL[p.family],
    description: p.description ?? `${t}. ${p.uses.join(", ")}.`,
    image: p.photo ? `${SITE.url}${p.photo}` : undefined,
    brand: { "@type": "Brand", name: p.family === "stains" || p.family === "plates" ? "Test Fab India" : "Sanjay Shah & Associates" },
    manufacturer: { "@type": "Organization", name: SITE.name },
    url: `${SITE.url}/products/${p.slug}`,
  };

  return (
    <article className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-10">
      <WhatsAppContext name={t} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/products" className="hover:underline">Products</Link> /</li>
          <li><Link href={FAMILY_PATH[p.family]} className="hover:underline">{FAMILY_LABEL[p.family]}</Link> /</li>
          <li aria-current="page" className="code text-ink">{displayCode(p)}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-12">
        <div className="md:sticky md:top-24 md:col-span-5 md:self-start">
          <div className={`border border-line bg-surface p-[12%] ${p.photo ? "" : "world-window"}`}>
            {p.photo ? (
              <Swatch product={p} size="lg" priority className="uv-glow" />
            ) : (
              <ProductViewer look={{ family: p.family, tint: p.tint, stain: st?.color, kind: KIND[p.stainType ?? ""] ?? 0, code: p.code ?? undefined }}>
                <Swatch product={p} size="lg" priority className="uv-glow" />
              </ProductViewer>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            {p.photo ? "Photograph of a production swatch." : "Illustration. Colour is indicative, not a measured value. Photograph to follow."}
          </p>
        </div>

        <div className="md:col-span-7">
          <p className="code text-5xl font-medium tracking-tight sm:text-6xl">{p.code ?? (p.inHouse ? "In-house" : "")}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">{p.name}</h1>
          {p.inHouse && <p className="mt-3 inline-block border border-ink px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em]">Developed in-house by Test Fab India</p>}
          {p.description && <p className="mt-4 max-w-2xl text-lg text-muted">{p.description}</p>}

          <dl className="mt-8 border-t-2 border-ink">
            {rows.map((r) => (
              <div key={r.k} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-line py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="text-sm text-muted">{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <AddToEnquiry slug={p.slug} label={t} />
            <p className="mt-4 text-sm">
              Or ask on{" "}
              <a href={whatsappHref(t)} target="_blank" rel="noopener" data-track="whatsapp" className="font-semibold underline">
                WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              · call <a className="tnum underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
            </p>
          </div>
        </div>
      </div>

      {rel.length > 0 && (
        <section {...chapter("catalogue", [0.4, 1])} aria-labelledby="rel-h" className="mt-20 border-t border-line pt-8">
          <h2 id="rel-h" className="font-display text-2xl font-semibold">Related products</h2>
          <ul className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
            {rel.map((r) => (
              <li key={r.slug}>
                <Link href={`/products/${r.slug}`} className="group block">
                  <Swatch product={r} size="sm" className="w-2/3 transition-transform group-hover:-translate-y-1" />
                  <p className="mt-3 code text-sm text-muted">{displayCode(r)}</p>
                  <p className="group-hover:underline">{r.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
