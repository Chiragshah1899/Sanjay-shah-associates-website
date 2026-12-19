"use client";

import { usePathname } from "next/navigation";
import { Component, lazy, startTransition, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";
import type { FilmStation } from "@/components/film/types";
import type { StoryId } from "@/components/pagestory/registry";
import { useLight } from "@/lib/stores";
import { ILLUMINANT, SCENE_NAME } from "./hud";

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
  const light = useLight();
  const count = useRef<HTMLSpanElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const scan = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const update = useRef<() => void>(() => {});
  const src = useMemo<WorldProgress>(() => ({ p: 0, clear: 1, frame: [], subs: new Set() }), []);

  useEffect(() => {
    if (!want) return;
    let els: Element[] = [];
    let c: number[] = [];
    let key = "";
    let slots: ({ left: number; top: number; w: number; h: number } | null)[] = [];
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
      const el = els[i - 1];
      const text = `scene ${i} of ${n}${el ? `: ${SCENE_NAME[(el as HTMLElement).dataset.chapter as StoryId] ?? ""}` : ""}`;
      if (count.current && count.current.textContent !== text) count.current.textContent = text;
      hud(i - 1, framed);
    };
    // The instrument's viewfinder: brackets around the sample (the scene) now in view,
    // in its firm's colour, with one scan line passing when a new sample comes up.
    let last = -1;
    const hud = (k: number, framed: boolean) => {
      const r = reticle.current;
      if (!r) return;
      const W = innerWidth;
      const VH = innerHeight;
      const wide = W >= 768 && W / VH > 0.9;
      let x: number, y: number, w: number, h: number;
      const slot = slots[k];
      if (framed && slot) {
        w = slot.w;
        h = slot.h;
        x = slot.left;
        y = slot.top - scrollY;
      } else {
        const fit = src.frame[k]?.fit ?? 0.85;
        const s = wide ? Math.min(fit * VH * 0.95, W * 0.44) : Math.min(W * 0.62, VH * 0.3);
        w = h = s;
        x = (wide ? (src.frame[k]?.x ?? 0.7) * W : W / 2) - s / 2;
        // Phones: just below the readout, above the caption.
        y = wide ? VH / 2 - s / 2 : Math.max(118, VH * 0.3 - s / 2);
      }
      const ws = `${Math.round(w)}px`;
      if (r.style.width !== ws) r.style.width = ws;
      const hs = `${Math.round(h)}px`;
      if (r.style.height !== hs) r.style.height = hs;
      r.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      const tone = (els[k] as HTMLElement | undefined)?.dataset.tone ?? "";
      if (r.dataset.tone !== tone) r.dataset.tone = tone;
      const on = src.clear > 0.55;
      if (r.classList.contains("is-on") !== on) r.classList.toggle("is-on", on);
      if (on && k !== last) {
        last = k;
        if (scan.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          scan.current.animate([{ transform: "translateY(-8%)", opacity: 1 }, { transform: "translateY(100%)", opacity: 0.2 }], { duration: 900, easing: "cubic-bezier(.4,0,.2,1)" });
        }
      }
      if (marker.current) {
        const f = c.length > 1 ? Math.min(1, Math.max(0, src.p / (c.length - 1))) : 0;
        marker.current.style.transform = `translateX(${(f * 100).toFixed(2)}cqw)`;
      }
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
      slots = els.map((e) => {
        if (!e.classList.contains("page-story-slot")) return null;
        const r = e.getBoundingClientRect();
        return { left: r.left, top: r.top + y, w: r.width, h: r.height };
      });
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
      <div ref={reticle} className={`hud-reticle ${ready ? "is-ready" : ""}`}>
        <span className="hud-corner tl" />
        <span className="hud-corner tr" />
        <span className="hud-corner bl" />
        <span className="hud-corner br" />
        <div className="hud-scan-clip">
          <div ref={scan} className="hud-scan" />
        </div>
      </div>
      <div className="hud-readout">
        <p className="tnum">{ILLUMINANT[light]}</p>
        <div className="hud-spectrum" title="Visible spectrum, 400 to 700 nm">
          <span ref={marker} className="hud-marker" />
        </div>
        <p>
          Illustration, <span ref={count} className="tnum" />
        </p>
      </div>
    </div>
  );
}
