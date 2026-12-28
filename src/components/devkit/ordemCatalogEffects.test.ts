import { expect, it } from "vitest";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { fromCatalog, sectionOf, toArt } from "../character/ordemAcervo";
import { cast, consultationReason } from "./ordemCasting";
import { powerActivation } from "./ordemPowers";
import { passivePowers, incomingDamage } from "./ordemCatalogEffects";
import { checkBonus, guardBonus } from "./ordemBonuses";
import { modifiedWeapon, arsenal } from "./ordemCombat";

const catalog = buildOrdemOfficialItems().filter(item => ["powers","grimoire"].includes(sectionOf(item) ?? ""))
  .map(item => toArt(fromCatalog(item), false));
const find = (name: string, book = "Livro de Regras") => catalog.find(a => a.name === name && a.book === book)!;
const stats = { pv: 10, pvMax: 30, pe: 50, san: 20, sanMax: 30, pd: 0, determination: false, nex: 55, affinity: "Energia", used: [] };
it("resolve passivos do acervo uma vez, atualiza afinidade e separa RD por elemento", () => {
  const arts = ["Precognição","Sensitivo","Golpe de Sorte","Resistir a Energia","Golpe de Sorte"].map(n => find(n));
  const active = passivePowers(arts, stats);
  expect(checkBonus(active,"Fortitude")).toBe(2);
  expect(checkBonus(active,"Diplomacia")).toBe(5);
  expect(guardBonus(active,0,"Energia")).toMatchObject({ defense:2, rd:20 });
  expect(guardBonus(active,0,"Morte").rd).toBe(0);
  expect(modifiedWeapon(arsenal.arquivo[0],active)).toMatchObject({ threat:18, multiplier:4 });
  expect(guardBonus(passivePowers(arts,{...stats,nex:45}),0,"Energia").rd).toBe(10);
});
it("resolve as duas fontes básicas, absorve o dano físico e preserva o saldo", () => {
  for (const book of ["Livro de Regras","Ordem Paranormal Livro Básico v1.3"]) {
    const art = find("Tela de Ruído",book);
    const active = cast(art,0,stats,null,()=>1).patch.activePowers!;
    expect(incomingDamage(active,12,"Morte").hit).toBe(12);
    const first = incomingDamage(active,12,"Físico");
    expect(first.hit).toBe(0);
    expect(incomingDamage(first.activePowers,20,"Físico").hit).toBe(2);
    expect(active[0].shield).toBe(30);
  }
});
it("troca os dados de retaliação por afinidade e mantém a prévia sem efeito mecânico", () => {
  const art = find("Campo Energético","Projeto Achromatopsia");
  expect(powerActivation(art,0,stats)?.fields.get("Dano")).toContain("3d8");
  expect(powerActivation(art,0,{...stats,affinity:"Morte"})?.fields.get("Dano")).toContain("1d8");
});
it("avalia todas as formas do catálogo sem alterar os registros", () => {
  const before = JSON.stringify(catalog);
  expect(catalog.length).toBeGreaterThan(2000);
  for (const art of catalog) for (const [i, form] of art.forms.entries()) {
    consultationReason(art,form,stats);
    const result = cast(art,i,stats,null,()=>1);
    if (result.applied) expect(Object.values(result.applied.bonuses ?? {}).every(Number.isFinite)).toBe(true);
  }
  expect(JSON.stringify(catalog)).toEqual(before);
});
