import { describe, expect, it } from "vitest";
import { calcAbsorptionReduction, resolveCorruptionOverflow, resolveCriticalHit, resolveDynamicGuard, resolveMythicSync } from "../../../packages/beyonders-sheet/combat";
import { combatRollDetails, computeBeyondersDamageTransition } from "./beyondersCombatV2";

const agent = {
  character: { sequence: 7, vitality: 8, maxVitality: 12, spirituality: 5, maxSpirituality: 10, sanity: 3 },
  attributes: { destreza: 3, forca: 4, vigor: 5 },
  habilidades: { gerais: [{ name: "Atletismo", points: 2 }, { name: "Briga", pts: 3 }, { name: "Armas Brancas", points: 4 }] },
};

describe("Combate Beyonders v2", () => {
  it.each([
    ["esquiva", 5, "Atletismo"], ["aparo", 8, "Armas Brancas"], ["muralha", 8, "Briga"],
  ] as const)("resolve a guarda %s", (stance, pool, skillName) => {
    expect(resolveDynamicGuard(stance, agent)).toMatchObject({ pool, skillName });
  });
  it.each([[9, 4], [7, 6], [5, 8], [4, 8], [2, 10]])("reduz dano na sequência %i", (sequence, reduction) => {
    expect(calcAbsorptionReduction(2, sequence)).toBe(reduction);
  });
  it("respeita os limites de sobrecarga e crítico", () => {
    expect(resolveCorruptionOverflow(2, 2)).toBe(false);
    expect(resolveCorruptionOverflow(2, 3)).toBe(true);
    expect(resolveCriticalHit(5, 3)).toBe(false);
    expect(resolveCriticalHit(6, 3)).toBe(true);
    expect(resolveCriticalHit(0, 0)).toBe(false);
    expect(resolveCriticalHit(1, 0)).toBe(true);
  });
  it("registra símbolos e redução com a sequência da rolagem", () => {
    expect(combatRollDetails({ sucessos: 2, corrupcao: 3 }, { kind: "absorption", sequence: 4 }))
      .toMatchObject({ actionKind: "absorption", absorptionReduction: 8, corruptionOverflow: true });
    expect(resolveMythicSync(agent, "forca", "Briga")).toMatchObject({ totalPool: 7, whisperCost: 1, willCost: 2 });
    expect(combatRollDetails({ usedPower: true, damageTotal: 6 }, { kind: "attack", sequence: 9 }, "1d6"))
      .toMatchObject({ actionKind: "mythic_sync", damageTotal: 6, damageFormula: "1d6" });
  });
  it("aplica absorção, PE e sanidade antes de entrar em agonia", () => {
    expect(computeBeyondersDamageTransition(agent, { rawDamage: 11, absorptionSuccesses: 1, peDelta: 20, sanityDamage: 4 }))
      .toEqual({ result: { previousHp: 8, nextHp: 0, reducedDamage: 3, finalDamage: 8, enteredAgonia: true },
        patch: { vitality: 0, inAgonia: true, deathClockMaxTicks: 4, deathClockTicks: 0, spirituality: 10, sanity: 0 } });
  });
  it("mantém o relógio em agonia e permite absorção sem escala", () => {
    const wounded = { ...agent, character: { ...agent.character, vitality: 0, inAgonia: true, deathClockTicks: 2 } };
    const change = computeBeyondersDamageTransition(wounded, { rawDamage: 1, absorptionSuccesses: 2, ignoreSequenceScaling: true, peDelta: -9 });
    expect(change.patch).toEqual({ vitality: 0, spirituality: 0 });
    expect(change.result).toMatchObject({ reducedDamage: 2, finalDamage: 0, enteredAgonia: false });
  });
});
