// Mount the real components in a disposable Next app, without project .env files.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "chronicle-visual-"));
try {
  for (const name of ["src", "packages", "package.json", "tsconfig.json", "postcss.config.mjs"]) {
    cpSync(name, join(dir, name), { recursive: true });
  }
  for (const name of ["public", "node_modules", "compendio"]) {
    symlinkSync(resolve(name), join(dir, name), "junction");
  }
  writeFileSync(join(dir, "next.config.mjs"), "export default { devIndicators: false };");
  cpSync("tests/visual/mesa.tsx", join(dir, "src/app/page.tsx"));
  const result = spawnSync("playwright", ["test", "-c", "tests/visual/playwright.config.ts", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: { ...process.env, VISUAL_APP: dir, NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
