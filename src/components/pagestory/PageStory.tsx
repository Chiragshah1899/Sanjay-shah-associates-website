import type { ReactNode } from "react";
import { chapter } from "@/components/world/chapter";
import type { StoryId } from "./registry";
import type { ProductLook } from "./store";

/**
 * A chapter of the page's 3D movie, placed where its scene should be seen:
 * an open space in the page's layout through which the world behind the page
 * (src/components/world) shows `story`. The camera arrives at this scene when
 * this space is mid-screen. `range` is the part of the scene's animation
 * played here.
 *
 * The space is dropped when 3D is off (reduced motion, no WebGL, Data Saver,
 * "Show still images"): the root layout's boot script sets
 * html[data-three-d="off"] before paint, so nothing shifts. `fallback`, if
 * given, is shown instead in that case.
 */
export function PageStory({ story, look, range, className = "", fallback }: { story: StoryId; look?: ProductLook; range?: [number, number]; className?: string; fallback?: ReactNode; label?: boolean }) {
  return (
    <>
      {fallback && <div className="page-story-fallback">{fallback}</div>}
      <div {...chapter(story, range, look)} className={`page-story-slot relative ${className}`} />
    </>
  );
}
