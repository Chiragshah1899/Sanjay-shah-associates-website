"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  clamp01,
  fabricMaterial,
  labelTexture,
  lerp,
  LIGHT,
  plateSoilTexture,
  setOpacity,
  smooth,
  textTexture,
  win,
} from "@/components/story/three/materials";
import {
  lightFabric,
  lightSolid,
  lightYarn,
  soilFrag,
  waterFrag,
  waterVert,
  yarnMaterial,
} from "@/components/story/three/scenes";
import { TILES } from "@/components/story/three/tiles";
import type { PageShared } from "./PageCanvas";
import type { StoryId } from "./registry";

/*
 * Every scene is designed inside a 2.4 × 2.4 box centred on the origin and
 * reads S.p (0 = top of the page, 1 = bottom). Scrolling up plays it back.
 */
type P = { S: PageShared };
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* ── Shared parts ─────────────────────────────────────────────────────── */

let shadowTex: THREE.Texture | null = null;
function softShadow() {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.filter = "blur(14px)";
  g.fillStyle = "#000";
  g.fillRect(28, 28, 72, 72);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

/** Soft cabinet shadow behind a flat object; hidden under UV, where nothing casts one. */
function Shadow({
  S,
  w,
  h,
  off = [0.06, -0.08],
}: {
  S: PageShared;
  w: number;
  h: number;
  off?: [number, number];
}) {
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: softShadow(),
      transparent: true,
      depthWrite: false,
      opacity: 0.32,
    });
    m.userData.baseOpacity = 0.32;
    m.userData.alwaysTransparent = true;
    return m;
  }, []);
  useFrame(() => {
    mat.color.set(S.light === "uv" || S.dark ? "#000000" : "#2a2f36");
  });
  return (
    <mesh material={mat} position={[off[0], off[1], -0.06]} renderOrder={-1}>
      <planeGeometry args={[w * 1.8, h * 1.8]} />
    </mesh>
  );
}

type FabOpts = Parameters<typeof fabricMaterial>[1];
/** A pinked fabric swatch whose shader uniforms are driven by `drive` each frame. */
function Tile({
  S,
  w,
  h,
  o,
  drive,
  shadow = true,
  ...rest
}: {
  S: PageShared;
  w: number;
  h: number;
  o?: FabOpts;
  drive?: (m: THREE.ShaderMaterial, S: PageShared) => void;
  shadow?: boolean;
} & React.ComponentProps<"group">) {
  const mat = useMemo(() => {
    const m = fabricMaterial(S.weave, o);
    m.uniforms.uSize.value.set(w, h);
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S.weave]);
  useFrame(() => {
    lightFabric(mat, S);
    drive?.(mat, S);
  });
  return (
    <group {...rest}>
      {shadow && <Shadow S={S} w={w} h={h} />}
      <mesh material={mat}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/** Lab text (years, grades), anchored at its centre. */
function Text({
  S,
  text,
  h = 0.11,
  color = "#47515b",
  uvColor = "#bab5da",
  ...rest
}: {
  S: PageShared;
  text: string;
  h?: number;
  color?: string;
  uvColor?: string;
} & React.ComponentProps<"group">) {
  const { mat, w } = useMemo(() => {
    const { tex, aspect } = textTexture(text, "#ffffff");
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    mat.userData.alwaysTransparent = true;
    return { mat, w: h * aspect };
  }, [text, h]);
  useFrame(() =>
    mat.color.set(S.light === "uv" ? uvColor : S.dark ? "#c9d0d8" : color),
  );
  return (
    <group {...rest}>
      <mesh material={mat}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/** Metal clip and rail, as in the viewing cabinet. */
function Clip({ S, width = 1.8 }: { S: PageShared; width?: number }) {
  const metal = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.gloss }),
    [S.gloss],
  );
  useFrame(() => lightSolid(metal, S, [0.6, 0.62, 0.61]));
  return (
    <group>
      <mesh
        material={metal}
        rotation={[0, 0, Math.PI / 2]}
        position={[0, 0.06, -0.02]}
      >
        <cylinderGeometry args={[0.018, 0.018, width, 12]} />
      </mesh>
      <mesh material={metal} position={[0, 0, 0.02]}>
        <boxGeometry args={[0.14, 0.1, 0.04]} />
      </mesh>
    </group>
  );
}

/* Six multifibre bands, top to bottom: acetate, cotton, polyamide, polyester, acrylic, wool. */
function Multifibre({
  S,
  w = 0.8,
  bandH = 0.26,
  dye,
}: {
  S: PageShared;
  w?: number;
  bandH?: number;
  dye: (S: PageShared) => number;
}) {
  return (
    <group>
      <Shadow S={S} w={w} h={bandH * 6} />
      {TILES.map((d, k) => (
        <Tile
          key={d.band}
          S={S}
          w={w}
          h={bandH}
          shadow={false}
          position={[0, (2.5 - k) * bandH, 0]}
          o={{
            fibre: d.fibre,
            affinity: d.affinity,
            label: labelTexture(d.band),
          }}
          drive={(m) => {
            m.uniforms.uBand.value = 1;
            m.uniforms.uPink.value = 0;
            m.uniforms.uDye.value = dye(S);
            m.uniforms.uBandY.value.set((5 - k) / 6, (6 - k) / 6);
          }}
        />
      ))}
    </group>
  );
}

function usePlate(S: PageShared) {
  return useMemo(() => {
    const prof = [
      [0.001, 0],
      [0.6, 0],
      [0.68, 0.018],
      [0.86, 0.08],
      [0.98, 0.105],
      [1.0, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(prof, 64);
    geo.computeVertexNormals();
    const ceramic = new THREE.MeshMatcapMaterial({
      matcap: S.gloss,
      side: THREE.DoubleSide,
    });
    const soil = new THREE.ShaderMaterial({
      vertexShader: waterVert,
      fragmentShader: soilFrag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: plateSoilTexture() },
        uClean: { value: 0 },
        uOpacity: { value: 1 },
        uUV: { value: 0 },
        uLight: { value: new THREE.Color(1, 1, 1) },
      },
    });
    return { geo, ceramic, soil };
  }, [S.gloss]);
}

/* ── Catalogue: a sample book fans open ───────────────────────────────── */
const BOOK = [
  { base: "#f7f7f3", stain: "#000000", amt: 0, kind: 0 }, // white cotton, ready for dyeing
  { base: "#2f3b86", stain: "#000000", amt: 0, kind: 0 }, // dyed fabric
  { base: "#f7f7f3", stain: "#d69a12", amt: 1, kind: 0 }, // TFI-22 curry
  { base: "#f7f7f3", stain: "#a4472a", amt: 1, kind: 2 }, // red soil
  { base: "#f4f2ec", stain: "#8a5a2b", amt: 1, kind: 1 }, // tea
];
function Catalogue({ S }: P) {
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const ring = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.gloss }),
    [S.gloss],
  );
  useFrame(() => {
    lightSolid(ring, S, [0.62, 0.64, 0.63]);
    const open = smooth(clamp01(S.t / 1.6)) * 0.55 + win(S.p, 0, 0.18) * 0.45;
    const turn = S.p * 1.1;
    leaves.current.forEach((g, i) => {
      if (!g) return;
      const a = -(i * 0.24 * open) + turn * open - 0.15;
      g.rotation.set(0, -0.25 + i * 0.03, a);
      g.position.z = i * 0.03;
    });
  });
  return (
    <group position={[0.25, 0.1, 0]}>
      <mesh
        material={ring}
        position={[-0.95, 1.0, 0.1]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.09, 0.018, 10, 32]} />
      </mesh>
      {BOOK.map((b, i) => (
        <group
          key={i}
          ref={(el) => void (leaves.current[i] = el)}
          position={[-0.95, 1.0, 0]}
        >
          <Tile
            S={S}
            w={1.25}
            h={1.6}
            position={[0.62, -0.82, 0]}
            o={{ base: b.base, stain: b.stain, kind: b.kind, seed: i * 3.1 }}
            drive={(m) => void (m.uniforms.uAmt.value = b.amt)}
          />
        </group>
      ))}
    </group>
  );
}

