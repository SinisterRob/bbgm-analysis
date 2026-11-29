// extension/build.mjs
// Bundles the Manifest V3 content script, demo harness, and unit tests using esbuild.
import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname);
const distDir = path.join(root, "dist");
const testDir = path.join(root, "dist-tests");

fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(testDir, { recursive: true });

// 1. Production Manifest V3 content script (self-contained IIFE)
await esbuild.build({
  entryPoints: [path.join(root, "src", "content.ts")],
  bundle: true,
  format: "iife",
  target: ["chrome114", "firefox115"],
  outfile: path.join(distDir, "content.js"),
  minify: false,
  sourcemap: false
});

// 2. Standalone local preview / demo bundle (same UI component, no IndexedDB needed)
await esbuild.build({
  entryPoints: [path.join(root, "src", "demo.ts")],
  bundle: true,
  format: "iife",
  target: ["chrome114", "firefox115"],
  outfile: path.join(distDir, "demo.js"),
  minify: false
});

// 3. Unit tests bundle for node --test
await esbuild.build({
  entryPoints: [path.join(root, "tests", "scoring.test.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  target: ["node20"],
  outfile: path.join(testDir, "scoring.test.mjs")
});

// Copy static extension assets into dist/ (load extension/dist/ directly in Chrome/Firefox)
for (const file of ["manifest.json", "popup.html"]) {
  fs.copyFileSync(path.join(root, file), path.join(distDir, file));
}

console.log("[BUILD] Built Manifest V3 extension into extension/dist/");
