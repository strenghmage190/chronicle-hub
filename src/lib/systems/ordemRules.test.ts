import { describe, expect, it } from "vitest";
import { calcOrdemInterludeRecovery, ORDEM_CONDITIONS } from "./ordemRules";

describe("ordemRules", () => {
  it("calcula recuperação de Dormir nas 4 condições de descanso (PV e PE ou apenas PV)", () => {
    expect(
      calcOrdemInterludeRecovery({
        action: "dormir",
        condition: "precaria",
        pePerTurn: 1,
        usePd: false,
      })
    ).toMatchObject({ pvGain: 1, peGain: 1, sanGain: 0, pdGain: 0 });

    expect(
      calcOrdemInterludeRecovery({
        action: "dormir",
        condition: "normal",
        pePerTurn: 3,
        usePd: false,
      })
    ).toMatchObject({ pvGain: 3, peGain: 3, sanGain: 0, pdGain: 0 });

    expect(
      calcOrdemInterludeRecovery({
        action: "dormir",
        condition: "confortavel",
        pePerTurn: 4,
        usePd: false,
      })
    ).toMatchObject({ pvGain: 8, peGain: 8, sanGain: 0, pdGain: 0 });

    expect(
      calcOrdemInterludeRecovery({
        action: "dormir",
        condition: "luxuosa",
        pePerTurn: 2,
        usePd: true,
      })
    ).toMatchObject({ pvGain: 6, peGain: 0, sanGain: 0, pdGain: 0 });
  });

  it("calcula Relaxar com companheiros e Alimentar-se favorito/nutritivo", () => {
    expect(
      calcOrdemInterludeRecovery({
        action: "relaxar",
        condition: "normal",
        pePerTurn: 2,
        usePd: false,
        companions: 3,
      })
    ).toMatchObject({ pvGain: 0, peGain: 0, sanGain: 5, pdGain: 0 });

    expect(
      calcOrdemInterludeRecovery({
        action: "alimentar",
        condition: "normal",
        pePerTurn: 2,
        usePd: false,
        mealType: "favorito",
      })
    ).toMatchObject({ pvGain: 0, peGain: 0, sanGain: 0, pdGain: 0 });

    expect(
      calcOrdemInterludeRecovery({
        action: "alimentar",
        condition: "normal",
        pePerTurn: 2,
        usePd: false,
        mealType: "nutritivo",
      }).note
    ).toContain("PV");
  });

  it("fornece notas para ações de preparo e lista de condições únicas", () => {
    expect(
      calcOrdemInterludeRecovery({
        action: "ler",
        condition: "normal",
        pePerTurn: 2,
        usePd: false,
      }).note
    ).toContain("+1d6");

    const ids = ORDEM_CONDITIONS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ORDEM_CONDITIONS.every((c) => c.summary.trim().length > 0)).toBe(true);
  });
});
