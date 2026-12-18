import { describe, expect, it } from "vitest";
import {
  setEtmosPool, adjustEnemyTrack,
  archetypes,
  enemyPreset,
  enemyRoll,
  tiers,
} from "./enemies";
import type { CampaignSystem } from "../systems/types";
import type { EnemyTier } from "../v5/types";

describe("presets de inimigos", () => {
  it("escala por perigo e produz ataques e danos roláveis em cada sistema", () => {
    for (const system of Object.keys(archetypes) as CampaignSystem[]) {
      let health = 0;
      for (const tier of Object.keys(tiers) as EnemyTier[]) {
        const block = enemyPreset(system, tier);
        if(system==="etmos"){
          // As fichas-base são por criatura, sem multiplicador de perigo ou rolagem de dano.
          expect(block.hpMax).toBe(7);
          for(const action of block.attacks){
            expect(action.damageFormula).toBe("");
            expect(enemyRoll(system,"NPC",action.name,action.poolOrFormula)).toMatchObject({genMod:expect.any(Number)});
          }
          continue;
        }
        expect(block.hpMax).toBeGreaterThan(health);
        health = block.hpMax;
        for (const a of block.attacks) {
          expect(
            enemyRoll(system, "NPC", a.name, a.poolOrFormula),
          ).toBeTruthy();
          expect(
            enemyRoll(system, "NPC", a.name, a.damageFormula, true),
          ).toBeTruthy();
        }
      }
    }
  });
  it("limita dano superficial e agravado à mesma trilha", () => {
    const b = enemyPreset("vtm_v5");
    Object.assign(
      b,
      adjustEnemyTrack(b, "sup", 99),
      adjustEnemyTrack({ ...b, hpSuperficial: b.hpMax }, "agr", 2),
    );
    expect(b.hpCurrent).toBe(0);
    expect(b.hpSuperficial + b.hpAggravated).toBe(b.hpMax);
    expect(adjustEnemyTrack(b, "agr", -1).hpCurrent).toBe(1);
  });
  it("aplica VD e vulnerabilidade e limita a cura", () => {
    const b = enemyPreset(
      "ordem_paranormal",
      "standard",
      "Criatura paranormal",
      200,
      "Energia",
    );
    expect(b.weaknesses).toBe("Conhecimento");
    expect(b.hpMax).toBeGreaterThan(enemyPreset("ordem_paranormal").hpMax);
    expect(adjustEnemyTrack(b, "hp", 5).hpCurrent).toBe(b.hpMax);
  });
});

it("abre testes narrativos de NPC e mantém dano numérico em Beyonders", () => {
  expect(enemyRoll("beyonders", "Guarda", "Vigiar", "2d6 + d12")).toMatchObject({
    npcRoll: true, characterName: "Guarda", beyondersPool: { d6: 2, d10: 0, d12: 1 },
  });
  expect(enemyRoll("beyonders", "Guarda", "Dano", "2d6", true)).toMatchObject({
    formulaMode: true, genCount: 2, genSides: 6,
  });
});

it("usa dados narrativos nos ataques Beyonders e dano numérico", () => {
  expect(enemyRoll("beyonders", "Chefe", "Teste", "2d6+d10", false, 0)?.beyondersPool?.sequence).toBe(0);
  for (const tier of Object.keys(tiers) as EnemyTier[]) {
    const attack = enemyPreset("beyonders", tier).attacks[0];
    expect(enemyRoll("beyonders", "Cultista", attack.name, attack.poolOrFormula)?.beyondersPool?.d10).toBe(1);
    expect(enemyRoll("beyonders", "Cultista", "Dano", attack.damageFormula, true)?.formulaMode).toBe(true);
  }
});

describe("Rolagens de ameaças de Assimilação", () => {
  it("preserva o nome com separadores e distingue ataque de dano misto", () => {
    const attack = enemyRoll("assimilacao", "Eco", "Investida", "2d6 + 1d10");
    expect(attack).toMatchObject({ npcRoll: true, assimD6: 2, assimD10: 1, assimKeep: 1 });
    expect(attack).not.toHaveProperty("assimNpcDamage");
    const damage = enemyRoll("assimilacao", "Eco", "Investida · Dano", "2d6+1d10+2d12", true);
    expect(damage).toMatchObject({
      label: "Eco · Investida · Dano", npcRoll: true, autoRoll: true, assimNpcDamage: true,
      assimD6: 2, assimD10: 1, assimD12: 2,
    });
    expect(damage).not.toHaveProperty("characterId");
  });
  it("recusa fórmulas que a bandeja truncaria", () => {
    expect(enemyRoll("assimilacao", "Eco", "Eco", "8d6 + 8d6", true)).toBeNull();
    expect(enemyRoll("assimilacao", "Eco", "Eco", "2d20")).toBeNull();
  });
});

it("ajusta atributos de Etmos e preserva ataques personalizados", () => {
  const b = enemyPreset("etmos", "standard", "Fera");
  b.attacks[2].poolOrFormula = "2d6+8";
  const next = setEtmosPool(setEtmosPool(b, "mental", 0), "social", 4);
  expect(next.attributes).toBe("Corpo 3 · Mente 0 · Alma 4 · 9 m");
  expect(next.attacks.map(a => a.poolOrFormula)).toEqual(["2d6+3", "2d6+0", "2d6+8"]);
  expect(next.standardPools).toEqual({ physical: 3, mental: 0, social: 4 });
});
