"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useLight } from "@/lib/stores";

THREE.ColorManagement.enabled = false;

/*
 * The page backdrop: faint outlined swatches and loose threads hanging in
 * depth behind the content. Scrolling moves the camera down through them, so
 * near ones pass quickly and far ones slowly, and each swatch turns as it
 * goes by. It draws only while the page scrolls (frameloop "demand").
 */

const SPAN = 26; // world height of the field before it repeats
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const wrap = (v: number, c: number) => c + ((((v - c + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2;

/** A swatch with pinked (zig-zag) edges, like a cut test fabric. */
function pinked(w: number, h: number, teeth: number) {
  const s = new THREE.Shape();
  const pts: [number, number][] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    for (let i = 0; i < teeth; i++) {
      const a = i / teeth;
      const b = (i + 0.5) / teeth;
      pts.push([x0 + (x1 - x0) * a, y0 + (y1 - y0) * a]);
      pts.push([x0 + (x1 - x0) * b + nx * 0.035, y0 + (y1 - y0) * b + ny * 0.035]);
    }
  };
  edge(-w / 2, -h / 2, w / 2, -h / 2, 0, -1);
  edge(w / 2, -h / 2, w / 2, h / 2, 1, 0);
  edge(w / 2, h / 2, -w / 2, h / 2, 0, 1);
  edge(-w / 2, h / 2, -w / 2, -h / 2, -1, 0);
  s.setFromPoints(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return s;
}

type Item = { x: number; y: number; z: number; rx: number; ry: number; spin: number; stain: [number, number, number] };

function Field({ phone }: { phone: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const light = useLight();
  const n = phone ? 12 : 24;

  const items = useMemo<Item[]>(
    () =>
      Array.from({ length: n }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const z = -16 + hash(i + 3) * 17;
        // Keep the reading column clear: near swatches sit at the edges, only far ones drift behind text.
        const edge = z > -6 ? 0.62 : 0.15;
        return {
          x: side * (edge + hash(i + 11) * (1 - edge)),
          y: (i / n) * SPAN + hash(i + 7) * 1.2,
          z,
          rx: (hash(i + 5) - 0.5) * 0.3,
          ry: (hash(i + 9) - 0.5) * 0.4,
          spin: (hash(i + 13) - 0.5) * 2.4,
          // One even, centred circle: stains are applied uniformly on cloth.
          stain: [0, 0, 0.26 + hash(i + 23) * 0.08],
        };
      }),
    [n],
  );

  const geo = useMemo(() => {
    const shape = pinked(1, 1.25, 9);
    const fill = new THREE.ShapeGeometry(shape);
    const edge = new THREE.BufferGeometry().setFromPoints(shape.getPoints().map((p) => new THREE.Vector3(p.x, p.y, 0)));
    const dot = new THREE.CircleGeometry(1, 28);
    return { fill, edge, dot };
  }, []);
  const mat = useMemo(
    () => ({
      fill: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.03, depthWrite: false, side: THREE.DoubleSide }),
      edge: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false }),
      dot: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }),
      thread: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false }),
    }),
    [],
  );

  // Loose threads that sweep across the field in depth.
  const threads = useMemo(
    () =>
      Array.from({ length: phone ? 3 : 6 }, (_, i) => {
        const y0 = (i / (phone ? 3 : 6)) * SPAN;
        const z = -14 + hash(i + 31) * 10;
        const pts = Array.from({ length: 6 }, (_, k) => new THREE.Vector3(-14 + k * 5.6, y0 + Math.sin(k * 1.3 + i) * 1.4 + (k - 2.5) * (hash(i + 37) - 0.5) * 2, z + Math.cos(k + i) * 2));
        return new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(pts).getPoints(90)), mat.thread);
      }),
    [phone, mat],
  );

  // Draw a frame when the page scrolls, unless a film or the home story covers the screen.
  useEffect(() => {
    const root = document.documentElement;
    const on = () => {
      if (!("overStory" in root.dataset)) invalidate();
    };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, [invalidate]);

  // Colours follow the page's light (D65, A, UV themes).
  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(document.documentElement);
      const bg = new THREE.Color(cs.getPropertyValue("--bg").trim() || "#e3e4e2");
      const ink = new THREE.Color(cs.getPropertyValue("--ink").trim() || "#1a222b");
      const accent = new THREE.Color(cs.getPropertyValue("--accent").trim() || "#253585");
      scene.fog = new THREE.Fog(bg, 9, 27);
      mat.fill.color.copy(ink);
      mat.edge.color.copy(ink);
      mat.dot.color.copy(accent);
      mat.thread.color.copy(accent);
      invalidate();
    };
    read();
    const t = setTimeout(read, 700); // after the theme's colour transition
    return () => clearTimeout(t);
  }, [light, scene, mat, invalidate]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
      threads.forEach((l) => l.geometry.dispose());
    },
    [geo, mat, threads],
  );

  const groups = useRef<(THREE.Group | null)[]>([]);
  const cam = useRef({ y: 0, init: false });

  useFrame((_, dt) => {
    // Half the page's speed at the middle plane; nearer things pass faster.
    const H = size.height || 1;
    const units = (2 * 10 * Math.tan(THREE.MathUtils.degToRad(20))) / H;
    const want = -scrollY * units * 0.5;
    const c = cam.current;
    if (!c.init) {
      c.y = want;
      c.init = true;
    }
    c.y += (want - c.y) * (1 - Math.exp(-Math.min(dt, 0.05) * 8));
    if (Math.abs(want - c.y) > 1e-3) invalidate();
    else c.y = want;
    camera.position.set(0, c.y, 10);
    camera.lookAt(0, c.y, 0);

    const halfW = Math.tan(THREE.MathUtils.degToRad(20)) * (size.width / H);
    items.forEach((it, i) => {
      const g = groups.current[i];
      if (!g) return;
      const y = wrap(it.y, c.y);
      // x is a fraction of the visible half-width at that depth.
      g.position.set(it.x * halfW * (10 - it.z) * 0.95, y, it.z);
      const turn = (y - c.y) * 0.22 * it.spin;
      // Stay close to facing the viewer so the stain reads as a circle, not an oval.
      g.rotation.set(it.rx + turn * 0.15, it.ry + Math.max(-0.35, Math.min(0.35, turn * 0.3)), turn * 0.15);
    });
    threads.forEach((l, i) => {
      const y0 = (i / threads.length) * SPAN;
      l.position.y = wrap(y0, c.y) - y0;
    });
  });

  return (
    <>
      {items.map((it, i) => (
        <group key={i} ref={(g) => void (groups.current[i] = g)} scale={phone ? 0.8 : 1}>
          <mesh geometry={geo.fill} material={mat.fill} />
          <lineLoop geometry={geo.edge} material={mat.edge} />
          <mesh geometry={geo.dot} material={mat.dot} position={[it.stain[0], it.stain[1], 0.002]} scale={it.stain[2]} />
        </group>
      ))}
      {threads.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </>
  );
}

export default function BackdropCanvas({ phone, onReady }: { phone: boolean; onReady: () => void }) {
  return (
    <Canvas
      aria-hidden
      linear
      flat
      frameloop="demand"
      dpr={phone ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0, 10], fov: 40, near: 0.5, far: 40 }}
      gl={{ antialias: !phone, alpha: true, powerPreference: "low-power" }}
      onCreated={() => requestAnimationFrame(onReady)}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Field phone={phone} />
    </Canvas>
  );
}
