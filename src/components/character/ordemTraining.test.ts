import { expect, it } from "vitest";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { trainingChoices } from "./ordemTraining";

it("keeps a single secondary trail and skips its attribute and training milestones", () => {
  const options = {
    edition: "legado" as const, level: 65, role: "Combatente", trail: "Comandante de Campo",
    values: { Tática: 5, Luta: 5, Fortitude: 0, Vontade: 0 },
    items: buildOrdemOfficialItems(), records: [],
  };
  const early = trainingChoices({ ...options, selections: {} });
  expect(early.some(choice => choice.trail === "Guerreiro" && choice.power.name.startsWith("NEX 10%"))).toBe(true);
  expect(trainingChoices({ ...options, values: { ...options.values, Fortitude: 5 }, selections: {} })
    .some(choice => choice.trail)).toBe(false);
  const later = trainingChoices({ ...options, slot: 55, selections: {
    15: { power: "Primeiro", trail: "Guerreiro" }, 35: { power: "Segundo", trail: "Guerreiro" },
  } }).filter(choice => choice.trail);
  expect(later.map(choice => choice.trail)).toEqual(["Guerreiro"]);
  expect(later[0].power.name).not.toMatch(/Grau de Treinamento|Aumento de Atributo/);
  expect(later[0].power.name).not.toMatch(/^NEX (10|20)%/);
});

it("normaliza marcos antigos invertidos e impede novas aquisições fora de ordem", async () => {
  const { orderedSecondary } = await import("./ordemTraining");
  expect(orderedSecondary({
    85: {power: "NEX 10% - Ataque Especial", trail: "Guerreiro"},
    15: {power: "NEX 20% - Ataque Extra", trail: "Guerreiro"},
  })).toEqual([
    {at: 15, power: "NEX 10% - Ataque Especial", trail: "Guerreiro"},
    {at: 85, power: "NEX 20% - Ataque Extra", trail: "Guerreiro"},
  ]);
  const options = trainingChoices({
    edition: "legado", level: 85, slot: 15, role: "Combatente", trail: "Comandante de Campo",
    values: { Tática: 5, Luta: 5 }, items: buildOrdemOfficialItems(), records: [],
    selections: {85: {power: "NEX 10% - Ataque Especial", trail: "Guerreiro"}},
  });
  expect(options.some(choice => choice.trail)).toBe(false);
});
