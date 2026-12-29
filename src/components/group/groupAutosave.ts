import type { GroupSheetData } from "@/lib/systems/groupSheet";
import type { CampaignSystem } from "@/lib/systems/types";

export type GroupPatch = { fields: Record<string, unknown>; before?: GroupSheetData["vampire"]["boons"] };
export function mergeGroupPatch(a: GroupPatch, b: GroupPatch): GroupPatch {
  return { fields: { ...a.fields, ...b.fields }, before: a.before ?? b.before };
}

// Keep transactional reserves, expedition progress and permissions out of editor writes.
export function editableFields(
  previous: GroupSheetData,
  next: GroupSheetData,
  system: CampaignSystem,
  members: boolean,
) {
  const fields: Record<string, unknown> = {};
  function add(path: string, before: unknown, after: unknown) {
    if (after !== undefined && JSON.stringify(before) !== JSON.stringify(after)) fields[path] = after;
  }
  if (next.name.trim()) add("name", previous.name.trim(), next.name.trim());
  for (const key of ["subtitle", "imageUrl", "locationId", "notes"] as const)
    add(key, previous[key], next[key]);
  if (members) add("memberIds", previous.memberIds, next.memberIds);
  if (system === "vtm_v5" || system === "vtm_v20") {
    for (const key of ["chasse", "lien", "portillon"] as const)
      add("vampire.domain." + key, previous.vampire.domain[key], next.vampire.domain[key]);
    for (const key of [
      "coterieType",
      "coteriePointsTotal",
      "backgrounds",
      "meritsAndFlaws",
      "boons",
    ] as const)
      add("vampire." + key, previous.vampire[key], next.vampire[key]);
  } else if (system === "assimilacao") {
    for (const key of ["residentNpcIds", "threats", "stockpile"] as const)
      add("assimilacao." + key, previous.assimilacao[key], next.assimilacao[key]);
  } else {
    for (const key of [
      "rankOrTier",
      "resources",
      "inventory",
      "contactsAndLeads",
      "creditTier",
      "operations",
      "facilities",
      "headquarters",
      "tarotSeats",
      "sealedArtifacts",
      "meetingLogs",
      "sanctuaryRank",
      "sanctuaryWorld",
      "portals",
      "localCharms",
    ] as const)
      add("team." + key, previous.team[key], next.team[key]);
  }
  return fields;
}
