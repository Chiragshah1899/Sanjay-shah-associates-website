"use client";

import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";
import type { Progress } from "./PageCanvas";
import type { StoryId } from "./registry";
import type { ProductLook } from "./store";

const PageCanvas = lazy(() => import("./PageCanvas"));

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
 * A page's 3D storyline, in a slot of the page's own layout. The scene plays
 * as the slot crosses the screen: 0 where it starts (or when it enters from
 * below), 1 when it has scrolled away. Decorative, so hidden from assistive
 * technology; the page reads the same without it.
 *
 * The slot takes no space when 3D is off (reduced motion, no WebGL, Data
 * Saver, "Show still images"): the root layout's boot script sets
 * html[data-story="off"] before paint, so nothing shifts. `fallback`, if given,
 * is shown instead in that case.
 */
export function PageStory({ story, look, className = "", fallback, label = true }: { story: StoryId; look?: ProductLook; className?: string; fallback?: ReactNode; label?: boolean }) {
  const capable = useCapable();
  const pref = usePref();
  const want = capable && pref !== "stills";
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(false);
  const src = useMemo<Progress>(() => ({ p: 0, subs: new Set() }), []);

  useEffect(() => {
    const el = box.current;
    if (!want || !el) return;
    setPhone(matchMedia("(max-width: 767px)").matches);
    let start = 0;
    let end = 1;
    let visible = false;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const top = r.top + scrollY;
      start = Math.max(0, top - innerHeight);
      end = top + r.height * 0.85;
      if (end - start < innerHeight * 0.6) end = start + innerHeight * 0.6;
    };
    const update = () => {
      const p = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
      if (p !== src.p) {
        src.p = p;
        if (visible) src.subs.forEach((f) => f());
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        // Load when near; unload when far, so idle 3D never piles up.
        setNear(visible);
        if (!visible) setReady(false);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    const onResize = () => {
      measure();
      update();
    };
    onResize();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    return () => {
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", onResize);
    };
  }, [want, src]);

  return (
    <>
      {fallback && <div className="page-story-fallback">{fallback}</div>}
      <div ref={box} className={`page-story-slot relative ${className}`}>
        {want && near && (
          <div aria-hidden className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
            <Boundary>
              <Suspense fallback={null}>
                <PageCanvas story={story} look={look} tier={phone ? "phone" : "desktop"} src={src} onReady={() => setReady(true)} />
              </Suspense>
            </Boundary>
          </div>
        )}
        {label && <span className="absolute bottom-0 start-0 text-[11px] text-muted">Illustration</span>}
      </div>
    </>
  );
}
