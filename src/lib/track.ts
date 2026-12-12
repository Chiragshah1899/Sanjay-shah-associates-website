"use client";

/** Privacy-friendly event: no cookies, no personal data. Also forwards to Plausible if configured. */
export function track(name: string, label = "") {
  try {
    const body = JSON.stringify({ name, label, path: location.pathname });
    if (!navigator.sendBeacon?.("/api/event", new Blob([body], { type: "application/json" })))
      fetch("/api/event", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    const w = window as unknown as { plausible?: (n: string, o?: object) => void };
    w.plausible?.(name, { props: { label } });
  } catch {}
}
