import { saveGamma, advanceGammaGroup } from "./gamma";
import { initial, finish } from "@/components/character/gamma";
import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  updateDoc,setDoc,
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
      const params = {
        system: "ordem_paranormal" as const,
        campaignId: id,
        userId: "owner",
        name: "Ana",
        playerName: "Jogadora",
      };

      const key = await createCharacter(params);
      const ref = (client: Firestore) => doc(client, "campaigns", id, "characters", key);
      const denied = { code: "permission-denied" };
      const setEdition = (edition: string) =>
        updateCharacter(id, key, { systemDataPatch: { ordemEdition: edition } });
      await expect(setEdition("legado")).rejects.toMatchObject(denied);
      await expect(
        createCharacter({ ...params, initialSystemData: { ordemEdition: "vigilia" } }),
      ).rejects.toMatchObject(denied);
      db = gm;
      await setEdition("vigilia");
      await expect(setEdition("invalida")).rejects.toMatchObject(denied);
      db = owner;
      await updateCharacter(id, key, { systemDataPatch: { peCurrent: 0 } });
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemEdition")).toBe("vigilia");
      await expect(updateDoc(ref(owner), { systemData: {} })).rejects.toMatchObject(denied);
      for (const client of [reader, outside]) {
        await expect(updateDoc(ref(client), { "systemData.ordemEdition": "arquivo" })).rejects.toMatchObject(
          denied,
        );
      }
      const sin=(client:Firestore)=>doc(ref(client),"gammaSecrets","sin");
      await setDoc(sin(owner),{text:"Segredo de teste"});
      expect((await getDocFromServer(sin(gm))).get("text")).toBe("Segredo de teste");
      const relation=(degree:number)=>updateDoc(ref(owner),{"systemData.ordemDossiers.vigilia.gamma":{access:{reader:0},bonds:[{uid:"reader",degree}]}});
      await relation(2);
      await expect(getDocFromServer(sin(reader))).rejects.toMatchObject(denied);
      await relation(3);
      expect((await getDocFromServer(sin(reader))).get("text")).toBe("Segredo de teste");
      await expect(setDoc(sin(reader),{text:"alterado"})).rejects.toMatchObject(denied);
      await expect(getDocFromServer(sin(outside))).rejects.toMatchObject(denied);
      await relation(1);
      await expect(getDocFromServer(sin(reader))).rejects.toMatchObject(denied);
      const action = (uid: string) =>
        saveGamma(id, key, uid, "Ana", { ...initial, analysis: 2, rev: 1 }, {}, 1, 0);
      for (const client of [reader, outside]) {
        db = client;
        await expect(action("reader")).rejects.toMatchObject(denied);
      }
      db = owner;
      await action("owner");
      await expect(action("owner")).rejects.toThrow("Ficha alterada");
      const pending = {
        id: "abc",
        name: "Inspecionar",
        attr: "men",
        dt: 7,
        faces: [8, 6],
        raw: [5, 6],
        rolls: [5, 6],
        fear: 0,
        modifier: 0,
        attack: false,
        damage: 0,
        rerolled: false,
        cost: 0,
      };
      await saveGamma(id, key, "owner", "Ana", { ...initial, analysis: 2, rev: 2, pending }, {}, 1, 0);
      const last = finish(pending, [6, 6], -1, false);
      const publish = () =>
        saveGamma(id, key, "owner", "Ana", { ...initial, analysis: 1, rev: 3, last }, {}, 1, 0, last);
      await publish();
      await expect(publish()).rejects.toThrow("Ficha alterada");
      const saved = (await getDocFromServer(ref(gm))).get("systemData.ordemDossiers.vigilia.gamma");
      expect(saved).toMatchObject({ analysis: 1, last: { total: 12, outcome: "Sucesso crítico" } });
      db = reader;
      const other = await createCharacter({ ...params, userId: "reader", name: "Bia" });
      db = gm;
      await updateCharacter(id, other, { systemDataPatch: { ordemEdition: "vigilia" } });
      const offer = {
        id: "reacao",
        target: other,
        kind: "Prontidão" as const,
        test: pending.id,
        bond: "",
        amount: 0,
        delivered: false,
        index: 0,
      };
      db = reader;
      await saveGamma(id, other, "reader", "Bia", { ...initial, pending, rev: 1 }, {}, 1, 0);
      db = owner;
      await saveGamma(id, key, "owner", "Ana", { ...saved, offer, rev: 4 }, { "meters.pd": 2 }, 1, 0, undefined, {
        id: other,
        rev: 1,
      });
      db = reader;
      const receipt = { id: offer.id, source: key, status: "aceita" as const, index: 0 };
      await saveGamma(id, other, "reader", "Bia", { ...initial, pending, receipt, rev: 2 }, {}, 1, 0, undefined, {
        id: key,
        rev: 4,
      });
      db = owner;
      const deliver = (rev: number) =>
        saveGamma(
          id,
          key,
          "owner",
          "Ana",
          { ...saved, offer: { ...offer, delivered: true, amount: 3 }, readyUsed: true, rev: 5 },
          { "meters.pd": 0 },
          1,
          2,
          undefined,
          { id: other, rev },
        );
      await expect(deliver(1)).rejects.toThrow("Reação expirada");
      await deliver(2);
      await expect(deliver(2)).rejects.toThrow("Ficha alterada");
      db = reader;
      await saveGamma(
        id,
        other,
        "reader",
        "Bia",
        {
          ...initial,
          pending: { ...pending, rolls: [3, 6] },
          receipt: { ...receipt, status: "aplicada" },
          rev: 3,
        },
        {},
        1,
        0,
        undefined,
        { id: key, rev: 5 },
      );
      db = gm;
      await expect(
        advanceGammaGroup(
          id,
          [
            { id: key, rev: 5 },
            { id: other, rev: 3 },
          ],
          "cena",
        ),
      ).rejects.toThrow("pendente");
      await advanceGammaGroup(id, [{ id: key, rev: 5 }], "rodada");
      expect((await getDocFromServer(ref(owner))).get("systemData.ordemDossiers.vigilia.gamma")).toMatchObject({
        round: 2,
        readyUsed: false,
      });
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
