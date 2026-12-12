// Usage after next build: node scripts/measure-route-js.mjs [distDir]
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.argv[2] || process.env.NEXT_DIST_DIR || ".next";
const read = file => readFileSync(join(root, file));
const { pages } = JSON.parse(read("app-build-manifest.json"));
const layouts = Object.keys(pages).filter(path => path.endsWith("/layout"));
const sizes = new Map();

function bytes(file) {
  if (!sizes.has(file)) sizes.set(file, gzipSync(read(file)).length);
  return sizes.get(file);
}

// Count each JS chunk once per cold route, including parent layouts.
// This excludes dynamic chunks, prefetches and any runtime traffic.
const routes = Object.keys(pages).filter(path => path.endsWith("/page")).sort().map(page => {
  const parents = layouts.filter(layout => page.startsWith(layout.slice(0, -"layout".length)));
  const files = new Set([page, ...parents].flatMap(key => pages[key]).filter(file => file.endsWith(".js")));
  return { page, files: files.size, gzipBytes: [...files].reduce((sum, file) => sum + bytes(file), 0) };
});

const fonts = JSON.parse(read("server/next-font-manifest.json")).app;
const rootFonts = new Set(Object.entries(fonts)
  .filter(([key]) => key.replaceAll("\\", "/").endsWith("/app/layout"))
  .flatMap(([, files]) => files));
const preloadBytes = [...rootFonts].reduce((sum, file) => sum + statSync(join(root, file)).size, 0);
console.log(JSON.stringify({ rootFontPreloads: rootFonts.size, preloadBytes, routes }, null, 2));
