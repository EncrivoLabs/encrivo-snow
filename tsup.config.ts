import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"] as ("esm" | "cjs")[],
  dts: true,
  sourcemap: true,
  target: "es2020",
  external: ["react"],
};

export default defineConfig([
  { ...shared, entry: { index: "src/index.ts" }, clean: true },
  // The React entry is a client component, so Next.js can use it from a
  // server layout
  { ...shared, entry: { react: "src/react.tsx" }, banner: { js: '"use client";' } },
]);
