import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { onDocumentWrittenWithAuthContext } from "firebase-functions/v2/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { checkpoint, digest, record, vault } from "./archive.js";
import {
  active,
  allowed,
  apply,
  check,
  deny,
  differences,
  iso,
  kinds,
  recreate,
  segment,
  write,
} from "./model.js";

import { perspective } from "./perspective.js";

initializeApp();
const enforceAppCheck =
  process.env.FIREBASE_REQUIRE_APP_CHECK === "true" ||
  Boolean(process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY);
const db = getFirestore();
export const captureRevision = onDocumentWrittenWithAuthContext(
  { document: "campaigns/{campaign}/{type}/{id}", retry: true },
  (event) => record(event, db),
);
export const captureSheetRevision = onDocumentWrittenWithAuthContext(
  {
    document: "campaigns/{campaign}/characters/{id}/{type}/{child}",
    retry: true,
  },
  (event) => record(event, db),
);

async function authorize(campaign, uid, saving) {
  const [base, member] = await db.getAll(
    campaign,
    campaign.collection("members").doc(uid),
  );
  const data = base.data();
  if (!data?.memberIds.includes(uid)) deny();
  const primary = data.storytellerId === uid;
  if (saving && data.archived) deny();
  return {
    uid,
    primary,
    gm: primary || member.get("role") === "storyteller",
    members: data.memberIds,
    system: data.system ?? "vtm_v5",
  };
}
async function quota(uid, expensive) {
  const ref = db
    .collection("historyUsage")
    .doc(digest(uid + String(expensive)));
  await db.runTransaction(async (tx) => {
    const start = Date.now();
    const previous = (await tx.get(ref)).data();
    const usage =
      previous?.until > start
        ? previous
        : { count: 0, until: start + (expensive ? 3600000 : 60000) };
    if (++usage.count > (expensive ? 6 : 100))
      throw new HttpsError("resource-exhausted", "Aguarde e tente novamente.");
    tx.set(ref, usage);
  });
}

async function inspect(campaign, actor, meta) {
  if (!active(meta)) return null;
  const current = await db.doc(campaign.path + "/" + meta.path).get();
  const parent =
    meta.subject === meta.path
      ? current
      : await db.doc(campaign.path + "/" + meta.subject).get();
  if (!allowed(actor, meta, current.data(), parent.data())) return null;
  if (current.exists && iso(current.createTime) !== meta.created) return null;
  if (!current.exists && !["checkpoint", "delete"].includes(meta.action))
    return null;
  return { current, parent };
}

async function page(campaign, actor, input) {
  const root = vault(campaign);
  const points = input.tab === "points";
  const point = input.point ? segment(input.point) : null;
  if ((point || points) && !actor.primary) deny();
  if (point)
    check(
      active((await root.collection("historyPoints").doc(point).get()).data()),
    );
  const ref = root.collection(points ? "historyPoints" : "historyEntries");
  let query = ref.orderBy("at", "desc");
  if (!points)
    query = query
      .where("point", "==", point)
      .where(
        "action",
        "in",
        point
          ? ["checkpoint"]
          : input.tab === "trash"
            ? ["delete"]
            : ["edit", "create"],
      );
  if (input.cursor) {
    const cursor = await ref.doc(segment(input.cursor)).get();
    check(cursor.exists);
    query = query.startAfter(cursor);
  }
  const docs = (await query.limit(15).get()).docs;
  const rows = await Promise.all(
    docs.map(async (snap) => {
      const item = snap.data();
      if (!active(item)) return null;
      const info = {
        id: snap.id,
        at: item.at.toMillis(),
        until: item.expiresAt.toMillis(),
        author: actor.members.includes(item.author) ? item.author : null,
      };
      if (points)
        return {
          ...info,
          label: item.count + " registros",
          kind: "Ponto de restauração",
          action: "point",
        };
      if (!(await inspect(campaign, actor, item))) return null;
      return {
        ...info,
        label: item.label,
        kind: kinds[item.kind],
        action: item.action,
      };
    }),
  );
  return {
    rows: rows.filter(Boolean),
    cursor: docs.length === 15 ? docs.at(-1).id : null,
  };
}

async function preview(campaign, actor, id) {
  const root = vault(campaign);
  const meta = (
    await root.collection("historyEntries").doc(segment(id)).get()
  ).data();
  if (!active(meta)) deny();
  if (meta.point)
    check(
      actor.primary &&
        active(
          (await root.collection("historyPoints").doc(meta.point).get()).data(),
        ),
    );
  const context = await inspect(campaign, actor, meta);
  if (!context) deny();
  const { current, parent } = context;
  const saved = (await root.collection("historyPayloads").doc(id).get()).get(
    "body",
  );
  check(
    saved &&
      !current.get("assimilationMemorialAt") &&
      !saved.assimilationMemorialAt,
  );
  const changes = current.exists
    ? differences(current.data(), saved, meta.kind)
    : [
        {
          path: ["Recuperar registro"],
          before: "Na lixeira",
          after: meta.label,
        },
      ];
  const version = digest(
    JSON.stringify([id, iso(current.updateTime), iso(parent.updateTime)]),
  );
  return { id, meta, saved, current, parent, changes, version };
}
const display = (value) =>
  value === undefined
    ? "Ausente"
    : typeof value === "string"
      ? value
      : JSON.stringify(value, null, 2);

