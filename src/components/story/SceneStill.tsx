/* eslint-disable @next/next/no-img-element */
/**
 * Rendered stills of the eight story scenes, one per light source (rendered
 * from the 3D story by scripts/render-story-stills.cjs). CSS shows the one
 * that matches the light switch. Shown when the 3D version is off.
 */
const ALT = [
  "A white cotton swatch hangs from a clip. A drop of turmeric curry has soaked into the weave.",
  "Close-up of plied yarns, each twisted from finer strands.",
  "Yarns interlace over and under into plain-weave cloth.",
  "A multifibre strip of six bands: acetate, cotton, polyamide, polyester, acrylic, wool. Dye rises through it and each band takes the colour to a different depth.",
  "A grid of six swatches stained with tea, red soil, Indian curry, red beet, sebum and dirty motor oil. Each stain sits differently on the fabric.",
  "Water sweeps across the grid. Some stains fade, others stay.",
  "A white ceramic plate with dried food residue, under spray jets.",
  "A ring of light passes over a swatch and a reflectance curve is drawn beside it. Not real test data.",
];

export function SceneStill({ n, className = "", fit = "cover" }: { n: number; className?: string; fit?: "cover" | "contain" }) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0b0d10] ${className}`}>
      {(["d65", "a", "uv"] as const).map((l) => (
        <img
          key={l}
          src={`/story/scene-${n}-${l}.webp`}
          alt={l === "d65" ? `Illustration: ${ALT[n - 1]}` : ""}
          aria-hidden={l === "d65" ? undefined : true}
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className={`still-${l} absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
        />
      ))}
      <span className="absolute end-2 bottom-2 bg-black/55 px-1.5 text-[11px] text-white/80">Illustration</span>
    </div>
  );
}
