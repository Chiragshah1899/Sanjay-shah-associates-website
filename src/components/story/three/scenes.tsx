"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { story } from "../progress";
import { clamp01, fabricMaterial, lerp, LIGHT, plateSoilTexture, setOpacity, smooth, textTexture, labelTexture, win } from "./materials";
import type { Shared } from "./StoryCanvas";
import { TILES } from "./tiles";

/*
 * Story progress p runs 0–7 (scene n is settled at p = n - 1).
 * Transitions sit between whole numbers, so a caption in the middle of the
 * screen always has its scene settled beside it.
 */

type P = { S: Shared };

/** Update the light-dependent uniforms of a fabric shader. */
export function lightFabric(m: THREE.ShaderMaterial, S: Shared) {
  const L = LIGHT[S.light];
  m.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
  (m.uniforms.uLight.value as THREE.Color).setRGB(...L.tint);
  m.uniforms.uTime.value = S.t;
}
/** White textile: tinted by the light source; under UV the optical brightener glows blue. */
export function lightYarn(m: THREE.MeshMatcapMaterial, S: Shared, shade = 1) {
  const [r, g, b] = LIGHT[S.light].textile;
  m.color.setRGB(r * shade, g * shade, b * shade);
}
/** Anything that does not fluoresce (metal, ceramic). */
export function lightSolid(m: THREE.MeshMatcapMaterial, S: Shared, base: [number, number, number] = [1, 1, 1]) {
  const [r, g, b] = LIGHT[S.light].tint;
  m.color.setRGB(r * base[0], g * base[1], b * base[2]);
}

export function yarnMaterial(S: Shared) {
  return new THREE.MeshMatcapMaterial({ matcap: S.matte, side: THREE.DoubleSide });
}

/* ── 01 Swatch ────────────────────────────────────────────────────────── */
export function SwatchScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const drop = useRef<THREE.Mesh>(null);
  const W = 1.35;
  const H = 1.65;
  const mat = useMemo(() => {
    const m = fabricMaterial(S.weave, { stain: "#d69a12", kind: 0, center: [0.5, 0.46], seed: 3 });
    m.uniforms.uSize.value.set(W, H);
    m.uniforms.uDrape.value = 1;
    return m;
  }, [S.weave]);
  const geo = useMemo(() => new THREE.PlaneGeometry(W, H, 24, 30), []);
  const metal = useMemo(() => new THREE.MeshMatcapMaterial({ matcap: S.gloss }), [S.gloss]);
  const dropMat = useMemo(() => new THREE.MeshMatcapMaterial({ matcap: S.gloss, color: "#d69a12" }), [S.gloss]);

  useFrame(() => {
    const { p, t } = S;
    const g = root.current!;
    // The camera dives through the cloth; it clears just before the lens arrives.
    const fade = 1 - win(p, 0.44, 0.6);
    setOpacity(g, fade);
    if (!g.visible) return;
    lightFabric(mat, S);
    lightSolid(metal, S, [0.55, 0.57, 0.56]);
    // Intro: a curry drop falls and soaks out along warp and weft.
    const fall = clamp01((t - 0.35) / 0.7);
    const spread = smooth((t - 1.05) / 2.4);
    mat.uniforms.uAmt.value = Math.max(spread, clamp01(p * 3));
    const d = drop.current!;
    d.visible = fall > 0 && fall < 1 && p < 0.2;
    d.position.set(0, lerp(1.4, -0.06, fall * fall) - 0.82, lerp(0.7, 0.03, fall));
    // Sway: cursor on desktop, idle on phones.
    const sx = S.tier === "phone" ? Math.sin(t * 0.7) * 0.6 : S.pointer.x;
    pivot.current!.rotation.set(-0.06 * S.pointer.y, 0.14 * sx, 0.035 * sx + Math.sin(t * 0.8) * 0.012);
  });

  return (
    <group ref={root}>
      <mesh material={metal} position={[0, 0.98, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 2.7, 12]} />
      </mesh>
      <group ref={pivot} position={[0, 0.9, 0]}>
        <mesh material={metal} position={[0, 0, 0.02]}>
          <boxGeometry args={[0.18, 0.13, 0.05]} />
        </mesh>
        <mesh geometry={geo} material={mat} position={[0, -H / 2 - 0.02, 0]} />
        <mesh ref={drop} material={dropMat}>
          <sphereGeometry args={[0.04, 16, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 02 Thread ────────────────────────────────────────────────────────── */
export function plyYarnGeometries(length: number, segs: number, radial: number) {
  const plies: THREE.TubeGeometry[] = [];
  const turns = length * 2.2;
  for (let k = 0; k < 3; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const a = u * turns * Math.PI * 2 + (k * Math.PI * 2) / 3;
      pts.push(new THREE.Vector3((u - 0.5) * length, Math.cos(a) * 0.045, Math.sin(a) * 0.045));
    }
    plies.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, 0.05, radial, false));
  }
  return plies;
}

