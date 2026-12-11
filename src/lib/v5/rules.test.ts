import { describe, expect, it } from "vitest";
import {
  applyCharacterTrackerField,
  getV5RemorsePool,
  resolveV5Remorse,
  applyTrackerDelta,
  changeV5Attribute,
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  createDefaultCharacterPayload,
  generateInviteCode,
  getBloodPotencyInfo,
  getV5SkillPool,
  isTrackerImpaired,
} from "./rules";

describe("V5 Derived Stats & Trackers", () => {
  it("requires a contextual attribute and rolls its value alone when the skill is untrained", () => {
    expect(getV5SkillPool(undefined, 3)).toBeUndefined();
    expect(getV5SkillPool(2, 3)).toBe(5);
    expect(getV5SkillPool(4, 3)).toBe(7);
    expect(getV5SkillPool(2, 0)).toBe(2);
  });

  it("calculates derived Health and Willpower max accurately", () => {
    expect(calcDerivedHealthMax(2)).toBe(5);
    expect(calcDerivedHealthMax(4)).toBe(7);
    expect(calcDerivedWillpowerMax(3, 2)).toBe(5);
    expect(calcDerivedWillpowerMax(5, 4)).toBe(9);
  });

  it("handles V5 superficial damage overflow into aggravated damage", () => {
    // Max 5, currently 0 sup / 0 agg -> +3 sup = 3 sup / 0 agg
    expect(applyTrackerDelta(0, 0, 5, 3, "superficial")).toEqual({
      superficial: 3,
      aggravated: 0,
    });

    // Max 5, currently 4 sup / 0 agg -> +2 sup overflows 1 into aggravated:
    // 1 free box filled (5 sup), 1 leftover upgrades 1 sup -> agg => 4 sup / 1 agg
    expect(applyTrackerDelta(4, 0, 5, 2, "superficial")).toEqual({
      superficial: 4,
      aggravated: 1,
    });

    // Max 5, currently 5 sup / 0 agg -> +2 sup converts 2 into aggravated => 3 sup / 2 agg
    expect(applyTrackerDelta(5, 0, 5, 2, "superficial")).toEqual({
      superficial: 3,
      aggravated: 2,
    });

    // Max 5, currently 0 sup / 4 agg -> +3 sup fills 1 free box then converts it -> 0 sup / 5 agg
    expect(applyTrackerDelta(0, 4, 5, 3, "superficial")).toEqual({
      superficial: 0,
      aggravated: 5,
    });
  });

  it("heals superficial and aggravated damage without dropping below 0", () => {
    expect(applyTrackerDelta(2, 1, 5, -5, "superficial")).toEqual({
      superficial: 0,
      aggravated: 1,
    });
    expect(applyTrackerDelta(2, 2, 5, -1, "aggravated")).toEqual({
      superficial: 2,
      aggravated: 1,
    });
  });

  it("trims superficial damage when aggravated damage exceeds remaining boxes", () => {
    expect(applyTrackerDelta(4, 0, 5, 3, "aggravated")).toEqual({
      superficial: 2,
      aggravated: 3,
    });
  });

  it("detects Impaired state accurately", () => {
    expect(isTrackerImpaired(3, 1, 5)).toBe(false);
    expect(isTrackerImpaired(4, 1, 5)).toBe(true);
    expect(isTrackerImpaired(0, 5, 5)).toBe(true);
  });
});

