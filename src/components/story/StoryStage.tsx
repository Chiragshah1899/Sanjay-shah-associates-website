"use client";

import Link from "next/link";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { progressFor, story } from "./progress";
import { SCENES } from "./scenes";
import { TILES } from "./three/tiles";

/* three.js and the scenes load only on capable devices, after first paint. */
const StoryCanvas = lazy(() => import("./three/StoryCanvas"));

/* ── Visitor preference: 3D or still images ───────────────────────────── */
const PREF = "ssa-story";
const prefSubs = new Set<() => void>();
function readPref() {
  try {
    return localStorage.getItem(PREF);
  } catch {
    return null;
  }
}
function writePref(v: string | null) {
  try {
    if (v) localStorage.setItem(PREF, v);
    else localStorage.removeItem(PREF);
  } catch {
    /* private mode */
  }
  prefSubs.forEach((f) => f());
}
const subPref = (f: () => void) => {
  prefSubs.add(f);
  return () => prefSubs.delete(f);
};
function usePref() {
  return useSyncExternalStore(subPref, readPref, () => null);
}

/* ── Can this device run the 3D version? ──────────────────────────────── */
let capableCache: boolean | null = null;
function readCapable() {
  if (capableCache !== null) return capableCache;
  try {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    capableCache = !reduced && !saveData && !!gl;
  } catch {
    capableCache = false;
  }
  return capableCache;
}
const subCapable = (f: () => void) => {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const on = () => {
    capableCache = null;
    f();
  };
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
};
function useCapable() {
  return useSyncExternalStore(subCapable, readCapable, () => false);
}

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useProgressRound() {
  return useSyncExternalStore(
    (f) => {
      story.listeners.add(f);
      return () => story.listeners.delete(f);
    },
    () => Math.round(story.p),
    () => 0,
  );
}
function usePicked() {
  return useSyncExternalStore(
    (f) => {
      story.pickListeners.add(f);
      return () => story.pickListeners.delete(f);
    },
    () => story.picked,
    () => -1,
  );
}

type Mode = "stills" | "loading" | "3d";
const sectionOf = (el: HTMLElement | null) => el?.closest<HTMLElement>("[data-story]") ?? null;
function applyMode(el: HTMLElement | null, m: Mode) {
  const s = sectionOf(el);
  if (s) s.dataset.mode = m;
}

/** The pinned stage beside (desktop) or above (phone) the captions. */
export function StoryStage() {
  const pref = usePref();
  const capable = useCapable();
  const want = capable && pref !== "stills";
  const [load, setLoad] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(true);
  const [tier, setTier] = useState<"phone" | "desktop">("desktop");
  const stageRef = useRef<HTMLDivElement>(null);

  const section = () => sectionOf(stageRef.current);
  const setMode = (m: Mode) => applyMode(stageRef.current, m);

  // Load after first paint, when the browser is idle.
  useEffect(() => {
    if (!want || failed) {
      applyMode(stageRef.current, "stills");
      return;
    }
    const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 500));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(
      () => {
        setTier(matchMedia("(max-width: 767px), (pointer: coarse)").matches ? "phone" : "desktop");
        applyMode(stageRef.current, "loading");
        setLoad(true);
      },
      { timeout: 2000 },
    );
    return () => cic(id);
  }, [want, failed]);

  const onReady = useCallback(() => applyMode(stageRef.current, "3d"), []);

  // Scroll → progress. Pure function of scroll position.
  useEffect(() => {
    if (!want) return;
    const s = section();
    if (!s) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      story.p = progressFor(s, stageRef.current);
      story.listeners.forEach((f) => f(story.p));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [want]);

  // Stop rendering when the stage is off screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !load) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  return (
    <div ref={stageRef} className="sticky top-16 z-10 -mx-4 h-[46svh] border-b border-line bg-surface sm:-mx-6 md:mx-0 md:h-[calc(100svh-4rem)] md:border-0 md:bg-transparent md:py-6">
      <div className="relative h-full w-full overflow-hidden bg-surface md:border md:border-line">
        {load && want && !failed && (
          <Boundary
            onError={() => {
              setFailed(true);
              setMode("stills");
            }}
          >
            <Suspense fallback={null}>
              <StoryCanvas onReady={onReady} active={active} tier={tier} />
            </Suspense>
          </Boundary>
        )}
        <StageOverlay onStills={() => writePref("stills")} />
      </div>
    </div>
  );
}

function StageOverlay({ onStills }: { onStills: () => void }) {
  const n = useProgressRound();
  const picked = usePicked();
  const scene = SCENES[Math.min(Math.max(n, 0), 7)];
  const tile = n === 4 && picked >= 0 ? TILES[picked] : null;
  return (
    <>
      <p aria-hidden className="tnum pointer-events-none absolute start-3 top-3 text-xs uppercase tracking-[0.16em] text-muted">
        {String(scene.n).padStart(2, "0")} / 08 · {scene.title}
        {scene.illustration && <span className="ms-2 border border-line-strong bg-panel px-1.5 py-0.5 normal-case tracking-normal">Illustration</span>}
      </p>
      {n === 4 && (
        <div className="absolute inset-x-3 bottom-3 flex justify-start">
          {tile ? (
            <Link href={`/products/${tile.slug}`} className="border border-line-strong bg-panel px-3 py-2 text-sm shadow-sm hover:underline">
              <span className="code me-2">{tile.code}</span>
              {tile.name} →
            </Link>
          ) : (
            <p aria-hidden className="bg-panel/90 px-2 py-1 text-xs text-muted">
              Tap a swatch for its name and code
            </p>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onStills}
        className="absolute end-2 top-2 min-h-9 border border-line bg-panel/90 px-2.5 text-xs font-semibold hover:bg-panel"
      >
        Show still images
      </button>
    </>
  );
}

/** Shown in the opening screen only to visitors who chose still images. */
export function StoryModeButton() {
  const pref = usePref();
  const capable = useCapable();
  if (pref !== "stills" || !capable) return null;
  return (
    <button type="button" onClick={() => writePref(null)} className="mt-6 block text-sm font-semibold underline underline-offset-4">
      Show the 3D version of this story
    </button>
  );
}
