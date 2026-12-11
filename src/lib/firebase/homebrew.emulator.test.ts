import { expect, it, vi } from "vitest";
import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator, doc, getDoc, collection, getDocs, updateDoc } from "firebase/firestore";
import type { User } from "firebase/auth";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import { saveHomebrewItem, subscribeHomebrewItems, type StoredHomebrewItem } from "./homebrew";
import { createEmptyHomebrewItem } from "../compendium/schema";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

const emulator = process.env.FIRESTORE_EMULATOR_HOST;

it.skipIf(!emulator)("aplica a visibilidade do Homebrew e permite reutilizar um convite já aceito", async () => {
  function connect(uid: string, client = uid) {
    db = getFirestore(initializeApp({ projectId: "demo-vampiras" }, client));
    const { hostname, port } = new URL("http://" + emulator);
    connectFirestoreEmulator(db, hostname, Number(port), { mockUserToken: { sub: uid } });
    return { uid, displayName: uid, email: uid + "@example.org" } as User;
  }
  function list(id: string, gm: boolean, expectedCount: number) {
    return new Promise<string[]>((resolve, reject) => {
      const unsub = subscribeHomebrewItems(
        id,
        (items: StoredHomebrewItem[]) => {
          // Public and private collections emit independent snapshots.
          if (items.length < expectedCount) return;
          unsub();
          resolve(items.map((i) => i.id).sort());
        },
        reject,
        gm
      );
    });
  }
  const master = connect("gm");
  const { id, inviteCode } = await createCampaign(master, "Mesa");
  const item = createEmptyHomebrewItem("generic");
  await saveHomebrewItem(id, master.uid, { ...item, id: "publico", nome: "Público" });
  await saveHomebrewItem(id, master.uid, { ...item, id: "secreto", nome: "Secreto", isVisibleToPlayers: false });
  expect(await list(id, true, 2)).toEqual(["publico", "secreto"]);
  const masterDb = db;
  const player = connect("player");
  expect((await joinCampaignByCode(player, inviteCode)).id).toBe(id);
  expect((await joinCampaignByCode(player, inviteCode)).id).toBe(id);
  await expect(joinCampaignByCode(player, "INVALIDO")).rejects.toThrow("não encontrado");
  expect(await list(id, false, 1)).toEqual(["publico"]);
  expect((await getDoc(doc(db, "campaigns", id, "homebrewItems", "secreto"))).exists()).toBe(false);
  await expect(getDoc(doc(db, "campaigns", id, "privateHomebrewItems", "secreto"))).rejects.toMatchObject({code:"permission-denied"});
  await expect(getDocs(collection(db, "campaigns", id, "privateHomebrewItems"))).rejects.toMatchObject({code:"permission-denied"});
  await expect(saveHomebrewItem(id, player.uid, {
    ...item, id: "oculto", nome: "Oculto", isVisibleToPlayers: false,
  })).rejects.toMatchObject({ code: "permission-denied" });
  db = masterDb;
  await updateDoc(doc(db, "campaigns", id, "members", player.uid), { role: "storyteller" });
  connect(player.uid, "co-storyteller");
  expect(await list(id, true, 2)).toEqual(["publico", "secreto"]);
}, 30000);
