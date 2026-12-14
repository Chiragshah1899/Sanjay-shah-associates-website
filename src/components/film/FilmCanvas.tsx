"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";
import { clamp01, lerp, matcapTexture, setOpacity, smooth, weaveTexture, win } from "@/components/story/three/materials";
import { Beam, BG, Dust, Grid, PostFX } from "@/components/story/three/cinema";
import type { PageShared, Progress } from "@/components/pagestory/PageCanvas";
import { SCENES } from "@/components/pagestory/scenes";
import type { FilmStation } from "./types";

THREE.ColorManagement.enabled = false;

/*
 * A film: products stand on a rail that runs into the haze. Scrolling flies
 * the camera from one to the next; each turns as you pass it, plays its own
 * short scene, and fades once the camera is by. Station i sits at p = i.
 */
const GAP = 4.2;
const SCALE = 0.55;
const pos = (i: number) => new THREE.Vector3(i % 2 ? 0.75 : -0.75, 0, -i * GAP);

function Driver({ S, src, onReady }: { S: PageShared; src: Progress; onReady: () => void }) {
  const frames = useRef(0);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    S.t += d;
    S.p += (src.p - S.p) * (1 - Math.exp(-d * 5));
    if (++frames.current === 2) onReady();
  }, -2);
  return null;
}

function Rig({ S, n }: { S: PageShared; n: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  const r = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), want: new THREE.Vector3(), at: new THREE.Vector3(), vx: 0, init: false }), []);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const wide = size.width >= 768 && size.width / size.height > 0.9;
    const p = Math.min(Math.max(S.p, -1), n - 1 + 0.5);
    const i = Math.min(Math.max(Math.floor(p), 0), Math.max(n - 2, 0));
    // Dwell at each product, then glide to the next.
    const t = n > 1 ? win(p - i, 0.28, 0.78) : 0;
    r.at.lerpVectors(pos(i), pos(Math.min(i + 1, n - 1)), t);
    const dist = wide ? 3.7 : 4.3;
    const swoop = Math.sin(Math.PI * t);
    r.want.set(r.at.x + swoop * (i % 2 ? -0.9 : 0.9), r.at.y + 0.22 + swoop * 0.45, r.at.z + dist);
    // Before the first product: an establishing shot, high and back, looking
    // down the rail at the products to come, then a crane down to the first.
    const intro = smooth(Math.min(1, Math.max(0, -p)));
    r.want.z += intro * 2.6;
    r.want.y += intro * 1.5;
    if (intro > 0) r.at.z -= intro * GAP * 0.9;
    // Thinner haze during the establishing shot so the rail reads.
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) fog.density = (S.tier === "phone" ? 0.05 : 0.075) * (1 - 0.5 * intro);
    if (p > n - 1) r.want.z -= (p - (n - 1)) * 1.6;
    r.want.x += Math.sin(S.t * 0.31) * 0.04 + S.pointer.x * 0.1;
    r.want.y += Math.cos(S.t * 0.23) * 0.03 - S.pointer.y * 0.06;
    if (!r.init) {
      r.pos.copy(r.want);
      r.look.copy(r.at);
      r.init = true;
    }
    const prev = r.pos.x;
    r.pos.lerp(r.want, 1 - Math.exp(-d * 5));
    r.look.lerp(r.at, 1 - Math.exp(-d * 6.5));
    r.vx += ((d > 0 ? (r.pos.x - prev) / d : 0) - r.vx) * (1 - Math.exp(-d * 4));
    camera.position.copy(r.pos);
    camera.up.set(THREE.MathUtils.clamp(-r.vx * 0.03, -0.07, 0.07), 1, 0).normalize();
    camera.lookAt(r.look);
    S.focus = r.pos.distanceTo(r.look);
    camera.fov = (wide ? 34 : 44) + swoop * 6;
    // Desktop: products stand right of the captions. Phones: above them.
    const { width: W, height: H } = size;
    if (wide) camera.setViewOffset(W, H, -W * 0.17, 0, W, H);
    else camera.setViewOffset(W, H, 0, H * 0.16, W, H);
    camera.near = 0.05;
    camera.far = 60;
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

function Station({ S, i, st }: { S: PageShared; i: number; st: FilmStation }) {
  const g = useRef<THREE.Group>(null);
  // Each station plays its scene on its own clock and progress.
  const L = useMemo<PageShared>(() => ({ ...S, p: 0, t: 0, look: st.look, dark: true }), [S, st]);
  const clock = useRef({ on: false, t0: 0 });
  useFrame(() => {
    L.light = S.light;
    const d = S.p - i;
    const lp = clamp01((d + 0.6) / 1.2); // 0.5 when the camera arrives
    const [a, b] = st.range ?? [0, 1];
    L.p = lerp(a, b, lp);
    const c = clock.current;
    if (Math.abs(d) < 0.9 && !c.on) {
      c.on = true;
      c.t0 = S.t;
    }
    if (Math.abs(d) > 1.6) c.on = false;
    L.t = c.on ? S.t - c.t0 : 0;
    const grp = g.current!;
    // Fade out once the camera is past; arriving ones come out of the fog.
    setOpacity(grp, d > 0.4 ? 1 - smooth((d - 0.4) / 0.45) : d < -2.6 ? 0 : 1);
    grp.rotation.set(S.pointer.y * 0.05, -d * 0.75 + S.pointer.x * 0.12, 0);
  }, -0.5);
  const Scene = SCENES[st.scene];
  return (
    <group position={pos(i)}>
      <group ref={g} scale={SCALE}>
        <Scene S={L} />
      </group>
    </group>
  );
}

function World({ S, n }: { S: PageShared; n: number }) {
  const scene = useThree((s) => s.scene);
  const light = useLight();
  const fog = useMemo(() => new THREE.FogExp2(BG.d65, S.tier === "phone" ? 0.05 : 0.075), [S.tier]);
  useEffect(() => {
    S.light = light;
    fog.color.set(BG[light]);
    scene.fog = fog;
    scene.background = new THREE.Color(BG[light]);
  }, [light, S, fog, scene]);
  return (
    <>
      <Dust S={S} />
      {n > 6 && (
        <group position={[0, 0, -30]}>
          <Dust S={S} />
        </group>
      )}
      <Grid S={S} />
      {Array.from({ length: n }, (_, i) => (
        <Beam key={i} S={S} at={pos(i)} scene={i} radius={0.95} />
      ))}
    </>
  );
}

export default function FilmCanvas({ stations, tier, src, active, onReady }: { stations: FilmStation[]; tier: "phone" | "desktop"; src: Progress; active: boolean; onReady: () => void }) {
  const S = useMemo<PageShared>(
    () => ({ p: src.p, t: 0, light: "d65", tier, pointer: { x: 0, y: 0 }, weave: weaveTexture(), matte: matcapTexture(false), gloss: matcapTexture(true), dark: true }),
    [tier, src],
  );
  useEffect(() => {
    if (tier === "phone") return;
    const on = (e: PointerEvent) => {
      S.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      S.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, [S, tier]);
  return (
    <Canvas
      linear
      flat
      frameloop={active ? "always" : "never"}
      dpr={tier === "phone" ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0.2, 6], fov: 34 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Driver S={S} src={src} onReady={onReady} />
      <Rig S={S} n={stations.length} />
      <World S={S} n={stations.length} />
      <PostFX S={S} />
      {stations.map((st, i) => (
        <Station key={i} S={S} i={i} st={st} />
      ))}
    </Canvas>
  );
}
