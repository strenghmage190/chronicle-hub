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
  const ceremony = powers.find(power => power.family === "Cerimônias" && power.level === 3);
  expect(ceremony?.level).toBe(3);
  expect(powers.some(power => power.amalgam && power.cost)).toBe(true);
});

it("shows the same V5 powers as the wizard and uses real ritual levels", () => {
  const { powers } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  expect(powers.filter((power) => power.name === "Telepatia")).toEqual([
    expect.objectContaining({ discipline: "Auspícios", level: 5 }),
  ]);
  expect(powers).toContainEqual(expect.objectContaining({
    name: "Comunicar-se com o Senhor", discipline: "Feitiçaria de Sangue", level: 2,
  }));
  expect(powers).toContainEqual(expect.objectContaining({
    titleEn: "Unseen Underground", discipline: "Feitiçaria de Sangue", level: 1,
  }));
  expect(powers.some((power) => power.name === "Proteção" && power.level === 1)).toBe(false);
});

it("preserva nível, fonte e disciplina aplicável a cada família V5", () => {
  const { powers } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  const entries = [
    ["Estaca da Dissolução Tardia", "Rituais", "Feitiçaria de Sangue", 5],
    ["Bênção Lazarena", "Cerimônias", "Oblívio", 5],
    ["Impulso Aéreo", "Alquimia", "Alquimia Sangue-Ralo", 4],
    ["Panaceia (Obeah)", "Disciplinas", "Auspícios", 2],
  ] as const;
  for (const [name, family, discipline, level] of entries) {
    expect(powers.find(p => p.name === name)).toMatchObject({ family, discipline, level, source: expect.any(String) });
  }
  expect(powers.find(p => p.name === "Proteção")).toMatchObject({
    family: "Rituais", level: null, titleEn: "Ward", section: "Regras Gerais: Proteções e Círculos de Proteção",
  });
  expect(powers.every(p => !p.name.includes("*") && !p.section.includes("*"))).toBe(true);
});

it("mantém os rituais específicos do V20 e a progressão do homebrew", () => {
  const item = { ...createEmptyHomebrewItem("vtm_v20"), id: "ritual", categoria: "Ritual Taumatúrgico / Necromântico",
    nome: "Travessia", subcategoria: "Necromancia", nivelOuCirculo: "Nível 6" };
  const { powers } = vampireSheetCatalog("vtm_v20", [item]);
  expect(powers).toHaveLength(1);
  expect(powers[0]).toMatchObject({ family: "Rituais", discipline: "Necromancia", level: 6 });
});

it("reconhece traduções invertidas nos suplementos e o ritual de Rea dentro do capítulo de Oblívio", () => {
  const { powers } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  expect(powers.find(p => p.name === "Despertar o Jardim")).toMatchObject({
    titleEn: "Coax the Garden", family: "Rituais", section: "Rituais Bahari", level: 1,
  });
  expect(powers.find(p => p.name === "Beijo Persistente" && p.qualifier === "Errata")).toMatchObject({
    titleEn: "Lingering Kiss", discipline: "Presença", level: 2,
  });
  expect(powers.find(p => p.name === "Abrandar o Medo")).toMatchObject({
    titleEn: "Dampen the Fear", section: "Rituais da Igreja de Caim", level: 1,
  });
  expect(powers.find(p => p.name === "Invisível no Subterrâneo")).toMatchObject({
    titleEn: "Unseen Underground", qualifier: "Ritual de Rea", family: "Rituais", discipline: "Feitiçaria de Sangue", level: 1,
  });
});

it("filtra entradas meta TIPO das disciplinas, popula 5 níveis de Loresheets e limpa títulos de Alquimia", () => {
  const { powers, advantages, disciplineMeta } = vampireSheetCatalog("vtm_v5", getOfficialCompendiumItems("vtm_v5"));
  expect(powers.some(p => /^tipo$/i.test(p.name))).toBe(false);
  expect(disciplineMeta["Auspícios"]).toContain("Fleumático");
  expect(powers.some(p => /CADA MÉTODO CONTA/.test(p.section))).toBe(false);
  const bahari = advantages.find(a => a.type === "loresheet" && a.name.includes("Bahari"));
  expect(bahari?.levels).toHaveLength(5);
});
