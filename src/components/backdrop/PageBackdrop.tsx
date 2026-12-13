"use client";

import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useCapable, usePref } from "@/components/story/capability";

const BackdropCanvas = lazy(() => import("./BackdropCanvas"));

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
 * A faint 3D field behind every page that moves as you scroll. Decorative and
 * hidden from assistive technology. It loads once the page is idle, so it never
 * delays the first paint, and follows the same 3D switch as the stories.
 */
export function PageBackdrop() {
  const capable = useCapable();
  const pref = usePref();
  const want = capable && pref !== "stills";
  const [go, setGo] = useState(false);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    if (!want) return;
    const start = () => {
      setPhone(matchMedia("(max-width: 767px)").matches);
      setGo(true);
    };
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(start, 1200);
    return () => clearTimeout(t);
  }, [want]);

  if (!want || !go) return null;
  return (
    <div aria-hidden className={`page-backdrop transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
      <Boundary>
        <Suspense fallback={null}>
          <BackdropCanvas phone={phone} onReady={() => setReady(true)} />
        </Suspense>
      </Boundary>
    </div>
  );
}
