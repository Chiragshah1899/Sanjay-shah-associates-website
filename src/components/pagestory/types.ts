import type { Shared } from "@/components/story/three/StoryCanvas";
import type { ProductLook } from "./store";

/** What a scene reads each frame. `dark`: drawn on a dark stage rather than the page colour. */
export type PageShared = Shared & { look?: ProductLook; dark?: boolean };
