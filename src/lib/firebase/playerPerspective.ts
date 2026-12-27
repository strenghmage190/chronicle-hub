import {
  collection,
  doc,
  documentId,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentData,
  type DocumentReference,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getFirebaseAuth, requireFirebaseDb } from "./config";
import { isCampaignStoryteller } from "@/lib/systems/permissions";

const fields = {
  characters: ["name", "playerName", "clan"],
  npcs: ["name"],
  locations: ["name", "district", "description"],
  factions: ["name", "motto", "philosophy"],
  sessions: ["title", "summary"],
  documents: ["title", "description"],
  timelineEvents: ["title", "summary"],
  mapTerritories: ["name"],
  relations: ["label", "relationType"],
};

export type Section = keyof typeof fields;
const pageSize = 30;

// The GM reads as themselves. Only project excerpts shared with the selected player.
function visible(
  category: Section,
  row: DocumentData,
  uid: string,
  playerMapOnly: boolean,
) {
  if (row.archived) return false;
  switch (category) {
    case "documents":
      return row.isVisible === true || row.submittedBy === uid;
    case "characters":
      return (
        row.userId === uid ||
        row.isPrivate === false ||
        !Object.hasOwn(row, "isPrivate")
      );
    case "sessions":
      return row.isPublished === true;
    case "npcs":
      return (
        row.visibilityState === "partial" || row.visibilityState === "revealed"
      );
    case "mapTerritories":
      return (
        row.mapId === "player_map" || (!playerMapOnly && row.isVisible === true)
      );
    default:
      return row.isVisible === true;
  }
}

function text(value: unknown) {
  if (typeof value !== "string") return "";
  return value
    .split(/^\s*:::/m)[0]
    .replace(/!\[.*?\]\(.*?\)|\[\[.*?\]\]|@\{[^}]*\}/g, "")
    .trim()
    .slice(0, 3000);
}

function validId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !value.includes("/");
}

// Firestore accepts up to 30 IDs per "in" query. An edge can have two distinct endpoints.
async function byId(root: DocumentReference, path: string, keys: unknown[]) {
  const ids = [...new Set(keys.filter(validId))];
  const rows = new Map<string, DocumentData>();
  for (let i = 0; i < ids.length; i += pageSize) {
    const batch = await getDocsFromServer(
      query(
        collection(root, path),
        where(documentId(), "in", ids.slice(i, i + pageSize)),
      ),
    );
    for (const d of batch.docs) rows.set(d.id, d.data());
  }
  return rows;
}

async function relationFilter(
  root: DocumentReference,
  docs: QueryDocumentSnapshot[],
) {
  const nodes = await byId(
    root,
    "relationNodes",
    docs
      .filter((d) => d.get("isVisible") === true)
      .flatMap((d) => [d.get("sourceNodeId"), d.get("targetNodeId")]),
  );
  const canSee = new Map<string, (uid: string) => boolean>();
  for (const [type, path] of [
    ["character", "characters"],
    ["npc", "npcs"],
    ["faction", "factions"],
  ] as const) {
    const group = [...nodes].filter(
      ([, n]) => n.isVisible === true && n.entityType === type,
    );
    const entities = await byId(
      root,
      path,
      group.map(([, n]) => n.entityId),
    );
    for (const [key, node] of group) {
      const entity = entities.get(node.entityId);
      if (entity) canSee.set(key, (uid) => visible(path, entity, uid, false));
    }
  }
  return (row: DocumentData, uid: string) =>
    canSee.get(row.sourceNodeId)?.(uid) && canSee.get(row.targetNodeId)?.(uid);
}

function npcExcerpt(detail?: DocumentData) {
  if (!detail) return [];
  const { quickStats = "", systemProfile = {} } = detail;
  if (
    quickStats !== "" ||
    !systemProfile ||
    Object.getPrototypeOf(systemProfile) !== Object.prototype ||
    ("VD ou NEX" in systemProfile && systemProfile["VD ou NEX"] !== "")
  )
    return [];
  return [text(detail.roleTitle), text(detail.publicBio)];
}

export async function loadPerspective(
  campaign: string,
  uid: string,
  category: Section,
  player: string,
  cursor: string | null,
) {
  const authenticated = () => getFirebaseAuth()?.currentUser?.uid === uid;
  if (
    !authenticated() ||
    !validId(campaign) ||
    !Object.hasOwn(fields, category) ||
    (cursor !== null && !validId(cursor))
  )
    throw Error("Consulta inválida.");
  const root = doc(requireFirebaseDb(), "campaigns", campaign);
  const base = (await getDocFromServer(root)).data();
  if (!base || !Array.isArray(base.memberIds) || !base.memberIds.includes(uid))
    throw Error("Acesso indisponível.");
  const role =
    base.storytellerId === uid
      ? undefined
      : (await getDocFromServer(doc(root, "members", uid))).get("role");
  if (
    !isCampaignStoryteller({ storytellerId: base.storytellerId }, { role }, uid)
  )
    throw Error("Acesso indisponível.");
  const players = await getDocsFromServer(
    query(collection(root, "members"), where("role", "==", "player")),
  );
  const members = players.docs
    .filter((d) => base.memberIds.includes(d.id) && d.id !== base.storytellerId)
    .map((d) => ({ uid: d.id, name: text(d.get("displayName")) || "Jogador" }));
  if (player && !members.some((m) => m.uid === player))
    throw Error("Jogador indisponível.");
  const { docs } = await getDocsFromServer(
    query(
      collection(root, category),
      orderBy(documentId()),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(pageSize),
    ),
  );
  const linked =
    category === "relations" ? await relationFilter(root, docs) : null;
  const details =
    category === "npcs"
      ? await byId(
          root,
          "npcDetails",
          docs
            .filter((d) => d.get("visibilityState") === "revealed")
            .map((d) => d.id),
        )
      : null;
  if (!authenticated()) throw Error("Sessão encerrada.");
  const rows = [];
  for (const d of docs) {
    const data = d.data();
    const audience = members
      .filter(
        (m) =>
          visible(category, data, m.uid, base.playerCartographyMode === true) &&
          (!linked || linked(data, m.uid)),
      )
      .map((m) => m.uid);
    if (player && !audience.includes(player)) continue;
    const [title, ...rest] = fields[category];
    const body = rest.map((k) => text(data[k]));
    if (details) body.push(...npcExcerpt(details.get(d.id)));
    rows.push({
      id: d.id,
      title: text(data[title]) || "Sem título",
      body: body.filter(Boolean).join("\n"),
      audience: player ? [] : audience,
    });
  }
  return {
    members,
    rows,
    cursor: docs.length === pageSize ? docs.at(-1)!.id : null,
  };
}
