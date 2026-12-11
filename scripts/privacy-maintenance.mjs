// Run with a short-lived operator access token on stdin. Default mode is a read-only inventory.
import { readFileSync } from "node:fs";
const [project, mode = "inventory"] = process.argv.slice(2);
if (!/^[a-z][a-z0-9-]{4,29}$/.test(project ?? "") || !["inventory", "migrate"].includes(mode)) throw Error("Uso: privacy-maintenance.mjs PROJECT inventory|migrate");
const token = readFileSync(0, "utf8").trim();
const root = `projects/${project}/databases/(default)/documents`;
const base = "https://firestore.googleapis.com/v1/";
async function api(path, data) {
  const response = await fetch(base + path, {method: data ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type":"application/json" },
    ...(data && {body:JSON.stringify(data)})});
  if (!response.ok) throw Error(`Firestore ${response.status} (${(await response.json()).error?.status ?? "unknown"})`);
  return response.json();
}
async function list(path) {
  const docs = [];
  let pageToken;
  do {
    const q = new URLSearchParams({pageSize:"300"});
    if (pageToken) q.set("pageToken", pageToken);
    const result = await api(`${path}?${q}`);
    docs.push(...(result.documents ?? []));
    pageToken = result.nextPageToken;
  } while (pageToken);
  return docs;
}
const writes = [];
const owners = new Map();
let membersWithEmail = 0, totalCharacters = 0, privateMaps = 0;
async function seed(path, ids) {
  if (!ids.length) return;
  // Rules enforce the cap on future allocations. Preserve every existing entry.
  const found = await api(root + ":batchGet", {documents:[path]});
  const current = found[0].found;
  const known = (current?.fields?.ids?.arrayValue?.values ?? []).map(x => x.stringValue);
  const merged = [...new Set([...known, ...ids])];
  if (current && merged.length === known.length) return;
  writes.push({update:{name:path,fields:{ids:{arrayValue:{values:merged.map(stringValue => ({stringValue}))}},lastId:{stringValue:""}}},
    currentDocument: current ? {updateTime:current.updateTime} : {exists:false}});
}
for (const c of await list(root+"/campaigns")) {
  const id = c.name.split("/").pop();
  const uid = c.fields?.storytellerId?.stringValue;
  if (uid && !c.fields?.archived?.booleanValue) owners.set(uid, [...(owners.get(uid) ?? []), id]);
  for (const member of await list(c.name+"/members")) {
    if (member.fields?.email) {
      membersWithEmail++;
      writes.push({update:{name:member.name,fields:{}}, updateMask:{fieldPaths:["email"]},currentDocument:{updateTime:member.updateTime}});
    }
  }
  for (const config of await list(c.name+"/mapConfig")) {
    const dest = config.name.replace("/mapConfig/", "/playerMaps/");
    const existing = await api(root + ":batchGet",{documents:[dest]});
    if (existing[0].found) continue;
    const fields = {...config.fields, imageUrl:{nullValue:null}};
    if (config.fields?.mode?.stringValue === "image" && config.fields?.imageUrl?.stringValue) privateMaps++;
    writes.push({update:{name:dest,fields},currentDocument:{exists:false}});
  }
  const characters = await list(c.name+"/characters");
  totalCharacters += characters.length;
  await seed(c.name+"/limits/characters",characters.map(c => c.name.split("/").pop()));
}
for (const [uid,ids] of owners) await seed(root+"/users/"+uid+"/limits/campaigns",ids);
console.log({ membersWithEmail, totalCharacters, privateMaps, pendingWrites:writes.length, mode });
if (mode === "migrate") {
  for (let i=0;i<writes.length;i+=100) await api(root+":commit",{writes:writes.slice(i,i+100)});
}
