import { it, expect } from "vitest";
import { infectedStatblock, INFECTED_SIZES, threatCards, removeThreatPower } from "./infectedForge";
import { mutationByCode } from "@/lib/compendium/assimilacao";

it("prioriza os efeitos adquiridos e não repete cartas da forja", () => {
  const card = mutationByCode.get("7♥")!;
  const block = infectedStatblock(INFECTED_SIZES[2], ["7♥", "K♥"]);
  const saved = {
    ...block,
    assimilationMutations: [{ ...card, rank: 3, acquiredLevels: [3], pressures: 0 }],
    disciplinesOrPowers: [...block.disciplinesOrPowers, "Eco da serra"],
  };
  const archive = threatCards(saved);
  expect(archive.cards.map((m) => m.cardCode)).toEqual(["7♥", "K♥"]);
  expect(archive.cards[0].acquiredLevels).toEqual([3]);
  expect(archive.cards[1].rank).toBe(1);
  expect(archive.powers).toEqual(["Eco da serra"]);
  const edited = { ...saved, ...removeThreatPower(saved, card.name) };
  expect(threatCards(edited).cards.map((m) => m.cardCode)).toEqual(["K♥"]);
  expect(saved.assimilationMutations).toHaveLength(1);
});
