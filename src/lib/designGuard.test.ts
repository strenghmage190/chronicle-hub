import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

function sources(dir: string): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
    const file = join(dir, entry.name);
    return entry.isDirectory() ? sources(file) : /\.(?:tsx?|css)$/.test(file) ? [file] : [];
  });
}

it("respeita o contrato de UUID, tipografia, paleta e acessibilidade do Chronicle Hub", () => {
  const violations: string[] = [];
  for (const file of sources("src")) {
    const ui = file.startsWith("src/components/");
    const tsOrTsx = /\.tsx?$/.test(file);
    const tsxUi = ui && /\.tsx$/.test(file);
    const rules: [boolean, RegExp, string][] = [
      [tsOrTsx && file !== "src/lib/utils.ts", /\bcrypto\s*\??\.\s*randomUUID\s*(?:\?\.)?\s*\(/, "use safeUuid()"],
      [ui, /\bfont-serif\b/, "use font-display ou rpg-prose"],
      [ui && /\/Assimila(?:cao|tion)[^/]*\.tsx?$/.test(file), /\bemerald-/, "use os tokens --assim-*"],
      [true, /\bvar\(--font-mono\)/, "use var(--font-jetbrains)"],
      [tsxUi, /<progress\b/, "use barra gravada (.chronicle-progress com role='progressbar')"],
      [true, /background-attachment\s*:\s*fixed/, "quebra mobile; use scroll ou camada fixa"],
      [tsxUi, /bg-\[var\(--accent\)\][^"\n]*\btext-white\b/, "use text-[var(--accent-foreground)]"],
    ];
    const content = readFileSync(file,"utf8");
    for (const [applies,pattern,reason] of rules) {
      const match = applies && pattern.exec(content);
      if (match) violations.push(`${file}:${content.slice(0,match.index).split("\n").length} — ${reason}`);
    }
  }
  expect(violations).toEqual([]);
});
