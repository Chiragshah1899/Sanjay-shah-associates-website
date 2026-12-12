import { blob } from "./blob";
import { pinkedRectPath } from "@/lib/pinked";

/* Still illustrations of the eight story scenes. Colours come from CSS variables
   so the light-source switch relights them too (UV makes white fabric glow).
   Material colours: turmeric, tea, beetroot, red soil, motor oil. */

const C = {
  turmeric: "#D69A12",
  tea: "#7E4A22",
  beet: "#8E1F4A",
  soil: "#A9472B",
  oil: "#2E2B27",
  sebum: "#B59A6C",
  dye: "#253585",
};

function Weave({ id }: { id: string }) {
  return (
    <pattern id={id} width="3" height="3" patternUnits="userSpaceOnUse">
      <rect width="3" height="1.5" fill="#000" opacity="0.05" />
      <rect width="1.5" height="3" fill="#fff" opacity="0.10" />
    </pattern>
  );
}

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={label} className="h-full w-full">
      {children}
    </svg>
  );
}

export function Scene1({ stain = 1 }: { stain?: number }) {
  return (
    <Frame label="A white cotton swatch hangs from a clip. A drop of turmeric curry has soaked into the weave.">
      <defs>
        <Weave id="s1w" />
        <filter id="s1soak" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="9" />
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
        <radialGradient id="s1st" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor={C.turmeric} stopOpacity="0.95" />
          <stop offset="0.7" stopColor="#C98A10" stopOpacity="0.85" />
          <stop offset="1" stopColor="#B87A0A" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      {/* rail and clip */}
      <line x1="60" y1="34" x2="340" y2="34" stroke="var(--line-strong)" strokeWidth="2" />
      <rect x="192" y="26" width="16" height="22" rx="2" fill="var(--ink)" opacity="0.85" />
      <g className="uv-glow">
        <path d={pinkedRectPath(130, 44, 140, 170, 7, 3.5)} fill="var(--fabric)" />
        <path d={pinkedRectPath(130, 44, 140, 170, 7, 3.5)} fill="url(#s1w)" />
      </g>
      <g filter="url(#s1soak)" opacity={stain}>
        <path d={blob(202, 138, 30, "curry", 0.32, 13)} fill="url(#s1st)" />
        <path d={blob(196, 132, 13, "curry2", 0.3)} fill="#B97B08" opacity="0.6" />
      </g>
      {/* falling drop */}
      <path d="M206 64 q6 10 0 16 q-6 -6 0 -16Z" fill={C.turmeric} opacity="0.9" />
    </Frame>
  );
}

