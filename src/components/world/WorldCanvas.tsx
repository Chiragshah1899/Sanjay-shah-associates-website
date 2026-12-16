"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";
import { clamp01, lerp, matcapTexture, setOpacity, smooth, weaveTexture, win } from "@/components/story/three/materials";
import type { PageShared } from "@/components/pagestory/types";
import { SCENES } from "@/components/pagestory/scenes";
import type { FilmStation } from "@/components/film/types";
import type { WorldProgress } from "./PageWorld";

THREE.ColorManagement.enabled = false;

/*
 * One world per page. Its scenes stand along a rail that runs back into the
 * cabinet haze, in the page's own colour, so they seem to come out of the
 * page. Chapter i's scene stands at station i; scrolling flies the camera
 * from one to the next. Each scene turns as the camera passes, plays its own
 * part of its animation, and dissolves into the haze once the camera is by.
 */
const GAP = 4.4;
const pos = (i: number) => new THREE.Vector3(i % 2 ? 0.8 : -0.8, 0, -i * GAP);

/** Page background per light source (globals.css --bg). */
/** How clear the air is: the haze thickens while the page shows content between chapters. */
type Haze = { clear: number; zoom: number };

const PAGE: Record<PageShared["light"], string> = { d65: "#e3e4e2", a: "#e9e0cf", uv: "#16142a" };

function Driver({ S, H, src, onReady }: { S: PageShared; H: Haze; src: WorldProgress; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const r = useRef({ frames: 0, lastMove: 0 });
  useEffect(() => {
    const on = () => invalidate();
    src.subs.add(on);
    return () => void src.subs.delete(on);
  }, [invalidate, src]);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    S.t += d;
    S.p += (src.p - S.p) * (1 - Math.exp(-d * 4.5));
    H.clear += (src.clear - H.clear) * (1 - Math.exp(-d * 3));
    const moving = Math.abs(src.p - S.p) > 2e-4 || Math.abs(src.clear - H.clear) > 2e-3;
    if (moving) r.current.lastMove = S.t;
    else S.p = src.p;
    // Draw only while something moves: scrolling, then a few seconds for each scene's own motion to settle.
    if (moving || S.t - r.current.lastMove < 5 || S.t < 5) invalidate();
    if (++r.current.frames === 2) onReady();
  }, -2);
  return null;
}

function Rig({ S, H, n, src }: { S: PageShared; H: Haze; n: number; src: WorldProgress }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const r = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), want: new THREE.Vector3(), at: new THREE.Vector3(), init: false, x: 0.7, fit: 0.85 }), []);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const wide = size.width >= 768 && size.width / size.height > 0.9;
    const p = Math.min(Math.max(S.p, -1), n - 1 + 0.5);
    const i = Math.min(Math.max(Math.floor(p), 0), Math.max(n - 2, 0));
    // Dwell at each scene while its chapter is read, then travel to the next.
    const t = n > 1 ? win(p - i, 0.3, 0.8) : 0;
    r.at.lerpVectors(pos(i), pos(Math.min(i + 1, n - 1)), t);
    const swoop = Math.sin(Math.PI * t);
    // Frame the scene in the space its chapter leaves for it.
    const fa = src.frame[i] ?? { x: 0.7, fit: 0.85 };
    const fb = src.frame[Math.min(i + 1, n - 1)] ?? fa;
    const wantX = lerp(fa.x, fb.x, t);
    const wantFit = lerp(fa.fit, fb.fit, t);
    r.x += (wantX - r.x) * (1 - Math.exp(-d * 5));
    r.fit += (wantFit - r.fit) * (1 - Math.exp(-d * 5));
    H.zoom = 0.85 / r.fit;
    const dist = (wide ? 3.5 : 4.2) * H.zoom;
    // Each journey arcs out to one side and rises a little, like a crane move.
    r.want.set(r.at.x + swoop * (i % 2 ? -1.1 : 1.1), r.at.y + 0.2 + swoop * 0.55, r.at.z + dist);
    // Before the first chapter: high and back, looking down the rail.
    const intro = smooth(clamp01(-p));
    r.want.z += intro * 2.4;
    r.want.y += intro * 1.3;
    // After the last: drift back and let the world fade into the haze.
    if (p > n - 1) r.want.z += (p - (n - 1)) * 2.2;
    r.want.x += Math.sin(S.t * 0.31) * 0.035 + S.pointer.x * 0.12;
    r.want.y += Math.cos(S.t * 0.23) * 0.025 - S.pointer.y * 0.07;
    if (!r.init) {
      r.pos.copy(r.want);
      r.look.copy(r.at);
      r.init = true;
    }
    r.pos.lerp(r.want, 1 - Math.exp(-d * 5));
    r.look.lerp(r.at, 1 - Math.exp(-d * 6));
    camera.position.copy(r.pos);
    camera.lookAt(r.look);
    camera.fov = (wide ? 34 : 46) + swoop * 7;
    // Desktop: the scene stands right of the text column. Phones: above the text.
    const { width: W, height: VH } = size;
    if (wide) camera.setViewOffset(W, VH, -W * (r.x - 0.5), 0, W, VH);
    else camera.setViewOffset(W, VH, 0, VH * 0.2, W, VH);
    camera.near = 0.05;
    camera.far = 70;
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

