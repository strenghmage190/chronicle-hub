import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  collection,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import {
  createCharacter,
  purchaseBloodNode,
  spendRerollWillpower,
} from "./characters";
import { createCampaign } from "./campaigns";
import { forceRouseCheck } from "./dice";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({
  requireFirebaseDb: () => db,
  getFirebaseDb: () => db,
}));
const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)(
  "persiste o Abraço, desconta XP e vontade uma vez e registra o Despertar",
  async () => {
    const master = {
      uid: "ritual-narrador",
      displayName: "Narrador",
      email: "ritual@example.org",
    } as User;
    db = getFirestore(initializeApp({ projectId: "demo-vampiras" }, "ritual"));
    const url = new URL("http://" + host);
    connectFirestoreEmulator(db, url.hostname, Number(url.port), {
      mockUserToken: { sub: master.uid },
    });
    const { id } = await createCampaign(master, {
      name: "Crônica do teste",
      system: "vtm_v5",
    });
    const sheetId = await createCharacter({
      campaignId: id,
      userId: master.uid,
      name: "Lia",
      playerName: "Lia",
      clan: "Brujah",
      system: "vtm_v5",
      initialCharacter: {
        systemData: { age: "Neófito", sect: "Camarilla", status: 2 },
        xpCurrent: 15,
        xpTotal: 15,
        disciplines: [],
        willpowerMax: 1,
        hunger: 1,
      },
    });
    const sheet = doc(db, "campaigns", id, "characters", sheetId);
    const node = {
      id: "teste",
      name: "Visão",
      discipline: "Potência",
      level: 1,
      description: "",
      ritual: false,
    };
    const purchases = await Promise.allSettled([
      purchaseBloodNode(id, sheetId, node),
      purchaseBloodNode(id, sheetId, node),
    ]);
    expect(purchases.filter((p) => p.status === "fulfilled")).toHaveLength(1);
    expect((await getDoc(sheet)).data()).toMatchObject({
      xpCurrent: 10,
      xpTotal: 15,
      systemData: { sect: "Camarilla" },
    });
    await spendRerollWillpower(id, sheetId);
    await expect(spendRerollWillpower(id, sheetId)).rejects.toThrow("esgotada");
    await forceRouseCheck(id, sheetId, master.uid);
    const logs = await getDocs(collection(db, "campaigns", id, "diceLogs"));
    expect(logs.size).toBe(1);
    expect((await getDoc(sheet)).get("hunger")).toBe(
      logs.docs[0].get("details.passed") ? 1 : 2,
    );
    const ref = doc(db, "campaigns", id, "liveState", "masquerade");
    await setDoc(ref, { points: 2, last: "", updatedAt: serverTimestamp() });
    await expect(
      setDoc(ref, { points: 11, last: "", updatedAt: serverTimestamp() }),
    ).rejects.toThrow();
  },
  30000,
);