export function Scene2() {
  const yarns = Array.from({ length: 6 }, (_, i) => i);
  return (
    <Frame label="Close-up of single yarns; one twisted yarn is singled out.">
      <defs>
        <pattern id="s2twist" width="14" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="14" height="40" fill="var(--fabric)" />
          <rect width="6" height="40" fill="var(--fabric-shade)" opacity="0.55" />
        </pattern>
      </defs>
      {yarns.map((i) => (
        <rect
          key={i}
          x={-40}
          y={20 + i * 46}
          width="480"
          height={i === 3 ? 34 : 24}
          rx="12"
          fill="url(#s2twist)"
          opacity={i === 3 ? 1 : 0.38}
          transform="rotate(-8 200 150)"
          className={i === 3 ? "uv-glow" : undefined}
        />
      ))}
      {/* stray fibres */}
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M${40 + i * 38} ${170 - (i % 3) * 4} q 8 -${10 + (i % 4) * 4} 18 -${4 + (i % 3) * 3}`}
          stroke="var(--fabric-shade)"
          strokeWidth="1"
          fill="none"
        />
      ))}
    </Frame>
  );
}

export function Scene3() {
  const n = 9;
  const s = 30;
  const ox = 65;
  const oy = 15;
  return (
    <Frame label="Yarns interlace over and under into plain-weave cloth.">
      <g className="uv-glow">
        {Array.from({ length: n }, (_, r) => (
          <rect key={`w${r}`} x={ox} y={oy + r * s + 4} width={n * s} height={s - 8} fill="var(--fabric-shade)" />
        ))}
        {Array.from({ length: n }, (_, c) =>
          Array.from({ length: n }, (_, r) =>
            (r + c) % 2 === 0 ? (
              <rect key={`${c}-${r}`} x={ox + c * s + 4} y={oy + r * s} width={s - 8} height={s} fill="var(--fabric)" />
            ) : null,
          ),
        )}
      </g>
    </Frame>
  );
}

const BANDS = [
  { f: "Acetate", k: 0.55 },
  { f: "Cotton", k: 0.85 },
  { f: "Polyamide", k: 1 },
  { f: "Polyester", k: 0.25 },
  { f: "Acrylic", k: 0.4 },
  { f: "Wool", k: 0.95 },
];

export function Scene4() {
  return (
    <Frame label="A multifibre strip of six bands: acetate, cotton, polyamide, polyester, acrylic, wool. Dye rises through it and each band takes the colour to a different depth.">
      <defs>
        <Weave id="s4w" />
      </defs>
      {BANDS.map((b, i) => {
        const x = 52 + i * 50;
        const rise = 60 + b.k * 120;
        return (
          <g key={b.f}>
            <rect x={x} y="30" width="46" height="210" fill="var(--fabric)" className="uv-glow" />
            <rect x={x} y={240 - rise} width="46" height={rise} fill={C.dye} opacity={0.2 + b.k * 0.75} />
            <rect x={x} y="30" width="46" height="210" fill="url(#s4w)" />
            <text x={x + 23} y="262" textAnchor="middle" fontSize="8.5" fill="var(--muted)">
              {b.f}
            </text>
          </g>
        );
      })}
      <rect x="40" y="236" width="320" height="10" fill={C.dye} opacity="0.85" />
    </Frame>
  );
}

const GRID = [
  { name: "Tea", code: "TFI-57", color: C.tea, kind: "ring" },
  { name: "Red soil", code: "In-house", color: C.soil, kind: "surface" },
  { name: "Indian curry", code: "TFI-22", color: C.turmeric, kind: "soak" },
  { name: "Red beet", code: "TFI-60", color: C.beet, kind: "soak" },
  { name: "Sebum", code: "TFI-29", color: C.sebum, kind: "faint" },
  { name: "Dirty motor oil", code: "TFI-55", color: C.oil, kind: "spread" },
] as const;

function StainMark({ kind, color, cx, cy, seed, fade = 1 }: { kind: string; color: string; cx: number; cy: number; seed: string; fade?: number }) {
  if (kind === "ring")
    return (
      <g opacity={fade}>
        <path d={blob(cx, cy, 22, seed, 0.15)} fill={color} opacity="0.25" />
        <path d={blob(cx, cy, 22, seed, 0.15)} fill="none" stroke={color} strokeWidth="3.5" opacity="0.85" />
      </g>
    );
  if (kind === "surface")
    return (
      <g opacity={fade}>
        {Array.from({ length: 26 }, (_, i) => {
          const a = i * 2.4;
          const r = 3 + (i % 7) * 2.6;
          return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={1.6 + (i % 3)} fill={color} />;
        })}
      </g>
    );
  if (kind === "spread")
    return (
      <g opacity={fade}>
        <path d={blob(cx, cy, 30, seed, 0.4, 14)} fill={color} opacity="0.35" />
        <path d={blob(cx, cy, 16, seed + "c", 0.3)} fill={color} opacity="0.9" />
      </g>
    );
  if (kind === "faint") return <path d={blob(cx, cy, 22, seed, 0.25)} fill={color} opacity={0.5 * fade} />;
  return <path d={blob(cx, cy, 22, seed, 0.3)} fill={color} opacity={0.9 * fade} />;
}

function SwatchGrid({ fades, labels = true }: { fades?: number[]; labels?: boolean }) {
  return (
    <>
      {GRID.map((g, i) => {
        const x = 50 + (i % 3) * 105;
        const y = 14 + Math.floor(i / 3) * 140;
        return (
          <g key={g.name}>
            <path d={pinkedRectPath(x, y, 90, 90, 6, 3)} fill="var(--fabric)" className="uv-glow" />
            <StainMark kind={g.kind} color={g.color} cx={x + 45} cy={y + 45} seed={g.name} fade={fades ? fades[i] : 1} />
            {labels && (
              <>
                <text x={x} y={y + 104} fontSize="8.5" fill="var(--muted)" className="tnum">{g.code}</text>
                <text x={x} y={y + 115} fontSize="9.5" fill="var(--ink)">{g.name}</text>
              </>
            )}
          </g>
        );
      })}
    </>
  );
}

export function Scene5() {
  return (
    <Frame label="A grid of six swatches stained with tea, red soil, Indian curry, red beet, sebum and dirty motor oil. Each stain sits differently on the fabric.">
      <SwatchGrid />
    </Frame>
  );
}

export function Scene6() {
  return (
    <Frame label="Illustration: water sweeps across the grid. Some stains fade, others stay.">
      <SwatchGrid fades={[0.45, 0.8, 0.55, 0.3, 0.2, 0.85]} />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${40 + i * 36} C 100 ${20 + i * 36}, 220 ${60 + i * 36}, 400 ${36 + i * 36}`}
          stroke="#5B8FC9"
          strokeWidth="1.5"
          fill="none"
          opacity="0.45"
        />
      ))}
    </Frame>
  );
}

