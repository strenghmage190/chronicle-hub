import { describe, expect, it } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { adjustDossier, ordemEdition, readOrdemDossier } from "./ordemDossierData";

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

describe("recursos da equipe em campo", () => {
  it("preserva a ficha clássica, sem materializar defaults ou perder campos", () => {
    const old = { pvCurrent: 1, pvMax: 10, sanCurrent: 0, optionalRules: { determinationPoints: false }, extra: 0 };
    const result = adjustDossier(character(old), "arquivo", "pv", -2);
    expect(result).toMatchObject({ ...old, pvCurrent: 0 });
    expect(result).not.toHaveProperty("ordemEdition");
    expect(readOrdemDossier(character(result), "arquivo").meters.danger.dying).toBe(true);
    expect(old.pvCurrent).toBe(1);
  });

  it.each(["vigilia", "legado"] as const)("limita PD de %s e ignora uma edição trocada durante a gravação", edition => {
    const data = { ordemEdition: edition, pdCurrent: 12, ordemDossiers: {
      arquivo: { values: { agi: 3 } },
      [edition]: { pdLimit: 5, meters: { determination: true, pd: 0, level: 2 } },
    }};
    const result = adjustDossier(character(data), edition, "pd", 7);
    expect(result).toMatchObject({ pdCurrent: 12, ordemDossiers: {
      arquivo: data.ordemDossiers.arquivo, [edition]: { pdLimit: 5, meters: { pd: 5, level: 2 } },
    }});
    expect(adjustDossier(character(data), "arquivo", "pv", -1)).toBe(data);
  });
});