describe("Character Tracker Field Mutations", () => {
  const base = createDefaultCharacterPayload({
    campaignId: "camp-1",
    userId: "user-1",
    name: "Lucian",
    playerName: "Xandy",
  });

  it("recalculates only the affected tracker when the attribute actually changes", () => {
    const sheet = { ...base, id: "v5", healthSuperficial: 2, willpowerMax: 9 };
    const attributes = sheet.attributes;
    expect(changeV5Attribute(sheet, "stamina", 3)).toEqual({
      attributes: { ...attributes, stamina: 3 }, healthMax: 6,
    });
    for (const key of ["composure", "resolve"] as const) {
      expect(changeV5Attribute(sheet, key, 3)).toEqual({
        attributes: { ...attributes, [key]: 3 }, willpowerMax: 5,
      });
    }
    expect(changeV5Attribute(sheet, "strength", 3)).toEqual({ attributes: { ...attributes, strength: 3 } });
    expect(changeV5Attribute(sheet, "resolve", attributes.resolve)).toEqual({});
  });

  it("keeps aggravated damage first when the smaller tracker cannot fit every mark", () => {
    const sheet = { ...base, id: "v5", attributes: { ...base.attributes, stamina: 4 },
      healthMax: 7, healthSuperficial: 3, healthAggravated: 3 };
    expect(changeV5Attribute(sheet, "stamina", 1)).toEqual({
      attributes: { ...sheet.attributes, stamina: 1 }, healthMax: 4, healthSuperficial: 1,
    });
  });

  it("clamps Hunger between 0 and 5", () => {
    expect(applyCharacterTrackerField(base, "hunger", 10)).toEqual({ hunger: 5 });
    expect(applyCharacterTrackerField(base, "hunger", -5)).toEqual({ hunger: 0 });
  });

  it("fills stains from the right and converts excess to aggravated Willpower and degeneration", () => {
    const sheet = { ...base, humanity: 7, stains: 2, willpowerSuperficial: 2 };
    expect(applyCharacterTrackerField(sheet, "stains", 1)).toEqual({ stains: 3 });
    expect(applyCharacterTrackerField(sheet, "stains", 4)).toEqual({
      stains: 3, humanityImpaired: true, willpowerAggravated: 3, willpowerSuperficial: 1,
    });
    expect(applyCharacterTrackerField({ ...base, humanity: 10 }, "stains", 1)).toMatchObject({
      stains: 0, humanityImpaired: true, willpowerAggravated: 1,
    });
  });

  it("uses only empty boxes for Remorse, with a minimum of one die", () => {
    expect(getV5RemorsePool(6, 2)).toBe(2);
    expect(getV5RemorsePool(7, 3)).toBe(1);
  });

  it("clears Stains and degeneration, losing one Humanity only on failure or renunciation", () => {
    const sheet = { ...base, humanity: 7, stains: 3, humanityImpaired: true };
    expect(resolveV5Remorse(sheet, true)).toEqual({ humanity: 7, stains: 0, humanityImpaired: false });
    expect(resolveV5Remorse(sheet, false)).toEqual({ humanity: 6, stains: 0, humanityImpaired: false });
    expect(applyCharacterTrackerField(sheet, "renounce_humanity", 0)).toEqual(resolveV5Remorse(sheet, false));
    expect(resolveV5Remorse(base, false)).toEqual({});
  });

  it("increments both xpCurrent and xpTotal on positive XP, only xpCurrent on spend", () => {
    const withXp = { ...base, xpCurrent: 5, xpTotal: 10 };
    expect(applyCharacterTrackerField(withXp, "xp", 3)).toEqual({
      xpCurrent: 8,
      xpTotal: 13,
    });
    expect(applyCharacterTrackerField(withXp, "xp", -2)).toEqual({
      xpCurrent: 3,
      xpTotal: 10,
    });
    expect(applyCharacterTrackerField(withXp, "xp", -20)).toEqual({
      xpCurrent: 0,
      xpTotal: 10,
    });
  });

  it("returns Blood Potency table details clamped to 0..10", () => {
    expect(getBloodPotencyInfo(-1).level).toBe(0);
    expect(getBloodPotencyInfo(1).bloodSurge).toBe("+1 dado");
    expect(getBloodPotencyInfo(3).baneSeverity).toBe(2);
    expect(getBloodPotencyInfo(99).level).toBe(10);
  });

  it("generates uppercase invite codes", () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^NOITE-[A-HJ-NP-Z2-9]{16}$/);
  });
});
