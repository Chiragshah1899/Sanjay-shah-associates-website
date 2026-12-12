"use client";

import Link from "next/link";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { progressFor, story } from "./progress";
import { SCENES } from "./scenes";
import { TILES } from "./three/tiles";
import { useLight } from "@/lib/stores";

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
      story.p = progressFor(s);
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

  // Dark header while it overlaps the story (in every mode).
  useEffect(() => {
    const sec = sectionOf(stageRef.current);
    if (!sec) return;
    const root = document.documentElement;
    const on = () => {
      const r = sec.getBoundingClientRect();
      const over = r.top <= 65 && r.bottom > 64;
      if (over) root.dataset.overStory = "";
      else delete root.dataset.overStory;
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      delete root.dataset.overStory;
    };
  }, []);

  // Stop rendering when the stage is off screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !load) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  return (
    <div ref={stageRef} className="relative h-full w-full overflow-hidden">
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
      <div aria-hidden className="story-scrim pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -inset-[10%] overflow-hidden">
        <div className="story-grain absolute inset-0" />
      </div>
      <StageOverlay onStills={() => writePref("stills")} />
    </div>
  );
}

/* Light sources as a lab would label them. */
const READOUT: Record<string, string> = { d65: "D65 · 6504 K daylight", a: "A · 2856 K tungsten", uv: "UV · 365 nm" };

function StageOverlay({ onStills }: { onStills: () => void }) {
  const n = useProgressRound();
  const picked = usePicked();
  const light = useLight();
  const bar = useRef<HTMLDivElement>(null);
  const scene = SCENES[Math.min(Math.max(n, 0), 7)];
  const tile = n === 4 && picked >= 0 ? TILES[picked] : null;

  // Timeline bar follows scroll without re-rendering.
  useEffect(() => {
    const on = (p: number) => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p / 7))})`;
    };
    on(story.p);
    story.listeners.add(on);
    return () => void story.listeners.delete(on);
  }, []);

  const corner = "pointer-events-none absolute h-5 w-5 border-line-strong";
  return (
    <>
      {/* Viewfinder */}
      <span aria-hidden className={`${corner} start-4 top-20 border-s border-t md:start-6`} />
      <span aria-hidden className={`${corner} end-4 top-20 border-e border-t md:end-6`} />
      <span aria-hidden className={`${corner} bottom-4 start-4 border-b border-s md:bottom-6 md:start-6`} />
      <span aria-hidden className={`${corner} bottom-4 end-4 border-b border-e md:bottom-6 md:end-6`} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-16 h-px bg-line">
        <div ref={bar} className="h-full origin-left bg-accent rtl:origin-right" style={{ transform: "scaleX(0)" }} />
      </div>

      <p aria-hidden className={`tnum pointer-events-none absolute start-7 top-[5.6rem] text-[11px] uppercase tracking-[0.2em] text-muted md:start-10 ${n === 0 ? "max-md:hidden" : ""}`}>
        Scene {String(scene.n).padStart(2, "0")} / 08 — {scene.title}
        {scene.illustration && <span className="ms-2 border border-line-strong px-1.5 py-0.5 normal-case tracking-normal">Illustration</span>}
      </p>

      {/* Scene index: jump links */}
      <nav aria-label="Story scenes" className="absolute end-6 top-1/2 hidden -translate-y-1/2 lg:block">
        <ol className="grid gap-3">
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <a
                href={i === 0 ? "#hero-h" : `#scene-${s.id}`}
                aria-label={`Scene ${s.n}: ${s.title}`}
                aria-current={i === n ? "step" : undefined}
                className="group flex items-center justify-end gap-3"
              >
                <span className={`tnum text-[11px] uppercase tracking-[0.18em] transition-opacity ${i === n ? "text-ink opacity-100" : "text-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                  {s.title}
                </span>
                <span className={`block h-px transition-all ${i === n ? "w-8 bg-accent" : "w-4 bg-line-strong group-hover:w-6"}`} />
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <p aria-hidden className="tnum pointer-events-none absolute bottom-7 start-10 hidden text-[11px] uppercase tracking-[0.2em] text-muted md:block">
        Light {READOUT[light]}
      </p>

      {n === 4 && (
        <div className="absolute inset-x-0 top-[7.5rem] flex justify-center md:top-auto md:bottom-8">
          {tile ? (
            <Link href={`/products/${tile.slug}`} className="border border-line-strong bg-panel px-3 py-2 text-sm hover:underline">
              <span className="code me-2">{tile.code}</span>
              {tile.name} →
            </Link>
          ) : (
            <p aria-hidden className="bg-panel/80 px-2 py-1 text-xs text-muted">
              Tap a swatch for its name and code
            </p>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onStills}
        className="absolute end-7 top-[5.1rem] min-h-9 border border-line-strong bg-panel/80 px-2.5 text-xs font-semibold hover:bg-panel md:end-10"
      >
        <span className="md:hidden" aria-hidden>
          Stills
        </span>
        <span className="sr-only md:not-sr-only">Show still images</span>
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
