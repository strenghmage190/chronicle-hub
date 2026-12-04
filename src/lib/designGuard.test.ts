import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

function sources(dir: string): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
    const file = join(dir, entry.name);
    return entry.isDirectory() ? sources(file) : /\.tsx?$/.test(file) ? [file] : [];
  });
}

it("respeita o contrato de UUID, tipografia e paleta do Chronicle Hub", () => {
  const violations: string[] = [];
  for (const file of sources("src")) {
    const ui = file.startsWith("src/components/");
    const rules: [boolean, RegExp, string][] = [
      [file !== "src/lib/utils.ts", /\bcrypto\s*\??\.\s*randomUUID\s*(?:\?\.)?\s*\(/, "use safeUuid()"],
      [ui, /\bfont-serif\b/, "use font-display ou rpg-prose"],
      [ui && /\/Assimila(?:cao|tion)[^/]*\.tsx?$/.test(file), /\bemerald-/, "use os tokens --assim-*"],
    ];
    const content = readFileSync(file,"utf8");
    for (const [applies,pattern,reason] of rules) {
      const match = applies && pattern.exec(content);
      if (match) violations.push(`${file}:${content.slice(0,match.index).split("\n").length} — ${reason}`);
    }
  }
  expect(violations).toEqual([]);
});
