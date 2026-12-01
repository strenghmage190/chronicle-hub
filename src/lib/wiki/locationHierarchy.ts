import type { CampaignLocation, LocationType } from "@/lib/v5/types";

export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  world: "Mundo",
  region: "Região",
  city: "Cidade",
  district: "Distrito / Bairro",
  building: "Edifício",
  room: "Sala / Interior",
  landmark: "Marco",
};

export function wouldCreateLocationCycle(
  locations: CampaignLocation[],
  locationId: string,
  nextParentId: string | null
): boolean {
  if (!nextParentId) return false;
  if (nextParentId === locationId) return true;

  const byId = new Map(locations.map((l) => [l.id, l]));
  const visited = new Set<string>([locationId]);
  let cursor: string | null | undefined = nextParentId;

  while (cursor) {
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = byId.get(cursor)?.parentLocationId ?? null;
  }
  return false;
}

export function getLocationAncestors(
  locations: CampaignLocation[],
  locationId: string
): CampaignLocation[] {
  const byId = new Map(locations.map((l) => [l.id, l]));
  const self = byId.get(locationId);
  if (!self) return [];

  const ancestors: CampaignLocation[] = [];
  const visited = new Set<string>([locationId]);
  let cursor: string | null | undefined = self.parentLocationId ?? null;

  while (cursor) {
    if (visited.has(cursor)) break;
    visited.add(cursor);
    const parent = byId.get(cursor);
    if (!parent) break;
    ancestors.unshift(parent);
    cursor = parent.parentLocationId ?? null;
  }

  return ancestors;
}

export function getLocationDescendantIds(
  locations: CampaignLocation[],
  locationId: string
): Set<string> {
  const childrenMap = new Map<string, string[]>();
  for (const l of locations) {
    if (l.parentLocationId && l.parentLocationId !== l.id) {
      const list = childrenMap.get(l.parentLocationId) ?? [];
      list.push(l.id);
      childrenMap.set(l.parentLocationId, list);
    }
  }

  const descendants = new Set<string>();
  const queue = [...(childrenMap.get(locationId) ?? [])];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === locationId || descendants.has(cur)) continue;
    descendants.add(cur);
    for (const childId of childrenMap.get(cur) ?? []) {
      if (!descendants.has(childId)) queue.push(childId);
    }
  }
  return descendants;
}

export interface LocationTreeNode {
  location: CampaignLocation;
  depth: number;
  children: LocationTreeNode[];
}

export function buildLocationTree(locations: CampaignLocation[]): LocationTreeNode[] {
  const sorted = [...locations].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const byId = new Map(sorted.map((l) => [l.id, l]));
  const childrenMap = new Map<string, CampaignLocation[]>();
  const roots: CampaignLocation[] = [];

  for (const loc of sorted) {
    const pid =
      loc.parentLocationId && byId.has(loc.parentLocationId) && loc.parentLocationId !== loc.id
        ? loc.parentLocationId
        : null;
    if (!pid) {
      roots.push(loc);
    } else {
      const list = childrenMap.get(pid) ?? [];
      list.push(loc);
      childrenMap.set(pid, list);
    }
  }

  const visited = new Set<string>();
  const buildNode = (loc: CampaignLocation, depth: number): LocationTreeNode => {
    visited.add(loc.id);
    const kids = (childrenMap.get(loc.id) ?? []).filter((c) => !visited.has(c.id));
    return {
      location: loc,
      depth,
      children: kids.map((c) => buildNode(c, depth + 1)),
    };
  };

  const tree: LocationTreeNode[] = roots.map((r) => buildNode(r, 0));

  // Break any remaining pure cycles by promoting unvisited nodes to root
  for (const loc of sorted) {
    if (!visited.has(loc.id)) {
      tree.push(buildNode(loc, 0));
    }
  }

  return tree;
}
