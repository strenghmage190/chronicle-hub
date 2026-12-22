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
import { signalSafety, resumeScene } from "./v5Safety";
import { collection, getDocsFromServer, setDoc } from "firebase/firestore";
import { safeUuid } from "@/lib/utils";
import { createCharacter, spendRerollWillpower } from "./characters";
import { logDiceRoll, logSecretDiceRoll } from "./dice";

let db: Firestore;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "isola segredos, Vontade e sinais da mesa V5",
  async () => {
    const projectId = process.env.GCLOUD_PROJECT ?? "demo-vampiras";
    const campaignId = safeUuid();
    const members = ["gm", "owner", "reader"];
    const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${campaignId}`;
    const response = await fetch(root, {
      method: "PATCH",
      headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          system: { stringValue: "vtm_v5" },
          storytellerId: { stringValue: "gm" },
          memberIds: { arrayValue: { values: members.map((stringValue) => ({ stringValue })) } },
        },
      }),
    });
    expect(response.ok).toBe(true);
    const address = new URL("http://" + host);
    const clients = members.map((uid) => {
      const client = getFirestore(initializeApp({ projectId }, uid + campaignId));
      connectFirestoreEmulator(client, address.hostname, Number(address.port), {
        mockUserToken: { sub: uid },
      });
      return client;
    });
    const [gm, owner, reader] = clients;
    const entry = (rollerUid: string) => ({
      rollerUid,
      rollerName: "Mesa",
      system: "vtm_v5" as const,
      rollType: "v5_pool",
      label: "Teste",
      summary: "Dois sucessos",
      details: {},
      outcome: "success",
    });
    const denied = { code: "permission-denied" };
    try {
      db = gm;
      const id = await logSecretDiceRoll(campaignId, entry("gm"));
      const secret = doc(reader, "campaigns", campaignId, "secretDiceLogs", id);
      expect((await getDocFromServer(doc(gm, secret.path))).exists()).toBe(true);
      await expect(getDocFromServer(secret)).rejects.toMatchObject(denied);
      await expect(
        getDocsFromServer(collection(reader, "campaigns", campaignId, "secretDiceLogs")),
      ).rejects.toMatchObject(denied);
      await signalSafety(campaignId, "PARE", "a");
      await signalSafety(campaignId, "PULA", "b");
      await resumeScene(campaignId, "a");
      const safety = doc(reader, "campaigns", campaignId, "liveState", "v5Safety");
      expect((await getDocFromServer(safety)).get("action")).toBe("PULA");
      await resumeScene(campaignId, "b");
      expect((await getDocFromServer(safety)).get("action")).toBe("RETOMAR");
      db = reader;
      await expect(signalSafety(campaignId, "TROCA", "c")).rejects.toMatchObject(denied);
      await expect(signalSafety(safeUuid(), "PARE", "d")).rejects.toMatchObject(denied);
      await expect(logSecretDiceRoll(campaignId, entry("reader"))).rejects.toMatchObject(denied);
      await logDiceRoll(campaignId, entry("reader"));
      expect(
        (await getDocsFromServer(collection(reader, "campaigns", campaignId, "diceLogs"))).docs.map((d) =>
          d.get("rollerUid"),
        ),
      ).toEqual(["reader"]);
      db = owner;
      const pc = await createCharacter({
        campaignId,
        userId: "owner",
        playerName: "Jogador",
        name: "Lia",
        isPrivate: true,
        system: "vtm_v5",
      });
      await spendRerollWillpower(campaignId, pc);
      const note = doc(owner,"campaigns",campaignId,"characters",pc,"v5Notes","owner");
      await setDoc(note,{text:"privado"});
      await expect(setDoc(doc(reader,"campaigns",campaignId,"characters",pc,"v5Notes","reader"),{text:"teste"})).rejects.toMatchObject(denied);
      expect((await getDocFromServer(note)).get("text")).toBe("privado");
      await expect(getDocFromServer(doc(gm,note.path))).rejects.toMatchObject(denied);
      await expect(setDoc(doc(reader,note.path),{text:"X"})).rejects.toMatchObject(denied);
      db = reader;
      await expect(spendRerollWillpower(campaignId, pc)).rejects.toMatchObject(denied);
      expect(
        (await getDocFromServer(doc(owner, "campaigns", campaignId, "characters", pc))).get(
          "willpowerSuperficial",
        ),
      ).toBe(1);
    } finally {
      for (const client of clients) {
        await terminate(client);
        await deleteApp(client.app);
      }
    }
  },
  30000,
);
