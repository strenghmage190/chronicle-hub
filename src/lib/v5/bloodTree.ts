import { getV5PowerRequirementIssues } from "../compendium/vtm-v5";
import { V5_CLANS } from "./constants";
import type { CharacterData, Discipline } from "./types";

export interface BloodNode {
  id: string;
  name: string;
  discipline: string;
  level: number;
  ritual: boolean;
  description: string;
  cost?: string;
  dicePool?: string;
  amalgam?: string;
  prerequisite?: string;
  aliases?: readonly string[];
}
export function bloodPurchase(
  character: Pick<CharacterData, "disciplines" | "xpCurrent" | "clan">,
  node: BloodNode,
) {
  const discipline = character.disciplines.find(
    (d) => d.name === node.discipline,
  );
  const rating = discipline?.level ?? 0;
  const owned = discipline?.powers.some(
    (p) =>
      p.name === node.name || node.aliases?.includes(p.name) ||
      p.id === node.id ||
      p.id === (node.ritual ? "ritual:" : "power:") + node.id,
  );
  const regularPowers =
    discipline?.powers.filter((p) => !p.id.startsWith("ritual:")).length ?? 0;
  const nextLevel = node.ritual
    ? rating
    : Math.max(rating, regularPowers + 1, node.level);
  const multiplier =
    character.clan === "Caitiff"
      ? 6
      : V5_CLANS.find((c) => c.name === character.clan)?.disciplines.includes(
            node.discipline,
          )
        ? 5
        : 7;
  const xp = node.ritual
    ? node.level * 3
    : nextLevel > rating
      ? nextLevel * multiplier
      : 0;
  let reason = "";
  if (owned) reason = "Já aprendido";
  else if (node.ritual && rating < node.level)
    reason = `Requer ${node.discipline} ${node.level}`;
  else if (nextLevel > 5 || nextLevel > rating + 1)
    reason = "Aprenda o nível anterior";
  else if (node.amalgam) {
    const required = node.amalgam.match(/([^,;:]+?)\s+(\d+)/g) ?? [];
    if (
      !required.length ||
      required.some((text) => {
        const [, name, level] = text.trim().match(/^(.+)\s+(\d+)$/)!;
        return (
          (character.disciplines.find(
            (d) => d.name.toLowerCase() === name.trim().toLowerCase(),
          )?.level ?? 0) < Number(level)
        );
      })
    )
      reason = `Requer amálgama · ${node.amalgam}`;
  }
  if (!reason && node.prerequisite) reason = getV5PowerRequirementIssues(node, character.disciplines)[0] ?? "";
  if (!reason && character.xpCurrent < xp) reason = "XP insuficiente";
  return { xp, reason, nextLevel };
}

export function acquireBloodNode(character: CharacterData, node: BloodNode) {
  const { xp, reason, nextLevel } = bloodPurchase(character, node);
  if (reason) throw Error(reason);
  const power = {
    id: (node.ritual ? "ritual:" : "power:") + node.id,
    name: node.name,
    level: node.level,
    description: node.description,
    cost: node.cost ?? "",
    dicePool: node.dicePool ?? "",
    ...(node.amalgam && { amalgam: node.amalgam }),
  };
  const existing = character.disciplines.find(
    (d) => d.name === node.discipline,
  );
  const updated: Discipline = {
    id: existing?.id ?? node.discipline,
    name: node.discipline,
    level: nextLevel,
    powers: [...(existing?.powers ?? []), power],
  };
  return {
    xpCurrent: character.xpCurrent - xp,
    disciplines: existing
      ? character.disciplines.map((d) => (d === existing ? updated : d))
      : [...character.disciplines, updated],
  };
}
