import type { Advantage, CharacterData, Touchstone } from "./types";

export const threads = {
  blood: ["Sangue", "#DC143C"],
  enemy: ["Inimigo", "#EF4444"],
  boon: ["Favor", "#D4AF37"],
  network: ["Rede", "#F59E0B"],
  secret: ["Segredo", "#A855F7"],
  coterie: ["Coterie", "#94A3B8"],
} as const;
export type Thread = keyof typeof threads;
export const sireFeelings = ["Lealdade", "Ressentimento", "Desaparecido"] as const;
export type SireFeeling = (typeof sireFeelings)[number];

export function sireStatus(feeling: SireFeeling | ""): WebNode["status"] {
  return feeling === "Desaparecido" ? "missing" : "active";
}
export interface WebNode {
  id: string;
  sourceKey: string;
  originLabel: string;
  kind: "kindred" | "mortal" | "threat";
  name: string;
  wireType: Thread;
  wireLabel: string;
  secret: string;
  x: number;
  y: number;
  status: "active" | "threatened" | "missing" | "dead" | "betrayed";
  isPlaceholderName: boolean;
  tilt: number;
  sourceName: string;
  sourceLabel: string;
  note: string;
}
export interface CrossEdge {
  id: string;
  fromId: string;
  toId: string;
  wireType: Thread;
  label: string;
}
export interface BloodWeb {
  nodes: WebNode[];
  crossEdges: CrossEdge[];
}
export const emptyWeb: BloodWeb = { nodes: [], crossEdges: [] };

export function radial(i: number, total: number) {
  const angle = (2 * Math.PI * i) / total - Math.PI / 2;
  return { x: 50 + 35 * Math.cos(angle), y: 48 + 33 * Math.sin(angle) };
}
export function newNode(
  id: string,
  originLabel: string,
  wireLabel: string,
  wireType: Thread,
  name = "",
  note = "",
): WebNode {
  const kind = wireType === "enemy" ? "threat" : ["blood", "boon"].includes(wireType) ? "kindred" : "mortal";
  const tilt = Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2 ? 1.5 : -2;
  return {
    id,
    tilt,
    isPlaceholderName: !name.trim(),
    sourceKey: id,
    originLabel,
    kind,
    wireLabel,
    wireType,
    name,
    note,
    secret: "",
    status: "active",
    sourceName: name,
    sourceLabel: wireLabel,
    x: 50,
    y: 16,
  };
}
const relations: [RegExp, Thread, string][] = [
  [/^(inimig|perseguidor|adversário)/i, "enemy", ""],
  [/^(lacaio|carniçal)/i, "network", "Carniçal"],
  [/^(contato|rebanho|fama ou rebanho)/i, "network", ""],
  [/^(mawla|mentor)/i, "boon", "Mawla"],
  [/^aliad/i, "coterie", ""],
];
export function sources(
  sire: string,
  sireClan: string,
  sect: string,
  purchases: Advantage[],
  anchors: Touchstone[],
  sireFeeling: SireFeeling | "" = "",
  embraceMemory = "",
) {
  const sireNote = [sireClan, embraceMemory.trim()].filter(Boolean).join(" · ");
  const sireNode = newNode("source:sire", "Ato I · Senhor", sireFeeling || "Senhor", "blood", sire.trim(), sireNote);
  const nodes = [{ ...sireNode, status: sireStatus(sireFeeling) }];
  const authority = (
    { Camarilla: "Príncipe", Anarquistas: "Barão", Sabá: "Bispo" } as Record<string, string>
  )[sect];
  if (authority) nodes.push(newNode("source:sect-authority", "Ato VI · Seita", authority, "boon", "", sect));
  for (const row of purchases) {
    const match = relations.find(([pattern]) => pattern.test(row.name));
    const background = row.type === "background" && !["Refúgio", "Status"].includes(row.name);
    if ((!match && !background) || row.dots < 1) continue;
    const predator = row.id.startsWith("predator:");
    const id = "source:" + (predator ? row.id : "merit:" + row.id);
    nodes.push(
      newNode(
        id,
        predator ? "Ato III · Caça" : "Ato VII · " + row.dots + "•",
        (match?.[2] || row.name.split(" (")[0]) + " · " + row.dots + "•",
        match?.[1] ?? "network",
        "",
        row.description,
      ),
    );
  }
  for (const t of anchors)
    if (t.name.trim())
      nodes.push(
        newNode(
          "source:touchstone:" + t.id,
          "Ato VIII · Pilar",
          "Pilar de humanidade",
          "coterie",
          t.name.trim(),
          t.conviction,
        ),
      );
  return nodes;
}
export function placeFree(node: WebNode, others: WebNode[], total: number) {
  let best = radial(0, total),
    score = -1;
  const samples = Math.max(32, total * 4);
  for (let i = 0; i < samples; i++) {
    const p = radial(i, samples);
    const distance = Math.min(...others.map((n) => Math.hypot((p.x - n.x) * 1.4, p.y - n.y)));
    if (distance > score) {
      best = p;
      score = distance;
    }
  }
  return { ...node, ...best };
}
export function syncWeb(saved: BloodWeb, seeds: WebNode[]): BloodWeb {
  const manual = saved.nodes.filter((n) => n.sourceKey.startsWith("custom:"));
  const existing = new Map(saved.nodes.map((n) => [n.sourceKey, n]));
  const placed = [...manual, ...seeds.flatMap((n) => existing.get(n.sourceKey) || [])];
  const nodes = seeds
    .map((s, i) => {
      const old = existing.get(s.sourceKey);
      if (!old) {
        const pageStart = Math.floor(i / 8) * 8;
        const pageSize = Math.min(8, seeds.length + manual.length - pageStart);
        const pageKeys = new Set([...seeds, ...manual].slice(pageStart, pageStart + 8).map((n) => n.id));
        const n = saved.nodes.length
          ? placeFree(
              s,
              placed.filter((n) => pageKeys.has(n.id)),
              pageSize,
            )
          : { ...s, ...radial(i % 8, pageSize) };
        placed.push(n);
        return n;
      }
      return {
        ...old,
        originLabel: s.originLabel,
        note: s.note,
        sourceName: s.name,
        sourceLabel: s.wireLabel,
        name: s.name !== old.sourceName ? s.name : old.name,
        wireLabel: old.wireLabel === old.sourceLabel ? s.wireLabel : old.wireLabel,
      };
    })
    .concat(manual)
    .map((n) => ({ ...n, isPlaceholderName: !n.name.trim() }));
  const ids = new Set(nodes.map((n) => n.id));
  return { nodes, crossEdges: saved.crossEdges.filter((e) => ids.has(e.fromId) && ids.has(e.toId)) };
}
export function characterWeb(c: CharacterData) {
  const data = c.systemData || {};
  const saved = data.bloodWeb as BloodWeb | undefined;
  return syncWeb(
    saved && Array.isArray(saved.nodes) && Array.isArray(saved.crossEdges) ? saved : emptyWeb,
    sources(
      c.sire || "",
      String(data.sireClan || ""),
      String(data.sealedSect ?? data.sect ?? ""),
      c.advantages || [],
      c.touchstones || [],
      sireFeelings.find(feeling => feeling === data.sireFeeling) ?? "",
      typeof data.embraceMemory === "string" ? data.embraceMemory : "",
    ),
  );
}
