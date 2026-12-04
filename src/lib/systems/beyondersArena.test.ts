import { describe, expect, it } from "vitest";
import { createEmptyBeyondersEnemy } from "./beyondersEnemy";
import {
  startCollectiveConflict,
  advanceCollectivePhase,
  previousCollectivePhase,
  adjustObjectiveProgress,
  resolveEnemyDamage,
  collectNewChaosFromDiceLogs,
  emptyChaos,
  type BeyondersCombatSession,
  type BeyondersConflictObjective,
  type BeyondersCombatant,
} from "./beyondersArena";
const enemy: BeyondersCombatant = {
  internalId: "e",
  creatureId: "g",
  enemySnapshot: createEmptyBeyondersEnemy(),
  isEnemy: true,
  name: "Guardião",
  avatarUrl: null,
  hp: 10,
  maxHp: 10,
  actedThisPhase: true,
  guardStance: "muralha",
  guardValue: 4,
  conditions: [],
};
const session: BeyondersCombatSession = {
  id: "a",
  campaignId: "c",
  status: "active",
  location: "",
  name: "Ruínas",
  round: 0,
  roundStarter: "beyonders",
  activePhase: "idle",
  combatants: [enemy],
  objectives: [],
  notes: "",
};
describe("Arena Beyonders", () => {
  it.each(["narrador", "beyonders"] as const)(
    "fecha uma rodada iniciada por %s",
    (starter) => {
      const first = startCollectiveConflict(session, starter),
        second = advanceCollectivePhase(first),
        third = advanceCollectivePhase(second);
      expect(previousCollectivePhase(first)).toBe(first);
      expect(previousCollectivePhase(third)).toEqual(second);
      expect(first).toMatchObject({ round: 1, activePhase: starter });
      expect(second.activePhase).not.toBe(starter);
      expect(second).toMatchObject({
        round: 1,
        combatants: [{ actedThisPhase: true, guardValue: 4 }],
      });
      expect(third).toMatchObject({
        round: 2,
        activePhase: starter,
        combatants: [{ actedThisPhase: false, guardValue: 0 }],
      });
      expect(
        advanceCollectivePhase({ ...second, status: "paused" }).round,
      ).toBe(1);
    },
  );
  it.each(["S", "A", "hibrido"] as const)(
    "segue as metas do custo %s e de corrupção",
    (costType) => {
      const obj: BeyondersConflictObjective = {
        id: "o",
        name: "",
        description: "",
        type: "principal",
        costType,
        targetSuccesses: 2,
        targetPerformance: 3,
        targetCorruption: 1,
        currentSuccesses: 0,
        currentCorruption: 0,
        currentPerformance: 0,
        completed: false,
      };
      const funded = adjustObjectiveProgress([obj], "o", {
        s: costType === "A" ? 0 : 2,
        a: costType === "S" ? 0 : 3,
      });
      expect(funded[0].completed).toBe(false);
      const done = adjustObjectiveProgress(funded, "o", { c: 1 });
      expect(done[0].completed).toBe(true);
      expect(adjustObjectiveProgress(done, "o", { c: -3 })[0]).toMatchObject({
        completed: false,
        currentCorruption: 0,
      });
    },
  );
  it("aplica a escala de absorção sem curar ou produzir PV negativos", () => {
    expect(resolveEnemyDamage(enemy, 8, 2, 9).hp).toBe(6);
    expect(resolveEnemyDamage(enemy, 8, 2, 4).hp).toBe(10);
    expect(resolveEnemyDamage(enemy, 50, 0, 4).hp).toBe(0);
  });
  it("contabiliza apenas corrupção nova entre snapshots e no mesmo lote", () => {
    const a = { id: "a", details: { corrupcao: 3 } },
      b = { id: "b", details: { corrupcao: 2 } };
    const pool = collectNewChaosFromDiceLogs(emptyChaos, [
      a,
      a,
      { id: "x", details: {} },
    ]);
    expect(pool.points).toBe(3);
    expect(collectNewChaosFromDiceLogs(pool, [a])).toBe(pool);
    expect(collectNewChaosFromDiceLogs(pool, [a, b, b])).toMatchObject({
      points: 5,
      processedRollIds: ["a", "b"],
    });
  });
  it("usa corrupção final, identifica a fonte e mantém recibos entre snapshots", () => {
    const roll = { id: "log", rollerName: "Mesa", label: "Pimenteira", createdAtMs: 10,
      details: { corruption: 8, characterName: "Vaz", totals: { corrupcao: 2 } } };
    const next = collectNewChaosFromDiceLogs(emptyChaos, [roll, roll]);
    expect(next.history).toEqual([{ id: "log", delta: 2, label: "Corrupção de Vaz", reason: "Pimenteira", createdAtMs: 10 }]);
    expect(collectNewChaosFromDiceLogs(next, [roll])).toBe(next);
    expect(collectNewChaosFromDiceLogs(emptyChaos, [{...roll, details: {corruption: 8}}]).points).toBe(8);
    expect(collectNewChaosFromDiceLogs(emptyChaos, [{...roll, details: {totals: {corrupcao: 0}, corruption: 8}}]).points).toBe(0);
    expect(collectNewChaosFromDiceLogs({...emptyChaos, autoEnabled:false}, [roll]).points).toBe(0);
    const resumed = {...emptyChaos, autoAfter: {toMillis: () => 11}};
    expect(collectNewChaosFromDiceLogs(resumed, [roll])).toBe(resumed);
    expect(collectNewChaosFromDiceLogs(resumed, [{...roll,createdAtMs:12}]).points).toBe(2);
  });
});
