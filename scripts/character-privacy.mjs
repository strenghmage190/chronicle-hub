// Before releasing the filtered roster, backfill only sheets without a privacy flag.
// Pass a short-lived operator token via stdin. Inventory is read-only.
import { readFileSync } from "node:fs";

const [project, mode = "inventory"] = process.argv.slice(2);
if (!/^[a-z][a-z0-9-]{4,29}$/.test(project ?? "") || !["inventory", "migrate"].includes(mode)) {
  throw Error("Uso: node scripts/character-privacy.mjs PROJECT inventory|migrate");
}
const local = process.env.FIRESTORE_EMULATOR_HOST;
if (local && (!/^127\.0\.0\.1:\d+$/.test(local) || !project.startsWith("demo-"))) {
  throw Error("Use um emulador local com projeto demo.");
}
const token = local ? "owner" : readFileSync(0, "utf8").trim();
const base = local ? "http://" + local : "https://firestore.googleapis.com";
const root = `projects/${project}/databases/(default)/documents`;
async function request(path, body) {
  const res = await fetch(base + "/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw Error("Firestore HTTP " + res.status);
  return res.json();
}

async function* list(path) {
  let pageToken;
  do {
    const query = new URLSearchParams({ pageSize: "200", "mask.fieldPaths": "isPrivate" });
    if (pageToken) query.set("pageToken", pageToken);
    const page = await request(path + "?" + query);
    yield* page.documents ?? [];
    pageToken = page.nextPageToken;
  } while (pageToken);
}

let missing = 0;
for await (const campaign of list(root + "/campaigns")) {
  const writes = [];
  for await (const row of list(campaign.name + "/characters")) {
    if (row.fields?.isPrivate !== undefined) continue;
    missing++;
    writes.push({
      update: { name: row.name, fields: { isPrivate: { booleanValue: false } } },
      updateMask: { fieldPaths: ["isPrivate"] },
      currentDocument: { updateTime: row.updateTime },
    });
  }
  if (mode === "migrate" && writes.length) await request(root + ":commit", { writes });
}
console.log({ mode, missing });
