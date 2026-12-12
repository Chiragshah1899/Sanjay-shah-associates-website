// Prints /print/product-guide and /print/stain-list to PDF in public/downloads.
// Run with the site running locally: npm run build && npm start, then `npx tsx scripts/make-pdfs.ts`
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
// Uses the machine's Playwright (not a site dependency).
const { chromium } = createRequire(import.meta.url)("playwright") as typeof import("playwright");

const base = process.env.BASE_URL ?? "http://localhost:3000";
mkdirSync("public/downloads", { recursive: true });
const b = await chromium.launch();
const p = await b.newPage();
for (const [path, out] of [["/print/product-guide", "SSA-product-guide.pdf"], ["/print/stain-list", "TFI-stain-list.pdf"]]) {
  await p.goto(base + path, { waitUntil: "networkidle" });
  await p.pdf({ path: `public/downloads/${out}`, format: "A4", margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" }, printBackground: true });
  console.log("✓", out);
}
await b.close();
