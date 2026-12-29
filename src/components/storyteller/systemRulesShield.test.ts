import { describe, expect, it } from "vitest";
import { getOrdemExposureSteps } from "@/lib/systems/ordem";
import { ORDEM_CONDITIONS, ORDEM_DIFFICULTY_TABLE } from "@/lib/systems/ordemRules";
import { getOrdemShieldRulesTable } from "./ordemRulesShieldData";

describe("SystemRulesShield Ordem", () => {
  it("alinha PE de NEX 99% com getOrdemExposureSteps (20 PE/turno)", () => {
    const table = getOrdemShieldRulesTable("arquivo");
    const nex99 = table.exposureRows.find((r) => r.nex === 99);
    expect(nex99?.peLimit).toBe(getOrdemExposureSteps(99));
    expect(nex99?.peLimit).toBe(20);
  });

  it("deriva Sangrando e DTs diretamente de ordemRules.ts", () => {
    const table = getOrdemShieldRulesTable("arquivo");
    const sangrandoBook = ORDEM_CONDITIONS.find((c) => c.id === "sangrando");
    const sangrandoShield = table.conditions.find((c) => c.name === "Sangrando");
    expect(sangrandoShield?.summary).toBe(sangrandoBook?.summary);
    expect(table.difficulties.map((d) => d.dt)).toEqual(
      ORDEM_DIFFICULTY_TABLE.map((d) => d.dt),
    );
  });

  it("fornece resumos distintos por edição (arquivo, vigilia, legado)", () => {
    expect(getOrdemShieldRulesTable("vigilia").notes.some((n) => /Pavor/i.test(n.title))).toBe(true);
    expect(getOrdemShieldRulesTable("legado").notes.some((n) => /Renascidas/i.test(n.title))).toBe(true);
  });
});