function Station({ S, i, st }: { S: PageShared; i: number; st: FilmStation }) {
  const g = useRef<THREE.Group>(null);
  const L = useMemo<PageShared>(() => ({ ...S, p: 0, t: 0, look: st.look, dark: false }), [S, st]);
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
    // A scene materialises as its chapter comes up and dissolves once the camera is by.
    grp.visible = d > -1.45 && d < 1.1;
    if (!grp.visible) return;
    setOpacity(grp, d > 0.45 ? 1 - smooth((d - 0.45) / 0.6) : smooth((d + 1.45) / 0.85));
    grp.rotation.set(S.pointer.y * 0.05, -d * 0.7 + S.pointer.x * 0.12, 0);
  }, -0.5);
  const Scene = SCENES[st.scene];
  return (
    <group position={pos(i)}>
      <group ref={g} scale={0.62}>
        <Scene S={L} />
      </group>
    </group>
  );
}

/** The rail the scenes stand along: two hairlines and sleepers, fading into the haze. */
function Rail({ n, light }: { n: number; light: PageShared["light"] }) {
  const len = (n + 2) * GAP;
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (const x of [-0.06, 0.06]) pts.push(x, 0, GAP * 1.5, x, 0, -len);
    for (let z = GAP * 1.5; z > -len; z -= 0.55) pts.push(-0.22, 0, z, 0.22, 0, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [len]);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 }), []);
  useEffect(() => void mat.color.setHex(light === "uv" ? 0x6e68a8 : 0x8d9399, THREE.LinearSRGBColorSpace), [light, mat]);
  return <lineSegments geometry={geo} material={mat} position={[0, -1.05, 0]} />;
}

function World({ S, H, n }: { S: PageShared; H: Haze; n: number }) {
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const light = useLight();
  const fog = useMemo(() => new THREE.FogExp2(PAGE.d65, 0.07), []);
  useFrame(() => {
    // Thinner haze when the camera stands back to frame a small scene, so it stays as clear.
    fog.density = lerp(0.5, 0.07, H.clear) / H.zoom;
  });
  useEffect(() => {
    S.light = light;
    // The canvas is transparent, so the page's own colour is the sky; the haze takes the
    // same colour, set as is (no colour-space conversion) so the two match exactly.
    fog.color.setHex(parseInt(PAGE[light].slice(1), 16), THREE.LinearSRGBColorSpace);
    scene.fog = fog;
    scene.background = null;
    invalidate();
  }, [light, S, fog, scene, invalidate]);
  return <Rail n={n} light={light} />;
}

export default function WorldCanvas({ stations, tier, src, onReady }: { stations: FilmStation[]; tier: "phone" | "desktop"; src: WorldProgress; onReady: () => void }) {
  const S = useMemo<PageShared>(
    () => ({ p: src.p, t: 0, light: "d65", tier, pointer: { x: 0, y: 0 }, weave: weaveTexture(), matte: matcapTexture(false), gloss: matcapTexture(true) }),
    [tier, src],
  );
  const H = useMemo<Haze>(() => ({ clear: src.clear, zoom: 1 }), [src]);
  useEffect(() => {
    if (tier === "phone") return;
    const on = (e: PointerEvent) => {
      S.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      S.pointer.y = (e.clientY / innerHeight) * 2 - 1;
      src.subs.forEach((f) => f());
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, [S, tier, src]);
  return (
    <Canvas
      linear
      flat
      frameloop="demand"
      dpr={tier === "phone" ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0.2, 6], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Driver S={S} H={H} src={src} onReady={onReady} />
      <Rig S={S} H={H} n={stations.length} src={src} />
      <World S={S} H={H} n={stations.length} />
      {stations.map((st, i) => (
        <Station key={i} S={S} i={i} st={st} />
      ))}
    </Canvas>
  );
}