export function ThreadScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const yarns = useRef<(THREE.Group | null)[]>([]);
  const plies = useMemo(() => plyYarnGeometries(4.2, S.tier === "phone" ? 140 : 240, S.tier === "phone" ? 6 : 8), [S.tier]);
  const mats = useMemo(() => [0, 1, 2, 3, 4].map(() => yarnMaterial(S)), [S]);
  const BASE = [-0.66, -0.33, 0, 0.33, 0.66];

  useFrame(() => {
    const { p, t } = S;
    const g = root.current!;
    setOpacity(g, win(p, 0.55, 0.9) * (1 - win(p, 1.55, 1.85)));
    if (!g.visible) return;
    const apart = win(p, 0.8, 1.2);
    const join = win(p, 1.3, 1.75);
    yarns.current.forEach((y, i) => {
      if (!y) return;
      lightYarn(mats[i], S);
      y.rotation.x = t * 0.35 + p * 2.4 + i;
      if (i === 2) {
        y.scale.setScalar(1 + apart * 0.9 - join * 0.6);
        y.rotation.z = join * 0.5;
      } else {
        y.position.y = BASE[i] * (1 + apart * 3.5);
        setOpacity(y, (1 - apart) * win(p, 0.55, 0.9) * (1 - win(p, 1.55, 1.85)));
      }
    });
    g.rotation.z = -0.32;
    g.scale.setScalar(1.25 - 0.25 * win(p, 0.6, 1.0));
  });

  return (
    <group ref={root}>
      {BASE.map((y, i) => (
        <group key={i} ref={(el) => void (yarns.current[i] = el)} position={[0, y, 0]}>
          {plies.map((geo, k) => (
            <mesh key={k} geometry={geo} material={mats[i]} />
          ))}
        </group>
      ))}
    </group>
  );
}

/* ── 03 Weave ─────────────────────────────────────────────────────────── */
export function WeaveScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const warpRef = useRef<THREE.InstancedMesh>(null);
  const weftRef = useRef<THREE.InstancedMesh>(null);
  const N = S.tier === "phone" ? 9 : 13; // odd, so crossings land on whole steps
  const s = 0.15;
  const A = 0.034;
  const half = (N / 2 + 0.6) * s;

  const [warpGeo, weftGeo] = useMemo(() => {
    const make = (alongX: boolean) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= N * 12; i++) {
        const u = -half + (i / (N * 12)) * half * 2;
        const z = (alongX ? -1 : 1) * A * Math.cos((Math.PI * u) / s);
        pts.push(alongX ? new THREE.Vector3(u, 0, z) : new THREE.Vector3(0, u, z));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 10, 0.048, S.tier === "phone" ? 5 : 7, false);
    };
    return [make(false), make(true)];
  }, [N, half, S.tier]);
  const warpMat = useMemo(() => yarnMaterial(S), [S]);
  const weftMat = useMemo(() => yarnMaterial(S), [S]);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const { p } = S;
    const g = root.current!;
    setOpacity(g, win(p, 1.45, 1.8) * (1 - win(p, 2.5, 2.85)));
    if (!g.visible) return;
    lightYarn(warpMat, S, 0.94);
    lightYarn(weftMat, S);
    const warp = warpRef.current!;
    const weft = weftRef.current!;
    for (let j = 0; j < N; j++) {
      pos.set((j - (N - 1) / 2) * s, 0, 0);
      sc.set(1, 1, j % 2 ? -1 : 1);
      warp.setMatrixAt(j, m4.compose(pos, q, sc));
    }
    warp.instanceMatrix.needsUpdate = true;
    // Weft goes in one pick at a time as you scroll.
    const picks = clamp01((p - 1.6) / 0.75) * N;
    for (let k = 0; k < N; k++) {
      const y = (k - (N - 1) / 2) * s;
      const f = clamp01(picks - k);
      pos.set((1 - smooth(f)) * 2.6, y, 0);
      sc.set(f > 0 ? 1 : 0, f > 0 ? 1 : 0, k % 2 ? -1 : 1);
      weft.setMatrixAt(k, m4.compose(pos, q, sc));
    }
    weft.instanceMatrix.needsUpdate = true;
    const back = win(p, 2.4, 2.85);
    g.scale.setScalar(lerp(1.35, 1, win(p, 1.4, 1.9)) * (1 - back * 0.5));
    g.rotation.set(-0.6, 0.15, 0.12 + back * 0.3);
  });

  return (
    <group ref={root}>
      <instancedMesh ref={warpRef} args={[warpGeo, warpMat, N]} />
      <instancedMesh ref={weftRef} args={[weftGeo, weftMat, N]} />
    </group>
  );
}

