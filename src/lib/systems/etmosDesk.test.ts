import { it, expect } from "vitest";
import {
  attackTest,
  profile,
  bestiary,
  creature,
  rollOrder,
  schedule,
  eventRoll,
  advanceTurn,
  complexity,
} from "./etmosDesk";
it("monta períodos e trata a ausência de pares", () => {
  expect(schedule("Exames").map((x) => x.name)).toEqual(["Aula", "Aula", "Extracurricular", "Tempo livre"]);
  expect(schedule("Excursão")).toHaveLength(2);
  expect(schedule("Semana de palestras")).toHaveLength(3);
  const values = [0, 0.9];
  expect(eventRoll(1, () => values.shift()!).band).toBe(-1);
  for (const n of [2, 3, 4, 5, 6]) {
    const dice = Array.from({ length: 6 }, (_, i) => (i < n ? 0 : i / 6));
    expect(eventRoll(3, () => dice.shift()!).band).toBe(Math.min(n - 2, 3));
  }
});
it("distingue fichas base, variantes e limites", () => {
  expect(bestiary).toHaveLength(21);
  expect(bestiary.filter((b) => b.custom)).toHaveLength(5);
  expect(creature(bestiary[0], "c").sceneResources?.map((r) => r.max)).toEqual([7, 6]);
  expect([0, 1, 2, 3, 4, 5, 6].map(complexity)).toEqual([
    "Regular",
    "Regular",
    "Difícil",
    "Difícil",
    "Complexa",
    "Complexa",
    "Milagre",
  ]);
});
it("desempata a favor do jogador, renova a reação na entrada e mantém condições", () => {
  const npc = creature(bestiary[0], "npc");
  const pc = { ...npc, id: "a", characterId: "p", kind: "pc" as const, sceneResources: undefined };
  const entries = rollOrder(
    [npc, pc],
    [{ id: "p", systemData: { Corpo: 0, practice: ["Pronto para ação"] } }],
    () => 0,
  );
  expect(entries.map((e) => [e.id, e.initiative])).toEqual([
    ["a", 5],
    ["npc", 5],
  ]);
  entries.forEach((e) => (e.conditions = ["Reação usada", "Cansado"]));
  const s = advanceTurn({ entries, active: true, round: 1, turnIndex: 1, sceneName: "Aula" });
  expect(s.round).toBe(2);
  expect(s.entries[0].conditions).toEqual(["Cansado"]);
  expect(s.entries[1].conditions).toContain("Reação usada");
});

it("registra planta com zeros e rola Corpo, inclusive vinculada a um NPC", () => {
  const plant = bestiary.find((b) => b.name === "Planta predatória avançada")!;
  const row = creature(plant, "planta", () => 0, { id: "n", name: "Dália" });
  expect(row).toMatchObject({ initiative: 8, npcId: "n", name: "Dália" });
  expect(profile(row)).toMatchObject({ body: 6, mind: 0, soul: 0, move: 0 });
  expect(row.sceneResources?.map((r) => r.max)).toEqual([10, 4]);
  expect(rollOrder([row], [], () => 0.99)[0].initiative).toBe(18);
  expect(profile({ ...row, name: plant.name, etmosModel: undefined })).toBe(plant);
  expect(profile({ ...row, etmosModel: undefined })).toBeUndefined();
  const variant = profile({ ...row, etmosCombatant: "Corpo" })!;
  expect(attackTest(variant, "Pancada", "Corpo", 6, () => 0)?.total).toBe(8);
  expect(plant.combatant).toBe(false);
  expect(attackTest(plant, "Pancada", "Corpo", 6, () => 0)?.total).toBe(2);
});

it("distingue Combatente, teste do alvo e ataques sem teste do atacante", () => {
  const [curupira, seco] = bestiary;
  expect(attackTest(curupira, "Pancada pesada", "Corpo", 6, () => 0)?.total).toBe(5);
  expect(attackTest(seco, "Toque arrepiante", "Alma", 6, () => 0)?.bonus).toBe(0);
  expect(attackTest(curupira, "Explosão elemental", "Corpo", 6)).toBeNull();
  expect(attackTest(seco, "Grito fúnebre", "Corpo", 6)).toBeNull();
});

it("preserva ajustes de uma criatura de cena sem alterar o modelo", () => {
  const model = bestiary[0];
  const row = creature(model, "c", () => 0, undefined, { body: 2, mind: 0, soul: 5, wounds: 9 });
  expect(row.initiative).toBe(4);
  expect(row.sceneResources?.map(r => r.max)).toEqual([9, 9]);
  expect(profile(JSON.parse(JSON.stringify(row)))).toMatchObject({ body: 2, mind: 0, soul: 5 });
  expect(profile(creature(model, "d"))).toBe(model);
});