/* ── Test fabrics and yarns: a cone unwinds and the yarn weaves ───────── */
function woundTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 64, 256);
  g.strokeStyle = "rgba(0,0,0,0.14)";
  for (let y = -64; y < 320; y += 5) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(64, y + 18);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function Yarn({ S, macro = false }: P & { macro?: boolean }) {
  const cone = useRef<THREE.Group>(null);
  const picksRef = useRef<THREE.InstancedMesh>(null);
  const {
    coneGeo,
    coneMat,
    coreMat,
    thread,
    warpGeo,
    weftGeo,
    warpMat,
    weftMat,
  } = useMemo(() => {
    const prof = [
      [0.12, -0.7],
      [0.56, -0.66],
      [0.5, 0.2],
      [0.3, 0.62],
      [0.12, 0.66],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const coneGeo = new THREE.LatheGeometry(prof, 48);
    const coneMat = new THREE.MeshMatcapMaterial({
      matcap: S.matte,
      map: woundTexture(),
    });
    const coreMat = new THREE.MeshMatcapMaterial({ matcap: S.gloss });
    const curve = new THREE.CatmullRomCurve3([
      V3(-0.55, -0.0, 0),
      V3(-0.5, 0.55, 0.1),
      V3(-0.15, 0.95, 0.15),
      V3(0.25, 0.75, 0.05),
      V3(0.28, 0.5, 0),
    ]);
    const thread = new THREE.TubeGeometry(curve, 120, 0.018, 6, false);
    const N = 7;
    const s = 0.14;
    const A = 0.03;
    const half = (N / 2 + 0.5) * s;
    const make = (alongX: boolean) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 80; i++) {
        const u = -half + (i / 80) * half * 2;
        const z = (alongX ? -1 : 1) * A * Math.cos((Math.PI * u) / s);
        pts.push(alongX ? V3(u, 0, z) : V3(0, u, z));
      }
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        70,
        0.042,
        6,
        false,
      );
    };
    return {
      coneGeo,
      coneMat,
      coreMat,
      thread,
      warpGeo: make(false),
      weftGeo: make(true),
      warpMat: yarnMaterial(S),
      weftMat: yarnMaterial(S),
    };
  }, [S]);
  const warpRef = useRef<THREE.InstancedMesh>(null);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const { p } = S;
    lightYarn(coneMat, S);
    lightSolid(coreMat, S, [0.8, 0.62, 0.4]);
    lightYarn(warpMat, S, 0.94);
    lightYarn(weftMat, S);
    cone.current!.visible = !macro;
    cone.current!.rotation.y = p * 9 + S.t * 0.2;
    thread.setDrawRange(
      0,
      Math.floor(
        ((win(p, 0.0, 0.3) * 0.6 + 0.4 * clamp01(S.t / 2)) *
          thread.index!.count) /
          6,
      ) * 6,
    );
    const warp = warpRef.current!;
    for (let j = 0; j < 7; j++) {
      m4.compose(
        V3((j - 3) * 0.14, 0, 0),
        new THREE.Quaternion(),
        V3(1, 1, j % 2 ? -1 : 1),
      );
      warp.setMatrixAt(j, m4);
    }
    warp.instanceMatrix.needsUpdate = true;
    const picks = macro
      ? clamp01(S.t / 2.6) * 2.5 + clamp01(p / 0.7) * 4.5
      : clamp01((p - 0.2) / 0.6) * 7;
    const weft = picksRef.current!;
    for (let k = 0; k < 7; k++) {
      const f = clamp01(picks - k);
      m4.compose(
        V3((1 - smooth(f)) * -1.6, (k - 3) * 0.14, 0),
        new THREE.Quaternion(),
        V3(f > 0 ? 1 : 0, f > 0 ? 1 : 0, k % 2 ? -1 : 1),
      );
      weft.setMatrixAt(k, m4);
    }
    weft.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation={macro ? [0, 0, 0] : [0.15, -0.2, 0]}>
      <group ref={cone} position={[-0.6, -0.55, 0]}>
        <mesh geometry={coneGeo} material={coneMat} />
        <mesh material={coreMat} position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 1.42, 24, 1, true]} />
        </mesh>
      </group>
      <mesh
        geometry={thread}
        material={warpMat}
        position={[0, -0.55, 0]}
        visible={!macro}
      />
      <group
        position={macro ? [0, 0, 0] : [0.55, 0.35, 0]}
        rotation={macro ? [-0.55, 0.2, 0.25] : [-0.45, 0.25, 0.1]}
        scale={macro ? 1.65 : 1}
      >
        <instancedMesh ref={warpRef} args={[warpGeo, warpMat, 7]} />
        <instancedMesh ref={picksRef} args={[weftGeo, weftMat, 7]} />
      </group>
    </group>
  );
}

