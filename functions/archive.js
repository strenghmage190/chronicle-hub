import { createHash } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { check, collections, expires, iso } from "./model.js";

export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export const vault = (campaign) =>
  campaign.firestore.collection("historyVault").doc(campaign.id);
export function snapshot(
  campaign,
  snap,
  { key, at, point = null, action, author, next, owner },
) {
  const path = snap.ref.path.slice(campaign.path.length + 1);
  const parts = path.split("/");
  const kind = parts.at(-2);
  const body = snap.data();
  const expiresAt = expires(at, !!point);
  const subject = ["npcDetails", "npcStatblocks"].includes(kind)
    ? "npcs/" + snap.id
    : parts.slice(0, 2).join("/");
  const label = String(body.name || body.title || body.label || parts[1]).slice(
    0,
    120,
  );
  const meta = {
    format: 1,
    path,
    kind,
    subject,
    action,
    author,
    at,
    point,
    expiresAt,
    label,
    owner:
      kind === "v5Notes"
        ? snap.id
        : (owner ?? body.userId ?? body.submittedBy ?? null),
    created: iso(snap.createTime),
    previous: action === "create" ? null : iso(snap.updateTime),
    revision: iso(next ?? (action === "delete" ? at : snap.updateTime)),
    group: digest(JSON.stringify([point ?? iso(at), subject, action])),
  };
  const root = vault(campaign);
  return [
    [root.collection("historyEntries").doc(key), meta],
    [root.collection("historyPayloads").doc(key), { expiresAt, body }],
  ];
}

export async function record(event, db) {
  const { before, after } = event.data;
  const snap = before.exists ? before : after;
  const parts = snap.ref.path.split("/");
  if (
    parts.length === 4
      ? !Object.hasOwn(collections, parts[2])
      : !(
          parts.length === 6 &&
          parts[2] === "characters" &&
          ["beyonders", "v5Notes"].includes(parts[4])
        )
  )
    return;
  const campaign = db.doc(parts.slice(0, 2).join("/"));
  const at = after.updateTime ?? Timestamp.fromDate(new Date(event.time));
  const action = !after.exists ? "delete" : before.exists ? "edit" : "create";
  const batch = db.batch();
  const owner =
    parts[4] === "beyonders"
      ? (await snap.ref.parent.parent.get()).get("userId")
      : null;
  for (const [ref, data] of snapshot(campaign, snap, {
    key: digest(event.id + snap.ref.path),
    at,
    next: after.updateTime,
    action,
    owner,
    author: event.authType === "unknown" ? (event.authId ?? null) : null,
  }))
    batch.create(ref, data);
  try {
    await batch.commit();
  } catch (e) {
    if (e.code !== 6) throw e;
  } // Eventarc redelivery
}

export async function checkpoint(campaign, uid) {
  const db = campaign.firestore;
  const marker = vault(campaign).collection("historyPoints").doc();
  // A single read-only transaction pins all queries, including the child sheets.
  const { docs, at } = await db.runTransaction(
    async (tx) => {
      const base = await tx.get(campaign);
      check(base.get("storytellerId") === uid && !base.get("archived"));
      const docs = [];
      for (const kind of Object.keys(collections)) {
        const result = await tx.get(campaign.collection(kind));
        docs.push(...result.docs);
        if (kind === "characters") {
          for (const item of result.docs) {
            if (item.get("system") === "beyonders") {
              const child = await tx.get(
                item.ref.collection("beyonders").doc("sheet"),
              );
              check(child.exists);
              docs.push(child);
            }
          }
        }
      }
      return { docs, at: base.readTime };
    },
    { readOnly: true },
  );
  const params = { at, point: marker.id, author: uid, action: "checkpoint" };
  // Unpublished entries can't be addressed until the final marker exists.
  const writer = db.bulkWriter();
  const writes = docs.flatMap((snap) =>
    snapshot(campaign, snap, {
      ...params,
      key: digest(marker.id + snap.ref.path),
    }).map(([ref, data]) => writer.create(ref, data)),
  );
  const settled = Promise.allSettled(writes);
  await writer.close();
  check((await settled).every((r) => r.status === "fulfilled"));
  await db.runTransaction(async (tx) => {
    const base = await tx.get(campaign);
    check(base.get("storytellerId") === uid && !base.get("archived"));
    tx.create(marker, {
      at,
      author: uid,
      expiresAt: expires(at, true),
      count: docs.length,
    });
  });
  return { count: docs.length };
}
