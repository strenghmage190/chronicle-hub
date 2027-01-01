import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "postcss";

function luminance(hex: string) {
  const [r, g, b] = hex.slice(1).match(/../g)!.map(pair => {
    const v = parseInt(pair, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

it("isola o Arquivo e mantém os cinco pares de texto e fundo em AA", () => {
  const css = parse(readFileSync("public/travessia/ordem1.css", "utf8"));
  const tokens = new Map<string, string>();
  css.walkRules(rule => {
    for (const selector of rule.selectors) expect(selector).toMatch(/\.dk\.op1|data-ordem-edition="arquivo"|data-travessia/);
  });
  css.walkDecls(decl => { tokens.set(decl.prop, decl.value); });
  for (const name of ["sangue", "morte", "conhecimento", "energia", "medo"]) {
    const key = "--op1-" + name;
    const text = luminance(tokens.get(key)!);
    const field = luminance(tokens.get(key + "-campo")!);
    expect((text + .05) / (field + .05)).toBeGreaterThanOrEqual(4.5);
    expect((text + .05) / (luminance("#120e0c") + .05)).toBeGreaterThanOrEqual(4.5);
    const path = "/images/ordem/elements/" + name + "-symbol.webp";
    expect(tokens.get(key + "-sigilo")).toContain(path);
    expect(existsSync("public" + path)).toBe(true);
  }
});
