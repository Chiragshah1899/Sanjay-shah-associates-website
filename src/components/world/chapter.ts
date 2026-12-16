import type { StoryId } from "@/components/pagestory/registry";
import type { ProductLook } from "@/components/pagestory/store";

/**
 * Marks an element as a chapter of the page's 3D movie. The world behind the
 * page (PageWorld) collects every chapter in document order: the camera
 * reaches chapter i's scene when that element's centre crosses mid-screen,
 * and `range` is the part of the scene's own animation played there.
 *
 *   <section {...chapter("dyebath", [0, 0.5])}>…</section>
 */
export function chapter(scene: StoryId, range?: [number, number], look?: ProductLook) {
  return {
    "data-chapter": scene,
    ...(range ? { "data-range": range.join(",") } : {}),
    ...(look ? { "data-look": JSON.stringify(look) } : {}),
  };
}
