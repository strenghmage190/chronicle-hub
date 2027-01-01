import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { bestiary, imageFor, portraits } from "./ordemBestiary";

const items = buildOrdemOfficialItems();
it("abre as ameaças sem inventar defesa para a Anomalia", () => {
  const rows = bestiary(items);
  expect(rows).toHaveLength(89);
  expect(rows.find(r => r.name === "Anomalia")?.defense).toBeUndefined();
  const zombie = rows.find(r => r.name === "Zumbi de Sangue")!;
  expect(zombie).toMatchObject({ vd:20, hp:45, defense:17, element:"Sangue" });
  const a = zombie.create("a"), b = zombie.create("b");
  expect(a.profile).not.toBe(b.profile);
  expect(a.profile?.weak).toBe("Morte");
  expect(imageFor(a.portrait)).toContain("Miniatura");
  expect(imageFor("https://example.com")).toBeUndefined();
  for (const [name, paths] of Object.entries(portraits)) {
    expect(rows.some(r => r.name === name)).toBe(true);
    for (const path of paths) expect(existsSync("public" + imageFor(path))).toBe(true);
  }
});
it("filtra as 61 ameaças dos dois livros e separa as fontes adicionais",()=>{
  const rows=bestiary(items);
  expect(rows.filter(r=>r.official)).toHaveLength(61);
  expect(rows.filter(r=>r.book==="Sobrevivendo ao Horror")).toHaveLength(12);
  expect(rows.find(r=>r.name==="Zumbi de Sangue")?.create("c").profile).toMatchObject({dt:"15",mental:"2d6"});
  expect(imageFor("javascript:alert(1)")).toBeUndefined();
});
