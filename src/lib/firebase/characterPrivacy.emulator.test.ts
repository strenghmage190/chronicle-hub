import { deleteApp, initializeApp } from "firebase/app";
import { collection, connectFirestoreEmulator, doc, getDocFromServer, getDocsFromServer, getFirestore,
  terminate, updateDoc, type Firestore } from "firebase/firestore";
import { expect, it, onTestFinished, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, getSecretDocKey, saveStorytellerSecret, setCharacterPrivacy, subscribeCampaignCharacters, subscribeCharacter } from "./characters";
import { visibleCharacters } from "./visibleCharacters";

let db: Firestore;
vi.mock("./config", () => ({
  getFirebaseDb: () => db, requireFirebaseDb: () => db,
  getFirebaseAuth: () => ({ currentUser: { uid: "reader" } }),
}));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("restringe fichas privadas e retira dados abertos quando muda a permissão", async () => {
  const address = new URL("http://" + host);
  expect(["localhost", "127.0.0.1"]).toContain(address.hostname);
  const projectId = "demo-vampiras";
  const id = safeUuid();
  const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${id}`;
  const members = ["gm", "owner", "reader", "co"];
  async function seed(path: string, fields: object) {
    const result = await fetch(root + path, {
      method: "PATCH", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
    });
    expect(result.ok).toBe(true);
  }
  await seed("", {
    storytellerId: { stringValue: "gm" },
    memberIds: { arrayValue: { values: members.map(stringValue => ({ stringValue })) } },
  });
  await seed("/members/co", { role: { stringValue: "storyteller" } });
  const clients = [...members, "outside"].map(uid => {
    const client = getFirestore(initializeApp({ projectId }, uid + id));
    connectFirestoreEmulator(client, address.hostname, Number(address.port), { mockUserToken: { sub: uid } });
    return client;
  });
  const [gm, owner, reader, co, outside] = clients;
  const stops: (() => void)[] = [];
  try {
    db = owner;
    const params = { campaignId: id, userId: "owner", name: "Ana", playerName: "Jogadora" };
    const secret = await createCharacter({ ...params, isPrivate: true });
    const open = await createCharacter({ ...params, name: "Bia" });
    const ref = (client: Firestore, key = secret) => doc(client, "campaigns", id, "characters", key);
    for (const client of [gm, co, owner]) {
      expect((await getDocFromServer(ref(client))).get("isPrivate")).toBe(true);
    }
    // A legacy sheet has no flag. A field-only privacy edit must preserve the rest.
    const legacy = await createCharacter({ ...params, name: "Antiga", isPrivate: false });
    const cleared = await fetch(root + "/characters/" + legacy + "?updateMask.fieldPaths=isPrivate", {
      method: "PATCH", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
      body: JSON.stringify({ fields: {} }),
    });
    expect(cleared.ok).toBe(true);
    const old = await getDocFromServer(ref(reader, legacy));
    expect(old.get("isPrivate")).toBeUndefined();
    await setCharacterPrivacy(id, legacy, true);
    const reopened = await getDocFromServer(ref(owner, legacy));
    expect(reopened.data()).toMatchObject({ name: "Antiga", xpCurrent: 0, isPrivate: true });
    const denied = { code: "permission-denied" };
    await expect(getDocFromServer(ref(reader))).rejects.toMatchObject(denied);
    await expect(getDocFromServer(ref(outside, open))).rejects.toMatchObject(denied);
    await expect(updateDoc(ref(reader), { isPrivate: false })).rejects.toMatchObject(denied);
    await expect(getDocsFromServer(collection(reader, "campaigns", id, "characters"))).rejects.toMatchObject(denied);
    expect((await getDocsFromServer(visibleCharacters(owner, id, "owner"))).size).toBe(3);
    db = reader;
    const stale = vi.fn();
    subscribeCharacter(id, open, stale)();
    subscribeCharacter(id, secret, stale)();
    let ids: string[] | undefined;
    let shown: string | null | undefined;
    stops.push(subscribeCampaignCharacters(id, rows => { ids = rows.map(row => row.id); }));
    stops.push(subscribeCharacter(id, open, row => { shown = row?.name ?? null; }));
    await vi.waitFor(() => { expect(ids).toEqual([open]); expect(shown).toBe("Bia"); });
    db = owner;
    await setCharacterPrivacy(id, open, true);
    await vi.waitFor(() => { expect(ids).toEqual([]); expect(shown).toBeNull(); });
    expect(stale).not.toHaveBeenCalled();
    db = gm;
    await setCharacterPrivacy(id, open, false);
    await vi.waitFor(() => expect(ids).toEqual([open]));
  } finally {
    stops.forEach(stop => stop());
    await Promise.all(clients.map(async client => { await terminate(client); await deleteApp(client.app); }));
  }
}, 30000);

const denied = { code: "permission-denied" };

async function sheetClients() {
  const address = new URL("http://" + host);
  expect(["localhost", "127.0.0.1"]).toContain(address.hostname);
  const projectId = "demo-vampiras";
  const id = safeUuid();
  const members = ["gm", "co", "player", "other"];
  const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/`;
  async function seed(path: string, fields: object) {
    const res = await fetch(root + path, {
      method: "PATCH",
      headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
    });
    expect(res.ok).toBe(true);
  }
  const clients = [...members, "outside", "anonymous"].map(uid => {
    const client = getFirestore(initializeApp({ projectId }, uid + id));
    connectFirestoreEmulator(client, address.hostname, Number(address.port),
      uid === "anonymous" ? {} : { mockUserToken: { sub: uid } });
    return client;
  });
  const [gm, co, player, other, outside, anonymous] = clients;
  const campaign = {
    storytellerId: { stringValue: "gm" },
    memberIds: { arrayValue: { values: members.map(stringValue => ({ stringValue })) } },
  };
  const params = { campaignId: id, userId: "player", name: "Ana", playerName: "Jogadora" };
  onTestFinished(async () => {
    await Promise.all(clients.map(async c => { await terminate(c); await deleteApp(c.app); }));
  });
  await seed(id, { ...campaign, system: { stringValue: "vtm_v5" } });
  await seed(id + "/members/co", { role: { stringValue: "storyteller" } });
  const bey = id + "-bey";
  await seed(bey, { ...campaign, system: { stringValue: "beyonders" } });
  await seed(bey + "/members/co", { role: { stringValue: "storyteller" } });
  db = player;
  return { id, bey, params, gm, co, player, other, outside, anonymous, seed, campaign };
}

it.skipIf(!host)("reserva ao Mestre a concessão de XP fora dos saldos de criação", async () => {
  const { id, bey, params, player, gm } = await sheetClients();
  const create = (xp: number, age: string, total = xp, clan = "Brujah", campaignId = id) =>
    createCharacter({ ...params, campaignId, clan, system: "vtm_v5",
      initialCharacter: { xpCurrent: xp, xpTotal: total, systemData: { age } } });

  await expect(create(999, "Neófito")).rejects.toMatchObject(denied);
  await expect(create(35, "Neófito")).rejects.toMatchObject(denied);
  await expect(create(35, "Ancilla", 35, "Sangue-Ralo")).rejects.toMatchObject(denied);
  await expect(create(15, "Neófito", 999)).rejects.toMatchObject(denied);
  await expect(create(15, "Neófito", 15, "Brujah", bey)).rejects.toMatchObject(denied);
  const key = await create(15, "Neófito");
  await create(35, "Ancilla");
  const sheet = doc(player, "campaigns", id, "characters", key);
  await expect(updateDoc(sheet, { xpCurrent: 16 })).rejects.toMatchObject(denied);
  await expect(updateDoc(sheet, { xpTotal: 16 })).rejects.toMatchObject(denied);
  await updateDoc(sheet, { xpCurrent: 14 });
  expect((await getDocFromServer(sheet)).data()).toMatchObject({ xpCurrent: 14, xpTotal: 15 });

  db = gm;
  await create(50, "Neófito");
}, 30000);

it.skipIf(!host)("reserva a ficha completa de Beyonders ao titular da mesa e ao dono", async () => {
  const { bey, params, gm, co, player, other, outside, anonymous } = await sheetClients();
  const character = await createCharacter({ ...params, campaignId: bey, system: "beyonders" });
  const full = (c: Firestore) => doc(c, "campaigns", bey, "characters", character, "beyonders", "sheet");
  for (const c of [gm, player]) expect((await getDocFromServer(full(c))).exists()).toBe(true);
  for (const c of [co, other, outside, anonymous]) {
    await expect(getDocFromServer(full(c))).rejects.toMatchObject(denied);
    await expect(updateDoc(full(c), { "agent.character.name": "Outra" })).rejects.toMatchObject(denied);
  }

}, 30000);

it.skipIf(!host)("isola as notas da narração e bloqueia alterações na campanha arquivada", async () => {
  const { id, params, gm, co, player, other, outside, anonymous, seed, campaign } = await sheetClients();
  const key = await createCharacter(params);
  const note = (c: Firestore) => doc(c, "campaigns", id, "secrets", getSecretDocKey("character", key));
  const save = (updatedBy: string) => saveStorytellerSecret({
    campaignId: id, entityType: "character", entityId: key, content: "apenas narração", updatedBy,
  });
  db = gm;
  await save("gm");
  db = co;
  expect((await getDocFromServer(note(co))).get("content")).toBe("apenas narração");
  await save("co");
  for (const c of [player, other, anonymous, outside]) {
    db = c;
    await expect(getDocFromServer(note(c))).rejects.toMatchObject(denied);
    await expect(save("player")).rejects.toMatchObject(denied);
  }
  expect((await getDocFromServer(note(gm))).get("updatedBy")).toBe("co");
  await seed(id, { ...campaign, archived: { booleanValue: true } });
  db = gm;
  await expect(save("gm")).rejects.toMatchObject(denied);
}, 30000);
