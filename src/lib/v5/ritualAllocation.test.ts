import { describe, it, expect } from "vitest";
import {
  arrange,
  pillarSlots,
} from "@/components/character/wizard/BloodAllocation";
import { ATTRIBUTES, SKILLS } from "./constants";
import {
  validateV5AttributeSpread,
  validateV5SkillSpread,
} from "../compendium/vtm-v5";
import { getOfficialCompendiumItems } from "../compendium/officialCatalog";
import { vampireSheetCatalog } from "../compendium/vampireSheetCatalog";
describe("Ritual do Abraço", () => {
  it("preserva as cotas oficiais ao priorizar sociais e mentais", () => {
    const order = ["social", "mental", "physical"] as const;
    expect(
      validateV5AttributeSpread(
        arrange(ATTRIBUTES, [...order], pillarSlots.attributes),
      ).isComplete,
    ).toBe(true);
    for (const id of ["specialist", "balanced", "jack_of_all_trades"] as const)
      expect(
        validateV5SkillSpread(arrange(SKILLS, [...order], pillarSlots[id]), id)
          .isComplete,
      ).toBe(true);
  });
  it("liga Vicissitude ao núcleo de Dominação e à Metamorfose", () => {
    const powers = vampireSheetCatalog(
      "vtm_v5",
      getOfficialCompendiumItems("vtm_v5"),
    ).powers;
    expect(powers.find((p) => p.name === "Vicissitude")).toMatchObject({
      discipline: "Metamorfose",
      amalgam: expect.stringContaining("Dominação"),
      level: 2,
      dicePool: expect.stringContaining("Metamorfose"),
      duration: expect.stringContaining("Permanente"),
    });
  });
});
