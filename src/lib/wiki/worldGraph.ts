import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  TimelineEvent,
} from "@/lib/v5/types";

export type WorldGraphNodeKind = "npc" | "faction" | "location" | "event";
export type WorldGraphEdgeTone = "affiliation" | "location" | "ally" | "rival" | "event";

export interface WorldGraphNode {
  id: string;
  entityId: string;
  kind: WorldGraphNodeKind;
  label: string;
  subtitle: string;
  imageUrl: string | null;
  href: string;
  isHidden: boolean;
  x: number;
  y: number;
}

export interface WorldGraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  tone: WorldGraphEdgeTone;
}

export interface BuildWorldGraphInput {
  campaignId: string;
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  events: TimelineEvent[];
  isStoryteller: boolean;
}

function layoutQuadrant(
  count: number,
  index: number,
  centerX: number,
  centerY: number,
  baseRadius: number
): { x: number; y: number } {
  if (count <= 1) return { x: centerX, y: centerY };
  const ringCapacity = 8;
  const ring = Math.floor(index / ringCapacity);
  const posInRing = index % ringCapacity;
  const itemsInRing = Math.min(ringCapacity, count - ring * ringCapacity);
  const angle = (Math.PI * 2 * posInRing) / Math.max(1, itemsInRing) - Math.PI / 2;
  const radius = baseRadius + ring * 145;
  return {
    x: Math.round(centerX + Math.cos(angle) * radius),
    y: Math.round(centerY + Math.sin(angle) * radius),
  };
}

export function buildWorldGraph({
  campaignId,
  npcs,
  factions,
  locations,
  events,
  isStoryteller,
}: BuildWorldGraphInput): { nodes: WorldGraphNode[]; edges: WorldGraphEdge[] } {
  const nodes: WorldGraphNode[] = [];
  const nodeIds = new Set<string>();
  const edges: WorldGraphEdge[] = [];
  const edgeKeys = new Set<string>();

  const visibleFactions = factions.filter((f) => isStoryteller || f.isVisible);
  const visibleLocations = locations.filter((l) => isStoryteller || l.isVisible);
  const visibleNpcs = npcs.filter((n) => isStoryteller || n.visibilityState !== "hidden");
  const visibleEvents = events.filter((e) => isStoryteller || e.isVisible);

  visibleFactions.forEach((f, idx) => {
    const id = `faction:${f.id}`;
    const pos = layoutQuadrant(visibleFactions.length, idx, 420, 300, 140);
    nodes.push({
      id,
      entityId: f.id,
      kind: "faction",
      label: f.name,
      subtitle: f.leaderName || "Facção",
      imageUrl: f.coverUrl || f.crestUrl || null,
      href: `/c/${campaignId}/factions?selected=${encodeURIComponent(f.id)}`,
      isHidden: !f.isVisible,
      ...pos,
    });
    nodeIds.add(id);
  });

  visibleLocations.forEach((l, idx) => {
    const id = `location:${l.id}`;
    const pos = layoutQuadrant(visibleLocations.length, idx, 1020, 300, 150);
    nodes.push({
      id,
      entityId: l.id,
      kind: "location",
      label: l.name,
      subtitle: l.district || "Local",
      imageUrl: l.coverUrl || l.imageUrl || null,
      href: `/c/${campaignId}/locations?selected=${encodeURIComponent(l.id)}`,
      isHidden: !l.isVisible,
      ...pos,
    });
    nodeIds.add(id);
  });

  visibleNpcs.forEach((n, idx) => {
    const id = `npc:${n.id}`;
    const restricted = !isStoryteller && n.visibilityState === "partial";
    const pos = layoutQuadrant(visibleNpcs.length, idx, 420, 780, 170);
    nodes.push({
      id,
      entityId: n.id,
      kind: "npc",
      label: n.name,
      subtitle: restricted ? "Em investigação" : n.details?.roleTitle || n.details?.affiliation || "NPC",
      imageUrl: n.avatarUrl || null,
      href: `/c/${campaignId}/npcs?selected=${encodeURIComponent(n.id)}`,
      isHidden: n.visibilityState !== "revealed",
      ...pos,
    });
    nodeIds.add(id);
  });

  visibleEvents.forEach((e, idx) => {
    const id = `event:${e.id}`;
    const pos = layoutQuadrant(visibleEvents.length, idx, 1020, 780, 145);
    nodes.push({
      id,
      entityId: e.id,
      kind: "event",
      label: e.title,
      subtitle: e.inGameDate || e.era || "Marco",
      imageUrl: e.coverUrl || null,
      href: `/c/${campaignId}/diary`,
      isHidden: !e.isVisible,
      ...pos,
    });
    nodeIds.add(id);
  });

  const pushEdge = (from: string, to: string, label: string, tone: WorldGraphEdgeTone) => {
    if (from === to || !nodeIds.has(from) || !nodeIds.has(to)) return;
    const key = `${from}|${to}|${tone}|${label}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ id: `edge-${edgeKeys.size}`, from, to, label, tone });
  };

  for (const n of visibleNpcs) {
    const restricted = !isStoryteller && n.visibilityState === "partial";
    if (restricted || !n.details) continue;
    if (n.details.factionId) {
      pushEdge(`npc:${n.id}`, `faction:${n.details.factionId}`, "Membro / Vínculo", "affiliation");
    }
    if (n.details.locationId) {
      pushEdge(`npc:${n.id}`, `location:${n.details.locationId}`, "Frequenta / Reside", "location");
    }
  }

  for (const l of visibleLocations) {
    if (l.factionId) {
      pushEdge(`location:${l.id}`, `faction:${l.factionId}`, "Domínio", "affiliation");
    }
    if (l.controllerNpcId) {
      pushEdge(`location:${l.id}`, `npc:${l.controllerNpcId}`, "Controlado por", "affiliation");
    }
    if (l.parentLocationId) {
      pushEdge(`location:${l.id}`, `location:${l.parentLocationId}`, "Dentro de", "location");
    }
  }

  for (const f of visibleFactions) {
    for (const allyId of f.alliedFactionIds ?? []) {
      pushEdge(`faction:${f.id}`, `faction:${allyId}`, "Aliada", "ally");
    }
    for (const rivalId of f.rivalFactionIds ?? []) {
      pushEdge(`faction:${f.id}`, `faction:${rivalId}`, "Rival", "rival");
    }
  }

  for (const ev of visibleEvents) {
    for (const npcId of ev.linkedNpcIds ?? []) {
      pushEdge(`event:${ev.id}`, `npc:${npcId}`, "Envolvido", "event");
    }
    for (const facId of ev.linkedFactionIds ?? []) {
      pushEdge(`event:${ev.id}`, `faction:${facId}`, "Envolvida", "event");
    }
    for (const locId of ev.linkedLocationIds ?? []) {
      pushEdge(`event:${ev.id}`, `location:${locId}`, "Ocorreu em", "event");
    }
  }

  return { nodes, edges };
}

export function getConnectedNeighborhood(
  nodeId: string,
  edges: WorldGraphEdge[]
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>([nodeId]);
  const edgeIds = new Set<string>();
  for (const edge of edges) {
    if (edge.from === nodeId || edge.to === nodeId) {
      edgeIds.add(edge.id);
      nodeIds.add(edge.from);
      nodeIds.add(edge.to);
    }
  }
  return { nodeIds, edgeIds };
}
