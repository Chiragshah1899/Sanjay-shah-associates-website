"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";
import { matcapTexture, weaveTexture } from "@/components/story/three/materials";
import type { Shared } from "@/components/story/three/StoryCanvas";
import type { StoryId } from "./registry";
import type { ProductLook } from "./store";
import { SCENES } from "./scenes";

THREE.ColorManagement.enabled = false;

/** `dark`: drawn on the film's dark stage rather than on the page. */
export type PageShared = Shared & { look?: ProductLook; dark?: boolean };

/** Scroll progress for one canvas: 0 when its slot comes into view, 1 when it leaves. */
export type Progress = { p: number; subs: Set<() => void> };

/** Seconds of opening animation that run without scrolling. */
const INTRO = 3.5;

function Driver({ S, src, onReady }: { S: PageShared; src: Progress; onReady?: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const frames = useRef(0);
  useEffect(() => {
    const on = () => invalidate();
    src.subs.add(on);
    return () => void src.subs.delete(on);
  }, [invalidate, src]);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    S.t += d;
    // Critically damped follow: scrolling feels weighted, never jumpy.
    S.p += (src.p - S.p) * (1 - Math.exp(-d * 6));
    const moving = Math.abs(src.p - S.p) > 2e-4;
    if (!moving) S.p = src.p;
    // Render on demand: keep drawing only while something is still moving.
    if (moving || S.t < INTRO) invalidate();
    if (++frames.current === 2) onReady?.();
  }, -1);
  return null;
}

/** Scenes are designed in a 2.4 box; fit that box to the slot, with a margin so nothing is cut off. */
function Stage({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.viewport);
  useFrame(() => {
    const { width: W, height: H } = viewport;
    g.current!.scale.setScalar(Math.min(W, H) / 2.8);
  });
  return <group ref={g}>{children}</group>;
}

export default function PageCanvas({ story, tier, look, src, onReady }: { story: StoryId; tier: "phone" | "desktop"; look?: ProductLook; src: Progress; onReady?: () => void }) {
  const S = useMemo<PageShared>(
    () => ({ p: src.p, t: 0, light: "d65", tier, pointer: { x: 0, y: 0 }, weave: weaveTexture(), matte: matcapTexture(false), gloss: matcapTexture(true), look }),
    [tier, look, src],
  );
  const Scene = SCENES[story];
  return (
    <Canvas
      linear
      flat
      frameloop="demand"
      dpr={tier === "phone" ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Driver S={S} src={src} onReady={onReady} />
      <LightWatcher S={S} />
      <Stage>
        <Scene S={S} />
      </Stage>
    </Canvas>
  );
}

/** Light-switch changes redraw the scene. */
function LightWatcher({ S }: { S: PageShared }) {
  const invalidate = useThree((s) => s.invalidate);
  const light = useLight();
  useEffect(() => {
    S.light = light;
    invalidate();
  }, [light, S, invalidate]);
  return null;
}
