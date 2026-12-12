import type { DiceRollRequest } from "@/lib/dice/dispatch";
import type { CampaignSystem } from "@/lib/systems/types";

export function parseNpcRoll(line: string, npc: string, system: CampaignSystem): DiceRollRequest | null {
  const match = /^(.+?)\s*[:·—]\s*(.+)$/.exec(line.trim());
  if (!match) return null;
  const expr = match[2].toLowerCase().replace(/\s+/g, "");
  const base = { label: `${npc} · ${match[1].trim()}`, characterName: npc, npcRoll: true };
  const pool = /^(\d{1,2})(?:dados?)?$/.exec(expr);
  if (pool && Number(pool[1]) > 0) {
    const count = Number(pool[1]);
    if (system === "vtm_v5") return { ...base, v5Pool: count, v5Hunger: 0, v5WillpowerAvailable: 0, v5BloodPotency: 0 };
    if (system === "vtm_v20") return { ...base, v20Pool: count, v20Diff: 6 };
    if (system === "ordem_paranormal") return { ...base, ordemAttr: count, ordemBonus: 0 };
    if (system === "generic") return { ...base, genCount: count, genSides: 6, genMod: 0 };
  }
  if ((system === "assimilacao" || system === "beyonders") && /^(?:[1-9]\d?)?d(?:6|10|12)(?:\+(?:[1-9]\d?)?d(?:6|10|12))*$/.test(expr)) {
    const counts = new Map<string, number>();
    for (const term of expr.split("+")) {
      const [count, sides] = term.split("d");
      counts.set(sides, (counts.get(sides) ?? 0) + Number(count || 1));
    }
    if (system === "beyonders") return { ...base, beyondersPool: {
      d6: counts.get("6") ?? 0, d10: counts.get("10") ?? 0, d12: counts.get("12") ?? 0,
    } };
    return { ...base, assimD6: counts.get("6") ?? 0, assimD10: counts.get("10") ?? 0,
      assimD12: counts.get("12") ?? 0, assimKeep: 1 };
  }
  const dice = /^([1-9]\d?)?d(\d{1,2})([+-]\d{1,2})?$/.exec(expr);
  if (dice && Number(dice[2]) >= 2) {
    if (system==="etmos" && dice[1]==="2" && dice[2]==="6") return {...base,genMod:Number(dice[3]||0)};
    if (system === "generic") return { ...base, genCount: Number(dice[1] || 1), genSides: Number(dice[2]), genMod: Number(dice[3] || 0) };
    if (system === "ordem_paranormal" && dice[2] === "20") return { ...base, ordemAttr: Number(dice[1] || 1), ordemBonus: Number(dice[3] || 0) };
  }
  return null;
}
