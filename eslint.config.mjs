import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // three.js objects are created once and changed every frame inside
    // useFrame; that is the intended React Three Fiber pattern.
    files: ["src/components/story/three/**", "src/components/pagestory/**", "src/components/film/FilmCanvas.tsx", "src/components/film/FilmStage.tsx", "src/components/backdrop/BackdropCanvas.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
