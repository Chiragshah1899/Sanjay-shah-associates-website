"use client";

import { usePathname } from "next/navigation";
import { firmForPath } from "@/lib/firm-route";

/**
 * Marks the page with the firm it belongs to. CSS then hands that firm's
 * colour to every accent on the page, and the header leads with its name.
 * `display: contents`, so it adds no box to the layout.
 */
export function FirmFrame({ children }: { children: React.ReactNode }) {
  const firm = firmForPath(usePathname());
  return (
    <div className="contents" data-firm={firm ?? "both"}>
      {children}
    </div>
  );
}
