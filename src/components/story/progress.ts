"use client";

/**
 * Scroll position → story progress p in [0, 7].
 * p = n when caption block n (0-based) is centred on the reading line, so the
 * story is a pure function of scroll: scrolling up replays it in reverse.
 * The page scrolls normally; nothing here captures the wheel or touch.
 */
type Listener = (p: number) => void;

export const story = {
  p: 0,
  /** Selected stain tile in scene 5, for the HTML label. */
  picked: -1,
  listeners: new Set<Listener>(),
  pickListeners: new Set<() => void>(),
  pick(i: number) {
    story.picked = i;
    story.pickListeners.forEach((f) => f());
  },
};

/** Piecewise-linear progress between neighbouring block centres. */
export function progressFor(section: HTMLElement, stage: HTMLElement | null) {
  const blocks = Array.from(section.querySelectorAll<HTMLElement>("[data-scene-block]"));
  if (!blocks.length) return 0;
  const vh = window.innerHeight;
  let focus = vh * 0.5;
  if (stage) {
    const r = stage.getBoundingClientRect();
    if (r.width > window.innerWidth * 0.7) {
      const bottom = Math.max(r.bottom, 0);
      focus = bottom + (vh - bottom) * 0.5;
    }
  }
  const c = blocks.map((b) => {
    const r = b.getBoundingClientRect();
    return r.top + r.height / 2;
  });
  if (focus <= c[0]) return 0;
  for (let i = 0; i < c.length - 1; i++) {
    if (focus > c[i] && focus <= c[i + 1]) return i + (focus - c[i]) / (c[i + 1] - c[i]);
  }
  return c.length - 1;
}
