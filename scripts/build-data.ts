// Compiles content/products/*.json (edited in Keystatic or by hand) into one
// index the site imports. Runs automatically before `dev` and `build`.
// Validates every file so a bad edit fails the build with a clear message.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";

const STAIN = ["starch", "fat", "sebum", "protein", "bleachable", "particulate", "cosmetic", "dye", "food"] as const;
const Product = z.object({
  order: z.number(),
  code: z.string().nullable(),
  slug: z.string().regex(/^[a-z0-9-]+$/, "slug: lowercase letters, numbers and dashes only"),
  name: z.string().min(1),
  family: z.enum(["fabrics", "standards", "stains", "plates"]),
  fibre: z.string().optional(),
  form: z.string().optional(),
  state: z.enum(["RFD", "Greige", "Dyed", "Stained"]).optional(),
  uses: z.array(z.string()).default([]),
  stainType: z.enum(STAIN).optional(),
  baseFabric: z.string().optional(),
  asian: z.boolean().optional(),
  inHouse: z.boolean().optional(),
  standards: z.array(z.string()).optional(),
  formats: z.array(z.string()).optional(),
  description: z.string().optional(),
  photo: z.string().optional(),
  tint: z.string().optional(),
  sourceName: z.string().optional(),
  confirm: z.array(z.string()).optional(),
  hidden: z.boolean().optional(),
});

const dir = "content/products";
const out: unknown[] = [];
const seen = new Map<string, string>();
let failed = false;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const raw = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  // Keystatic writes empty optional fields as "" or null; normalise.
  for (const k of Object.keys(raw)) if (raw[k] === "" || (raw[k] === null && k !== "code")) delete raw[k];
  if (raw.code === "") raw.code = null;
  raw.slug = f.replace(/\.json$/, ""); // file name is the URL
  const r = Product.safeParse(raw);
  if (!r.success) {
    failed = true;
    console.error(`✗ ${f}: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
    continue;
  }
  if (seen.has(r.data.slug)) {
    failed = true;
    console.error(`✗ ${f}: slug "${r.data.slug}" also used by ${seen.get(r.data.slug)}`);
  }
  seen.set(r.data.slug, f);
  if (r.data.hidden) continue;
  // Internal notes never ship to the browser.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { confirm: _c, sourceName: _s, hidden: _h, ...pub } = r.data;
  out.push(pub);
}
if (failed) process.exit(1);
out.sort((a, b) => (a as { order: number }).order - (b as { order: number }).order);
writeFileSync("src/data/products.generated.json", JSON.stringify(out));
console.log(`✓ ${out.length} products → src/data/products.generated.json`);
// The header needs to know, on any product page, which firm the product belongs to.
const tfi = out.filter((p) => ["stains", "plates"].includes((p as { family: string }).family)).map((p) => (p as { slug: string }).slug);
writeFileSync("src/data/tfi-slugs.generated.json", JSON.stringify(tfi));
