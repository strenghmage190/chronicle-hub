// Run from the repository root. Explicit test arguments are exact paths.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import postcss from "postcss";

function git(...args) {
  return execFileSync("git", [...args, "-z"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 })
    .split("\0").filter(Boolean);
}
const untracked = git("ls-files", "--others", "--exclude-standard");
const files = new Set([...git("ls-files"), ...untracked].filter(file => existsSync(file)));
const tests = new Set(["src/lib/designGuard.test.ts", "src/lib/skills.test.ts"]);
for (const file of process.argv.slice(2)) {
  if (!files.has(file) || !/^src\/.+\.test\.ts$/.test(file)) throw Error("Teste inválido ou ausente: " + file);
  tests.add(file);
}
for (const file of [...git("diff", "--name-only", "HEAD"), ...untracked]) {
  if (!file.startsWith("src/") || !/\.tsx?$/.test(file)) continue;
  const test = file.replace(/(?:\.test)?\.tsx?$/, ".test.ts");
  if (files.has(test) && !test.endsWith(".emulator.test.ts")) tests.add(test);
}

const css = [...files].filter(file => file.endsWith(".css"));
for (const from of css) postcss.parse(readFileSync(from, "utf8"), { from });
console.log(css.length, "arquivos CSS verificados");
execFileSync("vitest", ["run", ...tests], { stdio: "inherit" });

// Next typegen rewrites next-env.d.ts and may edit tsconfig. Keep both and
// the route validators private to this run, even with a dev server active.
const cwd = mkdtempSync(join(tmpdir(), "chronicle-verify-"));
try {
  symlinkSync(resolve("node_modules"), join(cwd, "node_modules"), "junction");
  for (const file of files) {
    if (!/\.(?:[cm]?[jt]sx?|css|json)$/.test(file)) continue;
    if (!/^(src|packages|compendio)\//.test(file) && !/\.tsx?$/.test(file)
      && !["package.json", "tsconfig.json"].includes(file)) continue;
    const target = join(cwd, file);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
  }
  const options = { cwd, stdio: "inherit", env: { ...process.env, NEXT_DIST_DIR: ".next", NEXT_TELEMETRY_DISABLED: "1" } };
  execFileSync("next", ["typegen"], options);
  execFileSync("npm", ["run", "typecheck"], options);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
