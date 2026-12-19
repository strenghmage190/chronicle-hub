import { deleteApp, initializeApp } from "firebase/app";
import { collection, connectFirestoreEmulator, doc, getDocFromServer, getDocsFromServer, getFirestore,
  terminate, updateDoc, type Firestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, setCharacterPrivacy, subscribeCampaignCharacters, subscribeCharacter } from "./characters";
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
