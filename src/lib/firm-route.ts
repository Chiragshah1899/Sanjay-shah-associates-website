import tfiSlugs from "@/data/tfi-slugs.generated.json";
import type { FirmId } from "./site";

const TFI = new Set<string>(tfiSlugs);
const TFI_PATHS = ["/test-fab-india", "/products/stained-fabrics", "/products/stain-tiles", "/stain-library", "/custom-stain-monitor"];
const SSA_PATHS = ["/sanjay-shah-associates", "/products/test-fabrics-and-yarns", "/products/standard-test-materials", "/find-by-standard"];
const under = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(p + "/"));

/** Which firm a page belongs to, so that firm's name and colour lead. Null for shared pages (home, about, quality, contact). */
export function firmForPath(path: string): FirmId | null {
  if (under(path, TFI_PATHS)) return "tfi";
  if (under(path, SSA_PATHS)) return "ssa";
  const m = path.match(/^\/products\/([^/]+)$/);
  if (m) return TFI.has(decodeURIComponent(m[1]).toLowerCase()) ? "tfi" : "ssa";
  return null;
}

export const isTfiSlug = (slug: string) => TFI.has(slug);
