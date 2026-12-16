import Link from "next/link";
import { Confirm } from "@/components/Confirm";
import { FirmMark } from "@/components/FirmMark";
import { Swatch } from "@/components/Swatch";
import { displayCode } from "@/data";
import { catalogueHref, countOf, itemsOf, rangesOf, RANGES, type Range } from "@/lib/firms";
import { FIRMS, type FirmId } from "@/lib/site";

const tone = (f: FirmId) => (f === "ssa" ? "var(--ssa)" : "var(--tfi-mark)");
const text = (f: FirmId) => (f === "ssa" ? "text-ssa" : "text-tfi");

/** A firm as a swatch hang tag: a band in the firm's colour, a pinked bottom edge, its ranges with live counts. */
export function FirmTag({ firm, headingLevel = 3 }: { firm: FirmId; headingLevel?: 2 | 3 }) {
  const F = FIRMS[firm];
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="pinked relative flex h-full flex-col bg-panel" aria-labelledby={`tag-${firm}`}>
      <div className="h-3" style={{ background: tone(firm) }} />
      {/* the punched hole of a hang tag */}
      <span aria-hidden className="absolute right-6 top-7 h-4 w-4 rounded-full border border-line-strong bg-bg" />
      <div className="flex flex-1 flex-col px-6 pt-6 sm:px-8">
        <p className={`code text-sm font-semibold ${text(firm)}`}>{F.short}</p>
        <H id={`tag-${firm}`} className="mt-1 font-display text-3xl font-semibold leading-tight sm:text-4xl">
          {F.name}
        </H>
        <p className="mt-1 text-sm text-muted">{F.since}</p>
        <p className="mt-4 max-w-md text-lg">{F.line}</p>
        <ul className="mt-6 border-t border-line">
          {rangesOf(firm).map((r) => (
            <li key={r.id} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
              <Link href={r.href} className="font-semibold underline-offset-4 hover:underline">
                {r.title}
              </Link>
              <span className="tnum text-sm text-muted">{r.id === "tiles" ? "New range" : `${countOf(r.sel!)} items`}</span>
            </li>
          ))}
        </ul>
        <Link
          href={F.href}
          className="mt-6 inline-flex min-h-12 items-center justify-center self-start px-6 font-semibold text-bg"
          style={{ background: firm === "ssa" ? "var(--ssa)" : "var(--tfi)" }}
        >
          Explore {F.name}
        </Link>
      </div>
    </article>
  );
}