/* ── 04 Dye · 05 Stain · 06 Wash: six tiles ───────────────────────────── */
export const waterVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const waterFrag = /* glsl */ `
  uniform float uTime; uniform float uOpacity; uniform float uUV; varying vec2 vUv;
  void main(){
    float ripple = 0.5 + 0.5 * sin(vUv.y * 40.0 + uTime * 3.0 + sin(vUv.x * 9.0) * 2.0);
    float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.6, vUv.x);
    vec3 c = mix(vec3(0.56, 0.71, 0.85), vec3(0.75, 0.86, 0.95), ripple);
    if (uUV > 0.5) c = vec3(0.35, 0.4, 0.85);
    gl_FragColor = vec4(c, (0.28 + 0.14 * ripple) * edge * uOpacity);
  }`;

export function TilesScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Mesh | null)[]>([]);
  const water = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 1, 1), []);
  const mats = useMemo(
    () =>
      TILES.map((d, k) =>
        fabricMaterial(S.weave, {
          base: "#f7f7f3",
          stain: d.stain,
          kind: d.kind,
          resist: d.resist,
          seed: k * 7.3,
          center: [0.5, 0.5],
          fibre: d.fibre,
          affinity: d.affinity,
          label: labelTexture(d.band),
        }),
      ),
    [S.weave],
  );
  const waterMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: waterVert, fragmentShader: waterFrag, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uUV: { value: 0 } } }),
    [],
  );
  // A splash ring as each stain lands, and foam riding the wash.
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const ringMats = useMemo(() => TILES.map((d) => new THREE.MeshBasicMaterial({ color: d.stain, transparent: true, depthWrite: false })), []);
  const foam = useMemo(() => {
    const n = 140;
    const h = (x: number) => {
      const v = Math.sin(x * 127.1) * 43758.5453;
      return v - Math.floor(v);
    };
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) seed.set([h(i + 0.1), h(i + 7.7), h(i + 3.3)], i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({ color: "#ffffff", size: 0.035, transparent: true, depthWrite: false, opacity: 0 });
    return { n, seed, geo, mat };
  }, []);
  const BW = 0.95;
  const BH = 0.31;
  const G = 0.62;
  const GAP = 0.11;

  useFrame(() => {
    const { p } = S;
    const g = root.current!;
    const enter = win(p, 2.45, 2.8);
    const exit = win(p, 5.3, 5.7);
    setOpacity(g, enter * (1 - exit));
    if (!g.visible) return;
    g.position.y = (1 - enter) * -0.4 - exit * 1.1;
    const dye = win(p, 2.7, 3.2) * 1.03;
    const M = win(p, 3.3, 3.75);
    const sheetX = lerp(-2.3, 2.3, clamp01((p - 4.35) / 0.7));
    TILES.forEach((d, k) => {
      const t = tiles.current[k];
      if (!t) return;
      const m = mats[k];
      lightFabric(m, S);
      const bandY = (2.5 - k) * BH;
      const c = k % 3;
      const r = Math.floor(k / 3);
      const gx = (c - 1) * (G + GAP);
      const gy = (0.5 - r) * (G + GAP);
      t.position.set(lerp(0, gx, M), lerp(bandY, gy, M), Math.sin(M * Math.PI) * 0.18);
      const sx = lerp(BW, G, M);
      const sy = lerp(BH, G, M);
      t.scale.set(sx, sy, 1);
      m.uniforms.uSize.value.set(sx, sy);
      m.uniforms.uBand.value = 1 - win(p, 3.35, 3.6);
      m.uniforms.uPink.value = M > 0.5 ? 1 : 0;
      m.uniforms.uDye.value = dye;
      m.uniforms.uBandY.value.set((5 - k) / 6, (6 - k) / 6);
      m.uniforms.uAmt.value = win(p, 3.45 + k * 0.04, 3.88 + k * 0.04);
      const ring = rings.current[k];
      if (ring) {
        const a = clamp01((p - 3.45 - k * 0.04) / 0.3);
        ring.visible = a > 0 && a < 1;
        ring.position.set(gx, gy, 0.03);
        ring.scale.setScalar(0.06 + smooth(a) * 0.42);
        ringMats[k].color.set(S.light === "uv" ? "#b9b2ff" : d.stain);
        ringMats[k].opacity = (1 - a) * 0.75 * enter;
      }
      m.uniforms.uWash.value = clamp01((sheetX - gx + 0.35) / 0.7);
    });
    const w = water.current!;
    w.position.set(sheetX, 0, 0.12);
    waterMat.uniforms.uTime.value = S.t;
    waterMat.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
    const wv = p > 4.3 && p < 5.1 ? 1 : 0;
    waterMat.uniforms.uOpacity.value = wv * enter * (1 - exit);
    w.visible = wv > 0;
    const pos = foam.geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < foam.n; i++) {
      const [a, b, c] = [foam.seed[i * 3], foam.seed[i * 3 + 1], foam.seed[i * 3 + 2]];
      const x = sheetX + (a - 0.5) * 0.7 * (0.6 + 0.4 * Math.sin(S.t * 1.3 + c * 9));
      const y = ((b + S.t * 0.08 * (0.5 + c)) % 1) * 1.75 - 0.875;
      pos.setXYZ(i, x, y, 0.16 + c * 0.06);
    }
    pos.needsUpdate = true;
    foam.mat.opacity = wv * enter * (1 - exit) * 0.85;
    foam.mat.color.set(S.light === "uv" ? "#d9d4ff" : "#ffffff");
  });

  const pick = (k: number) => (e: ThreeEvent<MouseEvent>) => {
    if (Math.abs(S.p - 4) > 0.5) return;
    e.stopPropagation();
    story.pick(story.picked === k ? -1 : k);
  };

  return (
    <group ref={root}>
      {TILES.map((d, k) => (
        <mesh
          key={d.band}
          ref={(el) => void (tiles.current[k] = el)}
          geometry={geo}
          material={mats[k]}
          onClick={pick(k)}
          onPointerOver={() => Math.abs(S.p - 4) < 0.5 && (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        />
      ))}
      <mesh ref={water} material={waterMat}>
        <planeGeometry args={[0.9, 1.75]} />
      </mesh>
      <points geometry={foam.geo} material={foam.mat} />
      {TILES.map((d, k) => (
        <mesh key={d.band} ref={(el) => void (rings.current[k] = el)} material={ringMats[k]} visible={false}>
          <ringGeometry args={[0.9, 1, 48]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 07 Plate ─────────────────────────────────────────────────────────── */
const soilVert = waterVert;
export const soilFrag = /* glsl */ `
  uniform sampler2D uMap; uniform float uClean; uniform float uOpacity; uniform float uUV; uniform vec3 uLight; varying vec2 vUv;
  void main(){
    vec4 c = texture2D(uMap, vUv);
    float front = uClean * 0.56;
    float cleaned = (1.0 - smoothstep(front - 0.06, front, vUv.x)) * (1.0 - smoothstep(0.47, 0.53, vUv.x));
    vec3 col = uUV > 0.5 ? c.rgb * vec3(0.3, 0.27, 0.45) : c.rgb * uLight;
    gl_FragColor = vec4(col, c.a * (1.0 - cleaned * 0.96) * uOpacity);
  }`;

export function PlateScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const plate = useRef<THREE.Group>(null);
  const jets = useRef<THREE.Points>(null);
  const plateGeo = useMemo(() => {
    const prof = [
      [0.001, 0],
      [0.6, 0],
      [0.68, 0.018],
      [0.86, 0.08],
      [0.98, 0.105],
      [1.0, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(prof, 72);
    g.computeVertexNormals();
    return g;
  }, []);
  const ceramic = useMemo(() => new THREE.MeshMatcapMaterial({ matcap: S.gloss, side: THREE.DoubleSide }), [S.gloss]);
  const soilMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: soilVert,
        fragmentShader: soilFrag,
        transparent: true,
        depthWrite: false,
        uniforms: { uMap: { value: plateSoilTexture() }, uClean: { value: 0 }, uOpacity: { value: 1 }, uUV: { value: 0 }, uLight: { value: new THREE.Color(1, 1, 1) } },
      }),
    [],
  );
  const COUNT = S.tier === "phone" ? 70 : 140;
  const jetGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return g;
  }, [COUNT]);
  const seeds = useMemo(() => Array.from({ length: COUNT }, (_, i) => [((i * 37) % 100) / 100, ((i * 61) % 100) / 100]), [COUNT]);
  const jetMat = useMemo(() => new THREE.PointsMaterial({ color: "#9cc7e8", size: 0.03, transparent: true, depthWrite: false }), []);

  useFrame(() => {
    const { p, t } = S;
    const g = root.current!;
    const enter = win(p, 5.35, 5.85);
    const exit = win(p, 6.3, 6.7);
    setOpacity(g, enter * (1 - exit));
    if (!g.visible) return;
    lightSolid(ceramic, S);
    soilMat.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
    (soilMat.uniforms.uLight.value as THREE.Color).setRGB(...LIGHT[S.light].tint);
    const clean = win(p, 5.65, 6.05);
    soilMat.uniforms.uClean.value = clean;
    const pl = plate.current!;
    pl.position.y = (1 - enter) * -1.3 + exit * 0.5;
    pl.rotation.set(lerp(1.05, Math.PI / 2, exit), (1 - enter) * -2.4, 0);
    // Spray jets on the left half while it is being cleaned.
    const active = Math.sin(clean * Math.PI);
    const arr = jetGeo.attributes.position.array as Float32Array;
    seeds.forEach(([a, b], i) => {
      const ph = (t * 1.6 + a) % 1;
      const tx = -0.85 + b * 0.8;
      arr[i * 3] = lerp(tx - 0.1, tx, ph);
      arr[i * 3 + 1] = lerp(-1.25, -0.25 + a * 0.6, ph);
      arr[i * 3 + 2] = lerp(0.7, 0.25, ph);
    });
    jetGeo.attributes.position.needsUpdate = true;
    jets.current!.visible = active > 0.02;
    jetMat.opacity = active * 0.85;
  });

  return (
    <group ref={root}>
      <group ref={plate} scale={0.95}>
        <mesh geometry={plateGeo} material={ceramic} />
        <mesh material={soilMat} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6, 64]} />
        </mesh>
      </group>
      <points ref={jets} geometry={jetGeo} material={jetMat} />
    </group>
  );
}

/* ── 08 Measure (illustration) ────────────────────────────────────────── */
function curvePoints(f: (nm: number) => number, w: number, h: number) {
  const pts: THREE.Vector3[] = [];
  for (let nm = 400; nm <= 700; nm += 5) pts.push(new THREE.Vector3(((nm - 400) / 300) * w, f(nm) * h, 0));
  return new THREE.CatmullRomCurve3(pts);
}
const before = (nm: number) => 0.22 + 0.5 * smooth((nm - 430) / 130);
const after = (nm: number) => 0.55 + 0.32 * smooth((nm - 430) / 110);

/** Text anchored at its left edge, h world units tall. */
function Label({ text, position, h = 0.075, color }: { text: string; position: [number, number, number]; h?: number; color?: string }) {
  const { mat, w } = useMemo(() => {
    const { tex, aspect } = textTexture(text, color);
    return { mat: new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), w: h * aspect };
  }, [text, color, h]);
  return (
    <mesh material={mat} position={[position[0] + w / 2, position[1], position[2]]}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
}

export function MeasureScene({ S }: P) {
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const W = 1.1;
  const H = 0.82;
  const swatchMat = useMemo(() => {
    const m = fabricMaterial(S.weave, { stain: "#d69a12", kind: 0, resist: 0.55, center: [0.5, 0.5], seed: 11 });
    m.uniforms.uSize.value.set(0.78, 0.78);
    m.uniforms.uAmt.value = 1;
    return m;
  }, [S.weave]);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#b3c0ff", transparent: true }), []);
  const axisMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#56636f", transparent: true }), []);
  const [beforeGeo, afterGeo] = useMemo(
    () => [new THREE.TubeGeometry(curvePoints(before, W, H), 120, 0.011, 6, false), new THREE.TubeGeometry(curvePoints(after, W, H), 120, 0.013, 6, false)],
    [],
  );
  const beforeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#8a96a2", transparent: true }), []);
  const afterMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#b3c0ff", transparent: true }), []);

  useFrame(() => {
    const { p } = S;
    const g = root.current!;
    const enter = win(p, 6.35, 6.75);
    setOpacity(g, enter);
    if (!g.visible) return;
    lightFabric(swatchMat, S);
    const uv = S.light === "uv";
    ringMat.color.set(uv ? "#d4dbff" : "#c9d3ff");
    afterMat.color.set(uv ? "#c9d3ff" : "#b3c0ff");
    // Ring of light passes down over the swatch.
    const pass = clamp01((p - 6.5) / 0.45);
    ring.current!.position.y = lerp(0.75, -0.75, pass);
    ring.current!.visible = pass > 0 && pass < 1;
    swatchMat.uniforms.uWash.value = win(p, 6.75, 6.95);
    const total = (geo: THREE.TubeGeometry) => geo.index!.count;
    beforeGeo.setDrawRange(0, Math.floor((clamp01((p - 6.45) / 0.3) * total(beforeGeo)) / 6) * 6);
    afterGeo.setDrawRange(0, Math.floor((clamp01((p - 6.75) / 0.22) * total(afterGeo)) / 6) * 6);
    g.position.y = (1 - enter) * 0.5;
  });

  return (
    <group ref={root}>
      <group position={[-0.84, 0, 0]}>
        <mesh material={swatchMat} scale={[0.78, 0.78, 1]}>
          <planeGeometry args={[1, 1]} />
        </mesh>
        <mesh ref={ring} material={ringMat} rotation={[1.25, 0, 0]}>
          <torusGeometry args={[0.55, 0.012, 8, 96]} />
        </mesh>
      </group>
      <group position={[-0.24, -0.42, 0]}>
        <mesh material={axisMat} position={[W / 2, 0, 0]}>
          <boxGeometry args={[W, 0.008, 0.004]} />
        </mesh>
        <mesh material={axisMat} position={[0, H / 2, 0]}>
          <boxGeometry args={[0.008, H, 0.004]} />
        </mesh>
        <mesh geometry={beforeGeo} material={beforeMat} />
        <mesh geometry={afterGeo} material={afterMat} />
        <Label color="#a3adb8" text="400" position={[-0.04, -0.07, 0]} />
        <Label color="#a3adb8" text="700 nm" position={[W - 0.2, -0.07, 0]} />
        <Label color="#a3adb8" text="reflectance" position={[-0.02, H + 0.08, 0]} />
        <Label color="#a3adb8" text="before" position={[W + 0.04, before(700) * H - 0.02, 0]} />
        <Label text="after" position={[W + 0.04, after(700) * H + 0.04, 0]} color="#b3c0ff" />
      </group>
    </group>
  );
}