/* ── Standard test materials: dyebath and grey scale ──────────────────── */
function GreyScale({
  S,
  show,
}: {
  S: PageShared;
  show: (S: PageShared, k: number) => number;
}) {
  // Grey scale for assessing change in colour: grade 5 (no change) to 1 (large change).
  const pairs = useRef<(THREE.Group | null)[]>([]);
  const mats = useMemo(() => {
    const ref = 0.42;
    return [5, 4, 3, 2, 1].map(
      (g, i) =>
        [
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(ref, ref, ref),
            transparent: true,
          }),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(
              ref + i * 0.11,
              ref + i * 0.11,
              ref + i * 0.11,
            ),
            transparent: true,
          }),
          g,
        ] as const,
    );
  }, []);
  const card = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#f6f6f4", transparent: true }),
    [],
  );
  useFrame(() => {
    const t = LIGHT[S.light].tint;
    card.color.setRGB(0.96 * t[0], 0.96 * t[1], 0.95 * t[2]);
    pairs.current.forEach((g, i) => g && setOpacity(g, show(S, i)));
  });
  return (
    <group>
      <Shadow S={S} w={0.9} h={1.75} />
      <mesh material={card} position={[0, 0, -0.01]}>
        <planeGeometry args={[0.95, 1.8]} />
      </mesh>
      {mats.map(([a, b, grade], i) => (
        <group
          key={grade}
          ref={(el) => void (pairs.current[i] = el)}
          position={[0.05, 0.66 - i * 0.33, 0]}
        >
          <mesh material={a} position={[-0.17, 0, 0]}>
            <planeGeometry args={[0.32, 0.26]} />
          </mesh>
          <mesh material={b} position={[0.17, 0, 0]}>
            <planeGeometry args={[0.32, 0.26]} />
          </mesh>
          <Text S={S} text={String(grade)} position={[-0.42, 0, 0]} h={0.12} />
        </group>
      ))}
    </group>
  );
}
function MultifibreStory({ S }: P) {
  const strip = useRef<THREE.Group>(null);
  useFrame(() => {
    strip.current!.rotation.y = lerp(0.12, -0.3, win(S.p, 0.45, 0.8));
  });
  return (
    <group>
      <group ref={strip} position={[-0.5, 0, 0]}>
        <Multifibre
          S={S}
          dye={(S) => win(S.p, 0.02, 0.45) * 0.55 + clamp01(S.t / 3) * 0.12}
        />
      </group>
      <group position={[0.62, 0, -0.1]}>
        <GreyScale
          S={S}
          show={(S, k) =>
            win(S.p, 0.35 + k * 0.07, 0.45 + k * 0.07) * 0.85 + 0.15
          }
        />
      </group>
    </group>
  );
}

/* ── Stained fabrics: nine stains soak in, then a wash passes ─────────── */
const NINE = [
  ...TILES.map((t) => ({ stain: t.stain, kind: t.kind, resist: t.resist })),
  { stain: "#3f6b2a", kind: 0, resist: 0.4 }, // spinach
  { stain: "#e1ac34", kind: 0, resist: 0.5 }, // egg
  { stain: "#c2410c", kind: 3, resist: 0.55 }, // red palm oil
];
function Stains({ S }: P) {
  const water = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waterVert,
        fragmentShader: waterFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uUV: { value: 0 },
        },
      }),
    [],
  );
  const sheet = useRef<THREE.Mesh>(null);
  const G = 0.66;
  const sheetX = (p: number) => lerp(-1.8, 1.8, clamp01((p - 0.7) / 0.28));
  useFrame(() => {
    const x = sheetX(S.p);
    sheet.current!.position.x = x;
    water.uniforms.uTime.value = S.t;
    water.uniforms.uOpacity.value = S.p > 0.68 && S.p < 0.99 ? 1 : 0;
    water.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
  });
  return (
    <group rotation={[0, -0.18, 0]}>
      {NINE.map((d, k) => {
        const x = ((k % 3) - 1) * (G + 0.08);
        const y = (1 - Math.floor(k / 3)) * (G + 0.08);
        return (
          <Tile
            key={k}
            S={S}
            w={G}
            h={G}
            position={[x, y, 0]}
            o={{
              stain: d.stain,
              kind: d.kind,
              resist: d.resist,
              seed: k * 5.7,
            }}
            drive={(m, S) => {
              const intro = k < 3 ? smooth((S.t - 0.4 - k * 0.35) / 1.4) : 0;
              m.uniforms.uAmt.value = Math.max(
                intro,
                win(S.p, 0.04 + k * 0.06, 0.16 + k * 0.06),
              );
              m.uniforms.uWash.value = clamp01((sheetX(S.p) - x + 0.3) / 0.6);
            }}
          />
        );
      })}
      <mesh ref={sheet} material={water} position={[0, 0, 0.1]}>
        <planeGeometry args={[0.8, 2.4]} />
      </mesh>
    </group>
  );
}

/* ── Dishwasher plates: turn in, soil, clean half, tilt ───────────────── */
function Plate({ S }: P) {
  const g = useRef<THREE.Group>(null);
  const { geo, ceramic, soil } = usePlate(S);
  useFrame(() => {
    lightSolid(ceramic, S);
    soil.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
    (soil.uniforms.uLight.value as THREE.Color).setRGB(...LIGHT[S.light].tint);
    soil.uniforms.uClean.value = win(S.p, 0.2, 0.65);
    const enter = smooth(S.t / 2.2);
    g.current!.rotation.set(
      lerp(1.15, 0.6, win(S.p, 0.6, 1)),
      (1 - enter) * -2 + S.p * 0.6,
      0,
    );
  });
  return (
    <group ref={g} scale={1.05}>
      <mesh geometry={geo} material={ceramic} />
      <mesh
        material={soil}
        position={[0, 0.004, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.6, 64]} />
      </mesh>
    </group>
  );
}

