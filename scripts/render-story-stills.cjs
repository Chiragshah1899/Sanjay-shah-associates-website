/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Renders the homepage 3D story into still images, the ones shown when the
 * 3D version is off (src/components/story/SceneStill.tsx).
 *   1. npm run build && npx next start -p 3100
 *   2. node scripts/render-story-stills.cjs        (writes review/stills/raw-*.png)
 *   3. python3 scripts/crop-story-stills.py         (writes public/story/scene-N-LIGHT.webp)
 * Needs Playwright with Chromium; renders with SwiftShader, so no GPU needed.
 */
require("fs").mkdirSync("review/stills", { recursive: true });
const { chromium } = require("playwright");
const [W, H] = [1600, 1000];
const lights = (process.argv[2] || "d65,a,uv").split(",");
const only = process.argv[3] ? process.argv[3].split(",").map(Number) : [0,1,2,3,4,5,6,7];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const light of lights) {
    const ctx = await b.newContext({ viewport: { width: W, height: H } });
    await ctx.addInitScript((l) => localStorage.setItem("ssa-light", JSON.stringify(l)), light);
    const pg = await ctx.newPage();
    await pg.goto((process.env.BASE || "http://localhost:3100") + "/", { waitUntil: "networkidle" });
    await pg.addStyleTag({ content: `.story-content, header, .story-scrim, .story-grain, aside, .story-stage-col nav, .story-stage-col button, .story-stage-col [class*="pointer-events"] { visibility: hidden !important; } .story-stage-col canvas { visibility: visible !important; }` });
    await pg.waitForTimeout(4000);
    for (const k of only) {
      await pg.evaluate((k) => document.querySelectorAll("[data-scene-block]")[k].scrollIntoView({ block: "center" }), k);
      await pg.waitForTimeout(k === 0 ? 4500 : 3500);
      const mode = await pg.evaluate(() => document.querySelector("[data-story]").dataset.mode);
      await pg.locator(".story-stage-col canvas").screenshot({ path: `review/stills/raw-${light}-${k + 1}.png` });
      console.log(light, k + 1, mode);
    }
    await ctx.close();
  }
  await b.close();
})();
