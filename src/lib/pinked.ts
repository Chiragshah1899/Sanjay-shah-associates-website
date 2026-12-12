/** CSS clip-path polygon with pinking-shear teeth on all four edges. */
export function pinkedClip(teeth = 18, depth = 1.6): string {
  const pts: string[] = [];
  const step = 100 / teeth;
  const d = depth;
  // top: left → right
  for (let i = 0; i < teeth; i++) pts.push(`${i * step}% ${d}%`, `${(i + 0.5) * step}% 0%`);
  // right: top → bottom
  for (let i = 0; i < teeth; i++) pts.push(`${100 - d}% ${i * step}%`, `100% ${(i + 0.5) * step}%`);
  // bottom: right → left
  for (let i = 0; i < teeth; i++) pts.push(`${100 - i * step}% ${100 - d}%`, `${100 - (i + 0.5) * step}% 100%`);
  // left: bottom → top
  for (let i = 0; i < teeth; i++) pts.push(`${d}% ${100 - i * step}%`, `0% ${100 - (i + 0.5) * step}%`);
  return `polygon(${pts.join(",")})`;
}

/** Small deterministic hash so illustrations vary per code without randomness at render. */
export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** SVG path for a rectangle with pinked (zig-zag) edges. */
export function pinkedRectPath(x: number, y: number, w: number, h: number, tooth = 6, depth = 3): string {
  const nx = Math.max(2, Math.round(w / tooth));
  const ny = Math.max(2, Math.round(h / tooth));
  const sx = w / nx;
  const sy = h / ny;
  let d = `M${x},${y + depth}`;
  for (let i = 0; i < nx; i++) d += `L${x + (i + 0.5) * sx},${y}L${x + (i + 1) * sx},${y + depth}`;
  for (let i = 0; i < ny; i++) d += `L${x + w},${y + (i + 0.5) * sy}L${x + w - depth},${y + (i + 1) * sy}`;
  for (let i = 0; i < nx; i++) d += `L${x + w - (i + 0.5) * sx},${y + h}L${x + w - (i + 1) * sx},${y + h - depth}`;
  for (let i = 0; i < ny; i++) d += `L${x},${y + h - (i + 0.5) * sy}L${x + depth},${y + h - (i + 1) * sy}`;
  return d + "Z";
}
