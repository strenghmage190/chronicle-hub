import { describe, expect, it } from "vitest";
import { resolve } from "./ordemRoll";
import {
  actionPointsMax,
  effectiveAttr,
  isSkillBlocked,
  legadoSkillRoll,
  madnessBoostAmount,
  sanityBand,
} from "./legadoPlaytest";

describe("legadoPlaytest", () => {
  it("calcula o máximo de PA a partir da Agilidade com piso 3", () => {
    expect(actionPointsMax(0)).toBe(3);
    expect(actionPointsMax(2)).toBe(3);
    expect(actionPointsMax(3)).toBe(3);
    expect(actionPointsMax(4)).toBe(4);
    expect(actionPointsMax(5)).toBe(5);
  });

  it("classifica Sanidade nos limiares exatos de Perturbado (<50%) e Ruptura (<5)", () => {
    expect(sanityBand(20, 40)).toBe("estavel");
    expect(madnessBoostAmount(20, 40)).toBe(0);

    expect(sanityBand(19, 40)).toBe("perturbado");
    expect(madnessBoostAmount(19, 40)).toBe(1);

    expect(sanityBand(5, 40)).toBe("perturbado");
    expect(madnessBoostAmount(5, 40)).toBe(1);

    expect(sanityBand(4, 40)).toBe("ruptura");
    expect(madnessBoostAmount(4, 40)).toBe(2);

    expect(sanityBand(0, 40)).toBe("ruptura");
    expect(sanityBand(0, 0)).toBe("ruptura");
  });

  it("aplica e remove Enlouquecendo por Poder conforme a Sanidade atual", () => {
    expect(effectiveAttr(3, "int", "int", 19, 40)).toBe(4);
    expect(effectiveAttr(3, "int", "int", 4, 40)).toBe(5);
    expect(effectiveAttr(3, "int", "pre", 4, 40)).toBe(3);
    expect(effectiveAttr(3, "int", "int", 20, 40)).toBe(3);
    expect(effectiveAttr(3, "int", "int", 28, 40)).toBe(3);
  });

  it("reutiliza pool/resolve de ordemRoll com trocas de d20 por +3, Ofício e margem ±10", () => {
    const base = legadoSkillRoll(3, 5, 0, 0);
    expect(base.formula).toBe("3d20 +5");

    const traded = legadoSkillRoll(3, 5, 0, 2);
    expect(traded.formula).toBe("1d20 +11");
    expect(resolve(traded, [11], 12)).toEqual({
      total: 22,
      outcome: "Sucesso crítico",
      keptIndex: 0,
    });

    const withCraft = legadoSkillRoll(3, 5, 5, 2);
    expect(withCraft.formula).toBe("1d20 +16");
    expect(resolve(withCraft, [4], 32)).toEqual({
      total: 20,
      outcome: "Falha crítica",
      keptIndex: 0,
    });

    const zeroAttr = legadoSkillRoll(0, 0, 0, 2);
    expect(zeroAttr.formula).toBe("2d20 ↓ +0");
    expect(zeroAttr.low).toBe(true);
  });

  it("bloqueia a perícia proibida pela Trilha principal e pela Multi-Trilha", () => {
    expect(isSkillBlocked("vontade", "aniquilador", null)).toBe(true);
    expect(isSkillBlocked("ocultismo", "aniquilador", null)).toBe(false);
    expect(isSkillBlocked("ocultismo", "estrategista", null)).toBe(true);
    expect(isSkillBlocked("ocultismo", "aniquilador", "estrategista")).toBe(true);
  });
});
