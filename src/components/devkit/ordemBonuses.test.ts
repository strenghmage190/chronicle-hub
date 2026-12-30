import { expect, it } from "vitest";
import { consultationReason, cast, grimoire, type Art } from "./ordemCasting";
import { advancePowerTurn } from "./ordemPowers";
import { bonus, checkBonus, bonusDamage, guardBonus } from "./ordemBonuses";
import { damage, arsenal } from "./ordemCombat";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { fromCatalog, toArt } from "../character/ordemAcervo";

const stats = { pe: 20, pd: 0, pv: 10, pvMax: 20, san: 20, sanMax: 30, used: [], determination: false };
const ritual = (name: string): Art => ({ name, detail: "Sangue", book: "Livro de Regras", kind: "Ritual", circle: 1,
  forms: [{ label: "Base", cost: 1, text: "", facts: { duration: "Cena" } }] });

it("aplica defesa, RD, perícia e dano por duas rodadas e restaura a base", () => {
  const art: Art = { ...grimoire.arquivo[2], forms: [{ label: "Base", cost: 2,
    text: "Duração: 2 rodadas\nDefesa: +4\nRD: 3\nPontaria: +5\nBônus de dano: +1d6 + 2" }] };
  const patch = cast(art, 0, stats, null, () => 1).patch;
  const active = advancePowerTurn(patch).activePowers;
  expect(guardBonus(active, 2, "Físico")).toMatchObject({ defense: 4, rd: 3 });
  expect(checkBonus(active, "Pontaria")).toBe(5);
  expect(checkBonus(active, "Luta")).toBe(0);
  expect(bonusDamage(active, arsenal.arquivo[0])).toMatchObject({ faces: [6], fixed: 2 });
  const ended = advancePowerTurn({ activePowers: active }).activePowers;
  expect(bonus(ended, ["defense"])).toBe(0);
  expect(checkBonus(ended, "Pontaria")).toBe(0);
  expect(bonusDamage(ended, arsenal.arquivo[0]).faces).toEqual([]);
});

it("não acumula rituais na mesma perícia nem troca o treino de base", () => {
  const art = ritual("Coincidência Forçada");
  const patch = cast(art, 0, stats, null, () => 1).patch;
  const active = cast(art, 0, { ...stats, ...patch }, null, () => 1).patch.activePowers!;
  expect(active).toHaveLength(1);
  expect(checkBonus(active, "Ocultismo")).toBe(2);
  expect(checkBonus(active)).toBe(0);
});

it("limita a arma escolhida e não multiplica dados extras no crítico", () => {
  const [gun, blade] = arsenal.arquivo;
  const art = ritual("Amaldiçoar Arma (Sangue)");
  art.forms[0].facts!.damage = "1d6";
  const result = cast(art, 0, stats, null, () => 1, { weapon: gun.name });
  expect(result.effects).toEqual([]);
  const active = result.patch.activePowers!;
  expect(damage(gun, 2, true, [], active).faces).toHaveLength(7);
  expect(damage(blade, 2, false, [], active).faces).toHaveLength(1);
});


it("aplica as formas do catálogo só ao alvo local", () => {
  const items = buildOrdemOfficialItems().filter(item => item.livro_fonte === "Livro de Regras");
  const art = toArt(fromCatalog(items.find(item => item.nome === "Armadura de Sangue")!), false);
  expect(consultationReason(art, art.forms[2], { ...stats, affinity: "Sangue", nex: 99 })).toBe("");
  expect(consultationReason(art, art.forms[2], { ...stats, affinity: "Morte", nex: 99 })).toContain("afinidade");
  expect(art.reference).toBe(false);
  const active = cast(art, 1, stats, null, () => 1).patch.activePowers!;
  expect(guardBonus(active, 4, "Físico")).toMatchObject({ defense: 6, rd: 5 });
  expect(guardBonus(active, 4, "Paranormal").rd).toBe(0);
  expect(cast(art, 1, stats, null, () => 1, { other: true }).patch.activePowers).toBeUndefined();
});

it("limita o bônus de resistência aos testes contra o paranormal", () => {
  const active = cast(ritual("Proteção contra Rituais"), 0, stats, null, () => 1).patch.activePowers!;
  expect(checkBonus(active, "Reflexos")).toBe(0);
  expect(checkBonus(active, "Reflexos", undefined, true)).toBe(5);
  expect(guardBonus(active, 0, "Físico").rd).toBe(0);
  expect(guardBonus(active, 0, "Paranormal").rd).toBe(5);
});

it("aplica o bônus de afinidade apenas quando habilitado e não transforma ignorar RD em proteção", () => {
  const art: Art = { ...grimoire.arquivo[2], detail: "Energia", forms: [{ label: "Base", cost: 1,
    text: "Duração: Turno\nIgnora 10 de RD.\nDefesa: +2\nAfinidade: Defesa: +5\nRD: 4 · Físico" }] };
  const active = (affinity: string) => cast(art, 0, { ...stats, affinity, nex: 55 }, null, () => 1).patch.activePowers!;
  expect(guardBonus(active("Morte"), 0, "Físico")).toMatchObject({ defense: 2, rd: 0 });
  expect(guardBonus(active("Energia"), 0, "Físico")).toMatchObject({ defense: 5, rd: 4 });
  expect(advancePowerTurn({ activePowers: active("Energia") }).activePowers).toEqual([]);
});

it("rola a cura imediata sem antecipar o dado extra dos ataques", () => {
  const art = ritual("Impulso");
  art.forms[0].facts = { duration: "Cena", damage: "+1d6", healing: "1d8 PV" };
  const result = cast(art, 0, stats, null, () => 4);
  expect(result.effects).toHaveLength(1);
  expect(result.effects[0]).toMatchObject({ resource: "PV", total: 4 });
  expect(result.applied?.damageDice).toBe("1d6");
});

it("registra só as origens que entraram na soma de efeitos", () => {
  const effect = (name: string, amount: number, ritual = true) => ({
    name, duration: "Cena", affinity: "", note: "", ritual, bonuses: { checks: amount },
  });
  const parts: [string, number][] = [];
  const effects = [effect("Fraco", 1), effect("Forte", 3), effect("Penalidade", -2), effect("Talento", 5, false)];
  expect(checkBonus(effects, "Luta", undefined, false, parts)).toBe(6);
  expect(parts).toEqual([["Talento", 5], ["Forte", 3], ["Penalidade", -2]]);
  const damage: [string, number][] = [];
  bonusDamage([{ ...effects[0], damageDice: "1d6+1" }, { ...effects[1], damageDice: "2d6+3" }], arsenal.arquivo[0], damage);
  expect(damage).toEqual([["Forte", 3]]);
});
