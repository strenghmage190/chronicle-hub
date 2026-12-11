import { ATTRIBUTES, BLOOD_POTENCY_TABLE, SKILLS, type BloodPotencyLevel } from "./constants";
import type { AttributeKey, AttributesMap, CharacterData, SkillsMap, TrackerField } from "./types";

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calcDerivedHealthMax(stamina: number): number {
  return clamp(Math.trunc(stamina) + 3, 1, 20);
}

export function calcDerivedWillpowerMax(composure: number, resolve: number): number {
  return clamp(Math.trunc(composure) + Math.trunc(resolve), 1, 15);
}

export function changeV5Attribute(sheet: CharacterData, key: AttributeKey, value: number): Partial<CharacterData> {
  if (sheet.attributes[key] === value) return {};
  const attributes = { ...sheet.attributes, [key]: value };
  if (key !== "stamina" && key !== "composure" && key !== "resolve") return { attributes };

  const tracker = key === "stamina" ? "health" : "willpower";
  const max = key === "stamina"
    ? calcDerivedHealthMax(value)
    : calcDerivedWillpowerMax(attributes.composure, attributes.resolve);
  const superficial = sheet[`${tracker}Superficial`];
  const aggravated = sheet[`${tracker}Aggravated`];
  const damage = applyTrackerDelta(superficial, aggravated, max, 0, "superficial");
  return {
    attributes,
    [`${tracker}Max`]: max,
    ...(damage.superficial !== superficial && { [`${tracker}Superficial`]: damage.superficial }),
    ...(damage.aggravated !== aggravated && { [`${tracker}Aggravated`]: damage.aggravated }),
  };
}

export function isTrackerImpaired(superficial: number, aggravated: number, max: number): boolean {
  return superficial + aggravated >= max;
}

/**
 * Applies a delta to a V5 3-state tracker (Health or Willpower) with official
 * superficial-to-aggravated overflow when superficial damage exceeds empty boxes.
 */
export function applyTrackerDelta(
  superficial: number,
  aggravated: number,
  max: number,
  delta: number,
  kind: "superficial" | "aggravated"
): { superficial: number; aggravated: number } {
  const safeMax = Math.max(1, max);
  let sup = clamp(superficial, 0, safeMax);
  let agg = clamp(aggravated, 0, safeMax);

  if (sup + agg > safeMax) {
    sup = Math.max(0, safeMax - agg);
  }

  if (delta === 0) {
    return { superficial: sup, aggravated: agg };
  }

  if (kind === "superficial") {
    if (delta > 0) {
      let remaining = delta;
      const freeBoxes = Math.max(0, safeMax - sup - agg);
      const fillFree = Math.min(freeBoxes, remaining);
      sup += fillFree;
      remaining -= fillFree;

      // V5 rule: excess Superficial damage upgrades existing Superficial boxes into Aggravated
      if (remaining > 0) {
        const upgradeable = Math.min(sup, remaining);
        sup -= upgradeable;
        agg += upgradeable;
        remaining -= upgradeable;

        if (remaining > 0) {
          const extraAgg = Math.min(Math.max(0, safeMax - agg), remaining);
          agg += extraAgg;
        }
      }
    } else {
      sup = Math.max(0, sup + delta);
    }
  } else {
    if (delta > 0) {
      const nextAgg = clamp(agg + delta, 0, safeMax);
      agg = nextAgg;
      if (sup + agg > safeMax) {
        sup = Math.max(0, safeMax - agg);
      }
    } else {
      agg = Math.max(0, agg + delta);
    }
  }

  return { superficial: sup, aggravated: agg };
}

export function getV5RemorsePool(humanity: number, stains: number): number {
  return Math.max(1, 10 - humanity - stains);
}

export function resolveV5Remorse(
  character: Pick<CharacterData, "humanity" | "stains" | "humanityImpaired">,
  passed: boolean,
): Partial<CharacterData> {
  if (character.stains === 0 && !character.humanityImpaired) return {};
  return {
    humanity: Math.max(0, character.humanity - Number(!passed)),
    stains: 0,
    humanityImpaired: false,
  };
}

