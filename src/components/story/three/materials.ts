import * as THREE from "three";
import { blob } from "../blob";

/* All textures are drawn at runtime: no image downloads for the 3D story. */

/** Plain-weave pattern, one repeat = two warp × two weft. */
export function weaveTexture() {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  const h = s / 2;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, s, s);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      const warpOver = (x + y) % 2 === 0;
      const grad = warpOver ? g.createLinearGradient(x * h, 0, x * h + h, 0) : g.createLinearGradient(0, y * h, 0, y * h + h);
      grad.addColorStop(0, "#9a9a9a");
      grad.addColorStop(0.5, "#ffffff");
      grad.addColorStop(1, "#9a9a9a");
      g.fillStyle = grad;
      g.fillRect(x * h + 1, y * h + 1, h - 2, h - 2);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Fibre label for a multifibre band, as alpha. */
export function labelTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.font = "600 46px 'IBM Plex Sans', system-ui, sans-serif";
  g.textBaseline = "middle";
  g.fillText(text, 24, 66);
  return new THREE.CanvasTexture(c);
}

/** Free text on a transparent card (chart labels). Returns texture and width/height ratio. */
export function textTexture(text: string, color = "#47515b") {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const font = "500 56px 'IBM Plex Mono', ui-monospace, monospace";
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 12;
  c.height = 80;
  g.font = font;
  g.fillStyle = color;
  g.textBaseline = "middle";
  g.fillText(text, 6, 42);
  return { tex: new THREE.CanvasTexture(c), aspect: c.width / c.height };
}

/**
 * Studio-light sphere maps ("matcaps"): even cabinet light from above,
 * independent of scene lights, so whites read as white on every GPU.
 */
