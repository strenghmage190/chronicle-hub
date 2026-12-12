import { deleteApp, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, terminate, type Firestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { createCharacter, spendAssimilacaoRollPoints } from "./characters";
import { logDiceRoll } from "./dice";

let db: Firestore;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("reserva a rolagem vinculada e o gasto de Determinação ao dono e ao Mestre", async () => {
  const projectId = process.env.GCLOUD_PROJECT ?? "demo-vampiras-qa";
  const campaignId = safeUuid();
  const members = ["gm", "owner", "reader"];
  const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${campaignId}`;
  const response = await fetch(root, {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({ fields: {
      system: { stringValue: "assimilacao" },
      storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: members.map(stringValue => ({ stringValue })) } },
    } }),
  });
  expect(response.ok).toBe(true);
  const address = new URL("http://" + host);
  const clients = members.map(uid => {
    const client = getFirestore(initializeApp({ projectId }, uid + campaignId));
    connectFirestoreEmulator(client, address.hostname, Number(address.port), { mockUserToken: { sub: uid } });
    return client;
  });
  const [gm, owner, reader] = clients;
  const roll = (rollerUid: string, characterId?: string) => logDiceRoll(campaignId, {
    rollerUid, rollerName: "Jogador", system: "assimilacao", rollType: "assimilacao_pool",
    label: "Percepção", summary: "1 sucesso", outcome: "success", details: { characterId },
  });
  try {
    db = owner;
    const id = await createCharacter({
      campaignId, userId: "owner", playerName: "Jogador", name: "Cora", system: "assimilacao",
      initialSystemData: { determinationPoints: 4 },
    });
    const ref = doc(reader, "campaigns", campaignId, "characters", id);
    const balance = async () => (await getDocFromServer(ref)).get("systemData.determinationPoints");
    db = reader;
    expect(await balance()).toBe(4);
    await expect(roll("reader", id)).rejects.toMatchObject({ code: "permission-denied" });
    await expect(roll("reader", "ausente")).rejects.toMatchObject({ code: "permission-denied" });
    await expect(spendAssimilacaoRollPoints(campaignId, id, 1, 0)).rejects.toMatchObject({ code: "permission-denied" });
    expect(await balance()).toBe(4);
    await expect(roll("reader")).resolves.toBeTruthy();

    db = owner;
    await expect(roll("owner", id)).resolves.toBeTruthy();
    await spendAssimilacaoRollPoints(campaignId, id, 1, 0);
    db = gm;
    await expect(roll("gm", id)).resolves.toBeTruthy();
    await spendAssimilacaoRollPoints(campaignId, id, 1, 0);
    expect(await balance()).toBe(2);
  } finally {
    await Promise.all(clients.map(client => terminate(client)));
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
});
