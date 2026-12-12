"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { allStains, getProduct, STAIN_TYPE, type Product } from "@/data";
import { pinkedClip } from "@/lib/pinked";

const BASES = ["Cotton", "Polycotton", "Knitted cotton"];
const PICKABLE = allStains.filter((s) => s.slug !== "multi-stain-monitor");
const clip = pinkedClip(10, 3);

type Design = { base: string; rows: number; cols: number; cells: (string | null)[]; w: string; h: string; qty: string };

function parse(sp: URLSearchParams): Design {
  const [r, c] = (sp.get("grid") ?? "3x4").split("x").map((n) => Math.min(8, Math.max(1, parseInt(n, 10) || 1)));
  const cells = (sp.get("cells") ?? "").split(",").map((x) => (x && getProduct(x) ? x : null));
  return {
    base: BASES.includes(sp.get("base") ?? "") ? sp.get("base")! : "Cotton",
    rows: r,
    cols: c,
    cells: Array.from({ length: r * c }, (_, i) => cells[i] ?? null),
    w: sp.get("w") ?? "",
    h: sp.get("h") ?? "",
    qty: sp.get("qty") ?? "",
  };
}

function serialise(d: Design) {
  const sp = new URLSearchParams();
  sp.set("base", d.base);
  sp.set("grid", `${d.rows}x${d.cols}`);
  const cells = d.cells.map((c) => c ?? "").join(",").replace(/,+$/, "");
  if (cells) sp.set("cells", cells);
  if (d.w) sp.set("w", d.w);
  if (d.h) sp.set("h", d.h);
  if (d.qty) sp.set("qty", d.qty);
  return sp.toString();
}

