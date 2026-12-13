"use client";

import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";
import type { Progress } from "@/components/pagestory/PageCanvas";
import type { FilmStation } from "./types";

const FilmCanvas = lazy(() => import("./FilmCanvas"));

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Progress through the film: station i is at p = i, measured where its
 * caption crosses mid-screen. `c` holds each caption's centre in page
 * coordinates, measured once per layout change, so scrolling reads no layout.
 */
function progress(c: number[]) {
  if (!c.length) return 0;
  const mid = scrollY + innerHeight * 0.5;
  if (c.length === 1) return Math.max(-1, Math.min(0.5, (mid - c[0]) / innerHeight));
  if (mid <= c[0]) return Math.max(-1, (mid - c[0]) / (c[1] - c[0]));
  for (let i = 0; i < c.length - 1; i++) if (mid <= c[i + 1]) return i + (mid - c[i]) / (c[i + 1] - c[i]);
  const last = c.length - 1;
  return Math.min(last + 0.5, last + (mid - c[last]) / (c[last] - c[last - 1]));
}

/**
 * The pinned stage of a film. Decorative (the captions carry the content),
 * so hidden from assistive technology. Loads when the film comes near and
 * unloads when it is far away, so a page never holds idle 3D scenes.
 */
export function FilmStage({ stations, label }: { stations: FilmStation[]; label: string }) {
  const capable = useCapable();
  const pref = usePref();
  const want = capable && pref !== "stills";
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(false);
  const src = useMemo<Progress>(() => ({ p: -1, subs: new Set() }), []);
  const n = stations.length;

  useEffect(() => {
    const el = box.current;
    const section = el?.closest("[data-film]");
    if (!want || !el || !section) return;
    setPhone(matchMedia("(max-width: 767px)").matches);
    const root = document.documentElement;
    // Layout is read only when it changes (resize, fonts, images), never per scroll.
    const m = { c: [] as number[], top: 0, bottom: 0, k: 0, over: false };
    const measure = () => {
      const y = scrollY;
      m.c = [...section.querySelectorAll("[data-film-block]")].map((b) => {
        const r = b.getBoundingClientRect();
        return r.top + y + r.height / 2;
      });
      const r = section.getBoundingClientRect();
      m.top = r.top + y;
      m.bottom = r.bottom + y;
    };
    const on = () => {
      src.p = progress(m.c);
      const k = Math.min(n, Math.max(1, Math.round(src.p) + 1));
      if (k !== m.k && count.current) count.current.textContent = `${String(k).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      m.k = k;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (src.p + 0.5) / n))})`;
      // The header turns dark while it sits over the film; touch the DOM only when that flips.
      const over = m.top - scrollY <= 65 && m.bottom - scrollY > 64;
      if (over !== m.over) {
        m.over = over;
        if (over) root.dataset.overStory = "";
        else delete root.dataset.overStory;
      }
    };
    const relayout = () => {
      measure();
      on();
    };
    relayout();
    const ro = new ResizeObserver(relayout);
    ro.observe(section);
    ro.observe(document.body);
    addEventListener("scroll", on, { passive: true });
    const far = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (!e.isIntersecting) setReady(false);
      },
      { rootMargin: "120% 0px" },
    );
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    far.observe(section);
    vis.observe(el);
    return () => {
      removeEventListener("scroll", on);
      ro.disconnect();
      far.disconnect();
      vis.disconnect();
      if (m.over) delete root.dataset.overStory;
    };
  }, [want, src, n]);

  return (
    <div ref={box} aria-hidden className="relative h-full w-full overflow-hidden">
      {want && near && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Boundary>
            <Suspense fallback={null}>
              <FilmCanvas stations={stations} tier={phone ? "phone" : "desktop"} src={src} active={active} onReady={() => setReady(true)} />
            </Suspense>
          </Boundary>
        </div>
      )}
      <div className="story-scrim pointer-events-none absolute inset-0" />
      <div className="story-grain pointer-events-none absolute -inset-[10%]" />
      <div className="pointer-events-none absolute inset-x-4 top-[4.6rem] flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted sm:inset-x-6 lg:inset-x-10">
        <span>
          {label} · <span ref={count} className="tnum">01 / {String(n).padStart(2, "0")}</span>
        </span>
        <span>Illustration</span>
      </div>
      <div className="pointer-events-none absolute inset-x-4 bottom-5 h-px bg-line sm:inset-x-6 lg:inset-x-10">
        <div ref={bar} className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      </div>
    </div>
  );
}
