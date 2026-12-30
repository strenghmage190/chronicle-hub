import { expect, it } from "vitest";
import { needsTraining, orderStudySkills, skillCatalog } from "./ordemSkillCatalog";

const list = skillCatalog("arquivo").list;
const training = (skill: string) => skill === "Investigação" ? 10 : skill === "Medicina" ? 5 : 0;

it("ordena o índice pelo treino atual sem alterar o catálogo da ficha", () => {
  const ordered = orderStudySkills(list, training);
  expect(ordered).toHaveLength(28);
  expect(ordered.slice(0, 3).map(s => s.name)).toEqual(["Investigação", "Medicina", "Acrobacia"]);
  expect(list[0].name).toBe("Acrobacia");
});

it("mostra recentes pela última utilização, respeitando o recorte visível", () => {
  const selected = list.filter(s => s.name === "Investigação" || s.name === "Crime");
  expect(orderStudySkills(selected, training, ["Crime", "Medicina", "Investigação"]).map(s => s.name))
    .toEqual(["Crime", "Investigação"]);
});

it("distingue treinamento de um teste comum e aceita treino temporário", () => {
  expect(needsTraining("Tecnologia", 0)).toBe(true);
  expect(needsTraining("Tecnologia", 5)).toBe(false);
  expect(needsTraining("Medicina", 0)).toBe(false);
  expect(needsTraining(undefined, 0)).toBe(false);
});