export function matcapTexture(glossy: boolean) {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(s * 0.45, s * 0.32, s * 0.02, s * 0.5, s * 0.5, s * 0.5);
  if (glossy) {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.5, "#f1f1ef");
    grad.addColorStop(0.85, "#d4d5d3");
    grad.addColorStop(1, "#a9abaa");
  } else {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#e6e6e2");
    grad.addColorStop(0.9, "#b4b5b1");
    grad.addColorStop(1, "#8f918d");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  if (glossy) {
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.ellipse(s * 0.38, s * 0.24, s * 0.09, s * 0.05, -0.5, 0, Math.PI * 2);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

/** Dried food soil on a plate: egg, spinach, oats. Transparent background. */
export function plateSoilTexture() {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  const spots: [number, number, number, string, string][] = [
    [190, 180, 70, "#e1ac34", "egg-a"],
    [330, 150, 46, "#e6b847", "egg-b"],
    [150, 330, 52, "#3f6b2a", "spin-a"],
    [300, 330, 64, "#466f2e", "spin-b"],
    [385, 250, 40, "#c8b38a", "oat-a"],
    [250, 250, 34, "#cdb88f", "oat-b"],
    [120, 240, 30, "#c4ad80", "oat-c"],
    [350, 400, 34, "#d6a63a", "egg-c"],
  ];
  for (const [x, y, r, col, seed] of spots) {
    g.globalAlpha = 0.86;
    g.fillStyle = col;
    g.fill(new Path2D(blob(x, y, r, seed, 0.5, 13)));
    g.globalAlpha = 0.5;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      g.fill(new Path2D(blob(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, r * 0.16, seed + i, 0.4, 7)));
    }
  }
  return new THREE.CanvasTexture(c);
}

/* ── Fabric shader: swatches, multifibre bands, stains, wash, UV ───────── */

const vert = /* glsl */ `
  uniform float uDrape;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += uDrape * (sin(uv.y * 3.0 + uTime * 0.9) * 0.025 + sin(uv.x * 4.0 + uTime * 0.6) * 0.012) * (1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uWeave;
  uniform sampler2D uLabel;
  uniform vec2 uSize;
  uniform vec3 uBase;
  uniform vec3 uStain;
  uniform float uAmt;
  uniform float uKind;
  uniform float uWash;
  uniform float uResist;
  uniform vec2 uCenter;
  uniform float uSeed;
  uniform float uBand;
  uniform vec3 uFibre;
  uniform float uDye;
  uniform float uAffinity;
  uniform vec2 uBandY;
  uniform float uPink;
  uniform float uUV;
  uniform vec3 uLight;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 px = vUv * uSize;
    if (uPink > 0.5) {
      float tooth = 0.05;
      float zx = abs(fract(px.x / tooth) - 0.5) * tooth;
      float zy = abs(fract(px.y / tooth) - 0.5) * tooth;
      if (px.y < zx || uSize.y - px.y < zx || px.x < zy || uSize.x - px.x < zy) discard;
    }
    float w = texture2D(uWeave, px * 22.0).r;
    vec3 col = uBase * (0.8 + 0.2 * w);

    // Stain front: noisy, faster along warp and weft.
    vec2 d = (vUv - uCenter) * uSize;
    float n = fbm(px * 9.0 + uSeed);
    float aniso = min(length(d * vec2(1.0, 1.9)), length(d * vec2(1.9, 1.0)));
    float dist = mix(length(d), aniso, 0.55) + (n - 0.5) * 0.12;
    float big = uKind > 3.5 ? 1.3 : 1.0;
    float r = uAmt * 0.2 * big * min(uSize.x, uSize.y) / 0.62;
    float edge = uKind > 3.5 ? 0.07 : 0.025;
    float m = smoothstep(r, r - edge, dist) * step(0.001, uAmt);
    float keep = mix(1.0, uResist, uWash);
    float k = 0.85;
    if (uKind < 0.5) k = 0.88 * (0.82 + 0.18 * n);
    else if (uKind < 1.5) { float ring = exp(-pow((dist - (r - 0.012)) / 0.012, 2.0)); k = 0.38 + ring * 0.62; }
    else if (uKind < 2.5) k = 0.25 + 0.75 * step(0.42, hash(floor(px * 110.0)));
    else if (uKind < 3.5) k = 0.34;
    else k = 0.82 * (0.7 + 0.3 * n);
    float s = clamp(m * k * keep, 0.0, 1.0);
    col = mix(col, uStain * (0.82 + 0.18 * w), s);
    if (uKind > 2.5 && uKind < 3.5) col += m * keep * 0.07 * pow(w, 4.0);

    // Multifibre band: indigo rises from the bottom of the strip.
    if (uBand > 0.001) {
      vec3 fib = uFibre * (0.84 + 0.16 * w);
      float gy = mix(uBandY.x, uBandY.y, vUv.y);
      float wet = smoothstep(uDye, uDye - 0.03, gy);
      vec3 indigo = vec3(0.15, 0.21, 0.52) * (0.8 + 0.2 * w);
      vec3 bandCol = mix(fib, mix(fib, indigo, uAffinity), wet);
      float t = texture2D(uLabel, vUv).a;
      bandCol = mix(bandCol, mix(vec3(0.1, 0.13, 0.17), vec3(0.95), step(0.55, uAffinity * wet)), t * 0.92);
      col = mix(col, bandCol, uBand);
    }

    if (uUV > 0.5) {
      // Optical brightener in white, undyed cloth fluoresces blue; stains and dye absorb.
      float white = smoothstep(0.72, 0.93, min(min(col.r, col.g), col.b));
      col = mix(col * vec3(0.24, 0.21, 0.4), vec3(0.62, 0.72, 1.0) * (0.82 + 0.18 * w), white);
    } else {
      col *= uLight;
    }
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export type FabricUniforms = {
  [K in
    | "uWeave"
    | "uLabel"
    | "uSize"
    | "uBase"
    | "uStain"
    | "uAmt"
    | "uKind"
    | "uWash"
    | "uResist"
    | "uCenter"
    | "uSeed"
    | "uBand"
    | "uFibre"
    | "uDye"
    | "uAffinity"
    | "uBandY"
    | "uPink"
    | "uUV"
    | "uLight"
    | "uOpacity"
    | "uDrape"
    | "uTime"]: THREE.IUniform;
};

const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
blank.needsUpdate = true;

export function fabricMaterial(weave: THREE.Texture, o: Partial<{ base: string; stain: string; kind: number; resist: number; seed: number; center: [number, number]; label: THREE.Texture; fibre: string; affinity: number }> = {}) {
  const uniforms: FabricUniforms = {
    uWeave: { value: weave },
    uLabel: { value: o.label ?? blank },
    uSize: { value: new THREE.Vector2(1, 1) },
    uBase: { value: new THREE.Color(o.base ?? "#f7f7f3") },
    uStain: { value: new THREE.Color(o.stain ?? "#d69a12") },
    uAmt: { value: 0 },
    uKind: { value: o.kind ?? 0 },
    uWash: { value: 0 },
    uResist: { value: o.resist ?? 0.5 },
    uCenter: { value: new THREE.Vector2(...(o.center ?? [0.5, 0.5])) },
    uSeed: { value: o.seed ?? 0 },
    uBand: { value: 0 },
    uFibre: { value: new THREE.Color(o.fibre ?? "#f7f7f3") },
    uDye: { value: 0 },
    uAffinity: { value: o.affinity ?? 0.5 },
    uBandY: { value: new THREE.Vector2(0, 1) },
    uPink: { value: 1 },
    uUV: { value: 0 },
    uLight: { value: new THREE.Color(1, 1, 1) },
    uOpacity: { value: 1 },
    uDrape: { value: 0 },
    uTime: { value: 0 },
  };
  return new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide });
}

/* ── Light sources ────────────────────────────────────────────────────── */
export type Light = "d65" | "a" | "uv";
/** tint: multiplies non-fluorescent surfaces. textile: white cloth and yarn (blue glow under UV). */
export const LIGHT: Record<Light, { tint: [number, number, number]; textile: [number, number, number] }> = {
  d65: { tint: [1, 1, 1], textile: [0.97, 0.97, 0.95] },
  a: { tint: [1, 0.9, 0.72], textile: [0.99, 0.9, 0.73] },
  uv: { tint: [0.3, 0.26, 0.5], textile: [0.62, 0.72, 1.0] },
};

/* ── Small maths helpers for scroll-bound animation ───────────────────── */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** Eased 0→1 as p goes from a to b. */
export const win = (p: number, a: number, b: number) => smooth((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Fade every material in a group. */
export function setOpacity(obj: THREE.Object3D, o: number) {
  obj.visible = o > 0.003;
  if (!obj.visible) return;
  obj.traverse((c) => {
    const m = (c as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    for (const mat of Array.isArray(m) ? m : [m]) {
      const sm = mat as THREE.ShaderMaterial;
      if (sm.uniforms?.uOpacity) sm.uniforms.uOpacity.value = o * (sm.userData.baseOpacity ?? 1);
      else {
        mat.opacity = o * (mat.userData.baseOpacity ?? 1);
        mat.transparent = mat.opacity < 0.999 || !!mat.userData.alwaysTransparent;
        mat.depthWrite = mat.opacity > 0.98;
      }
    }
  });
}
