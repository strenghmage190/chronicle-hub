import { describe, expect, it } from "vitest";
import { evaluateDiceFormula, validateDiceFormula } from "./formula";

function seqRng(values: number[]) {
  let i = 0;
  return () => {
    const val = values[i % values.length];
    i += 1;
    return val;
  };
}

describe("Dice Formula Parser & Evaluator", () => {
  it("validates valid dice formulas and normalizes spacing/case", () => {
    expect(validateDiceFormula("2d8 + for + 3")).toEqual({
      valid: true,
      normalized: "2d8 + FOR + 3",
    });
    expect(validateDiceFormula("d20 - 2")).toEqual({
      valid: true,
      normalized: "1d20 - 2",
    });
  });

  it("rejects malformed formulas with clear error messages", () => {
    expect(validateDiceFormula("").valid).toBe(false);
    expect(validateDiceFormula("2d8++3").valid).toBe(false);
    expect(validateDiceFormula("2d1").valid).toBe(false);
    expect(validateDiceFormula("99d6").valid).toBe(false);
    expect(validateDiceFormula("2d6+foo$bar").valid).toBe(false);
  });

  it("evaluates dice + attribute variables and multiplies only dice on critical", () => {
    // 2d8 + FOR (FOR=3), crit x2 => 4d8 + 3
    // rolls: 0.5 -> 5, 0.75 -> 7, 0.0 -> 1, 0.99 -> 8 => sum = 21 + 3 = 24
    const res = evaluateDiceFormula("2d8+FOR", {
      variables: { FOR: 3 },
      criticalMultiplier: 2,
      rng: seqRng([0.5, 0.75, 0.0, 0.99]),
    });
    expect(res.diceTerms[0].count).toBe(4);
    expect(res.diceTerms[0].rolls).toEqual([5, 7, 1, 8]);
    expect(res.flatBonus).toBe(3);
    expect(res.total).toBe(24);
    expect(res.summary).toContain("Crítico ×2");
  });
});