export function applyCharacterTrackerField(
  character: Pick<
    CharacterData,
    | "healthMax"
    | "healthSuperficial"
    | "healthAggravated"
    | "willpowerMax"
    | "willpowerSuperficial"
    | "willpowerAggravated"
    | "hunger"
    | "humanity"
    | "stains"
    | "humanityImpaired"
    | "xpCurrent"
    | "xpTotal"
  >,
  field: TrackerField,
  delta: number
): Partial<CharacterData> {
  switch (field) {
    case "hunger":
      return { hunger: clamp(character.hunger + delta, 0, 5) };

    case "health_superficial": {
      const next = applyTrackerDelta(
        character.healthSuperficial,
        character.healthAggravated,
        character.healthMax,
        delta,
        "superficial"
      );
      return { healthSuperficial: next.superficial, healthAggravated: next.aggravated };
    }

    case "health_aggravated": {
      const next = applyTrackerDelta(
        character.healthSuperficial,
        character.healthAggravated,
        character.healthMax,
        delta,
        "aggravated"
      );
      return { healthSuperficial: next.superficial, healthAggravated: next.aggravated };
    }

    case "willpower_superficial": {
      const next = applyTrackerDelta(
        character.willpowerSuperficial,
        character.willpowerAggravated,
        character.willpowerMax,
        delta,
        "superficial"
      );
      return { willpowerSuperficial: next.superficial, willpowerAggravated: next.aggravated };
    }

    case "willpower_aggravated": {
      const next = applyTrackerDelta(
        character.willpowerSuperficial,
        character.willpowerAggravated,
        character.willpowerMax,
        delta,
        "aggravated"
      );
      return { willpowerSuperficial: next.superficial, willpowerAggravated: next.aggravated };
    }

    case "humanity": {
      const nextHumanity = clamp(character.humanity + delta, 0, 10);
      const nextStains = Math.min(character.stains, 10 - nextHumanity);
      return { humanity: nextHumanity, stains: nextStains };
    }

    case "stains": {
      const maxStains = Math.max(0, 10 - character.humanity);
      const total = character.stains + delta;
      const stains = clamp(total, 0, maxStains);
      const overflow = Math.max(0, total - maxStains);
      if (!overflow) return { stains };

      const damage = applyTrackerDelta(
        character.willpowerSuperficial,
        character.willpowerAggravated,
        character.willpowerMax,
        overflow,
        "aggravated",
      );
      return {
        stains,
        humanityImpaired: true,
        willpowerSuperficial: damage.superficial,
        willpowerAggravated: damage.aggravated,
      };
    }

    case "renounce_humanity":
      return character.humanityImpaired ? resolveV5Remorse(character, false) : {};

    case "xp": {
      const nextCurrent = Math.max(0, character.xpCurrent + delta);
      const nextTotal = delta > 0 ? character.xpTotal + delta : character.xpTotal;
      return { xpCurrent: nextCurrent, xpTotal: nextTotal };
    }
  }
}

export function getBloodPotencyInfo(bp: number): BloodPotencyLevel {
  const idx = clamp(Math.trunc(bp), 0, BLOOD_POTENCY_TABLE.length - 1);
  return BLOOD_POTENCY_TABLE[idx];
}

export function getV5SkillPool(attribute: number | undefined, skill: number): number | undefined {
  return attribute === undefined ? undefined : Math.max(1, attribute + skill);
}

export function createDefaultAttributes(): AttributesMap {
  return ATTRIBUTES.reduce((acc, attr) => {
    acc[attr.key] = 2;
    return acc;
  }, {} as AttributesMap);
}

export function createDefaultSkills(): SkillsMap {
  return SKILLS.reduce((acc, skill) => {
    acc[skill.key] = 0;
    return acc;
  }, {} as SkillsMap);
}

export function createDefaultCharacterPayload(params: {
  campaignId: string;
  userId: string;
  name: string;
  playerName: string;
  clan?: string;
  concept?: string;
}): Omit<CharacterData, "id" | "createdAt" | "updatedAt"> {
  const attributes = createDefaultAttributes();
  const skills = createDefaultSkills();
  const healthMax = calcDerivedHealthMax(attributes.stamina);
  const willpowerMax = calcDerivedWillpowerMax(attributes.composure, attributes.resolve);

  return {
    campaignId: params.campaignId,
    userId: params.userId,
    name: params.name.trim(),
    playerName: params.playerName.trim(),
    avatarUrl: null,
    concept: params.concept?.trim() ?? "",
    clan: params.clan ?? "Brujah",
    generation: 13,
    sire: "",
    predatorType: "Beco (Alleycat)",
    ambition: "",
    desire: "",
    bloodPotency: 1,
    healthMax,
    healthSuperficial: 0,
    healthAggravated: 0,
    willpowerMax,
    willpowerSuperficial: 0,
    willpowerAggravated: 0,
    hunger: 1,
    humanity: 7,
    stains: 0,
    xpCurrent: 0,
    xpTotal: 0,
    attributes,
    skills,
    specialties: [],
    disciplines: [],
    advantages: [],
    inventory: [],
    touchstones: [],
    personalNotes: "",
  };
}

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const CAMPAIGN_INVITE_PATTERN = /^[A-Z0-9]{1,7}-[A-HJ-NP-Z2-9]{16}$/;

export function generateInviteCode(prefix = "NOITE"): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const suffix = Array.from(bytes, byte => INVITE_ALPHABET[byte % INVITE_ALPHABET.length]).join("");
  return `${prefix}-${suffix}`;
}
