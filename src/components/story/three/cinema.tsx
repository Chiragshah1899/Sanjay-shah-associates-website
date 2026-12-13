"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { lerp, smooth, win } from "./materials";
import type { Shared } from "./StoryCanvas";

/*
 * One continuous world. Each scene has its own place; a single camera flies
 * between them as you scroll: through the cloth into the yarn, back out over
 * the weave, across to the dye strip, down to the plate, on to the measuring
 * ring. Scroll position alone sets the camera, so scrolling up flies back.
 */

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Where each scene lives (scenes 4–6 share the six tiles). */
export const PLACE = [V(0, 0, 0), V(0, 0, -5), V(0.4, 0, -10), V(4, 0, -14.5), V(4, 0, -14.5), V(4, 0, -14.5), V(0.5, -0.2, -20), V(-3.5, 0, -25.5)];

type Key = { at: THREE.Vector3; dir: THREE.Vector3; size: [number, number]; fov: number };
/** Camera keyframe for each settled scene: what to frame, from which side, how much of it. */
const KEYS: Key[] = [
  { at: V(0, 0.08, 0), dir: V(0.05, 0.04, 1), size: [1.6, 2.05], fov: 32 },
  { at: V(0, 0, -5), dir: V(0, 0.05, 1), size: [2.3, 1.5], fov: 36 },
  { at: V(0.4, 0, -10), dir: V(0.18, 0.4, 1), size: [2.5, 2.4], fov: 34 },
  { at: V(4, 0, -14.5), dir: V(-0.28, 0.06, 1), size: [1.2, 2.15], fov: 33 },
  { at: V(4, 0, -14.5), dir: V(0, 0, 1), size: [2.35, 1.7], fov: 33 },
  { at: V(4, 0, -14.5), dir: V(0.22, 0.32, 1), size: [2.45, 1.8], fov: 33 },
  { at: V(0.5, -0.2, -20), dir: V(0, 0.5, 1), size: [2.4, 2.2], fov: 34 },
  { at: V(-3.5, 0, -25.5), dir: V(0, 0.02, 1), size: [2.9, 1.5], fov: 33 },
];
KEYS.forEach((k) => k.dir.normalize());

const UP = V(0, 1, 0);

/** Frame a keyframe for this screen: captions take the left (desktop) or the bottom (phone). */
function frame(k: Key, i: number, aspect: number, wide: boolean, out: { pos: THREE.Vector3; target: THREE.Vector3; fov: number }) {
  const tanH = Math.tan(THREE.MathUtils.degToRad(k.fov / 2));
  // Share of the screen the subject may use, and where its centre sits.
  const effW = wide ? 0.54 : 0.92;
  const effH = wide ? 0.78 : i === 0 ? 0.4 : 0.5;
  const shiftX = wide ? 0.17 : 0;
  const shiftY = wide ? 0 : i === 0 ? 0.24 : 0.18;
  const d = Math.max(k.size[0] / (2 * tanH * aspect * effW), k.size[1] / (2 * tanH * effH)) * 1.22;
  out.target.copy(k.at);
  out.pos.copy(k.at).addScaledVector(k.dir, d);
  const visH = 2 * d * tanH;
  const fwd = k.dir.clone().negate();
  const right = new THREE.Vector3().crossVectors(fwd, UP).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const pan = right.multiplyScalar(-shiftX * visH * aspect).addScaledVector(up, -shiftY * visH);
  out.pos.add(pan);
  out.target.add(pan);
  out.fov = k.fov;
}