async function links(campaign, kind, data, targets) {
  const refs = new Set();
  function add(type, id) {
    if (id) refs.add(campaign.path + "/" + type + "/" + segment(id));
  }
  if (kind === "relations") {
    add("relationNodes", data.sourceNodeId);
    add("relationNodes", data.targetNodeId);
  }
  if (kind === "relationNodes")
    add(
      { npc: "npcs", character: "characters", faction: "factions" }[
        data.entityType
      ],
      data.entityId,
    );
  if (kind === "scenePlans") {
    for (const id of data.npcIds) add("npcs", id);
    add("encounterTemplates", data.encounterId);
  }
  for (const key of ["npcId", "leaderNpcId", "controllerNpcId"])
    add("npcs", data[key]);
  for (const key of [
    "locationId",
    "parentLocationId",
    "headquartersLocationId",
  ])
    add("locations", data[key]);
  add("factions", data.factionId);
  for (const path of refs)
    if (!targets.has(path)) check((await db.doc(path).get()).exists);
}

async function restore(campaign, actor, input, request) {
  const selected = input.selection;
  check(Array.isArray(selected) && selected.length && selected.length <= 12);
  if (!actor.primary && selected.length > 1) deny();
  const units = await Promise.all(
    selected.map(async (item) => {
      const unit = await preview(campaign, actor, item.id);
      check(
        unit.version === item.version &&
          Array.isArray(item.fields) &&
          item.fields.length &&
          item.fields.length <= unit.changes.length,
      );
      return { ...unit, fields: item.fields };
    }),
  );
  // A deleted character and its sub-sheet (or NPC and dossier) form one atomic item.
  for (const unit of [...units]) {
    if (unit.current.exists || !["characters", "npcs"].includes(unit.meta.kind))
      continue;
    const related = await vault(campaign)
      .collection("historyEntries")
      .where("group", "==", unit.meta.group)
      .get();
    for (const ref of related.docs) {
      if (
        !["beyonders", "npcDetails", "npcStatblocks"].includes(
          ref.get("kind"),
        ) ||
        units.some((u) => u.id === ref.id)
      )
        continue;
      const child = await preview(campaign, actor, ref.id);
      check(!child.current.exists);
      units.push({ ...child, fields: [0] });
    }
  }
  const targets = new Set(units.map((u) => u.current.ref.path));
  check(targets.size === units.length);
  const documents =
    "projects/" + db.projectId + "/databases/(default)/documents";
  const writes = [];
  for (const { current, parent, meta, saved, changes, fields } of units) {
    check(active(meta) && (parent.exists || targets.has(parent.ref.path)));
    const next = current.exists
      ? apply(current.data(), changes, fields)
      : recreate(meta.kind, saved, actor);
    if (meta.kind === "characters" && !current.exists) {
      const limits = await campaign
        .collection("limits")
        .doc("characters")
        .get();
      const ids = limits.get("ids") ?? [];
      check(ids.length < 30 && !ids.includes(current.id));
      if (next.system === "beyonders")
        check(targets.has(current.ref.path + "/beyonders/sheet"));
      writes.push(
        write(documents + "/" + limits.ref.path, limits, {
          ids: [...ids, current.id],
          lastId: current.id,
        }),
      );
    }
    if (meta.kind === "scenePlans") next.revision++;
    if ("updatedBy" in next) next.updatedBy = actor.uid;
    await links(campaign, meta.kind, next, targets);
    writes.push(write(documents + "/" + current.ref.path, current, next));
  }
  const api = process.env.FIRESTORE_EMULATOR_HOST
    ? "http://" + process.env.FIRESTORE_EMULATOR_HOST
    : "https://firestore.googleapis.com";
  const headers = {
    authorization: request.rawRequest.get("authorization"),
    "content-type": "application/json",
  };
  const appCheck = request.rawRequest.get("x-firebase-appcheck");
  if (appCheck) headers["x-firebase-appcheck"] = appCheck;
  const result = await fetch(api + "/v1/" + documents + ":commit", {
    method: "POST",
    headers,
    body: JSON.stringify({ writes }),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (result.status === 403) deny();
  check(result.ok);
  return { count: units.length };
}

export const campaignHistory = onCall(
  { enforceAppCheck, timeoutSeconds: 180, memory: "512MiB" },
  async (request) => {
    if (!request.auth) deny();
    const uid = request.auth.uid;
    const input = request.data;
    const campaign = db.collection("campaigns").doc(segment(input?.campaignId));
    const saving = ["checkpoint", "restore"].includes(input.op);
    await quota(uid, input.op === "checkpoint");
    const actor = await authorize(campaign, uid, saving);
    if (input.op === "checkpoint") {
      if (!actor.primary) deny();
      return checkpoint(campaign, uid);
    }
    if (input.op === "list") return page(campaign, actor, input);
    if (input.op === "compare") {
      const { meta, version, changes } = await preview(
        campaign,
        actor,
        input.id,
      );
      return {
        version,
        until: meta.expiresAt.toMillis(),
        fields: changes.map((c) => ({
          label: c.path.join(" › "),
          before: display(c.before),
          after: display(c.after),
        })),
      };
    }
    if (input.op === "restore") return restore(campaign, actor, input, request);
    deny();
  },
);

export const campaignPerspective = onCall(
  { enforceAppCheck },
  async (request) => {
    if (!request.auth) deny();
    await quota(request.auth.uid, false);
    return perspective(db, request.auth.uid, request.data);
  },
);
