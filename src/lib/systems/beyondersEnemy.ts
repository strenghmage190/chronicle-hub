import type {
  Attributes,
  Enemy,
  EnemyAbility,
} from "../../../packages/beyonders-sheet/types";
import type { NpcEnemyStatblock } from "@/lib/v5/types";
import { enemyPreset } from "../wiki/enemies";

export type { Enemy };
export const threats = ["Baixa", "Média", "Alta", "Crítica"] as const;
export const actions: EnemyAbility["actionType"][] = [
  "Ação Principal",
  "Ação Livre",
  "Reação",
  "Passivo",
  "Ação de Movimento",
];
const tiers = ["minion", "standard", "elite", "boss"] as const;
const baseAttributes: Attributes = {
  forca: 3,
  destreza: 3,
  vigor: 3,
  carisma: 2,
  manipulacao: 2,
  autocontrole: 2,
  percepcao: 3,
  inteligencia: 2,
  raciocinio: 2,
  espiritualidade: 1,
};
const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
const str = (v: unknown, max = 4000) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
function integer(v: unknown, fallback: number, max = 999, min = 0) {
  const n =
    typeof v === "number" || (typeof v === "string" && v.trim())
      ? Number(v)
      : NaN;
  return Number.isFinite(n)
    ? Math.max(min, Math.min(max, Math.trunc(n)))
    : fallback;
}
const rows = (v: unknown) => (Array.isArray(v) ? v.slice(0, 40).map(obj) : []);
const lines = (v: unknown) =>
  Array.isArray(v)
    ? v
        .slice(0, 40)
        .map((x) => str(x, 500))
        .filter(Boolean)
    : [];
const attributesOf = (v: unknown) =>
  Object.fromEntries(
    Object.entries(baseAttributes).map(([key, fallback]) => [
      key,
      integer(obj(v)[key], fallback, 99),
    ]),
  ) as unknown as Attributes;