/* ── Product page viewer: the product itself ──────────────────────────── */
function Product({ S }: P) {
  const look = S.look ?? { family: "fabrics", kind: 0 };
  const pivot = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#253585", transparent: true }),
    [],
  );
  const { geo, ceramic, soil } = usePlate(S);
  useFrame(() => {
    const { p, t } = S;
    // A gentle swing that always comes back to face you (a full spin shows the edge).
    pivot.current!.rotation.y =
      Math.sin(t * 0.5) * 0.12 + Math.sin((p - 0.5) * Math.PI) * 0.55;
    const pass = clamp01((p - 0.25) / 0.5);
    ring.current!.position.y = lerp(1.0, -1.0, pass);
    ring.current!.visible = pass > 0 && pass < 1;
    ringMat.color.set(S.light === "uv" ? "#c9d3ff" : "#253585");
    lightSolid(ceramic, S);
    soil.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
    (soil.uniforms.uLight.value as THREE.Color).setRGB(...LIGHT[S.light].tint);
  });
  return (
    <group>
      {look.family === "plates" ? (
        <group ref={pivot} rotation={[1.0, 0, 0]}>
          <mesh geometry={geo} material={ceramic} />
          <mesh
            material={soil}
            position={[0, 0.004, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[0.6, 64]} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.95, 0]}>
          <Clip S={S} width={2.2} />
          <group ref={pivot}>
            <Tile
              S={S}
              w={1.35}
              h={1.75}
              position={[0, -0.92, 0]}
              o={{
                base:
                  look.family === "stains"
                    ? "#f7f7f3"
                    : (look.tint ?? "#f7f7f3"),
                stain: look.stain ?? "#d69a12",
                kind: look.kind,
                seed: 2,
              }}
              drive={(m, S) => {
                m.uniforms.uAmt.value =
                  look.family === "stains"
                    ? Math.max(
                        smooth((S.t - 0.5) / 2),
                        smooth((S.p - 0.2) / 0.3),
                      )
                    : 0;
                m.uniforms.uDrape.value = 1;
              }}
            />
          </group>
        </group>
      )}
      <mesh ref={ring} material={ringMat} rotation={[1.3, 0, 0]}>
        <torusGeometry args={[0.95, 0.012, 8, 96]} />
      </mesh>
    </group>
  );
}

/* ── Stain Library: a carousel of coded swatches ──────────────────────── */
const WALL: string[] = [
  "#d69a12",
  "#8a5a2b",
  "#a4472a",
  "#8e1f4a",
  "#c9b77a",
  "#2b2a28",
  "#3f6b2a",
  "#e1ac34",
  "#c2410c",
  "#B8456A",
  "#34407F",
  "#C9A85C",
  "#9C7B52",
];
function Wall({ S }: P) {
  const g = useRef<THREE.Group>(null);
  const R = 1.85;
  useFrame(() => {
    const ry = -S.p * Math.PI * 1.6 - S.t * 0.04;
    g.current!.rotation.y = ry;
    g.current!.children.forEach((c, i) => {
      const facing = Math.cos((i / WALL.length) * Math.PI * 2 + ry);
      setOpacity(c, clamp01((facing - 0.05) / 0.35));
    });
  });
  return (
    <group rotation={[0.12, 0, 0]} position={[0, 0, -R + 0.4]}>
      <group ref={g}>
        {WALL.map((c, i) => {
          const a = (i / WALL.length) * Math.PI * 2;
          return (
            <group
              key={i}
              position={[
                Math.sin(a) * R,
                (i % 2) * 0.12 - 0.06,
                Math.cos(a) * R,
              ]}
              rotation={[0, a, 0]}
            >
              <Tile
                S={S}
                w={0.82}
                h={0.82}
                shadow={false}
                o={{ stain: c, kind: [0, 1, 2, 0, 3, 4][i % 6], seed: i * 2.3 }}
                drive={(m) => void (m.uniforms.uAmt.value = 1)}
              />
            </group>
          );
        })}
      </group>
    </group>
  );
}

/* ── Custom stain monitor: stains drop into cells ─────────────────────── */
function Monitor({ S }: P) {
  const back = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#dcdcd6", transparent: true }),
    [],
  );
  useFrame(() => {
    const t = LIGHT[S.light].tint;
    back.color.setRGB(0.86 * t[0], 0.86 * t[1], 0.84 * t[2]);
  });
  const C = 0.5;
  return (
    <group rotation={[-0.12, -0.2, 0]}>
      <Shadow S={S} w={1.7} h={2.15} />
      <mesh material={back} position={[0, 0, -0.01]}>
        <planeGeometry args={[1.66, 2.14]} />
      </mesh>
      {Array.from({ length: 12 }, (_, k) => {
        const x = ((k % 3) - 1) * (C + 0.03);
        const y = (1.5 - Math.floor(k / 3)) * (C + 0.03);
        const d = NINE[k % NINE.length];
        return (
          <Tile
            key={k}
            S={S}
            w={C}
            h={C}
            shadow={false}
            position={[x, y, 0]}
            o={{ stain: d.stain, kind: d.kind, seed: k * 4.1 }}
            drive={(m, S) => {
              m.uniforms.uPink.value = 0;
              m.uniforms.uAmt.value = Math.max(
                k < 2 ? smooth((S.t - 0.6 - k * 0.5) / 1.2) : 0,
                win(S.p, 0.03 + k * 0.06, 0.12 + k * 0.06),
              );
            }}
          />
        );
      })}
    </group>
  );
}

/* ── Find by standard: grey scale and multifibre ──────────────────────── */
function Greyscale({ S }: P) {
  const strip = useRef<THREE.Group>(null);
  useFrame(() => {
    const e = win(S.p, 0.25, 0.6);
    strip.current!.position.x = lerp(2.2, 0.55, e);
    setOpacity(strip.current!, e);
  });
  return (
    <group>
      <group position={[-0.4, 0, 0]} rotation={[0, 0.25, 0]}>
        <GreyScale
          S={S}
          show={(S, k) =>
            Math.max(
              smooth((S.t - 0.3 - k * 0.25) / 0.8),
              win(S.p, k * 0.04, 0.1 + k * 0.04),
            )
          }
        />
      </group>
      <group ref={strip} rotation={[0, -0.2, 0]}>
        <Multifibre
          S={S}
          w={0.7}
          bandH={0.27}
          dye={(S) => win(S.p, 0.5, 0.9) * 0.55}
        />
      </group>
    </group>
  );
}

/* ── Quality: Blue Wool references fade under the lamp ────────────────── */
function Lab({ S }: P) {
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#253585", transparent: true }),
    [],
  );
  const mask = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#cfd1cd", transparent: true }),
    [],
  );
  useFrame(() => {
    const pass = clamp01((S.p - 0.55) / 0.4);
    ring.current!.position.x = lerp(-1.3, 1.3, pass);
    ring.current!.visible = pass > 0 && pass < 1;
    ringMat.color.set(S.light === "uv" ? "#c9d3ff" : "#253585");
    const t = LIGHT[S.light].tint;
    if (S.light === "uv") mask.color.set("#2c2a4a");
    else mask.color.setRGB(0.83 * t[0], 0.84 * t[1], 0.82 * t[2]);
  });
  // Eight references; lower numbers fade sooner (illustrative timing).
  const W = 0.24;
  return (
    <group rotation={[-0.2, -0.15, 0]}>
      <Shadow S={S} w={8 * W} h={1.4} />
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[(i - 3.5) * W, 0, 0]}>
          <Tile
            S={S}
            w={W - 0.01}
            h={1.4}
            shadow={false}
            o={{ base: "#2c3f94", stain: "#2c3f94", kind: 0 }}
            drive={(m, S) => {
              m.uniforms.uPink.value = 0;
              m.uniforms.uBand.value = 1;
              m.uniforms.uFibre.value.set("#2d3f93");
              m.uniforms.uAffinity.value = 0.95;
              // Exposed upper half bleaches with "exposure"; lower half stays covered.
              const fade = clamp01(win(S.p, 0.02, 0.6) * 1.4 - i * 0.15);
              m.uniforms.uDye.value = lerp(1, 0.5, fade);
              m.uniforms.uFibre.value.lerp(
                new THREE.Color("#e9ecf6"),
                fade * 0.55,
              );
            }}
          />
          <Text S={S} text={String(i + 1)} position={[0, -0.82, 0]} h={0.1} />
        </group>
      ))}
      <mesh material={mask} position={[0, -0.36, 0.02]}>
        <planeGeometry args={[8 * W + 0.06, 0.68]} />
      </mesh>
      <mesh ref={ring} material={ringMat} rotation={[0, 1.35, 0]}>
        <torusGeometry args={[0.75, 0.012, 8, 96]} />
      </mesh>
    </group>
  );
}

