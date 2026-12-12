"use client";

import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";
import type { Progress } from "./PageCanvas";
import type { ProductLook } from "./store";

const PageCanvas = lazy(() => import("./PageCanvas"));

/**
 * The product, turning as you scroll down its page. The server-rendered
 * swatch (children) stays until the 3D view has drawn, and is what visitors
 * see with reduced motion, without WebGL, or with "Show still images".
 */
export function ProductViewer({ look, children }: { look: ProductLook; children: ReactNode }) {
  const capable = useCapable();
  const pref = usePref();
  const want = capable && pref !== "stills";
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(false);
  const src = useMemo<Progress>(() => ({ p: 0, subs: new Set() }), []);

  useEffect(() => {
    if (!want) return;
    const on = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      src.p = Math.min(1, Math.max(0, scrollY / max));
      src.subs.forEach((f) => f());
    };
    on();
    addEventListener("scroll", on, { passive: true });
    const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 600));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(
      () => {
        setPhone(matchMedia("(max-width: 767px)").matches);
        setLoad(true);
      },
      { timeout: 2500 },
    );
    return () => {
      cic(id);
      removeEventListener("scroll", on);
    };
  }, [want, src]);

  const on = want && ready;
  return (
    <div className="relative aspect-square">
      <div className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${on ? "opacity-0" : "opacity-100"}`}>{children}</div>
      {want && load && (
        <div aria-hidden className={`absolute -inset-[12%] transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}>
          <Suspense fallback={null}>
            <PageCanvas story="product" tier={phone ? "phone" : "desktop"} look={look} src={src} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