const action = (v: unknown) => actions.find((a) => a === v) ?? "Ação Principal";
export function sanitizeBeyondersEnemy(raw: unknown): Enemy {
  const r = obj(raw),
    attributes = attributesOf(r.attributes);
  const skills = Object.fromEntries(
    Object.entries(obj(r.skills))
      .slice(0, 40)
      .filter(([k]) => /^[\p{L}\w -]{1,80}$/u.test(k))
      .map(([k, v]) => [k, integer(v, 0, 99)]),
  );
  return {
    id: str(r.id, 128),
    name: str(r.name, 120) || "Nova criatura",
    description: str(r.description),
    threatLevel: threats.find((t) => t === r.threatLevel) ?? "Média",
    recommendedSequence: str(r.recommendedSequence, 80),
    imageUrl: str(r.imageUrl, 1500),
    isNpc: r.isNpc === true,
    attributes,
    espiritualidade: integer(r.espiritualidade, attributes.espiritualidade, 99),
    healthPoints: integer(r.healthPoints, 20, 99999),
    initiative: integer(r.initiative, 3),
    defense: integer(r.defense, 3),
    movement: integer(r.movement, 6),
    absorption: integer(r.absorption, 3),
    initiativeBreakdown: str(r.initiativeBreakdown, 500),
    defenseBreakdown: str(r.defenseBreakdown, 500),
    absorptionBreakdown: str(r.absorptionBreakdown, 500),
    skills: {
      vontade: 3,
      vigor: 3,
      percepcao: 3,
      inteligencia: 2,
      raciocinio: 2,
      ...skills,
    },
    creatureSkills: rows(r.creatureSkills).map((s) => ({
      name: str(s.name, 120),
      attr: str(s.attr, 80),
      points: integer(s.points, 0, 99),
    })),
    attacks: rows(r.attacks).map((a) => ({
      name: str(a.name, 120),
      dicePool: integer(a.dicePool, 3, 99),
      damage: str(a.damage, 200),
      damageType: str(a.damageType, 120),
      range: str(a.range, 120),
      criticalEffect: str(a.criticalEffect, 500),
      qualities: str(a.qualities, 500),
      notes: str(a.notes, 1000),
    })),
    abilities: rows(r.abilities).map((a) => ({
      name: str(a.name, 120),
      actionType: action(a.actionType),
      description: str(a.description, 2000),
      effects: str(a.effects, 1000),
      ...(a.modifiers && typeof a.modifiers === "object"
        ? {
            modifiers: Object.fromEntries(
              Object.entries(obj(a.modifiers))
                .slice(0, 40)
                .filter(
                  ([, v]) =>
                    typeof v === "boolean" ||
                    (typeof v === "number" && Number.isFinite(v)) ||
                    typeof v === "string",
                )
                .map(([k, v]) => [
                  k.slice(0, 80),
                  typeof v === "string" ? str(v, 200) : v,
                ]),
            ),
          }
        : {}),
    })),
    vulnerabilities: lines(r.vulnerabilities),
    weaknesses: lines(r.weaknesses),
    notes: str(r.notes),
  };
}
export function createEmptyBeyondersEnemy() {
  return sanitizeBeyondersEnemy({});
}
export function enemySequence(enemy: Enemy) {
  return integer(enemy.recommendedSequence.match(/\d+/)?.[0], 9, 9);
}
export function beyondersEnemyToNpcStatblock(raw: Enemy): NpcEnemyStatblock {
  const e = sanitizeBeyondersEnemy(raw);
  const block = enemyPreset(
    "beyonders",
    tiers[threats.indexOf(e.threatLevel)],
    e.isNpc ? "Beyonder" : "Criatura",
  );
  return {
    ...block,
    sequence: enemySequence(e),
    hpMax: Math.max(1, e.healthPoints),
    hpCurrent: e.healthPoints,
    defense: e.defense,
    armor: "Absorção " + e.absorption,
    attributes: Object.entries(e.attributes)
      .map(([k, v]) => k + " " + v)
      .join(" · "),
    tactics: e.notes ?? "",
    weaknesses: (e.weaknesses ?? []).join("\n"),
    exceptions: (e.vulnerabilities ?? []).join("\n"),
    attacks: e.attacks.map((a, i) => ({
      id: "attack-" + i,
      name: a.name,
      poolOrFormula: a.dicePool + "d10",
      damageFormula: a.damage,
      notes: [a.qualities, a.notes].filter(Boolean).join(" · "),
    })),
    disciplinesOrPowers: e.abilities.map((a) =>
      [a.name, a.actionType, a.description, a.effects].join(" · "),
    ),
  };
}
export function npcStatblockToBeyondersEnemy(
  name: string,
  block: NpcEnemyStatblock,
  imageUrl?: string | null,
): Enemy {
  const attributes = Object.fromEntries(
    block.attributes.split(" · ").flatMap((pair) => {
      const m = /^(.+?)\s+(\d+)$/.exec(pair);
      return m ? [[m[1].toLowerCase(), Number(m[2])]] : [];
    }),
  );
  return sanitizeBeyondersEnemy({
    name,
    imageUrl,
    attributes,
    healthPoints: block.hpMax,
    defense: block.defense,
    absorption: block.armor.match(/\d+/)?.[0],
    threatLevel: threats[tiers.indexOf(block.tier)],
    recommendedSequence: "Sequência " + (block.sequence ?? 9),
    notes: block.tactics,
    weaknesses: block.weaknesses.split("\n"),
    vulnerabilities: block.exceptions.split("\n"),
    attacks: block.attacks.map((a) => ({
      name: a.name,
      damage: a.damageFormula,
      notes: a.notes,
      dicePool:
        [...a.poolOrFormula.matchAll(/(\d*)d\d+/gi)].reduce(
          (n, m) => n + Number(m[1] || 1),
          0,
        ) || Number(a.poolOrFormula),
    })),
    abilities: block.disciplinesOrPowers.map((s) => {
      const [name, type, ...desc] = s.split(" · ");
      return {
        name,
        actionType: action(type),
        description: actions.includes(type as EnemyAbility["actionType"])
          ? desc[0]
          : [type, ...desc].filter(Boolean).join(" · "),
        effects: desc.slice(1).join(" · "),
      };
    }),
  });
}
export function bestiaryCreatureToBeyondersEnemy(
  creature: Record<string, unknown>,
): Enemy {
  const a = obj(creature.attributes),
    p = obj(a.physical),
    m = obj(a.mental),
    s = obj(a.social);
  const abilities = rows(creature.abilities),
    threat = str(creature.threat);
  const types: Record<string, EnemyAbility["actionType"]> = {
    passive: "Passivo",
    aura: "Passivo",
    reaction: "Reação",
    movement: "Ação de Movimento",
  };
  return sanitizeBeyondersEnemy({
    ...creature,
    description: creature.description || creature.short,
    threatLevel: /lend|épico|extrem|fim|muito alt|crít/i.test(threat)
      ? "Crítica"
      : /alt/i.test(threat)
        ? "Alta"
        : /baix|nulo/i.test(threat)
          ? "Baixa"
          : "Média",
    healthPoints: a.vitality,
    defense: a.defense,
    absorption: a.absorption,
    notes: creature.tactics,
    attributes: {
      forca: p.strength,
      destreza: p.dexterity,
      vigor: p.vigor,
      inteligencia: m.intelligence,
      percepcao: m.perception,
      raciocinio: m.reasoning,
      carisma: s.charisma,
      manipulacao: s.manipulation,
      autocontrole: s.composure ?? m.will,
      espiritualidade: obj(a.spiritual).spirituality,
      ...a,
    },
    attacks: abilities
      .filter((x) => x.attack)
      .map((x) => ({
        name: x.name,
        dicePool: str(x.attack).match(/(\d+)\s*dados/i)?.[1],
        damage: x.damage,
        range: x.range,
        notes: [x.attack, x.description, x.effect].filter(Boolean).join(" · "),
      })),
    abilities: abilities
      .filter((x) => !x.attack)
      .map((x) => ({
        name: x.name,
        actionType: types[str(x.type)],
        description: x.description,
        effects: x.effect,
      })),
  });
}
