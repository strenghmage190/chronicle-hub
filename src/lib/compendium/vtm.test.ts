import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { V20_CLANS, V20_DISCIPLINES } from "@/lib/systems/v20";
import { ATTRIBUTES, SKILLS, V5_CLANS, V5_DISCIPLINES } from "@/lib/v5/constants";
import { getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { createDefaultAttributes, createDefaultSkills } from "@/lib/v5/rules";
import {
  getV20PowersByDiscipline,
  V20_ARCHETYPES,
  V20_BACKGROUND_CATALOG,
  V20_DISCIPLINE_POWERS,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
  validateV20Priorities,
} from "./vtm-v20";
import {
  getV5PowersByDiscipline,
  getV5PowerRequirementIssues,
  V5_ADVANTAGES_CATALOG,
  V5_CLAN_COMPENDIUM,
  V5_DISCIPLINE_POWERS,
  V5_PREDATOR_COMPENDIUM,
  validateV5AttributeSpread,
  validateV5SkillSpread,
} from "./vtm-v5";

describe("V5 Compendium & Creation Validators", () => {
  it("matches the 27 V5 skills and the audited Discipline levels", () => {
    expect(ATTRIBUTES).toContainEqual(expect.objectContaining({ key: "resolve", label: "Determinação" }));
    expect(SKILLS).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "larceny", label: "Ladroagem" }),
      expect.objectContaining({ key: "academics", label: "Erudição" }),
      expect.objectContaining({ key: "awareness", label: "Percepção" }),
      expect.objectContaining({ key: "science", label: "Ciência" }),
    ]));
    expect(SKILLS).toHaveLength(27);
    expect(SKILLS.filter((skill) => skill.category === "physical")).toHaveLength(9);
    expect(SKILLS.filter((skill) => skill.category === "social")).toHaveLength(9);
    expect(SKILLS.filter((skill) => skill.category === "mental")).toHaveLength(9);
    expect(V5_DISCIPLINES.every((discipline) => getV5PowersByDiscipline(discipline).length > 0)).toBe(true);
    const keys = V5_DISCIPLINE_POWERS.map((power) => `${power.discipline}/${power.name}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(V5_DISCIPLINE_POWERS).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "Telepatia", level: 5, dicePool: expect.stringContaining("Determinação + Auspícios") }),
      expect.objectContaining({ name: "Toque do Espírito", level: 4 }),
      expect.objectContaining({ name: "Mudar de Forma", level: 3 }),
      expect.objectContaining({ name: "Braços de Ahriman", level: 2, amalgam: "Potência 2" }),
      expect.objectContaining({ name: "Valeren", level: 3, amalgam: "Auspícios 1" }),
      expect.objectContaining({ name: "Desaparecer", level: 4, prerequisite: "Manto das Sombras" }),
      expect.objectContaining({ name: "Mira Infalível", level: 4, amalgam: "Auspícios 2" }),
    ]));
  });

  it("checks V5 amalgams and accepts a prerequisite saved under its earlier name", () => {
    const dementia = getV5PowersByDiscipline("Dominação").find((power) => power.name === "Demência")!;
    expect(getV5PowerRequirementIssues(dementia, [])).toEqual(["Amálgama: exige Ofuscação 2●"]);
    expect(getV5PowerRequirementIssues(dementia, [{ name: "Ofuscação", level: 2, powers: [] }])).toEqual([]);
    const vanish = getV5PowersByDiscipline("Ofuscação").find((power) => power.name === "Desaparecer")!;
    expect(getV5PowerRequirementIssues(vanish, [])).toEqual(["Pré-requisito: exige Manto das Sombras"]);
    expect(getV5PowerRequirementIssues(vanish, [{
      name: "Ofuscação", level: 4,
      powers: [{ id: "p", name: "Manto de Sombras", level: 1, cost: "", description: "", dicePool: "" }],
    }])).toEqual([]);
  });

  it("validates exact V5 attribute spread (1x4, 3x3, 4x2, 1x1)", () => {
    const valid = {
      ...createDefaultAttributes(),
      strength: 4,
      dexterity: 3,
      stamina: 3,
      charisma: 3,
      manipulation: 2,
      composure: 2,
      intelligence: 2,
      wits: 2,
      resolve: 1,
    };
    const res = validateV5AttributeSpread(valid);
    expect(res.isComplete).toBe(true);
    expect(res.remaining).toEqual({ 4: 0, 3: 0, 2: 0, 1: 0 });
  });

  it("flags incomplete or over-allocated V5 attribute spreads", () => {
    const defaults = createDefaultAttributes(); // all 2s
    const res = validateV5AttributeSpread(defaults);
    expect(res.isComplete).toBe(false);
    expect(res.remaining[4]).toBe(1);
    expect(res.remaining[2]).toBe(-5);
  });

  it("validates all three official V5 skill spreads", () => {
    const balanced = createDefaultSkills();
    balanced.athletics = 3;
    balanced.brawl = 3;
    balanced.stealth = 3;
    balanced.persuasion = 2;
    balanced.subterfuge = 2;
    balanced.insight = 2;
    balanced.intimidation = 2;
    balanced.etiquette = 2;
    balanced.awareness = 1;
    balanced.investigation = 1;
    balanced.academics = 1;
    balanced.occult = 1;
    balanced.firearms = 1;
    balanced.drive = 1;
    balanced.medicine = 1;
    expect(validateV5SkillSpread(balanced, "balanced").isComplete).toBe(true);

    const specialist = createDefaultSkills();
    specialist.brawl = 4;
    specialist.athletics = 3;
    specialist.stealth = 3;
    specialist.intimidation = 3;
    specialist.awareness = 2;
    specialist.streetwise = 2;
    specialist.survival = 2;
    specialist.drive = 1;
    specialist.firearms = 1;
    specialist.larceny = 1;
    expect(validateV5SkillSpread(specialist, "specialist").isComplete).toBe(true);

    const jack = createDefaultSkills();
    jack.persuasion = 3;
    const twoKeys = ["athletics", "stealth", "insight", "subterfuge", "etiquette", "awareness", "investigation", "occult"] as const;
    for (const k of twoKeys) jack[k] = 2;
    const oneKeys = ["brawl", "craft", "drive", "firearms", "melee", "larceny", "survival", "leadership", "academics", "politics"] as const;
    for (const k of oneKeys) jack[k] = 1;
    expect(validateV5SkillSpread(jack, "jack_of_all_trades").isComplete).toBe(true);
  });

  it("covers all 16 V5 clans and valid skill/discipline references", () => {
    expect(V5_CLAN_COMPENDIUM).toHaveLength(V5_CLANS.length);
    const skillSet = new Set(SKILLS.map((s) => s.key));

    for (const clan of V5_CLAN_COMPENDIUM) {
      expect(clan.bane.length).toBeGreaterThan(5);
      expect(clan.compulsion.length).toBeGreaterThan(5);
      for (const disc of clan.disciplines) {
        if (disc === "Livre") continue;
        expect(getV5PowersByDiscipline(disc).length).toBeGreaterThan(0);
      }
    }

    for (const pred of V5_PREDATOR_COMPENDIUM) {
      for (const opt of pred.specialtyOptions) {
        expect(skillSet.has(opt.skill)).toBe(true);
      }
      for (const disc of pred.disciplineOptions) {
        expect(getV5PowersByDiscipline(disc).length).toBeGreaterThan(0);
      }
    }

    expect(V5_DISCIPLINE_POWERS.length).toBeGreaterThan(50);
    expect(V5_ADVANTAGES_CATALOG.length).toBeGreaterThan(20);
  });
});

describe("V20 Compendium & Priority Validators", () => {
  it("validates V20 attribute (7/5/3) and ability (13/9/5) priorities", () => {
    const okAttr = validateV20Priorities(
      { a: 7, b: 5, c: 3 },
      { a: 0, b: 1, c: 2 },
      [7, 5, 3]
    );
    expect(okAttr.isComplete).toBe(true);

    const swappedAb = validateV20Priorities(
      { a: 5, b: 13, c: 9 },
      { a: 2, b: 0, c: 1 },
      [13, 9, 5]
    );
    expect(swappedAb.isComplete).toBe(true);

    const incomplete = validateV20Priorities(
      { a: 6, b: 5, c: 3 },
      { a: 0, b: 1, c: 2 },
      [7, 5, 3]
    );
    expect(incomplete.isComplete).toBe(false);
    expect(incomplete.remaining.a).toBe(1);
  });

  it("covers all V20 disciplines, backgrounds, archetypes, merits and flaws", () => {
    for (const disc of V20_DISCIPLINES) {
      expect(getV20PowersByDiscipline(disc).length).toBe(5);
    }
    for (const clan of V20_CLANS) {
      for (const disc of clan.disciplines) {
        if (disc === "Livre") continue;
        expect(getV20PowersByDiscipline(disc).length).toBeGreaterThan(0);
      }
    }
    expect(V20_DISCIPLINE_POWERS.length).toBe(V20_DISCIPLINES.length * 5);
    expect(V20_ARCHETYPES.length).toBeGreaterThanOrEqual(20);
    expect(V20_BACKGROUND_CATALOG.length).toBe(12);
    expect(V20_MERITS_CATALOG.length).toBeGreaterThanOrEqual(10);
    expect(V20_FLAWS_CATALOG.length).toBeGreaterThanOrEqual(10);
  });

  it("provides an existing symbol asset for every V5 and V20 discipline", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    for (const disc of [...V5_DISCIPLINES, ...V20_DISCIPLINES]) {
      const src = getDisciplineSymbolSrc(disc);
      expect(src, `Missing discipline symbol for ${disc}`).toBeTruthy();
      expect(src).toMatch(/^\/images\/wod\/disciplines\//);
      expect(
        existsSync(path.join(publicDir, src!.replace(/^\//, ""))),
        `Missing asset file on disk for ${disc}: ${src}`
      ).toBe(true);
    }
  });
});
