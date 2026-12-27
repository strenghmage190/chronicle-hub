import { describe, expect, it } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { ordemEdition, readOrdemDossier } from "./ordemDossierData";

function character(systemData: Record<string, unknown>): CharacterData {
  return { name: "Agente de teste", personalNotes: "Uma fita", systemData } as CharacterData;
}

describe("dados do dossiê de Ordem", () => {
  it("mantém os dados de uma ficha sem edição registrada", () => {
    const old = character({ pvCurrent: 0, peCurrent: 0, defense: 0, nex: 0, optionalRules: { determinationPoints: false } });
    const { meters, values, bag } = readOrdemDossier(old, ordemEdition(undefined));
    expect(meters.pv).toBe(0);
    expect(meters.pe).toBe(0);
    expect(meters.nex).toBe(0);
    expect(meters.determination).toBe(false);
    expect(meters.protection + 10 + values.agi).toBe(0);
    expect(meters.journal.pages.find(page => page.kind === "Anotações")?.text).toBe("Uma fita");
    expect(bag).toEqual({});
  });

  it("carrega progressão, perícias e equipamentos da edição selecionada", () => {
    const data = character({
      ordemEdition: "vigilia",
      nex: 30,
      ordemDossiers: {
        vigilia: {
          meters: { level: 4, rank: 2, pv: 0, pd: 0 },
          values: { fis: 8, Inspecionar: 10 },
          bag: { "Cota de malha": { quantity: 1, equipped: true, spent: 1 } },
        },
        legado: { meters: { nex: 50, pact: "Paixão" }, values: { Luta: 10 } },
      },
    });
    const vigilia = readOrdemDossier(data, ordemEdition(data.systemData?.ordemEdition));
    expect(vigilia.meters).toMatchObject({ level: 4, rank: 2, pv: 0, pd: 0, determination: true, pact: "" });
    expect(vigilia.values).toEqual({ fis: 8, Inspecionar: 10 });
    expect(vigilia.bag["Cota de malha"].spent).toBe(1);
    const legado = readOrdemDossier(data, "legado");
    expect(legado.meters).toMatchObject({ nex: 50, pact: "Paixão", determination: false });
    expect(legado.bag).toEqual({});
    expect(readOrdemDossier(data, "arquivo").meters.nex).toBe(30);
  });
});

it("preserva itens e poderes clássicos, separa o acervo de cada edição e respeita quantidade zero", () => {
  const old = character({
    abilities: [{ id: "a", name: "Sentido", costPe: "0", description: "" }],
    ordemInventory: [{ id: "i", name: "Chave", spaces: 0, quantity: 2, notes: "" }],
    ordemDossiers: {
      arquivo: { bag: { "item_gear%3Ai": { quantity: 0, equipped: false } }, learned: ["Cicatrização"] },
      legado: { records: [{ id: "manual:1", name: "Eco", section: "powers" }] },
    },
  });
  const sheet = readOrdemDossier(old, "arquivo");
  expect(sheet.learned).toEqual(["Cicatrização", "Sentido"]);
  expect(sheet.bag["item_gear%3Ai"].quantity).toBe(0);
  expect(sheet.records).toEqual([]);
  expect(readOrdemDossier(old, "legado").records[0].name).toBe("Eco");
  expect(readOrdemDossier(old, "vigilia").classic).toEqual([]);
});
