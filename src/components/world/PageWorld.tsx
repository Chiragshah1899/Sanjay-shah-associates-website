"use client";

import { usePathname } from "next/navigation";
import { Component, lazy, startTransition, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";
import type { FilmStation } from "@/components/film/types";
import type { StoryId } from "@/components/pagestory/registry";

const WorldCanvas = lazy(() => import("./WorldCanvas"));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Scroll position as chapters: chapter i at p = i, when its centre is mid-screen. */
export type WorldProgress = {
  p: number;
  /** 1 while a chapter is mid-screen, 0 while other content (lists, tables, forms) fills the screen. */
  clear: number;
  /** Per chapter: where its scene stands across the screen (0–1), and how much of the screen height it may fill. */
  frame: { x: number; fit: number }[];
  subs: Set<() => void>;
};

function progress(c: number[]) {
  if (!c.length) return 0;
  const mid = scrollY + innerHeight * 0.5;
  if (c.length === 1) return Math.max(-1, Math.min(0.5, (mid - c[0]) / innerHeight));
  if (mid <= c[0]) return Math.max(-1, (mid - c[0]) / (c[1] - c[0]));
  for (let i = 0; i < c.length - 1; i++) if (mid <= c[i + 1]) return i + (mid - c[i]) / (c[i + 1] - c[i]);
  const last = c.length - 1;
  return Math.min(last + 0.5, last + (mid - c[last]) / Math.max(innerHeight, c[last] - c[last - 1]));
}

function read(el: Element): FilmStation {
  const d = (el as HTMLElement).dataset;
  const range = d.range?.split(",").map(Number) as [number, number] | undefined;
  return { scene: d.chapter as StoryId, range, look: d.look ? JSON.parse(d.look) : undefined };
}

/**
 * The page's 3D movie: one world fixed behind the whole page, from the top to
 * the footer. Each element marked with chapter() is a stop; scrolling flies
 * the camera from one scene to the next. Decorative (the page carries the
 * content), so hidden from assistive technology, and absent when 3D is off.
 */
export function PageWorld() {
  const capable = useCapable();
  const pref = usePref();
  const want = capable && pref !== "stills";
  const path = usePathname();
  const [stations, setStations] = useState<FilmStation[]>([]);
  const [ready, setReady] = useState(false);
  const [phone] = useState(() => typeof window !== "undefined" && matchMedia("(max-width: 767px)").matches);
  const count = useRef<HTMLSpanElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const update = useRef<() => void>(() => {});
  const src = useMemo<WorldProgress>(() => ({ p: 0, clear: 1, frame: [], subs: new Set() }), []);

  useEffect(() => {
    if (!want) return;
    let els: Element[] = [];
    let c: number[] = [];
    let key = "";
    const collect = () => {
      els = [...document.querySelectorAll("main [data-chapter]")];
      const next = els.map(read);
      const nk = JSON.stringify(next);
      if (nk !== key) {
        key = nk;
        // Swap the scenes when the browser is idle, so a page change never waits on the 3D.
        const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
        ric(() => startTransition(() => setStations(next)), { timeout: 1500 });
      }
    };
    const on = () => {
      src.p = progress(c);
      const mid = scrollY + innerHeight * 0.5;
      let near = Infinity;
      for (const y of c) near = Math.min(near, Math.abs(y - mid));
      const x = Math.min(1, Math.max(0, (near / innerHeight - 0.35) / 0.4));
      src.clear = 1 - x * x * (3 - 2 * x);
      src.subs.forEach((f) => f());
      const n = c.length;
      const i = Math.min(n, Math.max(1, Math.round(src.p) + 1));
      // The wash behind the text column is only needed while a text chapter is over the world.
      const framed = !!els[i - 1]?.classList.contains("page-story-slot");
      if (scrim.current && scrim.current.classList.contains("opacity-0") !== framed) scrim.current.classList.toggle("opacity-0", framed);
      const text = `scene ${i} of ${n}`;
      if (count.current && count.current.textContent !== text) count.current.textContent = text;
    };
    // Layout is read only when it changes, never on scroll.
    const relayout = () => {
      collect();
      const y = scrollY;
      c = els.map((e) => {
        const r = e.getBoundingClientRect();
        return r.top + y + r.height / 2;
      });
      // A chapter that is an open space in the layout (a story slot) frames its scene there;
      // any other chapter is text, so its scene stands to the right of it.
      src.frame = els.map((e) => {
        if (!e.classList.contains("page-story-slot")) return { x: 0.7, fit: 0.85 };
        const r = e.getBoundingClientRect();
        return { x: (r.left + r.width / 2) / innerWidth, fit: Math.min(0.85, Math.max(0.3, Math.min(r.height, r.width * 0.8) / innerHeight)) };
      });
      on();
    };
    update.current = on;
    relayout();
    const ro = new ResizeObserver(relayout);
    ro.observe(document.body);
    addEventListener("scroll", on, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", on);
    };
  }, [want, src, path]);

  // Once the world is on screen, bring its label and wash up to date without waiting for a scroll.
  useEffect(() => update.current(), [stations, ready]);

  if (!want || !stations.length) return null;
  return (
    <div aria-hidden className="page-world">
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
        <Boundary>
          <Suspense fallback={null}>
            <WorldCanvas stations={stations} tier={phone ? "phone" : "desktop"} src={src} onReady={() => setReady(true)} />
          </Suspense>
        </Boundary>
      </div>
      <div ref={scrim} className="world-scrim absolute inset-0 transition-opacity duration-700" />
      <p className="absolute end-4 top-[4.75rem] text-[11px] text-muted sm:end-6 md:top-auto md:bottom-4 lg:end-10">
        Illustration, <span ref={count} className="tnum" />
      </p>
    </div>
  );
}