/* ── About: 1976 → 1982 → 2020 → today ────────────────────────────────── */
function Timeline({ S }: P) {
  const track = useRef<THREE.Group>(null);
  const stations = useRef<(THREE.Group | null)[]>([]);
  const cone = useMemo(() => {
    const prof = [
      [0.1, -0.55],
      [0.45, -0.5],
      [0.4, 0.15],
      [0.24, 0.5],
      [0.1, 0.52],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return {
      geo: new THREE.LatheGeometry(prof, 40),
      mat: new THREE.MeshMatcapMaterial({
        matcap: S.matte,
        map: woundTexture(),
      }),
    };
  }, [S.matte]);
  const STEP = V3(1.45, 0, 0);
  useFrame(() => {
    lightYarn(cone.mat, S);
    const at = clamp01(S.p * 1.15) * 3;
    track.current!.position.copy(STEP).multiplyScalar(-at);
    stations.current.forEach((g, i) => {
      if (!g) return;
      const f = clamp01(1 - Math.abs(at - i));
      setOpacity(g, 0.3 + 0.7 * smooth(f));
      g.scale.setScalar(0.72 + 0.28 * smooth(f));
      g.position.z = STEP.z * i + 0.3 * f;
    });
  });
  return (
    <group ref={track}>
      {["1976", "1982", "2020", "Today"].map((y, i) => (
        <group
          key={y}
          ref={(el) => void (stations.current[i] = el)}
          position={[STEP.x * i, STEP.y * i, STEP.z * i]}
        >
          {i === 0 && (
            <mesh
              geometry={cone.geo}
              material={cone.mat}
              rotation={[0.2, 0, 0]}
            />
          )}
          {i === 1 && <Tile S={S} w={1.1} h={1.3} o={{ seed: 1 }} />}
          {i === 2 && (
            <Tile
              S={S}
              w={1.1}
              h={1.3}
              o={{ stain: "#d69a12", seed: 4 }}
              drive={(m) => void (m.uniforms.uAmt.value = 1)}
            />
          )}
          {i === 3 &&
            [0, 1, 2].map((k) => (
              <Tile
                key={k}
                S={S}
                w={0.9}
                h={1.15}
                rotation={[0, 0, 0.18 - k * 0.18]}
                position={[k * 0.12 - 0.12, 0, k * 0.03]}
                o={{
                  stain: ["#8a5a2b", "#a4472a", "#d69a12"][k],
                  kind: [1, 2, 0][k],
                  seed: k,
                }}
                drive={(m) => void (m.uniforms.uAmt.value = 1)}
              />
            ))}
          <Text S={S} text={y} position={[0, -0.95, 0]} h={0.16} />
        </group>
      ))}
    </group>
  );
}

/* ── Dealers and contact: a dotted globe ──────────────────────────────── */
const ll = (lat: number, lon: number, r = 1) => {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const th = THREE.MathUtils.degToRad(lon + 180);
  return V3(
    -r * Math.sin(phi) * Math.cos(th),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(th),
  );
};
const VAPI: [number, number] = [20.37, 72.9];
// Markets named on the dealers page: Bangladesh, Vietnam, Sri Lanka, the Gulf, Turkey.
const MARKETS: [number, number][] = [
  [23.8, 90.4],
  [10.8, 106.6],
  [6.9, 79.9],
  [25.2, 55.3],
  [24.7, 46.7],
  [41.0, 29.0],
];
function Globe({ S, routes }: P & { routes: boolean }) {
  const g = useRef<THREE.Group>(null);
  const pin = useRef<THREE.Mesh>(null);
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const { dots, dotMat, arcs, curves, arcMat, pinMat } = useMemo(() => {
    const n = S.tier === "phone" ? 700 : 1400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * Math.PI * (3 - Math.sqrt(5));
      pos.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3);
    }
    const dots = new THREE.BufferGeometry();
    dots.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const arcs = MARKETS.map(([la, lo]) => {
      const a = ll(...VAPI, 1.01);
      const b = ll(la, lo, 1.01);
      const mid = a
        .clone()
        .add(b)
        .normalize()
        .multiplyScalar(1.01 + a.distanceTo(b) * 0.35);
      return new THREE.QuadraticBezierCurve3(a, mid, b);
    });
    return {
      dots,
      dotMat: new THREE.PointsMaterial({
        color: "#8b918f",
        size: 0.026,
        transparent: true,
      }),
      arcs: arcs.map((c) => new THREE.TubeGeometry(c, 48, 0.011, 6, false)),
      curves: arcs,
      arcMat: new THREE.MeshBasicMaterial({
        color: "#253585",
        transparent: true,
      }),
      pinMat: new THREE.MeshBasicMaterial({
        color: "#d69a12",
        transparent: true,
      }),
    };
  }, [S.tier]);
  const v = useMemo(() => ll(...VAPI), []);
  useFrame(() => {
    const { p, t } = S;
    const uv = S.light === "uv";
    dotMat.color.set(uv ? "#6a64a0" : "#8b918f");
    arcMat.color.set(uv ? "#b3c0ff" : "#253585");
    // Face Vapi, then drift east across the markets (dealers) or close in (contact).
    // Face a point a little east of Vapi, so routes both ways read as arcs.
    const face = -Math.atan2(v.x, v.z) - (routes ? 0.12 : 0);
    g.current!.rotation.set(
      THREE.MathUtils.degToRad(VAPI[0]) - (routes ? 0.42 : 0),
      face - (routes ? win(p, 0, 1) * 0.35 : 0) + Math.sin(t * 0.15) * 0.04,
      0,
    );
    g.current!.scale.setScalar(routes ? 1.2 : lerp(1.15, 1.6, win(p, 0, 0.8)));
    arcs.forEach((a, i) => {
      const grow = routes
        ? Math.max(
            smooth((t - 0.5 - i * 0.25) / 1.4),
            win(p, i * 0.05, 0.25 + i * 0.05),
          )
        : 0;
      a.setDrawRange(0, Math.floor((grow * a.index!.count) / 6) * 6);
      const pk = packets.current[i];
      if (pk) {
        pk.visible = grow > 0.99;
        pk.position.copy(curves[i].getPoint((t * 0.35 + i * 0.17) % 1));
      }
    });
    pin.current!.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
  });
  return (
    <group ref={g} scale={1}>
      <points geometry={dots} material={dotMat} />
      {arcs.map((a, i) => (
        <group key={i}>
          <mesh geometry={a} material={arcMat} />
          <mesh ref={(el) => void (packets.current[i] = el)} material={pinMat}>
            <sphereGeometry args={[0.022, 10, 8]} />
          </mesh>
          <mesh
            material={arcMat}
            position={ll(...MARKETS[i], 1.012)}
            visible={routes}
          >
            <sphereGeometry args={[0.02, 10, 8]} />
          </mesh>
        </group>
      ))}
      <mesh
        ref={pin}
        material={pinMat}
        position={v.clone().multiplyScalar(1.02)}
      >
        <sphereGeometry args={[0.035, 12, 10]} />
      </mesh>
    </group>
  );
}

