import { expect, it } from "vitest";
import { readOrdemDossier } from "../ordemDossierData";
import { newAgent, prepareAgent } from "./ordemCreation";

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
