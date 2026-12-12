"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useTransition } from "react";
import { AddToEnquiry } from "@/components/EnquiryButtons";
import { Swatch } from "@/components/Swatch";
import { allStains, STAIN_TYPE, type StainType, type Product } from "@/data";

const TYPES = Object.keys(STAIN_TYPE) as StainType[];
const BASES = ["Cotton", "Polycotton", "Knitted cotton"];

function codeNum(p: Product) {
  return p.code ? parseInt(p.code.replace(/\D/g, ""), 10) : -1;
}

export function filterStains(sp: URLSearchParams) {
  const types = (sp.get("type") ?? "").split(",").filter(Boolean);
  const asian = sp.get("collection") === "asian";
  const base = sp.get("base") ?? "";
  const q = (sp.get("q") ?? "").trim().toLowerCase();
  const items = allStains
    .filter((p) => (types.length ? types.includes(p.stainType ?? "") : true))
    .filter((p) => (asian ? p.asian : true))
    .filter((p) => (base ? p.baseFabric === base : true))
    .filter((p) => (q ? `${p.code ?? ""} ${p.name}`.toLowerCase().includes(q) : true))
    .sort((a, b) => codeNum(a) - codeNum(b));
  return { types, asian, base, q, items };
}

export function StainWallInteractive() {
  const sp = useSearchParams();
  return <StainWallView query={sp.toString()} interactive />;
}

export function StainWallView({ query, interactive = false }: { query: string; interactive?: boolean }) {
  const sp = useMemo(() => new URLSearchParams(query), [query]);
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const { types, asian, base, q, items } = useMemo(() => filterStains(sp), [sp]);

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const s = next.toString();
    start(() => router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };
  const toggleType = (t: string) => {
    const next = types.includes(t) ? types.filter((x) => x !== t) : [...types, t];
    set("type", next.join(",") || null);
  };
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of allStains) if (p.stainType) m[p.stainType] = (m[p.stainType] ?? 0) + 1;
    return m;
  }, []);

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-4 border-y border-line bg-bg/95 px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center gap-2">
          <fieldset className="contents" disabled={!interactive}>
            <legend className="sr-only">Stain type</legend>
            {TYPES.map((t) => {
              const on = types.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleType(t)}
                  className={`inline-flex min-h-9 items-center gap-2 border px-2.5 text-sm ${on ? "border-ink bg-ink text-bg" : "border-line-strong bg-panel hover:border-ink"}`}
                >
                  <span aria-hidden className="h-3 w-3 border border-black/10" style={{ background: STAIN_TYPE[t].color }} />
                  {STAIN_TYPE[t].label}
                  <span className="tnum text-xs opacity-70">{counts[t] ?? 0}</span>
                </button>
              );
            })}
          </fieldset>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={asian} disabled={!interactive} onChange={(e) => set("collection", e.target.checked ? "asian" : null)} className="h-4 w-4 accent-[var(--accent)]" />
            Indian and Asian collection only
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <span>Base fabric</span>
            <select value={base} disabled={!interactive} onChange={(e) => set("base", e.target.value || null)} className="min-h-9 border border-line-strong bg-panel px-2">
              <option value="">Any</option>
              {BASES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="inline-flex flex-1 items-center gap-2 text-sm sm:max-w-xs">
            <span className="sr-only">Search stains</span>
            <input
              type="search"
              defaultValue={q}
              disabled={!interactive}
              placeholder="Search: tea, TFI-55, chutney…"
              onChange={(e) => set("q", e.target.value || null)}
              className="min-h-9 w-full border border-line-strong bg-panel px-3"
            />
          </label>
          <p className="ml-auto text-sm tnum" role="status" aria-live="polite">
            {pending ? "Filtering…" : `${items.length} of ${allStains.length} stains`}
          </p>
          {(types.length > 0 || asian || base || q) && (
            <button type="button" onClick={() => start(() => router.replace(pathname, { scroll: false }))} className="text-sm underline">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-display text-2xl">No stain matches those filters.</p>
          <p className="mt-2 text-muted">
            We make custom stains too.{" "}
            <Link href="/enquiry?ask=custom%20stain" className="underline">Tell us what you need</Link>.
          </p>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
          {items.map((p) => (
            <li key={p.slug} className="group relative">
              <Link href={`/products/${p.slug}`} className="block">
                <Swatch product={p} size="sm" showPhoto={false} className="transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:rotate-1" />
                <p className="mt-2 flex items-center gap-1.5 code text-[11px] text-muted">
                  <span aria-hidden className="h-2 w-2" style={{ background: p.stainType ? STAIN_TYPE[p.stainType].color : undefined }} />
                  {p.code ?? "In-house"}
                </p>
                <p className="text-[13px] leading-snug group-hover:underline">{p.name}</p>
                {p.baseFabric && <p className="text-[11px] text-muted">on {p.baseFabric.toLowerCase()}</p>}
              </Link>
              {interactive && (
                <div className="mt-1.5">
                  <AddToEnquiry slug={p.slug} label={`${p.code ?? ""} ${p.name}`} compact />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