export function CameraRig({ S }: { S: Shared }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const a = useMemo(() => ({ pos: V(0, 0, 0), target: V(0, 0, 0), fov: 32 }), []);
  const b = useMemo(() => ({ pos: V(0, 0, 0), target: V(0, 0, 0), fov: 32 }), []);
  const look = useMemo(() => V(0, 0, 0), []);
  // The camera chases its mark with a little weight, and banks into turns.
  const rig = useMemo(() => ({ pos: V(0, 0, 0), look: V(0, 0, 0), fov: 32, vx: 0, init: false }), []);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const wide = size.width >= 768 && aspect > 0.9;
    const p = Math.min(Math.max(S.p, 0), 7);
    const i = Math.min(Math.floor(p), 6);
    const t = p >= 7 ? 1 : win(p - i, 0.3, 0.75);
    frame(KEYS[i], i, aspect, wide, a);
    frame(KEYS[i + 1], i + 1, aspect, wide, b);

    camera.position.lerpVectors(a.pos, b.pos, t);
    look.lerpVectors(a.target, b.target, t);
    const swoop = Math.sin(Math.PI * t);
    if (i === 0) {
      // The dive: straight through the cloth while the lens widens.
      camera.fov = lerp(a.fov, b.fov, t) + swoop * 34;
    } else {
      // Arc between places, with a little bank, like a camera crane.
      camera.position.y += swoop * 0.9;
      camera.position.x += swoop * (i % 2 ? 0.7 : -0.7);
      camera.fov = lerp(a.fov, b.fov, t) + swoop * 7;
    }
    // Opening shot: a slow push-in when the page loads.
    const open = 1 - smooth(S.t / 3.2);
    if (p < 0.3 && open > 0) camera.position.lerp(look, -0.35 * open * (1 - p / 0.3));
    // Breathing camera and a touch of cursor parallax.
    camera.position.x += Math.sin(S.t * 0.31) * 0.05 + S.pointer.x * 0.12;
    camera.position.y += Math.cos(S.t * 0.23) * 0.04 - S.pointer.y * 0.08;
    const d = Math.min(dt, 0.05);
    if (!rig.init) {
      rig.pos.copy(camera.position);
      rig.look.copy(look);
      rig.fov = camera.fov;
      rig.init = true;
    }
    const k = 1 - Math.exp(-d * 5.5);
    const prevX = rig.pos.x;
    rig.pos.lerp(camera.position, k);
    rig.look.lerp(look, 1 - Math.exp(-d * 7));
    rig.fov += (camera.fov - rig.fov) * k;
    rig.vx += ((d > 0 ? (rig.pos.x - prevX) / d : 0) - rig.vx) * (1 - Math.exp(-d * 4));
    camera.position.copy(rig.pos);
    camera.fov = rig.fov;
    const bank = THREE.MathUtils.clamp(-rig.vx * 0.025, -0.06, 0.06);
    camera.up.set(Math.sin(Math.PI * t) * (i % 2 ? 0.05 : -0.05) + bank, 1, 0).normalize();
    camera.lookAt(rig.look);
    S.focus = camera.position.distanceTo(rig.look);
    camera.near = 0.03;
    camera.far = 60;
    camera.updateProjectionMatrix();
  });
  return null;
}

/* ── Atmosphere ───────────────────────────────────────────────────────── */

const TINT: Record<Shared["light"], THREE.Color> = {
  d65: new THREE.Color("#dfe6ee"),
  a: new THREE.Color("#ffd8a6"),
  uv: new THREE.Color("#8f86ff"),
};

const dustVert = /* glsl */ `
  uniform float uTime; uniform float uScale;
  attribute float aSeed;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.11 + aSeed * 6.28) * 0.35;
    p.y += sin(uTime * 0.07 + aSeed * 12.1) * 0.25 + mod(uTime * 0.03 * (0.5 + aSeed), 1.0) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    vFade = smoothstep(0.3, 1.5, dist) * smoothstep(16.0, 3.0, dist);
    gl_PointSize = uScale * (0.6 + aSeed) / dist;
    gl_Position = projectionMatrix * mv;
  }`;
const dustFrag = /* glsl */ `
  uniform vec3 uColor; varying float vFade;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(uColor, a * a * 0.55 * vFade);
  }`;

/** Dust drifting in the cabinet light: gives the fly-through its depth. */
export function Dust({ S }: { S: Shared }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const count = S.tier === "phone" ? 380 : 1000;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    let h = 1234567;
    const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 14;
      pos[i * 3 + 1] = (rnd() - 0.5) * 7 + 0.3;
      pos[i * 3 + 2] = 7 - rnd() * 36;
      seed[i] = rnd();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uScale: { value: 40 }, uColor: { value: new THREE.Color() } },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uTime.value = S.t;
    mat.uniforms.uScale.value = 34 * dpr;
    (mat.uniforms.uColor.value as THREE.Color).copy(TINT[S.light]);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

const beamVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const beamFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    float face = pow(abs(dot(vN, vV)), 2.0);
    float fall = pow(vUv.y, 1.6);
    gl_FragColor = vec4(uColor, face * fall * 0.16 * uOpacity);
  }`;

/** The cabinet lamp's light falling on a scene. */
export function Beam({ S, at, scene, radius = 1.5 }: { S: Shared; at: THREE.Vector3; scene: number; radius?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color() }, uOpacity: { value: 1 } },
      }),
    [],
  );
  useFrame(() => {
    const near = Math.max(0, 1 - Math.abs(S.p - scene) / 1.1);
    ref.current!.visible = near > 0.01;
    mat.uniforms.uOpacity.value = smooth(near);
    (mat.uniforms.uColor.value as THREE.Color).copy(TINT[S.light]);
  });
  return (
    <mesh ref={ref} material={mat} position={[at.x, at.y + 2.6, at.z]}>
      <coneGeometry args={[radius, 6, 48, 1, true]} />
    </mesh>
  );
}

const gridFrag = /* glsl */ `
  uniform vec3 uColor; varying vec3 vW;
  void main() {
    vec2 g = abs(fract(vW.xz * 2.0 - 0.5) - 0.5) / fwidth(vW.xz * 2.0);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    vec2 G = abs(fract(vW.xz * 0.5 - 0.5) - 0.5) / fwidth(vW.xz * 0.5);
    float major = 1.0 - min(min(G.x, G.y), 1.0);
    float d = distance(cameraPosition.xz, vW.xz);
    float a = (line * 0.18 + major * 0.35) * smoothstep(13.0, 2.5, d);
    gl_FragColor = vec4(uColor, a);
  }`;

/** A faint measuring grid under everything, fading into the dark. */
export function Grid({ S }: { S: Shared }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: gridFrag,
        transparent: true,
        depthWrite: false,
        uniforms: { uColor: { value: new THREE.Color() } },
      }),
    [],
  );
  useFrame(() => {
    (mat.uniforms.uColor.value as THREE.Color).copy(TINT[S.light]).multiplyScalar(0.55);
  });
  return (
    <mesh material={mat} position={[0, -2.2, -11]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noFocus: true }}>
      <planeGeometry args={[30, 50]} />
    </mesh>
  );
}

/** Background colour of the story section for each light (fog colour). */
export const BG: Record<Shared["light"], string> = { d65: "#0b0e12", a: "#100d09", uv: "#100e22" };

/*
 * Lens effects for the story and the films: a soft glow on the brightest
 * highlights (stronger under UV, where brighteners fluoresce) and, on desktop,
 * a shallow depth of field focused on the subject (S.focus, set by the camera
 * rig). A slow device sheds the blur first, then the glow.
 */
export function PostFX({ S }: { S: Shared }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const desktop = S.tier === "desktop";

  const fx = useMemo(() => {
    // Our own buffer so desktop keeps its multisampling through the chain.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: desktop ? 4 : 0 });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));
    const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.0035, maxblur: 0.0045 });
    // Keep the canvas's transparency (the home story is drawn over the page).
    bokeh.materialBokeh.fragmentShader = bokeh.materialBokeh.fragmentShader.replace("gl_FragColor.a = 1.0;", "gl_FragColor.a = texture2D( tColor, vUv.xy ).a;");
    bokeh.enabled = desktop;
    // Light effects (beams, dust, the floor grid) must not decide the blur.
    const render = bokeh.render.bind(bokeh);
    const hidden: THREE.Object3D[] = [];
    bokeh.render = (r, w, rb, dt, mask) => {
      scene.traverseVisible((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if ((o as THREE.Points).isPoints || (o as THREE.Line).isLine || o.userData.noFocus || (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending)) hidden.push(o);
      });
      hidden.forEach((o) => (o.visible = false));
      render(r, w, rb, dt, mask);
      hidden.forEach((o) => (o.visible = true));
      hidden.length = 0;
    };
    composer.addPass(bokeh);
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.24, 0.4, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    return { composer, bokeh, bloom, target };
  }, [gl, scene, camera, desktop]);

  useEffect(() => {
    fx.composer.setPixelRatio(dpr);
    fx.composer.setSize(size.width, size.height);
  }, [fx, dpr, size.width, size.height]);
  useEffect(
    () => () => {
      fx.composer.dispose();
      fx.bokeh.dispose();
      fx.bloom.dispose();
      fx.target.dispose();
    },
    [fx],
  );

  // Frame-time watch: if frames run long, drop the blur, then the glow.
  const watch = useRef({ n: 0, sum: 0, step: 0 });
  useFrame((_, dt) => {
    const w = watch.current;
    if (w.step < 2 && S.t > 1.5) {
      w.sum += dt;
      if (++w.n === 60) {
        if (w.sum / w.n > 1 / 42) {
          if (fx.bokeh.enabled) fx.bokeh.enabled = false;
          else fx.bloom.enabled = false;
          w.step++;
        }
        w.n = 0;
        w.sum = 0;
      }
    }
    (fx.bokeh.uniforms as Record<string, { value: number }>).focus.value = S.focus ?? 5;
    const uv = S.light === "uv";
    fx.bloom.strength += ((uv ? 0.6 : 0.24) - fx.bloom.strength) * 0.1;
    fx.bloom.threshold = uv ? 0.62 : 0.92;
    fx.composer.render(dt);
  }, 1);
  return null;
}
