import { expect, it } from "vitest";
import { getOfficialCompendiumItems } from "./officialCatalog";
import { mergeCompendiumItems } from "./merge";
import { createEmptyHomebrewItem } from "./schema";
import { vampireSheetCatalog } from "./vampireSheetCatalog";

it.each(["vtm_v5", "vtm_v20"] as const)("adapta poderes e vantagens da campanha para %s", system => {
  const power = { ...createEmptyHomebrewItem(system), id: "p", nome: "Névoa Rubra",
    categoria: "Disciplina", subcategoria: "Sangue", nivelOuCirculo: "Nível 3" };
  const flaw = { ...power, id: "f", nome: "Marca", categoria: "Defeito", isVisibleToPlayers: false };
  const items = mergeCompendiumItems(getOfficialCompendiumItems(system), [power, flaw]);
  const { powers, advantages } = vampireSheetCatalog(system, items);
  expect(powers[0]).toMatchObject({ name: "Névoa Rubra", level: 3, discipline: "Sangue", private: false });
  expect(advantages[0]).toMatchObject({ name: "Marca", minDots: 3, type: "flaw", private: true });
  expect(powers.length).toBeGreaterThan(5);
});

it("extrai nível e tradução das cerimônias da seção correta", () => {
  const { powers } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  const ceremony = powers.find(power => power.discipline.startsWith("Cerimônias") && power.discipline.includes("Nível 3"));
  expect(ceremony?.level).toBe(3);
  expect(powers.some(power => power.amalgam && power.cost)).toBe(true);
});

it("shows the same V5 powers as the wizard and uses real ritual levels", () => {
  const { powers } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  expect(powers.filter((power) => power.name === "Telepatia")).toEqual([
    expect.objectContaining({ discipline: "Auspícios", level: 5 }),
  ]);
  expect(powers).toContainEqual(expect.objectContaining({
    name: "Comunicar-se com o Senhor", discipline: "Rituais de Feitiçaria de Sangue", level: 2,
  }));
  expect(powers).toContainEqual(expect.objectContaining({
    name: "Unseen Underground", discipline: "Rituais de Feitiçaria de Sangue", level: 2,
  }));
  expect(powers.some((power) => power.name === "Proteção" && power.level === 1)).toBe(false);
});
