import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { v5RollDisplay } from "./v5RollDisplay";

export type HistoryCharacter = Pick<CharacterData, "campaignId" | "id" | "name" | "avatarUrl" | "system" | "systemData">;

export function rollIdentity(entry: DiceLogEntry, characters?: HistoryCharacter[], authors?: Record<string, string>) {
  const sheet = linkedRollCharacter(entry, characters ?? []);
  const snapshot = entry.details?.characterName;
  const actor = (typeof snapshot === "string" && snapshot.trim()) || sheet?.name || entry.rollerName || "Mesa";
  const author = authors?.[entry.rollerUid] ?? entry.rollerName;
  return { actor, author, portrait: sheet?.avatarUrl, currentName: sheet?.name };
}

export const resultGroups = {
  Críticos: ["critical", "messy_critical"],
  Sucessos: ["success", "critical", "messy_critical"],
  Falhas: ["failure", "bestial_failure", "botch", "fumble"],
};
export type ResultGroup = keyof typeof resultGroups | "";

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function historyFilter(
  query: string,
  group: ResultGroup,
  characters?: HistoryCharacter[],
  authors?: Record<string, string>,
) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  return (entry: DiceLogEntry) => {
    if (group) {
      const result = entry.system === "vtm_v5" ? v5RollDisplay(entry).outcome : entry.outcome;
      if (!resultGroups[group].includes(result)) return false;
    }
    if (!terms.length) return true;
    const { actor, author, currentName } = rollIdentity(entry, characters, authors);
    const text = fold(
      [actor, author, currentName, entry.rollerName, entry.label, entry.details?.skill, entry.details?.skillName]
        .filter((v) => typeof v === "string")
        .join(" "),
    );
    return terms.every((term) => text.includes(term));
  };
}

export function linkedRollCharacter<T extends HistoryCharacter>(entry: DiceLogEntry, characters: T[]) {
  const id = entry.details?.characterId;
  if (typeof id !== "string" || !id || entry.details?.npcId || entry.details?.npcRoll) return;
  return characters.find(pc => pc.id === id && pc.campaignId === entry.campaignId &&
    (pc.system ?? "vtm_v5") === entry.system);
}

// Presentation only. Keep the stored entry and its ownership intact.
export function fogRoll(entry: DiceLogEntry, characters: CharacterData[], authors?: Record<string, string>) {
  const alias = linkedRollCharacter(entry, characters)?.name || "Mesa";
  const names = [entry.details?.characterName, entry.rollerName, authors?.[entry.rollerUid]]
    .filter((name): name is string => typeof name === "string" && !!name.trim());
  const mask = (text: string) => text.split(" · ")
    .map(part => names.includes(part) ? alias : part).join(" · ");
  return {
    ...entry, rollerName: alias, label: mask(entry.label), summary: mask(entry.summary),
    details: { ...entry.details, characterName: alias },
  };
}
