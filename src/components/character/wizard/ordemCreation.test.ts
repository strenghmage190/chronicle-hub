import { expect, it } from "vitest";
import { vocations } from "../gamma";
import { readOrdemDossier } from "../ordemDossierData";
import { ORDEM_ORIGIN_DETAILS } from "@/lib/systems/ordemCatalogData";
import { validateOrdemCreation } from "@/lib/systems/wizardRules";
import {
  VIGILIA_PROFILES,
  VIGILIA_VOCATIONS,
  hydrateAgentDraft,
  newAgent,
  prepareAgent,
  quickAgent,
  quickArquivoPreset,
} from "./ordemCreation";

it("reabre o registro do beta com os dados transcritos, sem bônus de treinamento clássicos", () => {
  const draft = newAgent("vigilia");
  expect(prepareAgent("vigilia", draft).errors.resources.length).toBeGreaterThan(0);
  Object.assign(draft, { name: "Ana", role: "Analista", origin: "Ferreira", level: 3, pv: 22, pd: 12,
    values: { fis: 10, men: 6, emo: 6, Luta: 6 }, gear: ["Gládio"], powers: "Leitura de combate" });
  const result = prepareAgent("vigilia", draft);
  expect(Object.values(result.errors).flat()).toEqual([]);
  const sheet = readOrdemDossier({ name: draft.name, personalNotes: "", systemData: result.data }, "vigilia");
  expect(sheet.meters).toMatchObject({ level: 3, pv: 22, pd: 12, identity: { role: "Analista", origin: "Ferreira" } });
  expect(sheet.pdLimit).toBe(12);
  expect(sheet.value("Luta")).toBe(6);
  expect(sheet.value("Inspecionar")).toBe(4);
  expect(sheet.equipped.map(w => w.name)).toEqual(["Gládio"]);
  expect(sheet.records[0].name).toBe("Leitura de combate");
});

it("Legado calcula os recursos por NEX e permite concentrar três graus em uma perícia", () => {
  const draft = newAgent("legado");
  Object.assign(draft, { name: "Bia", origin: "Investigador", trail: "Exorcista",
    values: { agi: 0, for: 1, int: 3, pre: 2, vig: 3, Luta: 15, Reflexos: 15, Pontaria: 10 } });
  const first = prepareAgent("legado", draft);
  expect(Object.values(first.errors).flat()).toEqual([]);
  expect(first.limits).toEqual({ pv: 16, san: 15, pe: 6 });
  const later = prepareAgent("legado", { ...draft, nex: 15 });
  expect(later.limits).toEqual({ pv: 32, san: 21, pe: 16 });
  const sheet = readOrdemDossier({ name: draft.name, personalNotes: "", systemData: later.data }, "legado");
  expect(sheet.meters).toMatchObject({ pv: 32, nex: 15, identity: { role: "", trail: "Exorcista" } });
  expect(sheet.value("agi")).toBe(0);
  expect(sheet.value("Luta")).toBe(15);
  expect(sheet.value("Medicina")).toBe(0);
  draft.values.for = 0;
  draft.values.Medicina = 5;
  const invalid = prepareAgent("legado", draft);
  expect(invalid.errors.attributes.length).toBeGreaterThan(0);
  expect(invalid.errors.skills.length).toBeGreaterThan(0);
});

it("reaproveita vocações do gamma e expõe os perfis da Vigília", () => {
  expect(VIGILIA_VOCATIONS).toBe(vocations);
  expect(VIGILIA_VOCATIONS).toHaveLength(10);
  expect(VIGILIA_PROFILES).toEqual(["Analista", "Executor", "Vigilante"]);
});

it("hidrata rascunhos nulos, parciais ou corrompidos sem lançar erro", () => {
  expect(hydrateAgentDraft("vigilia", null)).toEqual(newAgent("vigilia"));

  const partial = hydrateAgentDraft("vigilia", {
    name: "Nora",
    values: { fis: 8, invalid: "x", men: Number.NaN },
    gear: ["Gládio", 42, null],
    pv: "18",
    private: "sim",
  });

  expect(partial).toMatchObject({
    name: "Nora",
    role: "",
    origin: "",
    pv: 0,
    pd: 0,
    gear: ["Gládio"],
    private: false,
    values: { fis: 8, men: 4, emo: 4 },
  });
  expect(partial.values).not.toHaveProperty("invalid");
});

it("quickAgent gera rascunhos prontos e válidos para Vigília e Legado", () => {
  const vigiliaDraft = quickAgent("vigilia");
  const vigiliaResult = prepareAgent("vigilia", vigiliaDraft);
  expect(vigiliaResult.errors).toEqual({
    identity: [],
    attributes: [],
    skills: [],
    resources: [],
  });
  expect(vigiliaResult.limits).toEqual({ pv: 18, pd: 14 });

  const legadoDraft = quickAgent("legado");
  const legadoResult = prepareAgent("legado", legadoDraft);
  expect(legadoResult.errors).toEqual({
    identity: [],
    attributes: [],
    skills: [],
    resources: [],
  });
  expect(legadoResult.limits).toEqual({
    pv: expect.any(Number),
    san: expect.any(Number),
    pe: expect.any(Number),
  });
  expect(Object.values(legadoResult.limits).every(n => n > 0)).toBe(true);
});

it("Legado aceita NEX 0% com origem Zero de NEX e calcula recursos iniciais", () => {
  const draft = newAgent("legado");
  Object.assign(draft, {
    name: "Caio",
    origin: "Zero de NEX",
    trail: "Perseverante",
    nex: 0,
    values: { agi: 1, for: 2, int: 2, pre: 2, vig: 2, Luta: 5, Vontade: 5, Atletismo: 5, Percepção: 5, Ocultismo: 5, Reflexos: 5 },
  });
  const result = prepareAgent("legado", draft);
  expect(result.errors).toEqual({
    identity: [],
    attributes: [],
    skills: [],
    resources: [],
  });
  expect(result.limits).toEqual({ pv: 14, san: 15, pe: 6 });
});

it("quickArquivoPreset gera ficha Arquivo válida para jogador comum em modo rápido", () => {
  const preset = quickArquivoPreset();
  const originSkills = ORDEM_ORIGIN_DETAILS[preset.origem]?.skills ?? [];
  const selectedSkills = [...new Set([...originSkills, ...preset.manualSkills])];
  const result = validateOrdemCreation({
    nex: preset.nex,
    survivorStage: 1,
    classe: preset.classe,
    trilha: "",
    patente: preset.patente,
    attributes: preset.attributes,
    originSkills,
    selectedSkills,
    selectedRituals: [],
    selectedEquipment: [],
  });
  expect(result.errors).toEqual([]);
  expect(result.isValid).toBe(true);
});
