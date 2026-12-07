import { describe, it, expect } from "vitest";
import { suggestSpread } from "@/components/character/wizard/BloodAllocation";
import { createDefaultAttributes, createDefaultSkills } from "./rules";
import { ATTRIBUTES, SKILLS } from "./constants";
import {
  V5_SKILL_SPREADS,
  V5_ATTRIBUTE_TARGETS,
  validateV5AttributeSpread,
  validateV5SkillSpread,
} from "../compendium/vtm-v5";
import { getOfficialCompendiumItems } from "../compendium/officialCatalog";
import { vampireSheetCatalog } from "../compendium/vampireSheetCatalog";
describe("Ritual do Abraço", () => {
  it("aceita três atributos físicos em nível 3 e o melhor atributo nos mentais", () => {
    const attrs = { ...createDefaultAttributes(), strength: 3, dexterity: 3, stamina: 3, intelligence: 4, charisma: 1, manipulation: 2, composure: 2, wits: 2, resolve: 2 };
    expect(suggestSpread(ATTRIBUTES, V5_ATTRIBUTE_TARGETS, attrs)).toEqual(attrs);
    expect(validateV5AttributeSpread(attrs).isComplete).toBe(true);
  });
  it("sugere as três distribuições oficiais sem cota por categoria", () => {
    for (const spread of V5_SKILL_SPREADS) {
      const skills = suggestSpread(SKILLS, spread.targets, createDefaultSkills());
      expect(validateV5SkillSpread(skills, spread.id).isComplete).toBe(true);
    }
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
