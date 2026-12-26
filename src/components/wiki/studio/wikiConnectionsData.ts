import { mentionToken, wikiSearchKey } from "@/lib/wiki/mentions";
import { sectionNames, sectionKeys } from "@/lib/wiki/wikiStyle";
import type { TimelineEvent } from "@/lib/v5/types";
import type { Article, Kind } from "./worldData";
import type { Card } from "./WikiDesk";

const fields = {
  factionId: ["faction", "Facção"],
  locationId: ["location", "Residência"],
  secondaryFactionIds: ["faction", "Outras facções"],
  frequentLocationIds: ["location", "Locais frequentes"],
  controllerNpcId: ["npc", "Controle"],
  parentLocationId: ["location", "Dentro de"],
  leaderNpcId: ["npc", "Liderança"],
  headquartersLocationId: ["location", "Sede"],
  territoryLocationIds: ["location", "Territórios"],
  alliedFactionIds: ["faction", "Aliança"],
  rivalFactionIds: ["faction", "Rivalidade"],
} as const;
const fieldKeys = Object.keys(fields) as (keyof typeof fields)[];
const prose = (kind: Kind) =>
  sectionKeys[kind] as (keyof typeof sectionNames)[];
export type ConnectionNode = { key: string; kind: Kind; row: Article };
type Edge = {
  from: string;
  to: string;
  label: string;
  card?: Card;
  field?: keyof typeof fields;
};
const labels = {
  alliance: "Aliança",
  occupation: "Ocupação",
  rank: "Hierarquia",
  relation: "Relação",
};
export function buildConnections(
  campaign: string,
  articles: Record<Kind, readonly Article[]>,
  cards: Card[],
  events: TimelineEvent[],
) {
  const nodes = new Map<string, ConnectionNode>();
  const tokens = new Map<string, string>();
  const counts = new Map<string, number>();
  const sameName = (n: ConnectionNode) =>
    n.kind + ":" + wikiSearchKey(n.row.name.trim());
  for (const kind of ["npc", "location", "faction"] as const)
    for (const row of articles[kind]) {
      if (!campaign || row.campaignId !== campaign || row.archived) continue;
      const key = kind + ":" + row.id;
      const node = { key, kind, row };
      nodes.set(key, node);
      tokens.set(mentionToken({ type: kind, id: row.id }), key);
      const name = sameName(node);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  const edges: Edge[] = [];
  const connected = new Set<string>();
  function add(
    from: string,
    to: string,
    label: string,
    card?: Card,
    field?: keyof typeof fields,
  ) {
    if (from === to || !nodes.has(from) || !nodes.has(to)) return;
    edges.push({ from, to, label, card, field });
    connected.add(from);
    connected.add(to);
  }
  for (const { key, kind, row } of nodes.values()) {
    for (const field of fieldKeys) {
      const value = row[field];
      if (!value) continue;
      const [type, label] = fields[field];
      for (const id of Array.isArray(value) ? value : [value])
        add(key, type + ":" + id, label, undefined, field);
    }
    for (const field of row.wikiStyle?.fields ?? []) {
      if (
        field.type === "relation" &&
        field.recipients === undefined &&
        field.expiresAt === undefined
      )
        add(key, field.value, field.label);
    }
    for (const field of prose(kind)) {
      const mentions = new Set(
        row[field]?.match(/@\{(?:npc|location|faction):[^\s{}]+\}/g),
      );
      for (const token of mentions)
        add(key, tokens.get(token) ?? "", sectionNames[field]);
    }
  }
  for (const card of cards) {
    if (card.deleted || !Object.hasOwn(labels, card.type)) continue;
    for (const target of card.links.slice(1))
      add(
        card.links[0],
        target,
        labels[card.type as keyof typeof labels],
        card,
      );
  }
  const history = new Map<string, TimelineEvent[]>();
  for (const e of events
    .filter((e) => e.campaignId === campaign)
    .sort((a, b) => a.orderIndex - b.orderIndex)) {
    for (const [kind, ids] of [
      ["npc", e.linkedNpcIds],
      ["location", e.linkedLocationIds],
      ["faction", e.linkedFactionIds],
    ] as const) {
      for (const id of ids ?? []) {
        const key = kind + ":" + id;
        connected.add(key);
        if (!history.has(key)) history.set(key, []);
        history.get(key)?.push(e);
      }
    }
  }
  const all = Array.from(nodes.values());
  return {
    nodes,
    edges,
    history,
    orphans: all.filter((n) => !connected.has(n.key)),
    duplicates: all.filter((n) => (counts.get(sameName(n)) ?? 0) > 1),
  };
}
type Network = ReturnType<typeof buildConnections>;

export function referencePatch(
  network: Network,
  current: string,
  source: string,
  target: string,
) {
  const node = network.nodes.get(current),
    old = network.nodes.get(source),
    next = network.nodes.get(target);
  if (
    !node ||
    !old ||
    !next ||
    old.kind !== next.kind ||
    new Set([current, source, target]).size !== 3
  )
    return null;
  const { kind, row } = node;
  const published = (n: ConnectionNode) =>
    n.kind === "npc"
      ? n.row.visibilityState === "revealed"
      : n.row.isVisible === true;
  const hidden =
    kind === "npc" ? row.visibilityState === "hidden" : row.isVisible === false;
  if (!hidden && !published(next)) return null;
  const patch: Partial<Article> = {};
  const labels: string[] = [];
  for (const field of fieldKeys) {
    const [type, label] = fields[field];
    if (type !== old.kind) continue;
    const value = row[field];
    if (Array.isArray(value) && value.includes(old.row.id)) {
      const ids = value.map((id) => (id === old.row.id ? next.row.id : id));
      Object.assign(patch, { [field]: Array.from(new Set(ids)) });
    } else if (value === old.row.id) {
      Object.assign(patch, { [field]: next.row.id });
    } else continue;
    labels.push(label);
  }
  if (patch.parentLocationId) {
    const visited = new Set([row.id]);
    let parent: string | null | undefined = patch.parentLocationId;
    while (parent) {
      if (visited.has(parent)) return null;
      visited.add(parent);
      parent = network.nodes.get("location:" + parent)?.row.parentLocationId;
    }
  }
  if (
    (patch.alliedFactionIds && row.rivalFactionIds?.includes(next.row.id)) ||
    (patch.rivalFactionIds && row.alliedFactionIds?.includes(next.row.id)) ||
    (patch.rivalFactionIds && patch.alliedFactionIds)
  )
    return null;
  const token = (n: ConnectionNode) =>
    mentionToken({ type: n.kind, id: n.row.id });
  for (const field of prose(kind)) {
    const text = row[field];
    if (!text?.includes(token(old))) continue;
    const updated = text.replaceAll(token(old), () => token(next));
    const max = ["publicBio", "description", "philosophy"].includes(field)
      ? 25000
      : field === "rules"
        ? 3000
        : 5000;
    if (updated.length > max) return null;
    patch[field] = updated;
    labels.push(sectionNames[field]);
  }
  if (row.wikiStyle?.fields) {
    const updated = row.wikiStyle.fields.map((f) => {
      if (
        f.type !== "relation" ||
        f.value !== source ||
        f.recipients !== undefined ||
        f.expiresAt !== undefined
      )
        return f;
      labels.push(f.label);
      return { ...f, value: target };
    });
    if (updated.some((f, i) => f !== row.wikiStyle?.fields[i]))
      patch.wikiStyle = { ...row.wikiStyle, fields: updated };
  }
  return labels.length ? { patch, labels } : null;
}
