import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, terminate, updateDoc,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, deleteCharacter, subscribeCampaignCharacters } from "./characters";
import { logDiceRoll } from "./dice";
import { transformLostInfected } from "./wiki";

let db: Firestore;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db, getFirebaseAuth: () => ({ currentUser: { uid: "gm" } }) }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("cria uma ameaça oculta e arquiva a ficha perdida atomicamente", async () => {
  const campaignId = safeUuid();
  const projectId = "demo-memorial-qa";
  const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${campaignId}`;
  const seeded = await fetch(root, {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({ fields: {
      system: { stringValue: "assimilacao" },
      storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: ["gm", "player"].map((stringValue) => ({ stringValue })) } },
    } }),
  });
  expect(seeded.ok).toBe(true);
  const apps = ["gm", "player"].map((uid) => initializeApp({ projectId }, uid + campaignId));
  const clients = apps.map((app, index) => {
    const client = getFirestore(app);
    const address = new URL(`http://${host}`);
    connectFirestoreEmulator(client, address.hostname, Number(address.port), {
      mockUserToken: { sub: index === 0 ? "gm" : "player" },
    });
    return client;
  });
  const [gm, player] = clients;
  const portrait = "/images/assimilacao/infectados/infectado-01.webp";
  const mutation = {
    id: "m1", name: "Rastro Luminoso", category: "inoportuna", cardCode: "",
    acquiredLevels: [1, 3], rank: 3, pressures: 10, description: "Deixa uma trilha de esporos.",
  };

  try {
    db = player;
    const id = await createCharacter({
      campaignId, name: "Lia do Brejo", userId: "player", playerName: "Jogadora",
      system: "assimilacao", initialCharacter: { avatarUrl: portrait },
      initialSystemData: { instincts: { reacao: 8 }, practices: { armas: 0 }, notes: "Sobreviveu à inundação.", eventoMarcante: "Noite sem luz" },
    });
    const playerSheet = doc(player, "campaigns", campaignId, "characters", id);
    await expect(updateDoc(playerSheet, { assimilationMemorialAt: serverTimestamp() }))
      .rejects.toMatchObject({ code: "permission-denied" });
    db = gm;
    await expect(transformLostInfected(campaignId, id)).rejects.toThrow("personagens perdidos");

    // Legacy records may already total 10 pressures without the persisted loss flag.
    db = player;
    await updateDoc(playerSheet, { "systemData.mutations": [mutation] });
    await expect(transformLostInfected(campaignId, id)).rejects.toMatchObject({ code: "permission-denied" });
    expect((await getDocFromServer(playerSheet)).get("assimilationMemorialAt")).toBeUndefined();

    db = gm;
    const init = doc(gm, "campaigns", campaignId, "liveState", "initiative");
    const original = { id: "lia", characterId: id, name: "Lia do Brejo", kind: "pc", initiative: 10, conditions: [], notes: "" };
    const next = { id: "outro", name: "Batedor", kind: "ally", initiative: 9, conditions: [], notes: "" };
    await setDoc(init, {
      active: true, sceneName: "Travessia", round: 2, turnIndex: 1, entries: [original, next], updatedAt: serverTimestamp(),
    });
    const converted = await Promise.all([
      transformLostInfected(campaignId, id),
      transformLostInfected(campaignId, id),
    ]);
    const npcId = `memorial-${id}`;
    expect(converted).toEqual([npcId, npcId]);
    const read = (client: Firestore, collection: string, id: string) =>
      getDocFromServer(doc(client, "campaigns", campaignId, collection, id));
    expect((await read(gm, "npcs", npcId)).data()).toMatchObject({
      name: "Lia do Brejo", avatarUrl: portrait, visibilityState: "hidden", relationship: "hostile",
    });
    expect((await read(gm, "npcDetails", npcId)).get("publicBio")).toContain("Sobreviveu à inundação.");
    expect((await read(gm, "npcStatblocks", npcId)).data()).toMatchObject({
      assimilationRatings: { reacao: 8, armas: 0 },
      assimilationMutations: [mutation], disciplinesOrPowers: ["Rastro Luminoso"],
    });
    for (const collection of ["npcs", "npcDetails", "npcStatblocks"]) {
      await expect(read(player, collection, npcId)).rejects.toMatchObject({ code: "permission-denied" });
    }
    expect((await getDocFromServer(init)).data()).toMatchObject({ entries: [next], round: 2, turnIndex: 0 });
    expect((await read(gm, "limits", "characters")).get("ids")).toEqual([]);
    expect((await getDocFromServer(playerSheet)).data()).toMatchObject({
      assimilationMemorialAt: expect.any(Object),
      systemData: { mutations: [mutation], lostToAssimilation: false, notes: "Sobreviveu à inundação." },
    });
    const list = (includeMemorials = false) => new Promise<string[]>((resolve, reject) => {
      subscribeCampaignCharacters(campaignId, (items) => resolve(items.map((item) => item.id)), reject, includeMemorials);
    });
    expect(await list()).toEqual([]);
    expect(await list(true)).toEqual([id]);
    await expect(updateDoc(playerSheet, { name: "Editada" })).rejects.toMatchObject({ code: "permission-denied" });
    await expect(logDiceRoll(campaignId, {
      rollerUid: "gm", rollerName: "Lia do Brejo", system: "assimilacao",
      rollType: "assimilacao_pool", label: "Percepção", summary: "1 sucesso",
      details: { characterId: id }, outcome: "success",
    })).rejects.toMatchObject({ code: "permission-denied" });
    await expect(deleteCharacter(campaignId, id)).rejects.toMatchObject({ code: "permission-denied" });
  } finally {
    await Promise.all(clients.map(terminate));
    await Promise.all(apps.map(deleteApp));
  }
}, 30000);
