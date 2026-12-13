"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";
import { story } from "../progress";
import { matcapTexture, weaveTexture, type Light } from "./materials";
import { MeasureScene, PlateScene, SwatchScene, ThreadScene, TilesScene, WeaveScene } from "./scenes";
import { Beam, BG, CameraRig, Dust, Grid, PLACE, PostFX } from "./cinema";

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
  /** Distance from the camera to what it looks at, for the depth of field. */
  focus?: number;
};

function World({ tier, onReady }: { tier: Shared["tier"]; onReady: () => void }) {
  const light = useLight();
  const S = useMemo<Shared>(() => ({ p: story.p, t: 0, light: "d65", tier, pointer: { x: 0, y: 0 }, weave: weaveTexture(), matte: matcapTexture(false), gloss: matcapTexture(true) }), [tier]);
  const frames = useRef(0);
  const slow = useRef({ n: 0, sum: 0, done: false });
  const scene = useThree((s) => s.scene);
  const setDpr = useThree((s) => s.setDpr);
  // Phones frame from further back (portrait screens), so the haze is thinner.
  const fog = useMemo(() => new THREE.FogExp2(BG.d65, tier === "phone" ? 0.045 : 0.085), [tier]);

  useEffect(() => {
    S.light = light;
    fog.color.set(BG[light]);
    scene.fog = fog;
  }, [light, S, fog, scene]);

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
    // A full-screen canvas is heavy: drop to 1× pixels on slow devices.
    const m = slow.current;
    if (!m.done && frames.current > 30) {
      m.sum += dt;
      if (++m.n === 90) {
        m.done = true;
        if (m.sum / m.n > 1 / 40) setDpr(1);
      }
    }
  }, -1);

  const at = (i: number) => [PLACE[i].x, PLACE[i].y, PLACE[i].z] as [number, number, number];
  return (
    <>
      <CameraRig S={S} />
      <PostFX S={S} />
      <Dust S={S} />
      <Grid S={S} />
      <Beam S={S} at={PLACE[0]} scene={0} radius={1.4} />
      <Beam S={S} at={PLACE[3]} scene={4} radius={1.8} />
      <Beam S={S} at={PLACE[7]} scene={7} radius={1.6} />
      <group position={at(0)}>
        <SwatchScene S={S} />
      </group>
      <group position={at(1)}>
        <ThreadScene S={S} />
      </group>
      <group position={at(2)}>
        <WeaveScene S={S} />
      </group>
      <group position={at(3)}>
        <TilesScene S={S} />
      </group>
      <group position={at(6)}>
        <PlateScene S={S} />
      </group>
      <group position={at(7)}>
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
      dpr={tier === "phone" ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 32 }}
      gl={{ antialias: tier !== "phone", alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
    >
      <World tier={tier} onReady={handleReady} />
    </Canvas>
  );
}
