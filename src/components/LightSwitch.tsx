"use client";

import { lightStore, useLight, type Light } from "@/lib/stores";

const OPTIONS: { v: Light; label: string; long: string; swatch: string }[] = [
  { v: "d65", label: "D65", long: "Daylight D65", swatch: "#f2f4f7" },
  { v: "a", label: "A", long: "Tungsten A", swatch: "#f3c27a" },
  { v: "uv", label: "UV", long: "Ultraviolet", swatch: "#7c6cff" },
];

/** Viewing-cabinet light source selector. Real radio inputs for keyboard + screen readers. */
export function LightSwitch({ compact = false }: { compact?: boolean }) {
  const light = useLight();
  return (
    <fieldset className="flex items-center gap-2">
      <legend className={compact ? "sr-only" : "sr-only"}>Light source</legend>
      <span aria-hidden className="hidden text-[11px] uppercase tracking-[0.14em] text-muted xl:inline">
        Light
      </span>
      <div className="flex rounded-sm border border-line-strong p-0.5">
        {OPTIONS.map((o) => (
          <label
            key={o.v}
            title={o.long}
            className={`relative flex min-h-9 min-w-10 cursor-pointer items-center justify-center gap-1.5 px-2 text-xs font-semibold tnum transition-colors ${
              light === o.v ? "bg-ink text-bg" : "text-ink hover:bg-surface"
            }`}
          >
            <input
              type="radio"
              name="light-source"
              value={o.v}
              checked={light === o.v}
              onChange={() => lightStore.set(o.v)}
              className="peer sr-only"
            />
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: o.swatch }} />
            <span aria-hidden>{o.label}</span>
            <span className="sr-only">{o.long}</span>
            <span aria-hidden className="pointer-events-none absolute inset-0 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-[var(--focus)]" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
