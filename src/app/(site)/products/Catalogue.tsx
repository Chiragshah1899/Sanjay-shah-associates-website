"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { AddToEnquiry } from "@/components/EnquiryButtons";
import { Swatch } from "@/components/Swatch";
import { STAIN_TYPE, displayCode, productTitle, type Product } from "@/data";
import { FILTERS, FILTER_LABEL, parseSelection, runCatalogue, type FilterKey } from "@/lib/catalogue";

const ORDER: Partial<Record<FilterKey, string[]>> = {
  family: ["Test fabrics and yarns", "Standard test materials", "Stained fabrics", "Dishwasher plates"],
};

export function CatalogueInteractive() {
  const sp = useSearchParams();
  return <CatalogueView query={sp.toString()} interactive />;
}

export function CatalogueView({ query, interactive = false }: { query: string; interactive?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [panel, setPanel] = useState(false);
  const sp = useMemo(() => new URLSearchParams(query), [query]);
  const sel = useMemo(() => parseSelection(sp), [sp]);
  const { results, counts } = useMemo(() => runCatalogue(sel), [sel]);

  const push = (next: URLSearchParams) => {
    const s = next.toString();
    start(() => router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };
  const toggle = (k: FilterKey, v: string) => {
    const cur = sel[k] ?? [];
    const nextVals = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    const next = new URLSearchParams(sp.toString());
    if (nextVals.length) next.set(k, nextVals.join(","));
    else next.delete(k);
    push(next);
  };
  const setQ = (q: string) => {
    const next = new URLSearchParams(sp.toString());
    if (q) next.set("q", q);
    else next.delete("q");
    push(next);
  };
  const active = FILTERS.flatMap((k) => (sel[k] ?? []).map((v) => ({ k, v })));

  const facets = (
    <div className="grid gap-7">
      {FILTERS.map((k) => {
        const entries = [...counts[k].entries()];
        if (!entries.length) return null;
        const order = ORDER[k];
        entries.sort((a, b) => (order ? order.indexOf(a[0]) - order.indexOf(b[0]) : a[0].localeCompare(b[0])));
        return (
          <fieldset key={k} disabled={!interactive}>
            <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{FILTER_LABEL[k]}</legend>
            {k === "standard" && <p className="mt-1 text-xs text-muted">Mapping pending technical check.</p>}
            <ul className="mt-2 grid gap-0.5">
              {entries.map(([v, n]) => {
                const on = sel[k]?.includes(v) ?? false;
                return (
                  <li key={v}>
                    <label className={`flex min-h-9 cursor-pointer items-center gap-2.5 text-sm ${n === 0 && !on ? "text-muted" : ""}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(k, v)} className="h-4 w-4 accent-[var(--accent)]" />
                      {k === "stain" && (
                        <span aria-hidden className="h-3 w-3" style={{ background: Object.values(STAIN_TYPE).find((s) => s.label === v)?.color }} />
                      )}
                      <span className="flex-1">{v}</span>
                      <span className="tnum text-xs text-muted">{n}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-12">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap gap-3">
          <label htmlFor="cat-q" className="sr-only">
            Search the catalogue
          </label>
          <input
            id="cat-q"
            type="search"
            defaultValue={sel.q}
            disabled={!interactive}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Code, fibre, stain or use — e.g. 301, wool twill, coffee, staining"
            className="min-h-12 flex-1 border border-line-strong bg-panel px-4 text-base placeholder:text-muted"
          />
          <button
            type="button"
            className="min-h-12 border border-line-strong px-4 lg:hidden"
            aria-expanded={panel}
            aria-controls="cat-filters"
            onClick={() => setPanel((p) => !p)}
          >
            Filters{active.length ? ` (${active.length})` : ""}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <p className="tnum text-sm" role="status" aria-live="polite">
            {pending ? "Updating…" : `${results.length} ${results.length === 1 ? "product" : "products"}`}
          </p>
          {active.map(({ k, v }) => (
            <button key={k + v} type="button" onClick={() => toggle(k, v)} className="min-h-8 border border-ink px-2 text-xs">
              {v} <span aria-hidden>×</span>
              <span className="sr-only">Remove filter {FILTER_LABEL[k]}: {v}</span>
            </button>
          ))}
          {(active.length > 0 || sel.q) && (
            <Link href={pathname} scroll={false} className="text-sm underline">
              Clear all
            </Link>
          )}
        </div>
      </div>

      <aside id="cat-filters" aria-label="Filters" className={`${panel ? "block" : "hidden"} lg:col-span-3 lg:block`}>
        <div className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pe-2">{facets}</div>
      </aside>

      <div className="lg:col-span-9">
        {results.length === 0 ? (
          <div className="border border-line bg-panel p-8">
            <p className="font-display text-2xl font-semibold">Nothing matches.</p>
            <p className="mt-2 text-muted">
              Try fewer filters, or ask us directly: we supply materials beyond this list.{" "}
              <Link className="underline" href={`/enquiry?ask=${encodeURIComponent("material: " + (sel.q ?? ""))}`}>
                Send a question
              </Link>
            </p>
          </div>
        ) : (
          <ul className="border-t-2 border-ink">
            {results.map((p) => (
              <Row key={p.slug} p={p} interactive={interactive} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Row({ p, interactive }: { p: Product; interactive: boolean }) {
  const st = p.stainType ? STAIN_TYPE[p.stainType] : null;
  const detail = [p.fibre ?? (p.baseFabric && `on ${p.baseFabric.toLowerCase()}`), p.form, p.state === "RFD" ? "ready for dyeing" : p.state?.toLowerCase()]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="group grid grid-cols-[2.75rem_5.5rem_1fr_auto] items-center gap-x-4 border-b border-line py-2.5 sm:grid-cols-[2.75rem_6.5rem_1fr_14rem_auto]">
      <Swatch product={p} size="sm" className="w-11 transition-transform group-hover:-translate-y-0.5" />
      <span className="code text-sm">{displayCode(p)}</span>
      <span className="min-w-0">
        <Link href={`/products/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
          {p.name}
        </Link>
        <span className="block truncate text-sm text-muted">{detail}</span>
      </span>
      <span className="hidden text-sm sm:block">
        {st ? (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5" style={{ background: st.color }} />
            {st.label}
          </span>
        ) : (
          p.uses.join(", ")
        )}
      </span>
      {interactive ? <AddToEnquiry slug={p.slug} label={productTitle(p)} compact /> : <span />}
    </li>
  );
}
