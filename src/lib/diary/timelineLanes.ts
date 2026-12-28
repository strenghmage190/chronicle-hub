import { packTimelineTracks, type HorizontalTimelineInput } from "./worldCalendar";

export type LaneMode = "all" | "chapter" | "npc" | "faction";
type LinkSource = { chapter?: string; linkedNpcIds?: string[]; linkedFactionIds?: string[] };
type Node = HorizontalTimelineInput &
  ({ kind: "event"; event: LinkSource } | { kind: "session"; session: LinkSource });
type Person = { id: string; name: string };

export function timelineLanes<T extends Node>(
  items: T[],
  mode: LaneMode,
  spacing: number,
  npcs: Person[],
  factions: Person[],
  connect: boolean,
) {
  const names = new Map<string, string>();
  for (const person of npcs) names.set("npc:" + person.id, person.name);
  for (const group of factions) names.set("faction:" + group.id, group.name);
  const groups = new Map<string, T[]>();
  const links = new Map<string, string[]>();
  for (const item of items) {
    const source = item.kind === "event" ? item.event : item.session;
    const keys = [
      ...new Set([
        ...(source.linkedNpcIds ?? []).map((id) => "npc:" + id),
        ...("linkedFactionIds" in source ? (source.linkedFactionIds ?? []) : []).map((id) => "faction:" + id),
      ]),
    ].filter((key) => names.has(key));
    links.set(item.id, keys);
    const chapter = source.chapter || item.era || "Sem capítulo";
    names.set("chapter:" + chapter, chapter);
    const lanes =
      mode === "chapter"
        ? ["chapter:" + chapter]
        : mode === "all"
          ? ["all"]
          : keys.filter((key) => key.startsWith(mode + ":"));
    for (const id of lanes.length ? lanes : ["other"]) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id)!.push(item);
    }
  }
  const packed: { item: T; lane: number; group: string }[] = [];
  const labels: { label: string; lane: number; group: string }[] = [];
  const paths: { from: number; to: number; label: string }[] = [];
  let laneCount = 0;
  // Lanes are positioned from the bottom of the ruler.
  for (const [group, entries] of [...groups].reverse()) {
    const layout = packTimelineTracks(entries, spacing);
    const previous = new Map<string, number>();
    for (const { item, lane } of layout.packed) {
      const index = packed.length;
      packed.push({ item, lane: lane + laneCount, group });
      if (!connect) continue;
      const connected = new Set<number>();
      for (const key of group === "all" ? (links.get(item.id) ?? []) : [group]) {
        const from = previous.get(key);
        if (from != null && !connected.has(from) && group !== "other") {
          paths.push({ from, to: index, label: names.get(key) ?? "" });
          connected.add(from);
        }
        previous.set(key, index);
      }
    }
    laneCount += layout.laneCount;
    if (mode !== "all") {
      labels.push({ label: names.get(group) ?? "Sem vínculo", lane: laneCount, group });
      laneCount += 0.65;
    }
  }
  return { packed, laneCount, labels, paths };
}