/* ── Downloads: the guide's pages turn ────────────────────────────────── */
function pageTexture(seed: number, cover = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 340;
  const g = c.getContext("2d")!;
  g.fillStyle = cover ? "#253585" : "#fbfbf8";
  g.fillRect(0, 0, 256, 340);
  if (cover) {
    g.fillStyle = "#d69a12";
    g.fillRect(28, 230, 60, 60);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fillRect(28, 40, 150, 14);
    g.fillRect(28, 64, 100, 10);
  } else {
    const cols = [
      "#d69a12",
      "#8a5a2b",
      "#a4472a",
      "#8e1f4a",
      "#3f6b2a",
      "#2b2a28",
    ];
    for (let i = 0; i < 6; i++) {
      g.fillStyle = cols[(i + seed) % 6];
      g.fillRect(24, 28 + i * 50, 34, 34);
      g.fillStyle = "rgba(30,34,40,0.35)";
      g.fillRect(70, 34 + i * 50, 120 - ((i * 13 + seed * 7) % 50), 7);
      g.fillRect(70, 48 + i * 50, 80 - ((i * 7 + seed * 5) % 30), 6);
    }
  }
  return new THREE.CanvasTexture(c);
}
function Book({ S }: P) {
  const pages = useRef<(THREE.Group | null)[]>([]);
  const mats = useMemo(
    () =>
      Array.from(
        { length: 6 },
        (_, i) =>
          new THREE.MeshBasicMaterial({
            map: pageTexture(i, i === 0),
            side: THREE.DoubleSide,
            transparent: true,
          }),
      ),
    [],
  );
  useFrame(() => {
    const t = LIGHT[S.light].tint;
    mats.forEach((m) => m.color.setRGB(...t));
    const turned = clamp01(S.t / 2.5) * 0.6 + S.p * 4.4;
    pages.current.forEach((g, i) => {
      if (!g) return;
      const f = smooth(clamp01(turned - i));
      g.rotation.y = -f * Math.PI * 0.94;
      g.position.z = (5 - i) * 0.004 + f * i * 0.004;
    });
  });
  return (
    <group rotation={[-0.35, 0.35, 0]} position={[0.2, 0, 0]}>
      <Shadow S={S} w={1.2} h={1.6} />
      {mats.map((m, i) => (
        <group key={i} ref={(el) => void (pages.current[i] = el)}>
          <mesh material={m} position={[0.6, 0, 0]}>
            <planeGeometry args={[1.2, 1.6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── Knowledge: a macro weave builds pick by pick ─────────────────────── */
function WeaveMacro({ S }: P) {
  return <Yarn S={S} macro />;
}

/* ── Quiet pages ──────────────────────────────────────────────────────── */
function Ambient({ S }: P) {
  const pivot = useRef<THREE.Group>(null);
  useFrame(() => {
    pivot.current!.rotation.y = Math.sin(S.t * 0.4) * 0.15 + S.p * 0.8;
  });
  return (
    <group position={[0, 0.9, 0]}>
      <Clip S={S} />
      <group ref={pivot}>
        <Tile
          S={S}
          w={1.3}
          h={1.65}
          position={[0, -0.88, 0]}
          o={{ seed: 6 }}
          drive={(m) => void (m.uniforms.uDrape.value = 1)}
        />
      </group>
    </group>
  );
}
function Thanks({ S }: P) {
  const drop = useRef<THREE.Mesh>(null);
  const dropMat = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.gloss, color: "#d69a12" }),
    [S.gloss],
  );
  useFrame(() => {
    const f = clamp01((S.t - 0.3) / 0.7);
    drop.current!.visible = f > 0 && f < 1;
    drop.current!.position.set(
      0,
      lerp(1.4, -0.08, f * f) - 0.9,
      lerp(0.6, 0.03, f),
    );
  });
  return (
    <group position={[0, 0.9, 0]}>
      <Clip S={S} />
      <Tile
        S={S}
        w={1.3}
        h={1.65}
        position={[0, -0.88, 0]}
        o={{ stain: "#d69a12", center: [0.5, 0.5], seed: 8 }}
        drive={(m, S) =>
          void (m.uniforms.uAmt.value = smooth((S.t - 1.0) / 2.2))
        }
      />
      <mesh ref={drop} material={dropMat}>
        <sphereGeometry args={[0.04, 16, 12]} />
      </mesh>
    </group>
  );
}
function Washout({ S }: P) {
  return (
    <group position={[0, 0.9, 0]}>
      <Clip S={S} />
      <Tile
        S={S}
        w={1.3}
        h={1.65}
        position={[0, -0.88, 0]}
        o={{ stain: "#8a5a2b", kind: 1, resist: 0, seed: 9 }}
        drive={(m, S) => {
          m.uniforms.uAmt.value = 1;
          m.uniforms.uWash.value = smooth((S.t - 0.6) / 2.6);
        }}
      />
    </group>
  );
}

/* ── SSA: four ready-for-dyeing swatches dip in turn and come out dyed ── */
const DYES = ["#253585", "#b3262e", "#1f6f6a", "#2b2b2e"]; // indigo, red, teal, black
function DyeBath({ S }: P) {
  const bath = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      color: DYES[0],
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    m.userData.alwaysTransparent = true;
    return m;
  }, []);
  const rim = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.gloss }),
    [S.gloss],
  );
  const swatches = useRef<(THREE.Group | null)[]>([]);
  const tmp = useMemo(() => new THREE.Color(), []);
  const W = 0.5;
  const at = (k: number) => 0.08 + k * 0.17;
  useFrame(() => {
    lightSolid(rim, S, [0.62, 0.64, 0.63]);
    // The bath takes the colour of whichever swatch is going in next.
    const k = Math.min(3, Math.max(0, Math.floor((S.p - 0.04) / 0.17)));
    const t = LIGHT[S.light].tint;
    tmp.set(DYES[k]);
    bath.color.setRGB(tmp.r * t[0], tmp.g * t[1], tmp.b * t[2]);
    swatches.current.forEach((g, i) => {
      if (!g) return;
      const a = at(i);
      const dip = Math.sin(Math.PI * clamp01((S.p - a) / 0.16));
      const enter = smooth((S.t - 0.2 - i * 0.18) / 1.1);
      // After the last dip the dyed swatches swing out into a shade card fan.
      const fan = win(S.p, 0.78, 0.98);
      g.position.set(
        (i - 1.5) * (W + 0.1) * (1 - 0.25 * fan),
        0.55 - dip * 0.95 + (1 - enter) * 1.4,
        fan * (i - 1.5) * -0.05,
      );
      g.rotation.set(0, 0, fan * (1.5 - i) * 0.12);
    });
  });
  return (
    <group rotation={[0.08, -0.22, 0]}>
      <group position={[0, 0.98, 0]}>
        <Clip S={S} width={2.5} />
      </group>
      {DYES.map((dye, i) => (
        <group key={dye} ref={(el) => void (swatches.current[i] = el)}>
          <Tile
            S={S}
            w={W}
            h={0.78}
            position={[0, 0, 0]}
            o={{ seed: i * 3.1 }}
            drive={(m, S) => {
              const done = win(S.p, at(i) + 0.05, at(i) + 0.11);
              (m.uniforms.uBase.value as THREE.Color)
                .set("#f7f7f3")
                .lerp(tmp.set(dye), done);
            }}
          />
        </group>
      ))}
      {/* the dye bath: a shallow trough in front of the swatches */}
      <mesh material={bath} position={[0, -0.72, 0.02]}>
        <boxGeometry args={[2.55, 0.5, 0.5]} />
      </mesh>
      <mesh material={rim} position={[0, -0.46, 0.02]}>
        <boxGeometry args={[2.62, 0.03, 0.54]} />
      </mesh>
    </group>
  );
}

