import type { InitiativeEntry, CharacterData } from "@/lib/v5/types";
import { normalizeGenericData } from "./generic";
import { safeUuid } from "@/lib/utils";

export type SceneReserve = { id: string; label: string; current: number; max: number };
export type EncounterTemplate = { id: string; name: string; entries: InitiativeEntry[] };
export function snapshotEncounter(
  entries: InitiativeEntry[],
  characters: CharacterData[],
  round: number,
): InitiativeEntry[] {
  return entries.map((e) => {
    const c = characters.find((c) => c.id === e.characterId);
    const sceneResources =
      e.sceneResources ??
      (c
        ? normalizeGenericData(c.systemData).resources.map(({ id, label, current, max }) => ({
            id,
            label,
            current,
            max,
          }))
        : []);
    return {
      ...e,
      sceneResources,
      deadlines: (e.deadlines ?? []).map((d) => ({
        ...d,
        round: Math.max(1, d.round - round + 1),
        due: false,
      })),
    };
  });
}
export function instantiateEncounter(t: EncounterTemplate, id = () => safeUuid()) {
  const ids = new Map(t.entries.map((e) => [e.id, id()]));
  return t.entries.map((e) => ({
    ...e,
    id: ids.get(e.id)!,
    conditions: [...e.conditions],
    sceneResources: (e.sceneResources ?? []).map((r) => ({ ...r })),
    deadlines: (e.deadlines ?? [])
      .filter((d) => ids.has(d.anchor))
      .map((d) => ({ ...d, anchor: ids.get(d.anchor)!, due: false })),
  }));
}
