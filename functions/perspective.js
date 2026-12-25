import { check, deny, segment } from "./model.js";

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

function visible(category, row, uid, base) {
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
      return ["partial", "revealed"].includes(row.visibilityState);
    case "mapTerritories":
      return (
        row.mapId === "player_map" ||
        (!base.playerCartographyMode && row.isVisible === true)
      );
    default:
      return row.isVisible === true;
  }
}

// Resolve both ends in the same snapshot. A visible edge can outlive its source.
async function relationFilter(tx, ref, docs, base) {
  const types = new Map([
    ["character", "characters"],
    ["npc", "npcs"],
    ["faction", "factions"],
  ]);
  const valid = (id) => typeof id === "string" && /^[\w-]{1,128}$/.test(id);
  const ids = new Set(
    docs
      .flatMap((d) => [d.get("sourceNodeId"), d.get("targetNodeId")])
      .filter(valid),
  );
  if (!ids.size) return () => false;
  const nodes = await tx.getAll(
    ...Array.from(ids, (id) => ref.collection("relationNodes").doc(id)),
  );
  const targets = new Map();
  for (const node of nodes) {
    const type = types.get(node.get("entityType"));
    const id = node.get("entityId");
    if (node.get("isVisible") === true && type && valid(id))
      targets.set(node.id, ref.collection(type).doc(id));
  }
  if (!targets.size) return () => false;
  const entities = new Map(
    (await tx.getAll(...targets.values())).map((d) => [d.ref.path, d]),
  );
  return (row, uid) =>
    [row.sourceNodeId, row.targetNodeId].every((id) => {
      const entity = entities.get(targets.get(id)?.path);
      return (
        entity?.exists &&
        visible(entity.ref.parent.id, entity.data(), uid, base)
      );
    });
}

// Mirror the npcDetails read rule, including legacy records with combat data.
async function publicDetails(tx, ref, docs) {
  const refs = docs
    .filter((d) => d.get("visibilityState") === "revealed")
    .map((d) => ref.collection("npcDetails").doc(d.id));
  const result = new Map();
  if (refs.length)
    for (const snap of await tx.getAll(...refs)) {
      if (!snap.exists) continue;
      const {
        quickStats = "",
        systemProfile = {},
        roleTitle,
        publicBio,
      } = snap.data();
      if (
        quickStats !== "" ||
        !systemProfile ||
        Object.getPrototypeOf(systemProfile) !== Object.prototype
      )
        continue;
      const { "VD ou NEX": rating = "" } = systemProfile;
      if (rating === "")
        result.set(snap.id, [text(roleTitle), text(publicBio)]);
    }
  return result;
}

function text(value) {
  if (typeof value !== "string") return "";
  // Exclude embedded Wiki blocks and unresolved references from a plain-text preview.
  return value
    .split(/^\s*:::/m)[0]
    .replace(/!\[.*?\]\(.*?\)|\[\[.*?\]\]/g, "")
    .slice(0, 3000);
}

export async function perspective(db, uid, input) {
  const { category, player } = input;
  check(Object.hasOwn(fields, category) && typeof player === "string");
  const ref = db.collection("campaigns").doc(segment(input.campaignId));
  return db.runTransaction(
    async (tx) => {
      const base = (await tx.get(ref)).data();
      if (!base?.memberIds?.includes(uid)) deny();
      if (
        base.storytellerId !== uid &&
        (await tx.get(ref.collection("members").doc(uid))).get("role") !==
          "storyteller"
      )
        deny();
      const members = (
        await tx.get(ref.collection("members").where("role", "==", "player"))
      ).docs
        .filter(
          (m) => base.memberIds.includes(m.id) && m.id !== base.storytellerId,
        )
        .map((m) => ({
          uid: m.id,
          name: text(m.get("displayName")) || "Jogador",
        }));
      if (player && !members.some((m) => m.uid === player)) deny();
      let query = ref.collection(category).orderBy("__name__");
      if (input.cursor) query = query.startAfter(segment(input.cursor));
      const docs = (await tx.get(query.limit(30))).docs;
      const linked =
        category === "relations"
          ? await relationFilter(tx, ref, docs, base)
          : null;
      const details =
        category === "npcs" ? await publicDetails(tx, ref, docs) : null;
      const rows = [];
      for (const doc of docs) {
        const data = doc.data();
        const audience = members
          .filter(
            (m) =>
              visible(category, data, m.uid, base) &&
              (!linked || linked(data, m.uid)),
          )
          .map((m) => m.uid);
        if (player && !audience.includes(player)) continue;
        const [title, ...rest] = fields[category];
        const body = rest.map((k) => text(data[k])).filter(Boolean);
        if (details?.has(doc.id)) body.push(...details.get(doc.id));
        rows.push({
          id: doc.id,
          title: text(data[title]) || "Sem título",
          body: body.filter(Boolean).join("\n"),
          audience: player ? [] : audience,
        });
      }
      return {
        members,
        rows,
        cursor: docs.length === 30 ? docs.at(-1).id : null,
      };
    },
    { readOnly: true },
  );
}