/** One range: its title and count, then the uses it is classified by, each a link into the catalogue. */
export function RangeRow({ r }: { r: Range }) {
  const total = r.sel ? countOf(r.sel) : 0;
  return (
    <li className="grid gap-4 border-b border-line py-6 md:grid-cols-12" id={`range-${r.id}`}>
      <div className="md:col-span-5">
        <p className="flex items-center gap-2 text-sm text-muted">
          <FirmMark firm={r.firm} />
          {FIRMS[r.firm].name}
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold">
          <Link href={r.href} className="underline-offset-4 hover:underline">
            {r.title}
          </Link>{" "}
          {total > 0 && <span className="tnum text-base font-normal text-muted">{total}</span>}
        </h3>
        <p className="mt-1 max-w-md text-muted">{r.note}</p>
      </div>
      <div className="md:col-span-7">
        {r.uses.length > 0 ? (
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2">
            {r.uses.map((u) => (
              <li key={u.label} className="bg-panel sm:last:odd:col-span-2">
                <Link href={catalogueHref(u.sel)} className="flex h-full items-start justify-between gap-3 p-4 hover:bg-surface">
                  <span>
                    <span className="block font-semibold">{u.label}</span>
                    <span className="text-sm text-muted">{u.note}</span>
                  </span>
                  <span className="tnum text-sm text-muted">{countOf(u.sel)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <TileMatrix compact />
        )}
      </div>
    </li>
  );
}

export function RangeList({ firm }: { firm?: FirmId }) {
  const list = firm ? rangesOf(firm) : RANGES;
  return (
    <ul className="border-t-2 border-ink">
      {list.map((r) => (
        <RangeRow key={r.id} r={r} />
      ))}
    </ul>
  );
}

/* ── Stain tiles: wash method × material of construction ─────────────── */
export const TILE_METHODS = [
  { id: "hw", label: "Hand wash", note: "Hand dishwashing liquids" },
  { id: "mw", label: "Machine wash", note: "Dishwashers and their detergents" },
] as const;
export const TILE_MATERIALS = ["Glass", "Steel", "Melamine", "Ceramic"] as const;

/** Which cells we have a product for today. Everything else is marked for the owner to confirm. */
const TILE_KNOWN: Record<string, { label: string; href: string }> = {
  "mw:Ceramic": { label: "Stained ceramic plates", href: "/products/stained-plates" },
};

export function TileMatrix({ compact = false }: { compact?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[30rem] border-collapse text-sm">
        <caption className="sr-only">Stain tiles by wash method and tile material</caption>
        <thead>
          <tr>
            <th scope="col" className="border-b-2 border-ink py-2 pe-3 text-start font-semibold">
              Material
            </th>
            {TILE_METHODS.map((m) => (
              <th key={m.id} scope="col" className="border-b-2 border-ink px-3 py-2 text-start font-semibold">
                {m.label}
                {!compact && <span className="block text-xs font-normal text-muted">{m.note}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TILE_MATERIALS.map((mat) => (
            <tr key={mat}>
              <th scope="row" className="border-b border-line py-2.5 pe-3 text-start font-semibold">
                {mat}
              </th>
              {TILE_METHODS.map((m) => {
                const k = TILE_KNOWN[`${m.id}:${mat}`];
                return (
                  <td key={m.id} className="border-b border-line px-3 py-2.5">
                    {k ? (
                      <Link href={k.href} className="font-semibold text-accent underline underline-offset-4">
                        {k.label}
                      </Link>
                    ) : (
                      <span className="flex flex-wrap items-center gap-2 text-muted">
                        Ask us <Confirm ask={`${mat} stain tiles for ${m.label.toLowerCase()}`} />
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Vision, mission and purpose. Draft wording, pending the owner's approval. */
export const STATEMENTS = [
  { title: "Vision", body: "Every laboratory can trust that its test material is not the variable in its result." },
  { title: "Mission", body: "Make test fabrics, yarns and stained materials that behave the same batch after batch, each coded so it can be reordered exactly." },
  { title: "Purpose", body: "A dye, a detergent or an enzyme judged on its own performance, not on the cloth it was tested on." },
];

export function Statements() {
  return (
    <div>
      <dl className="grid gap-px border-y-2 border-ink bg-line md:grid-cols-3">
        {STATEMENTS.map((s) => (
          <div key={s.title} className="bg-bg py-6 md:px-6 md:first:ps-0">
            <dt className="font-display text-lg font-semibold text-muted">{s.title}</dt>
            <dd className="mt-3 font-display text-2xl leading-snug sm:text-[1.7rem]">{s.body}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Confirm ask="approval of the vision, mission and aim wording" /> Draft wording, to be approved.
      </p>
    </div>
  );
}

/** A use case with its first few products, and a link to all of them in the catalogue. */
export function UseCaseBlock({ id, title, note, sel, show = 6 }: { id?: string; title: string; note: string; sel: Parameters<typeof itemsOf>[0]; show?: number }) {
  const items = itemsOf(sel);
  if (!items.length) return null;
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="scroll-mt-24 border-b border-line py-8">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <h3 id={id ? `${id}-h` : undefined} className="font-display text-2xl font-semibold">
            {title} <span className="tnum text-base font-normal text-muted">{items.length}</span>
          </h3>
          <p className="mt-2 text-muted">{note}</p>
          <Link href={catalogueHref(sel)} className="mt-4 inline-block font-semibold text-accent underline underline-offset-4">
            See all {items.length} in the catalogue
          </Link>
        </div>
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-6 md:col-span-8">
          {items.slice(0, show).map((p) => (
            <li key={p.slug}>
              <Link href={`/products/${p.slug}`} className="group block">
                <Swatch product={p} size="sm" showPhoto={false} />
                {displayCode(p) !== "—" && <p className="mt-2 code text-[11px] text-muted">{displayCode(p)}</p>}
                <p className="text-sm leading-tight group-hover:underline">{p.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "The other firm" link at the foot of each firm page. */
export function SisterFirm({ firm }: { firm: FirmId }) {
  const F = FIRMS[firm];
  return (
    <Link href={F.href} className="group mt-20 flex flex-wrap items-center justify-between gap-4 border-y-2 border-ink py-8">
      <span>
        <span className="flex items-center gap-2 text-sm text-muted">
          <FirmMark firm={firm} /> Our associate firm
        </span>
        <span className="mt-1 block font-display text-3xl font-semibold group-hover:underline">{F.name}</span>
        <span className="mt-1 block text-muted">{F.line}</span>
      </span>
      <span className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold group-hover:bg-ink group-hover:text-bg">Visit {F.short}</span>
    </Link>
  );
}

const PANEL: Record<FirmId, { bg: string; tagline: string }> = {
  ssa: { bg: "#253585", tagline: "The cloth that dyes are tested on." },
  tfi: { bg: "#7a4806", tagline: "The stains that detergents are tested against." },
};

/** A firm as a full colour field: its promise, its ranges by use, and the way in. */
export function FirmPanel({ firm }: { firm: FirmId }) {
  const F = FIRMS[firm];
  return (
    <article className="flex flex-col px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16" style={{ background: PANEL[firm].bg }} aria-labelledby={`panel-${firm}`}>
      <p className="code text-sm opacity-80">{F.short}</p>
      <h3 id={`panel-${firm}`} className="mt-2 font-display text-4xl font-bold leading-[1.02] sm:text-5xl">
        {F.name}
      </h3>
      <p className="mt-4 max-w-md font-display text-2xl leading-snug">{PANEL[firm].tagline}</p>
      <p className="mt-2 text-sm opacity-80">{F.since}</p>
      <ul className="mt-10 border-t border-white/30">
        {rangesOf(firm).map((r) => (
          <li key={r.id} className="border-b border-white/30 py-4">
            <Link href={r.href} className="flex items-baseline justify-between gap-4 font-semibold underline-offset-4 hover:underline">
              {r.title}
              <span className="tnum text-sm font-normal opacity-80">{r.id === "tiles" ? "New range" : `${countOf(r.sel!)} items`}</span>
            </Link>
            {r.uses.length > 1 && <p className="mt-1 text-sm opacity-80">{r.uses.map((u) => u.label).join(", ")}</p>}
          </li>
        ))}
      </ul>
      <Link href={F.href} className="mt-10 inline-flex min-h-12 items-center self-start bg-white px-6 font-semibold" style={{ color: PANEL[firm].bg }}>
        Go to {F.name}
      </Link>
    </article>
  );
}