export function Scene7() {
  return (
    <Frame label="A white ceramic plate with dried food residue. Spray jets have cleaned the left half.">
      <defs>
        <clipPath id="s7half">
          <rect x="200" y="0" width="200" height="300" />
        </clipPath>
        <radialGradient id="s7plate" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="var(--fabric)" />
          <stop offset="1" stopColor="var(--fabric-shade)" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="158" rx="118" ry="112" fill="url(#s7plate)" className="uv-glow" />
      <ellipse cx="200" cy="158" rx="78" ry="74" fill="none" stroke="var(--line-strong)" strokeWidth="1" opacity="0.6" />
      <g clipPath="url(#s7half)">
        <path d={blob(222, 150, 40, "egg", 0.4, 13)} fill="#C9A23A" opacity="0.75" />
        <path d={blob(250, 186, 22, "spin", 0.4)} fill="#5F7A2C" opacity="0.7" />
        <path d={blob(236, 118, 14, "oat", 0.4)} fill="#8C6A4E" opacity="0.7" />
      </g>
      <line x1="200" y1="40" x2="200" y2="276" stroke="var(--muted)" strokeDasharray="3 4" strokeWidth="1" />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={84 + i * 18} y1="10" x2={120 + i * 10} y2="120" stroke="#5B8FC9" strokeWidth="1.4" opacity="0.5" />
      ))}
    </Frame>
  );
}

export function Scene8() {
  // Illustrative reflectance curves, 400–700 nm. Not real test data.
  const before = [12, 14, 18, 26, 34, 40, 44, 47, 49, 50, 51];
  const after = [52, 58, 64, 70, 74, 77, 79, 80, 81, 81, 82];
  const path = (v: number[]) =>
    v.map((y, i) => `${i ? "L" : "M"}${210 + i * 16},${250 - y * 2.2}`).join(" ");
  return (
    <Frame label="Illustration: a ring of light passes over a swatch and a reflectance curve is drawn beside it. Not real test data.">
      <path d={pinkedRectPath(40, 90, 120, 120, 6, 3)} fill="var(--fabric)" className="uv-glow" />
      <path d={blob(100, 150, 26, "measure", 0.3)} fill={C.turmeric} opacity="0.4" />
      <circle cx="100" cy="150" r="44" fill="none" stroke="var(--accent)" strokeWidth="3" />
      <line x1="210" y1="250" x2="380" y2="250" stroke="var(--line-strong)" />
      <line x1="210" y1="60" x2="210" y2="250" stroke="var(--line-strong)" />
      <text x="210" y="266" fontSize="9" fill="var(--muted)" className="tnum">400</text>
      <text x="366" y="266" fontSize="9" fill="var(--muted)" className="tnum">700 nm</text>
      <text x="214" y="56" fontSize="9" fill="var(--muted)">Reflectance</text>
      <path d={path(before)} fill="none" stroke={C.turmeric} strokeWidth="2.5" />
      <path d={path(after)} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      <text x="316" y="120" fontSize="9" fill="var(--ink)">after wash</text>
      <text x="316" y="160" fontSize="9" fill="var(--ink)">before</text>
    </Frame>
  );
}

export const SCENE_ART = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];
