"use client";

import { useSyncExternalStore } from "react";

/* Shared by the homepage story and every page's 3D storyline. */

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
export function writePref(v: string | null) {
  try {
    if (v) localStorage.setItem(PREF, v);
    else localStorage.removeItem(PREF);
  } catch {
    /* private mode */
  }
  if (v === "stills") document.documentElement.dataset.threeD = "off";
  else if (readCapable()) document.documentElement.dataset.threeD = "on";
  prefSubs.forEach((f) => f());
}
const subPref = (f: () => void) => {
  prefSubs.add(f);
  return () => prefSubs.delete(f);
};
export function usePref() {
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
export function useCapable() {
  return useSyncExternalStore(subCapable, readCapable, () => false);
}

