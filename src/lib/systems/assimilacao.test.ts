import { describe, expect, it } from "vitest";
import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  ASSIMILACAO_TRAITS_CATALOG,
} from "@/lib/compendium/assimilacao";
import {
  ASSIMILACAO_FACE_TABLES,
  rollAssimilacaoPool,
} from "@/lib/dice/engine";
import {
  clampTugOfWar,
  createDefaultAssimilacaoData,
  getHealthPerLevel,
  getTotalHealthMax,
  normalizeAssimilacaoData,
} from "@/lib/systems/assimilacao";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";

describe("Assimilação RPG system & dice", () => {
  it("registers assimilacao in CAMPAIGN_SYSTEMS", () => {
    expect(CAMPAIGN_SYSTEMS.some((s) => s.id === "assimilacao")).toBe(true);
  });

  it("matches exact custom die face distributions from the book", () => {
    const sumFaces = (faces: typeof ASSIMILACAO_FACE_TABLES.d6) =>
      faces.reduce(
        (acc, f) => ({
          sucesso: acc.sucesso + f.sucesso,
          adaptacao: acc.adaptacao + f.adaptacao,
          pressao: acc.pressao + f.pressao,
        }),
        { sucesso: 0, adaptacao: 0, pressao: 0 }
      );

    expect(ASSIMILACAO_FACE_TABLES.d6).toHaveLength(6);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d6)).toEqual({
      sucesso: 1,
      adaptacao: 1,
      pressao: 3,
    });

    expect(ASSIMILACAO_FACE_TABLES.d10).toHaveLength(10);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d10)).toEqual({
      sucesso: 7,
      adaptacao: 3,
      pressao: 5,
    });

    expect(ASSIMILACAO_FACE_TABLES.d12).toHaveLength(12);
    expect(sumFaces(ASSIMILACAO_FACE_TABLES.d12)).toEqual({
      sucesso: 8,
      adaptacao: 5,
      pressao: 8,
    });
  });

  it("rolls Assimilação dice pool deterministically with custom rng", () => {
    const res = rollAssimilacaoPool({
      d6Count: 1,
      d10Count: 1,
      d12Count: 1,
      keepCount: 2,
      rng: () => 0.99,
    });
    expect(res.dice).toHaveLength(3);
    expect(res.keepCount).toBe(2);
    expect(res.totalSucesso).toBeGreaterThanOrEqual(1);
  });

  it("enforces Cabo de Guerra sum = 10 and 6 health levels", () => {
    expect(clampTugOfWar(9)).toEqual({ determinationLevel: 9, assimilationLevel: 1 });
    expect(clampTugOfWar(4)).toEqual({ determinationLevel: 4, assimilationLevel: 6 });
    expect(clampTugOfWar(-2)).toEqual({ determinationLevel: 0, assimilationLevel: 10 });
    expect(clampTugOfWar(15)).toEqual({ determinationLevel: 10, assimilationLevel: 0 });

    expect(getHealthPerLevel(2, 1)).toBe(4);
    expect(getTotalHealthMax(2, 1)).toBe(24);

    const def = createDefaultAssimilacaoData();
    const norm = normalizeAssimilacaoData({ determinationLevel: 7, healthDamage: 999 });
    expect(norm.determinationLevel + norm.assimilationLevel).toBe(10);
    expect(norm.healthDamage).toBe(
      getTotalHealthMax(def.instincts.potencia, def.instincts.resolucao)
    );
  });

  it("contains all 52 Assimilação cards and Características catalog", () => {
    expect(ASSIMILACAO_MUTATIONS_CATALOG).toHaveLength(52);
    expect(ASSIMILACAO_TRAITS_CATALOG.length).toBeGreaterThan(30);
  });
});
