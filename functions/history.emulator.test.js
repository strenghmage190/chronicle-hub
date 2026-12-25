import { test } from "node:test";
import assert from "node:assert/strict";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { campaignHistory, captureRevision } from "./index.js";

const project = "demo-history";
const host = process.env.FIRESTORE_EMULATOR_HOST;
const local =
  /^127\.0\.0\.1:\d+$/.test(host) && process.env.GCLOUD_PROJECT === project;

test(
  "captura, autorização, comparação, conflito, revisão, lixeira e ponto",
  { skip: !local },
  async () => {
    const db = getFirestore();
    const campaignId = db.collection("campaigns").doc().id;
    const campaign = db.doc("campaigns/" + campaignId);
    const call = (uid, op, params = {}) => {
      const token = [
        '{"alg":"none"}',
        JSON.stringify({
          sub: uid,
          user_id: uid,
          aud: project,
          iss: "https://securetoken.google.com/" + project,
          iat: 1,
          exp: 4102444800,
        }),
        "",
      ]
        .map((s) => Buffer.from(s).toString("base64url"))
        .join(".");
      return campaignHistory.run({
        auth: { uid },
        data: { campaignId, op, ...params },
        rawRequest: {
          get: (k) => (k === "authorization" ? "Bearer " + token : undefined),
        },
      });
    };
    await campaign.set({ memberIds: ["gm", "co", "p"], storytellerId: "gm" });
    await campaign.collection("members").doc("co").set({ role: "storyteller" });
    const npc = campaign.collection("npcs").doc("one");
    const when = Timestamp.now();
    await npc.set({
      campaignId,
      name: "Antigo",
      visibilityState: "hidden",
      relationship: "ally",
      status: "alive",
      createdAt: when,
      updatedAt: when,
    });
    const before = await npc.get();
    await npc.update({ name: "Depois" });
    const after = await npc.get();
    const event = {
      id: "test",
      time: new Date().toISOString(),
      authType: "unknown",
      authId: "gm",
      data: { before, after },
    };
    await captureRevision.run(event);
    await captureRevision.run(event);
    const rows = (await call("gm", "list")).rows;
    assert.equal(rows.length, 1);
    assert.deepEqual((await call("p", "list")).rows, []);
    const id = rows[0].id;
    await assert.rejects(call("p", "compare", { id }));
    await assert.rejects(call("co", "checkpoint"));
    await assert.rejects(call("outsider", "list"));
    const compare = await call("gm", "compare", { id });
    assert.equal(compare.fields[0].after, "Antigo");
    const selection = [{ id, version: compare.version, fields: [0] }];
    await assert.rejects(
      call("co", "restore", { selection: [...selection, ...selection] }),
    );
    await npc.update({ status: "dead" });
    await assert.rejects(call("gm", "restore", { selection }));
    selection[0].version = (await call("gm", "compare", { id })).version;
    await call("gm", "restore", { selection });
    const restored = await npc.get();
    assert.equal(restored.get("status"), "dead");
    assert.equal(restored.get("name"), "Antigo");
    await call("gm", "checkpoint");
    const points = (await call("gm", "list", { tab: "points" })).rows;
    assert.equal(points.length, 1);
    assert.equal(
      (await call("gm", "list", { point: points[0].id })).rows.length,
      1,
    );
    await npc.delete();
    await captureRevision.run({
      ...event,
      id: "delete",
      data: { before: restored, after: await npc.get() },
    });
    const trash = (await call("gm", "list", { tab: "trash" })).rows[0];
    const fromTrash = {
      id: trash.id,
      version: (await call("gm", "compare", { id: trash.id })).version,
      fields: [0],
    };
    await call("gm", "restore", { selection: [fromTrash] });
    assert.equal((await npc.get()).get("visibilityState"), "hidden");
    await assert.rejects(call("gm", "restore", { selection: [fromTrash] }));
    await campaign.update({ archived: true });
    await assert.rejects(call("gm", "checkpoint"));
    await campaign.update({ memberIds: ["gm"] });
    await assert.rejects(call("co", "list"));
  },
);

test(
  "prévia e inspeção só entregam a interseção autorizada",
  { skip: !local },
  async () => {
    const { campaignPerspective } = await import("./index.js");
    const c = getFirestore().collection("campaigns").doc();
    await c.set({ storytellerId: "gm", memberIds: ["gm", "p", "q"] });
    for (const uid of ["p", "q"])
      await c
        .collection("members")
        .doc(uid)
        .set({ role: "player", displayName: uid });
    const view = (uid, category, player = "p") =>
      campaignPerspective.run({
        auth: { uid },
        data: { campaignId: c.id, category, player },
      });
    await c
      .collection("documents")
      .doc("x")
      .set({ title: "Carta", submittedBy: "q", isVisible: false });
    await c
      .collection("npcs")
      .doc("n")
      .set({ name: "Luz", visibilityState: "partial", secret: "proibido" });
    await c.collection("npcDetails").doc("n").set({ publicBio: "proibido" });
    await assert.rejects(view("p", "documents"));
    await assert.rejects(view("gm", "secrets"));
    assert.deepEqual((await view("gm", "documents")).rows, []);
    assert.deepEqual((await view("gm", "documents", "")).rows[0].audience, [
      "q",
    ]);
    assert.equal((await view("gm", "documents", "q")).rows[0].title, "Carta");
    assert.doesNotMatch(JSON.stringify(await view("gm", "npcs")), /proibido/);
    await c.collection("npcs").doc("n").update({ visibilityState: "revealed" });
    const detail = c.collection("npcDetails").doc("n");
    for (const legacy of [
      { quickStats: "1d10" },
      { systemProfile: { "VD ou NEX": "50" } },
      { systemProfile: null },
    ]) {
      await detail.set({ publicBio: "proibido", ...legacy });
      assert.doesNotMatch(JSON.stringify(await view("gm", "npcs")), /proibido/);
      assert.doesNotMatch(
        JSON.stringify(await view("gm", "npcs", "")),
        /proibido/,
      );
    }
    await detail.set({
      publicBio: "Apresentação",
      quickStats: "",
      systemProfile: {},
    });
    assert.equal((await view("gm", "npcs")).rows[0].body, "Apresentação");
    await c.collection("relations").doc("r").set({
      label: "segredo",
      sourceNodeId: "a",
      targetNodeId: "b",
      isVisible: true,
    });
    const node = c.collection("relationNodes");
    await node
      .doc("a")
      .set({ entityType: "npc", entityId: "n", isVisible: true });
    await node
      .doc("b")
      .set({ entityType: "character", entityId: "f", isVisible: true });
    const sheet = c.collection("characters").doc("f");
    await sheet.set({ isPrivate: true, userId: "q" });
    assert.deepEqual((await view("gm", "relations")).rows, []);
    assert.deepEqual((await view("gm", "relations", "")).rows[0].audience, [
      "q",
    ]);
    await sheet.update({ isPrivate: false });
    assert.equal((await view("gm", "relations")).rows[0].title, "segredo");
    await node.doc("a").update({ isVisible: false });
    assert.deepEqual((await view("gm", "relations")).rows, []);
    await c.update({ memberIds: ["gm", "q"] });
    await assert.rejects(view("gm", "documents"));
  },
);
