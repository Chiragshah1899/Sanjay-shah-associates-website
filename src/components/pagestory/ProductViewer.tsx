import type { ReactNode } from "react";
import { chapter } from "@/components/world/chapter";
import type { ProductLook } from "./store";

/**
 * Where the product stands in the page's 3D movie. The server-rendered
 * swatch (children) is what visitors see with 3D off.
 */
export function ProductViewer({ look, children }: { look: ProductLook; children: ReactNode }) {
  return (
    <div className="relative aspect-square">
      <div className="page-story-fallback grid h-full place-items-center">{children}</div>
      <div {...chapter("product", [0.1, 0.9], look)} className="page-story-slot h-full" />
    </div>
  );
}
