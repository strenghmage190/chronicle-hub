import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  terminate,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, getSecretDocKey, saveStorytellerSecret } from "./characters";
import { saveSheetGear } from "./arsenal";
import { forgeItem } from "../compendium/arsenal";
import { fromGearRow } from "../compendium/sheetGear";

let db: Firestore;
vi.mock("./config", () => ({
  getFirebaseDb: () => db,
  requireFirebaseDb: () => db,
  getFirebaseAuth: () => ({ currentUser: { uid: "reader" } }),
}));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "Forja cobra uma só vez e isola a nota do Mestre da ficha e de outras mesas",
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
      const params = { campaignId: id, userId: "owner", name: "Ana", playerName: "Jogadora" };

      const key = await createCharacter(params);
      const ref = (client: Firestore) => doc(client, "campaigns", id, "characters", key);
      const item = forgeItem("vtm_v5", "Item");
      item.nome = "Relíquia";
      item.equipamento!.campos = { "Carga máxima": "1" };
      await saveSheetGear(id, key, "owner", item);
      const row = (await getDocFromServer(ref(owner))).get("inventory")[0];
      const saved = fromGearRow("vtm_v5", row);
      const use = () => saveSheetGear(id, key, "owner", saved, saved.id, false, undefined, saved, "activate");
      db = reader;
      await expect(use()).rejects.toMatchObject({ code: "permission-denied" });
      db = owner;
      const results = await Promise.allSettled([use(), use()]);
      expect(results.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      const after = (await getDocFromServer(ref(owner))).get("inventory")[0];
      expect(after.perfilArsenal.equipamento.campos["Cargas restantes"]).toBe("0");
      const entityId = "gear." + key.length + "." + key + "." + row.id;
      db = gm;
      await saveStorytellerSecret({
        campaignId: id,
        entityType: "character",
        entityId,
        content: "Segredo sintético",
        updatedBy: "gm",
      });
      const note = (client: Firestore, campaign = id) =>
        doc(client, "campaigns", campaign, "secrets", getSecretDocKey("character", entityId));
      for (const client of [gm, co])
        expect((await getDocFromServer(note(client))).get("content")).toBe("Segredo sintético");
      for (const client of [reader, owner, outside])
        await expect(getDocFromServer(note(client))).rejects.toMatchObject({ code: "permission-denied" });
      await expect(getDocFromServer(note(gm, id + "-outra"))).rejects.toMatchObject({
        code: "permission-denied",
      });
      expect(JSON.stringify((await getDocFromServer(ref(owner))).data())).not.toContain("Segredo sintético");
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
