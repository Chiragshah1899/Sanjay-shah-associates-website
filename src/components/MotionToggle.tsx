"use client";

import { useCapable, usePref, writePref } from "./story/capability";

/* Lets a visitor swap every page's 3D scene for still images, and back. */
export function MotionToggle() {
  const pref = usePref();
  const capable = useCapable();
  if (!capable) return null;
  const stills = pref === "stills";
  return (
    <button
      type="button"
      onClick={() => writePref(stills ? null : "stills")}
      className="underline"
      aria-pressed={stills}
    >
      {stills ? "Show 3D scenes" : "Show still images"}
    </button>
  );
}
