import type { StoryId } from "@/components/pagestory/registry";
import type { ProductLook } from "@/components/pagestory/store";

/** One stop on a film's rail: which 3D scene stands there, for which product. */
export type FilmStation = {
  scene: StoryId;
  look?: ProductLook;
  /** Part of the scene's own story (0–1) to play while the camera is here. */
  range?: [number, number];
};
