import { expect, it } from "vitest";
import { createDefaultOrdemData } from "@/lib/systems/ordem";
import { applySheetFields } from "@/lib/systems/sheetPatch";
import { progressionFor, advanceFields, improveFields, spendChoice, trailFields } from "./ordemProgression";
const agent = {
  ...createDefaultOrdemData(),
  classe: "Combatente",
  nex: 5,
  pvMax: 24,
  pvCurrent: 0,
  peMax: 4,
  sanMax: 12,
  pdMax: 8,
};
it("aplica diferenças de NEX sem curar ou apagar bônus, e respeita 99%", () => {
  const fields = advanceFields(agent, "arquivo", 20);
  expect(fields).toMatchObject({ nex: 20, pvMax: 39, peMax: 16, sanMax: 21, pdMax: 23 });
  const up = applySheetFields(agent, fields);
  expect(up.pvCurrent).toBe(0);
  expect(advanceFields(up, "arquivo", 5)).toMatchObject({ pvMax: 24, sanMax: 12 });
  expect(advanceFields({ ...agent, nex: 95 }, "arquivo", 99)).toMatchObject({ pvMax: 29 });
  expect(advanceFields(agent, "arquivo", NaN)).toEqual({});
});
it("aplica estágios e Durão só uma vez", () => {
  const survivor = {
    ...agent,
    classe: "Sobrevivente",
    trilha: "Durão",
    nex: 0,
    pvMax: 9,
    sanMax: 8,
    peMax: 4,
    pdMax: 6,
  };
  const up = advanceFields(survivor, "arquivo", 3);
  expect(up).toMatchObject({ survivorStage: 3, pvMax: 19, sanMax: 12, peMax: 6, pdMax: 10 });
  expect(advanceFields(applySheetFields(survivor, up), "arquivo", 5)).toMatchObject({ pvMax: 23, peMax: 8 });
});
it("Legado usa seus próprios atributos e preserva os dados do livro básico", () => {
  const legacy = {
    ...agent,
    ordemEdition: "legado",
    ordemDossiers: {
      legado: {
        values: { vig: 2, pre: 1, int: 2 },
        meters: { profile: { trail: "Aniquilador" }, nex: 5, pvMax: 14, sanMax: 15 },
        peLimit: 4,
      },
    },
  };
  const patch = advanceFields(legacy, "legado", 30);
  expect(patch).toMatchObject({
    "ordemDossiers.legado.meters.pvMax": 44,
    "ordemDossiers.legado.meters.sanMax": 30,
    "ordemDossiers.legado.peLimit": 19,
  });
  expect(patch.pvMax).toBeUndefined();
  const next = applySheetFields(legacy, patch);
  expect(progressionFor(next, "legado").choices.find((c) => c.kind === "skill")?.count).toBe(6);
  expect(improveFields(next, "legado", "vig", 3)["ordemDossiers.legado.meters.pvMax"]).toBe(56);
});
it("protege fichas antigas e não concede o mesmo marco ao voltar", () => {
  expect(progressionFor({ ...agent, nex: 80 }, "arquivo").choices).toHaveLength(0);
  const next = applySheetFields(agent, advanceFields(agent, "arquivo", 35));
  expect(progressionFor(next, "arquivo").choices.map((c) => c.count)).toEqual([1, 4]);
  const down = applySheetFields(next, advanceFields(next, "arquivo", 5));
  const again = applySheetFields(down, advanceFields(down, "arquivo", 35));
  expect(progressionFor(again, "arquivo").choices).toEqual(progressionFor(next, "arquivo").choices);
});
it("contabiliza Intelecto e bloqueia duplicação e gastos inválidos", () => {
  const up = applySheetFields(agent, advanceFields(agent, "arquivo", 35));
  const next = applySheetFields(up, spendChoice(up, "arquivo", "attribute20", "int"));
  expect(spendChoice(next, "arquivo", "attribute20", "vig")).toEqual({});
  expect(spendChoice(next, "arquivo", "skill35", "Luta")).toEqual({});
  const trained = applySheetFields(next, spendChoice(next, "arquivo", "new20", "Luta"));
  expect(spendChoice(trained, "arquivo", "skill35", "Luta")).toMatchObject({ "skills.Luta": 10 });
  expect(spendChoice(trained, "arquivo", "new20", "Crime")).toEqual({});
});
it("aplica Durão ao escolher trilha no estágio 2 e preserva ferimentos", () => {
  const old = { ...agent, classe: "Sobrevivente", trilha: "", survivorStage: 2, pvMax: 11 };
  const up = trailFields(old, "Durão");
  expect(up).toMatchObject({ pvMax: 15, pvCurrent: 0 });
  expect(trailFields({ ...old, ...up }, "Esperto")).toMatchObject({ pvMax: 11, pvCurrent: 0 });
});
it("distingue treino tardio, teto de atributo e dados de Gamma", () => {
  const old = {
    ...agent,
    ordemDossiers: { legado: { meters: { nex: 5, profile: { trail: "Conduíte" } }, values: { int: 3 } } },
  };
  const up = applySheetFields(old, advanceFields(old, "legado", 80));
  expect(progressionFor(up, "legado").choices.map((c) => [c.at, c.count, c.cap])).toEqual([
    [50, 1, 6],
    [80, 6, 15],
  ]);
  expect(advanceFields(old, "vigilia", 10)).toEqual({});
});
