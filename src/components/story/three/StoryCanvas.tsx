"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";
import { story } from "../progress";
import { matcapTexture, weaveTexture, type Light } from "./materials";
import { MeasureScene, PlateScene, SwatchScene, ThreadScene, TilesScene, WeaveScene } from "./scenes";

/* Colours are authored as sRGB hex and written straight out. */
THREE.ColorManagement.enabled = false;

export type Shared = {
  /** Smoothed story progress, 0–7. */
  p: number;
  /** Seconds since the scene started. */
  t: number;
  light: Light;
  tier: "phone" | "desktop";
  pointer: { x: number; y: number };
  weave: THREE.Texture;
  matte: THREE.Texture;
  gloss: THREE.Texture;
};

function World({ tier, onReady }: { tier: Shared["tier"]; onReady: () => void }) {
  const light = useLight();
  const S = useMemo<Shared>(() => ({ p: story.p, t: 0, light: "d65", tier, pointer: { x: 0, y: 0 }, weave: weaveTexture(), matte: matcapTexture(false), gloss: matcapTexture(true) }), [tier]);
  const frames = useRef(0);
  const viewport = useThree((s) => s.viewport);

  useEffect(() => {
    S.light = light;
  }, [light, S]);

  // Desktop: the swatch follows the cursor a little. Phones get an idle sway.
  useEffect(() => {
    if (tier === "phone") return;
    const on = (e: PointerEvent) => {
      S.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      S.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, [tier, S]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    S.t += d;
    S.p += (story.p - S.p) * (1 - Math.exp(-d * 9));
    if (Math.abs(story.p - S.p) < 1e-4) S.p = story.p;
    if (++frames.current === 3) onReady();
  }, -1);

  // Every scene is designed inside a 2.7 × 2.7 box; fit it to the stage.
  const fit = Math.min(viewport.width, viewport.height) / 2.7;

  return (
    <>
      <group scale={fit}>
        <SwatchScene S={S} />
        <ThreadScene S={S} />
        <WeaveScene S={S} />
        <TilesScene S={S} />
        <PlateScene S={S} />
        <MeasureScene S={S} />
      </group>
    </>
  );
}

export default function StoryCanvas({ onReady, active, tier }: { onReady: () => void; active: boolean; tier: Shared["tier"] }) {
  // Keep rendering until the first frames are drawn, even while off screen.
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => {
    setReady(true);
    onReady();
  }, [onReady]);
  return (
    <Canvas
      aria-hidden
      linear
      flat
      frameloop={active || !ready ? "always" : "never"}
      dpr={tier === "phone" ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: tier !== "phone", alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
    >
      <World tier={tier} onReady={handleReady} />
    </Canvas>
  );
}
