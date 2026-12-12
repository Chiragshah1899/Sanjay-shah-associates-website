"use client";

import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** Tracks clicks on elements with data-track="…" (WhatsApp, downloads, sample requests). */
export function Analytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (el) track(el.dataset.track!, el.dataset.trackLabel ?? el.getAttribute("href") ?? "");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return domain ? <Script defer data-domain={domain} src="https://plausible.io/js/script.js" strategy="afterInteractive" /> : null;
}
