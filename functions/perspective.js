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
      const rows = [];
      for (const doc of docs) {
        const data = doc.data();
        const audience = members
          .filter((m) => visible(category, data, m.uid, base))
          .map((m) => m.uid);
        if (player && !audience.includes(player)) continue;
        const [title, ...rest] = fields[category];
        const body = rest.map((k) => text(data[k])).filter(Boolean);
        if (category === "npcs" && data.visibilityState === "revealed") {
          const details = await tx.get(
            ref.collection("npcDetails").doc(doc.id),
          );
          body.push(
            text(details.get("roleTitle")),
            text(details.get("publicBio")),
          );
        }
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