/* ── TFI: cloth runs under a stencil; each stain goes on as one even circle ── */
const APPLY = [
  "#C9A85C",
  "#B88E6E",
  "#B9852A",
  "#7A4424",
  "#D49A16",
  "#A2462A",
  "#9C7B52",
  "#B8456A",
  "#34407F",
];
function Apply({ S }: P) {
  const SEG = 0.56;
  const strip = useRef<THREE.Group>(null);
  const stencil = useRef<THREE.Group>(null);
  const metal = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.gloss }),
    [S.gloss],
  );
  const roll = useMemo(
    () => new THREE.MeshMatcapMaterial({ matcap: S.matte }),
    [S.matte],
  );
  // Where the cloth is: it advances one segment at a time as you scroll.
  // At the top of the page the first segment waits just before the stencil; by the end the last has passed it.
  const offset = (S: PageShared) =>
    lerp(0.2 - SEG, -SEG * (APPLY.length - 1) - 0.2, clamp01(S.p * 1.1)) +
    Math.min(SEG, smooth((S.t - 0.4) / 1.6) * SEG);
  const segs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    lightSolid(metal, S, [0.66, 0.68, 0.7]);
    lightYarn(roll, S, 0.96);
    const x0 = offset(S);
    strip.current!.position.x = x0;
    // The stencil presses down whenever a segment centre is under it.
    let press = 0;
    APPLY.forEach(
      (_, i) =>
        (press = Math.max(
          press,
          1 - Math.min(1, Math.abs(x0 + i * SEG) / 0.14),
        )),
    );
    stencil.current!.position.z = lerp(0.32, 0.035, smooth(press));
    // Cloth beyond the rolls is wound up, out of sight.
    segs.current.forEach(
      (g, i) => g && (g.visible = Math.abs(x0 + i * SEG) < 1.9),
    );
  });
  return (
    <group rotation={[-0.5, -0.12, 0]} position={[0, 0.1, 0]}>
      <group ref={strip}>
        {APPLY.map((c, i) => (
          <group key={i} ref={(el) => void (segs.current[i] = el)}>
            <Tile
              S={S}
              w={SEG + 0.004}
              h={0.62}
              shadow={false}
              position={[i * SEG, 0, 0]}
              o={{ stain: c, seed: i * 1.7 }}
              drive={(m, S) => {
                m.uniforms.uPink.value = 0;
                // Stained once its centre has passed under the stencil.
                const x = offset(S) + i * SEG;
                m.uniforms.uAmt.value = smooth(-x / 0.12);
              }}
            />
          </group>
        ))}
      </group>
      {/* the stencil ring and its arm */}
      <group ref={stencil}>
        <mesh material={metal}>
          <torusGeometry args={[0.16, 0.018, 12, 48]} />
        </mesh>
        <mesh material={metal} position={[0, 0.5, 0.05]}>
          <boxGeometry args={[0.03, 0.82, 0.03]} />
        </mesh>
      </group>
      {/* feed and take-up rolls */}
      {[-1.75, 1.75].map((x) => (
        <mesh
          key={x}
          material={roll}
          position={[x, 0, -0.08]}
          rotation={[0, 0, 0]}
        >
          <cylinderGeometry args={[0.12, 0.12, 0.7, 28]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Home: the two firms side by side ─────────────────────────────────
   Left, a ready-for-dyeing swatch takes indigo evenly (Sanjay Shah & Associates).
   Right, a swatch takes one even circular stain, then a wash lightens it evenly (Test Fab India). */
function Pair({ S }: P) {
  const water = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waterVert,
        fragmentShader: waterFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uUV: { value: 0 },
        },
      }),
    [],
  );
  const sheet = useRef<THREE.Mesh>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Color(), []);
  const W = 0.95;
  const H = 1.25;
  useFrame(() => {
    const e = smooth(S.t / 1.4);
    const sway = Math.sin(S.t * 0.7) * 0.03;
    left.current!.position.set(-0.62, 0.42 - (1 - e) * 1.2, 0);
    right.current!.position.set(
      0.62,
      0.42 - (1 - smooth((S.t - 0.25) / 1.4)) * 1.2,
      0,
    );
    left.current!.rotation.z = sway;
    right.current!.rotation.z = -sway;
    const wash = win(S.p, 0.55, 0.85);
    sheet.current!.position.y = lerp(1.5, -1.5, wash);
    water.uniforms.uTime.value = S.t;
    water.uniforms.uOpacity.value = wash > 0.01 && wash < 0.99 ? 1 : 0;
    water.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
  });
  return (
    <group rotation={[0, -0.1, 0]}>
      <group position={[0, 1.02, 0]}>
        <Clip S={S} width={2.6} />
      </group>
      <group ref={left}>
        <Tile
          S={S}
          w={W}
          h={H}
          position={[0, -0.45, 0]}
          o={{ seed: 2 }}
          drive={(m, S) => {
            const dyed = Math.max(
              smooth((S.t - 1.2) / 1.8) * 0.35,
              win(S.p, 0.05, 0.4),
            );
            (m.uniforms.uBase.value as THREE.Color)
              .set("#f7f7f3")
              .lerp(tmp.set("#253585"), dyed);
          }}
        />
        <Text
          S={S}
          text="Sanjay Shah & Associates"
          h={0.075}
          position={[0, -1.2, 0]}
        />
      </group>
      <group ref={right}>
        <Tile
          S={S}
          w={W}
          h={H}
          position={[0, -0.45, 0]}
          o={{ stain: "#d69a12", resist: 0.35, seed: 5 }}
          drive={(m, S) => {
            m.uniforms.uAmt.value = Math.max(
              smooth((S.t - 1.4) / 1.4),
              win(S.p, 0.1, 0.35),
            );
            m.uniforms.uWash.value = win(S.p, 0.6, 0.85);
          }}
        />
        <Text S={S} text="Test Fab India" h={0.075} position={[0, -1.2, 0]} />
        <mesh
          ref={sheet}
          material={water}
          position={[0, 0, 0.08]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <planeGeometry args={[0.5, 1.2]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── Stain tiles: glass, steel and melamine, soiled then washed ──────── */
const tileSoilFrag = /* glsl */ `
  uniform sampler2D uMap; uniform float uClean; uniform float uOpacity; uniform float uUV; uniform vec3 uLight; varying vec2 vUv;
  void main(){
    vec4 c = texture2D(uMap, vUv);
    float front = uClean * 1.15;
    float cleaned = 1.0 - smoothstep(front - 0.12, front, vUv.x);
    vec3 col = uUV > 0.5 ? c.rgb * vec3(0.3, 0.27, 0.45) : c.rgb * uLight;
    gl_FragColor = vec4(col, c.a * (1.0 - cleaned * 0.92) * uOpacity);
  }`;
const TILE_KINDS = [
  {
    name: "Glass",
    base: [0.78, 0.86, 0.9] as [number, number, number],
    opacity: 0.45,
  },
  {
    name: "Steel",
    base: [0.7, 0.72, 0.74] as [number, number, number],
    opacity: 1,
  },
  {
    name: "Melamine",
    base: [0.95, 0.94, 0.9] as [number, number, number],
    opacity: 1,
  },
];
function StainTiles({ S }: P) {
  const mats = useMemo(
    () =>
      TILE_KINDS.map((t, i) => {
        const m = new THREE.MeshMatcapMaterial({
          matcap: i === 2 ? S.matte : S.gloss,
          transparent: t.opacity < 1,
          opacity: t.opacity,
          depthWrite: t.opacity === 1,
        });
        m.userData.baseOpacity = t.opacity;
        return m;
      }),
    [S.gloss, S.matte],
  );
  const soils = useMemo(
    () =>
      TILE_KINDS.map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: waterVert,
            fragmentShader: tileSoilFrag,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uMap: { value: plateSoilTexture() },
              uClean: { value: 0 },
              uOpacity: { value: 0 },
              uUV: { value: 0 },
              uLight: { value: new THREE.Color(1, 1, 1) },
            },
          }),
      ),
    [],
  );
  const g = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    mats.forEach((m, i) => lightSolid(m, S, TILE_KINDS[i].base));
    soils.forEach((m, i) => {
      m.uniforms.uUV.value = S.light === "uv" ? 1 : 0;
      (m.uniforms.uLight.value as THREE.Color).setRGB(...LIGHT[S.light].tint);
      m.uniforms.uOpacity.value = Math.max(
        smooth((S.t - 1 - i * 0.3) / 1.2),
        win(S.p, 0.05 + i * 0.06, 0.2 + i * 0.06),
      );
      m.uniforms.uClean.value = win(S.p, 0.45 + i * 0.1, 0.72 + i * 0.1);
    });
    g.current.forEach((o, i) => {
      if (!o) return;
      const enter = smooth((S.t - i * 0.25) / 1.4);
      o.position.set(
        (i - 1) * 0.82,
        (1 - enter) * -1.2 + Math.sin(S.t * 0.6 + i) * 0.015,
        0,
      );
      o.rotation.set(
        lerp(-0.5, -0.18, enter) + S.p * 0.3,
        (i - 1) * -0.18 + (1 - enter) * 0.8,
        0,
      );
    });
  });
  return (
    <group scale={1.3}>
      {TILE_KINDS.map((t, i) => (
        <group key={t.name} ref={(el) => void (g.current[i] = el)}>
          <mesh material={mats[i]}>
            <boxGeometry args={[0.7, 0.7, 0.04]} />
          </mesh>
          <mesh material={soils[i]} position={[0, 0, 0.022]}>
            <planeGeometry args={[0.66, 0.66]} />
          </mesh>
          <Text S={S} text={t.name} h={0.09} position={[0, -0.48, 0]} />
        </group>
      ))}
    </group>
  );
}

export const SCENES: Record<StoryId, (props: P) => React.ReactNode> = {
  catalogue: Catalogue,
  yarn: Yarn,
  multifibre: MultifibreStory,
  stains: Stains,
  plate: Plate,
  product: Product,
  wall: Wall,
  monitor: Monitor,
  greyscale: Greyscale,
  lab: Lab,
  timeline: Timeline,
  routes: (props) => <Globe {...props} routes />,
  vapi: (props) => <Globe {...props} routes={false} />,
  book: Book,
  weave: WeaveMacro,
  ambient: Ambient,
  thanks: Thanks,
  washout: Washout,
  dyebath: DyeBath,
  apply: Apply,
  pair: Pair,
  tiles: StainTiles,
};
