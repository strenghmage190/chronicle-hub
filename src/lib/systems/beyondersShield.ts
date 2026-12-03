import PATHWAYS_DATA from "../../../packages/beyonders-sheet/data/pathways";
import { computeDerivedFromPrimary } from "../../../packages/beyonders-sheet/utils/calculations";
import type { AgentData } from "../../../packages/beyonders-sheet/types";
import { paRequirementsBySequence } from "../../../packages/beyonders-sheet/constants";
import { calcMaxDeathClockTicks } from "../../../packages/beyonders-sheet/utils/agoniaLogic";
import { beyonderProfile } from "./beyonders";

export type ShieldResource =
  | "vitality"
  | "spirituality"
  | "willpower"
  | "whisperPoints"
  | "humanity"
  | "divinity"
  | "points";
export type ShieldAgent = {
  character: Record<string, unknown>;
  attributes?: { vigor?: number };
};

export function shieldStats(agent: ShieldAgent) {
  const ch = agent.character;
  const number = (key: string, fallback: number) =>
    typeof ch[key] === "number" && Number.isFinite(ch[key])
      ? ch[key]
      : fallback;
  const { pathway, avatarUrl } = beyonderProfile(agent);
  const boon = /^(CAMINHO DO )?(DEVORADOR|PATRIARCA)$/i.test(pathway.trim());
  const sequence = number(boon ? "boonSequence" : "sequence", 9);
  const pointsField = boon ? "boonPaAvailable" : "paDisponivel";
  const points = number(pointsField, boon ? 0 : number("pa", 0));
  const digestion = points + number(boon ? "boonPaSpent" : "paTotalGasto", 0);
  const humanity = number("humanity", 9),
    divinity = number("divinity", 10 - humanity);
  const path = PATHWAYS_DATA[pathway];
  const derived =
    path &&
    computeDerivedFromPrimary(
      { ...agent, character: { ...ch, sequence } } as AgentData,
      path,
    );
  const poolMax = (
    custom: string,
    derivedMax: number | undefined,
    stored: string,
    current: string,
  ) =>
    number(custom, 0) > 0
      ? number(custom, 0)
      : derivedMax && derivedMax > 0
        ? derivedMax
        : number(stored, number(current, 0));
  const max = {
    vitality: poolMax(
      "customMaxVitality",
      derived?.maxVitality,
      "maxVitality",
      "vitality",
    ),
    spirituality: poolMax(
      "customMaxSpirituality",
      derived?.maxSpirituality,
      "maxSpirituality",
      "spirituality",
    ),
    willpower: humanity,
    whisperPoints: divinity,
    humanity: 10,
    divinity: 10,
    points: Number.MAX_SAFE_INTEGER,
  };
  const values = {
    vitality: Math.min(max.vitality, number("vitality", max.vitality)),
    spirituality: Math.min(
      max.spirituality,
      number("spirituality", max.spirituality),
    ),
    willpower: Math.min(humanity, number("willpower", humanity)),
    whisperPoints: Math.min(divinity, number("whisperPoints", divinity)),
    humanity,
    divinity,
    points,
  };
  const clockMax = number(
    "deathClockMaxTicks",
    calcMaxDeathClockTicks(agent.attributes?.vigor ?? 0),
  );
  const stage =
    divinity >= 10
      ? "Rampager"
      : divinity >= 9
        ? "Beira do Abismo"
        : divinity >= 7
          ? "Metamorfose"
          : divinity >= 5
            ? "Intrusão"
            : divinity >= 3
              ? "Sussurros"
              : "Estável";
  return {
    values,
    max,
    stage,
    pathway,
    avatarUrl,
    pointsField,
    sequence,
    unit: boon ? "PH" : "PA",
    digestion,
    target: paRequirementsBySequence[sequence],
    mundane: !!ch.isMundane && !pathway,
    clubCard: ch.tarotClubCard,
    temp: number("tempHpBonus", 0),
    clockMax,
    clock: number("deathClockTicks", clockMax),
  };
}

export function shieldCharacterChanges(
  agent: ShieldAgent,
  field: ShieldResource,
  delta: number,
) {
  const stats = shieldStats(agent);
  const value = Math.max(
    0,
    Math.min(stats.max[field], stats.values[field] + delta),
  );
  const patch: Record<string, number | boolean> = {
    [field === "points" ? stats.pointsField : field]: value,
  };
  if (field === "humanity" || field === "divinity") {
    const humanity = field === "humanity" ? value : 10 - value;
    Object.assign(patch, {
      humanity,
      divinity: 10 - humanity,
      willpower: Math.min(stats.values.willpower, humanity),
      whisperPoints: Math.min(stats.values.whisperPoints, 10 - humanity),
    });
  }
  if (
    field === "vitality" &&
    value === 0 &&
    stats.values.vitality > 0 &&
    !stats.mundane &&
    !agent.character.inAgonia
  ) {
    patch.inAgonia = true;
    patch.cantoDoCisne = false;
    patch.deathClockTicks = patch.deathClockMaxTicks = calcMaxDeathClockTicks(
      agent.attributes?.vigor ?? 0,
    );
  }
  return patch;
}

export function shieldResourcePatch(agent: ShieldAgent, field: ShieldResource, delta: number) {
  const patch = shieldCharacterChanges(agent, field, delta);
  return Object.fromEntries(
    Object.entries(patch).map(([key, v]) => ["agent.character." + key, v]),
  );
}
