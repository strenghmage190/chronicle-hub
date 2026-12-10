import { doc, getDoc } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { decodeAgent } from "../systems/beyonders";
import { resolveBookPowerIds } from "../../../packages/beyonders-sheet/data/pathways/book-ii";
import { combatResources } from "../../../packages/beyonders-sheet/combat";
import type { CharacterData } from "../v5/types";

import {
  ARMAS_UMA_MAO,
  ARMAS_HASTE,
  LAMINAS_PESADAS,
  ARMAS_ESMAGADORAS,
  ARMAS_EXOTICAS,
  ARMAS_DISPARO_UMA_MAO,
  ARMAS_DISPARO_DUAS_MAOS,
  ARMADURAS,
  ESCUDOS,
} from "../../../packages/beyonders-sheet/data/equipment";

const weapons = [
  ...ARMAS_UMA_MAO,
  ...ARMAS_HASTE,
  ...LAMINAS_PESADAS,
  ...ARMAS_ESMAGADORAS,
  ...ARMAS_EXOTICAS,
  ...ARMAS_DISPARO_UMA_MAO,
  ...ARMAS_DISPARO_DUAS_MAOS,
];
const armor = [...ARMADURAS, ...ESCUDOS];
const normalized = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase();
const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
const rows = (v: unknown) =>
  Array.isArray(v)
    ? v.filter((x) => x && typeof x === "object").map(record)
    : [];
const ids = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
export function toStressTestPlayerPayload(
  character: Pick<CharacterData, "id" | "name">,
  decodedAgent: Record<string, unknown>,
) {
  const ch = record(decodedAgent.character),
    skills = record(decodedAgent.habilidades);
  const combat = record(ch.combat);
  const inventory = rows(
    record(ch.inventory).items ?? decodedAgent.inventory,
  ).map((item) => {
    const data = record(item.weaponData);
    if (!item.equippedInCombat || data.damageFormula) return item;
    const match = weapons.find(
      (w) => normalized(w.name) === normalized(item.name),
    );
    return match
      ? {
          ...item,
          weaponData: {
            ...data,
            damageFormula: match.dano,
            attribute:
              data.attribute ||
              (match.category.includes("Disparo") ? "destreza" : "forca"),
          },
        }
      : item;
  });
  const saved = rows(decodedAgent.protections ?? combat.protections);
  const protections = [
    ...saved.filter((p) => p.inventoryItemId == null),
    ...inventory
      .filter((i) => i.equippedAsProtection)
      .map((item) => {
        const p = saved.find(
          (p) =>
            p.inventoryItemId != null &&
            String(p.inventoryItemId) === String(item.id),
        );
        return {
          ...p,
          inventoryItemId: item.id,
          name: item.name,
          armorBonus:
            item.armorBonus ??
            p?.armorBonus ??
            armor.find((a) => normalized(a.name) === normalized(item.name))
              ?.bonusArmadura ??
            0,
          isEquipped: p?.isEquipped ?? true,
        };
      }),
  ];
  const resources = combatResources({ ...decodedAgent, protections });
  const name = String(ch.name || character.name);
  const pathway = resources.primaryPathway || "Mundano";
  const skillTreeUnlocked = [
    ...resolveBookPowerIds([
      ...ids(ch.skillTreeUnlocked),
      ...ids(ch.skillTreeFreeUnlockedIds),
      ...ids(ch.skillTreeFreeUnlockedNodeIds),
      ...ids(decodedAgent.skillTreeUnlocked),
    ]),
  ];
  return {
    id: character.id,
    name,
    character: {
      name,
      pathway,
      pathways: { primary: pathway },
      sequence: Number(resources.sequence ?? 9),
      vitality: resources.vitality.current,
      maxVitality: resources.vitality.max,
      spirituality: resources.spirituality.current,
      maxSpirituality: resources.spirituality.max,
      maxSanity: resources.sanity.max,
      skillTreeUnlocked,
    },
    attributes: record(decodedAgent.attributes),
    habilidades: {
      gerais: rows(skills.gerais),
      sociais: rows(skills.sociais),
      investigativas: rows(skills.investigativas),
    },
    attacks: rows(decodedAgent.attacks ?? combat.attacks),
    protections,
    inventory,
    habilidadesBeyonder: rows(decodedAgent.habilidadesBeyonder),
    skillTreeUnlocked,
  };
}
export type StressTestPlayer = ReturnType<typeof toStressTestPlayerPayload>;
export async function loadCampaignBeyondersAgents(
  campaignId: string,
  characters: CharacterData[],
) {
  const db = requireFirebaseDb();
  const slots = await Promise.all(
    characters
      .filter((c) => c.system === "beyonders")
      .map(async (c) => {
        try {
          const snap = await getDoc(
            doc(
              db,
              "campaigns",
              campaignId,
              "characters",
              c.id,
              "beyonders",
              "sheet",
            ),
          );
          const agent = snap.get("agent");
          if (
            !snap.exists() ||
            !agent ||
            typeof agent !== "object" ||
            !agent.character
          )
            return null;
          return toStressTestPlayerPayload(c, decodeAgent(agent));
        } catch (error) {
          if (record(error).code === "permission-denied") return null;
          throw error;
        }
      }),
  );
  const agents = slots.filter((p): p is StressTestPlayer => p !== null);
  return { agents, skippedCount: slots.length - agents.length };
}