export function Builder() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const d = useMemo(() => parse(new URLSearchParams(sp.toString())), [sp]);
  const [filter, setFilter] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [sent, setSent] = useState(false);

  const update = (patch: Partial<Design>) => {
    const next = { ...d, ...patch };
    if (patch.rows || patch.cols) {
      const n = next.rows * next.cols;
      next.cells = Array.from({ length: n }, (_, i) => d.cells[i] ?? null);
    }
    router.replace(`${pathname}?${serialise(next)}`, { scroll: false });
  };
  const setCell = (i: number, slug: string | null) => update({ cells: d.cells.map((c, j) => (j === i ? slug : c)) });
  const placeNext = (slug: string) => {
    const i = d.cells.indexOf(null);
    if (i === -1) return;
    setCell(i, slug);
  };
  const swap = (a: number, b: number) => {
    const cells = [...d.cells];
    [cells[a], cells[b]] = [cells[b], cells[a]];
    update({ cells });
  };

  const list = PICKABLE.filter((p) => `${p.code ?? ""} ${p.name}`.toLowerCase().includes(filter.toLowerCase()));
  const used = d.cells.filter(Boolean) as string[];
  const unique = [...new Set(used)];
  const filled = used.length;
  const layoutText = Array.from({ length: d.rows }, (_, r) =>
    d.cells
      .slice(r * d.cols, (r + 1) * d.cols)
      .map((s) => (s ? getProduct(s)?.code ?? getProduct(s)?.name : "—"))
      .join(" | "),
  ).join("\n");

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* 1. Settings + stain picker */}
      <div className="lg:col-span-5">
        <fieldset>
          <legend className="font-display text-xl font-semibold">1. Base fabric</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {BASES.map((b) => (
              <label key={b} className={`flex min-h-11 cursor-pointer items-center gap-2 border px-3 ${d.base === b ? "border-ink bg-ink text-bg" : "border-line-strong bg-panel"}`}>
                <input type="radio" name="base" className="sr-only" checked={d.base === b} onChange={() => update({ base: b })} />
                {b}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="font-display text-xl font-semibold">2. Grid, size and quantity</legend>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <label className="text-sm">Rows
              <select value={d.rows} onChange={(e) => update({ rows: +e.target.value })} className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="text-sm">Columns
              <select value={d.cols} onChange={(e) => update({ cols: +e.target.value })} className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <label className="text-sm">Swatch width (cm)
              <input inputMode="decimal" value={d.w} onChange={(e) => update({ w: e.target.value.slice(0, 6) })} className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-2" />
            </label>
            <label className="text-sm">Swatch height (cm)
              <input inputMode="decimal" value={d.h} onChange={(e) => update({ h: e.target.value.slice(0, 6) })} className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-2" />
            </label>
            <label className="col-span-2 text-sm">Monitors needed
              <input inputMode="numeric" value={d.qty} onChange={(e) => update({ qty: e.target.value.slice(0, 10) })} className="mt-1 block min-h-11 w-full border border-line-strong bg-panel px-2" />
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">Leave size empty if you are not sure. We will suggest one.</p>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="font-display text-xl font-semibold">3. Pick stains</legend>
          <p className="mt-1 text-sm text-muted">Select a stain to place it in the next empty cell. Or choose a stain for any cell in the grid.</p>
          <label className="mt-3 block">
            <span className="sr-only">Filter stains</span>
            <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter: curry, TFI-57, sebum…" className="min-h-11 w-full border border-line-strong bg-panel px-3" />
          </label>
          <ul className="mt-3 max-h-[26rem] overflow-y-auto border border-line bg-panel">
            {list.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  disabled={filled === d.cells.length}
                  onClick={() => { placeNext(p.slug); setPicked(p.slug); }}
                  className={`flex min-h-11 w-full items-center gap-3 border-b border-line px-3 text-start text-sm hover:bg-surface disabled:opacity-50 ${picked === p.slug ? "bg-accent-soft" : ""}`}
                >
                  <span aria-hidden className="h-5 w-5 shrink-0" style={{ background: p.tint, clipPath: clip }} />
                  <span className="code w-16 shrink-0 text-xs text-muted">{p.code ?? "In-house"}</span>
                  <span className="flex-1">{p.name}</span>
                  {used.includes(p.slug) && <span className="text-xs text-muted">×{used.filter((u) => u === p.slug).length}</span>}
                  <span className="sr-only">: place in next empty cell</span>
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      </div>

      {/* 2. Preview */}
      <div className="lg:col-span-7">
        <div className="lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-xl font-semibold">4. Arrange</h2>
            <p className="tnum text-sm text-muted">{filled} of {d.cells.length} cells · {unique.length} stains</p>
          </div>
          <div
            className="mt-3 border border-line p-4 sm:p-6"
            style={{ background: "var(--fabric)", boxShadow: "inset 0 0 0 1px var(--fabric-shade)" }}
            aria-label={`Monitor preview on ${d.base.toLowerCase()}, ${d.rows} by ${d.cols}`}
            role="group"
          >
            <ol className="grid gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${d.cols}, minmax(0,1fr))` }}>
              {d.cells.map((slug, i) => {
                const p: Product | undefined = slug ? getProduct(slug) : undefined;
                return (
                  <li
                    key={i}
                    draggable={!!p}
                    onDragStart={() => setDrag(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => { if (drag !== null && drag !== i) swap(drag, i); setDrag(null); }}
                    className="relative"
                  >
                    <div
                      className="flex aspect-square items-end p-1"
                      style={p ? { background: p.tint, clipPath: clip } : { border: "1px dashed var(--line-strong)" }}
                    >
                      {p && (
                        <span className="code bg-panel/85 px-1 text-[10px] leading-tight text-ink">{p.code ?? "IH"}</span>
                      )}
                    </div>
                    <label className="mt-1 block">
                      <span className="sr-only">Cell {Math.floor(i / d.cols) + 1}-{(i % d.cols) + 1}</span>
                      <select
                        value={slug ?? ""}
                        onChange={(e) => setCell(i, e.target.value || null)}
                        className="w-full truncate border border-line bg-panel text-[11px]"
                      >
                        <option value="">Empty</option>
                        {PICKABLE.map((s) => (
                          <option key={s.slug} value={s.slug}>{s.code ?? "In-house"} {s.name}</option>
                        ))}
                      </select>
                    </label>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <button type="button" className="underline" onClick={() => update({ cells: d.cells.map(() => null) })}>Clear grid</button>
            <button
              type="button"
              className="underline"
              onClick={() => navigator.clipboard?.writeText(location.href)}
            >
              Copy link to this design
            </button>
          </div>
          {unique.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {unique.map((s) => {
                const p = getProduct(s)!;
                return (
                  <li key={s} className="inline-flex items-center gap-1.5">
                    <span aria-hidden className="h-2.5 w-2.5" style={{ background: p.stainType ? STAIN_TYPE[p.stainType].color : p.tint }} />
                    {p.code ?? "In-house"} {p.name}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 text-xs text-muted">Preview colours are illustrative.</p>
        </div>
      </div>

      {/* 3. Send */}
      <section aria-labelledby="send-h" className="border-t-2 border-ink pt-8 lg:col-span-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="send-h" className="font-display text-2xl font-semibold">5. Send the design</h2>
            <p className="mt-2 text-muted">
              We receive the layout, base fabric, size and quantity, and reply with feasibility and a quotation.
            </p>
          </div>
          <div className="lg:col-span-8">
            {filled === 0 && !sent ? (
              <p className="border border-dashed border-line-strong p-5 text-muted">Place at least one stain on the grid to send the design.</p>
            ) : (
              <EnquiryForm
                form="monitor"
                items={unique.map((slug) => ({ slug, qty: `${used.filter((u) => u === slug).length} per monitor` }))}
                extra={{
                  "Base fabric": d.base,
                  Grid: `${d.rows} rows × ${d.cols} columns`,
                  "Swatch size": d.w || d.h ? `${d.w || "?"} × ${d.h || "?"} cm` : "Not specified",
                  "Monitors needed": d.qty || "Not specified",
                  Layout: layoutText,
                  "Design link": typeof window !== "undefined" ? location.href : "",
                }}
                messageLabel="Anything else"
                submitLabel="Send monitor design"
                event="monitor-sent"
                onSent={() => setSent(true)}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
