"use client";

import { useSyncExternalStore } from "react";

/* Tiny external stores backed by localStorage. No dependencies, SSR-safe. */

function createStore<T>(key: string, initial: T, onSet?: (v: T) => void) {
  let value = initial;
  let loaded = false;
  const subs = new Set<() => void>();
  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) value = JSON.parse(raw) as T;
    } catch {
      /* ignore corrupt storage */
    }
  };
  return {
    get: () => {
      load();
      return value;
    },
    set: (next: T | ((v: T) => T)) => {
      load();
      value = typeof next === "function" ? (next as (v: T) => T)(value) : next;
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* private mode */
      }
      onSet?.(value);
      subs.forEach((f) => f());
    },
    subscribe: (f: () => void) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    initial,
  };
}

/* Light source ---------------------------------------------------- */
export type Light = "d65" | "a" | "uv";
export const lightStore = createStore<Light>("ssa-light", "d65", (v) => {
  document.documentElement.dataset.light = v;
});
export function useLight() {
  return useSyncExternalStore(lightStore.subscribe, lightStore.get, () => lightStore.initial);
}

/* Enquiry list ---------------------------------------------------- */
export type EnquiryItem = { slug: string; qty: string; note?: string };
export const enquiryStore = createStore<EnquiryItem[]>("ssa-enquiry", []);
const EMPTY: EnquiryItem[] = [];
export function useEnquiry() {
  return useSyncExternalStore(enquiryStore.subscribe, enquiryStore.get, () => EMPTY);
}
export function addToEnquiry(slug: string, qty = "") {
  enquiryStore.set((list) => (list.some((i) => i.slug === slug) ? list : [...list, { slug, qty }]));
}
export function removeFromEnquiry(slug: string) {
  enquiryStore.set((list) => list.filter((i) => i.slug !== slug));
}

/* WhatsApp context: the product currently on screen -------------- */
let waContext: string | null = null;
const waSubs = new Set<() => void>();
export function setWhatsAppContext(v: string | null) {
  waContext = v;
  waSubs.forEach((f) => f());
}
export function useWhatsAppContext() {
  return useSyncExternalStore(
    (f) => {
      waSubs.add(f);
      return () => waSubs.delete(f);
    },
    () => waContext,
    () => null,
  );
}
