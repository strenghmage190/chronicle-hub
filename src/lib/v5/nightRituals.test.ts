import { it, expect } from "vitest";
import { huntingPool, resonance, pairedDice } from "./nightRituals";
import type { CharacterData } from "./types";
it("liga pares sem mudar índices de rerrolagem", () => {
  const pairs = pairedDice([3, 10, 10, 10, 10], [1, 10]);
  expect(pairs.flat()).toHaveLength(7);
  expect(pairs[0].map((d) => d.hunger)).toEqual([true, false]);
  expect(pairs[1].map((d) => d.index)).toEqual([2, 3]);
  expect(pairs.filter((p) => p.length === 2)).toHaveLength(2);
});
it("soma a parada e distingue intensidade", () => {
  expect(
    huntingPool({
      predatorType: "Sereia (Siren)",
      attributes: { charisma: 3 },
      skills: { subterfuge: 2 },
    } as CharacterData).pool,
  ).toBe(5);
  expect(resonance(() => 0).bonus).toBe("Sem bônus");
  expect(resonance(() => 0.99).intensity).toBe("Aguda");
});
