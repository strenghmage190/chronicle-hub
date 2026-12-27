import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  updateDoc,
  terminate,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, updateCharacter } from "./characters";

let db: Firestore;
vi.mock("./config", () => ({
  getFirebaseDb: () => db,
  requireFirebaseDb: () => db,
  getFirebaseAuth: () => ({ currentUser: { uid: "reader" } }),
}));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "Somente Mestre e Co-Mestre escolhem a edição de Ordem na ficha",
  async () => {
    const address = new URL("http://" + host);
    expect(["localhost", "127.0.0.1"]).toContain(address.hostname);
    const projectId = "demo-vampiras";
    const id = safeUuid();
    const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${id}`;
    const members = ["gm", "owner", "reader", "co"];
    async function seed(path: string, fields: object) {
      const result = await fetch(root + path, {
        method: "PATCH",
        headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
        body: JSON.stringify({ fields }),
      });
      expect(result.ok).toBe(true);
    }
    await seed("", {
      system: { stringValue: "ordem_paranormal" },
      storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: members.map((stringValue) => ({ stringValue })) } },
    });
    await seed("/members/co", { role: { stringValue: "storyteller" } });
    const clients = [...members, "outside"].map((uid) => {
      const client = getFirestore(initializeApp({ projectId }, uid + id));
      connectFirestoreEmulator(client, address.hostname, Number(address.port), {
        mockUserToken: { sub: uid },
      });
      return client;
    });
    const [gm, owner, reader, co, outside] = clients;

    try {
      db = owner;
      const params = { system: "ordem_paranormal" as const, campaignId: id, userId: "owner", name: "Ana", playerName: "Jogadora" };

      const key = await createCharacter(params);
      const ref = (client: Firestore) => doc(client, "campaigns", id, "characters", key);
      const denied = { code: "permission-denied" };
      const setEdition = (edition: string) => updateCharacter(id, key, { systemDataPatch: { ordemEdition: edition } });
      await expect(setEdition("legado")).rejects.toMatchObject(denied);
      await expect(createCharacter({ ...params, initialSystemData: { ordemEdition: "vigilia" } })).rejects.toMatchObject(denied);
      db = gm;
      await setEdition("vigilia");
      await expect(setEdition("invalida")).rejects.toMatchObject(denied);
      db = owner;
      await updateCharacter(id, key, { systemDataPatch: { peCurrent: 0 } });
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemEdition")).toBe("vigilia");
      await expect(updateDoc(ref(owner), { systemData: {} })).rejects.toMatchObject(denied);
      for (const client of [reader, outside]) {
        await expect(updateDoc(ref(client), { "systemData.ordemEdition": "arquivo" })).rejects.toMatchObject(denied);
      }
      db = co;
      await setEdition("legado");
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemEdition")).toBe("legado");
    } finally {
      await Promise.all(
        clients.map(async (client) => {
          await terminate(client);
          await deleteApp(client.app);
        }),
      );
    }
  },
  30000,
);
