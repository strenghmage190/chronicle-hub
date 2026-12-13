import { deleteApp, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, terminate, type Firestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { rollAssimilacaoPool } from "@/lib/dice/engine";
import { confirmAssimilation } from "./confirmAssimilation";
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
      initialSystemData: { determinationPoints: 4, ocupacao: "Guia" },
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

    const pending = {
      kind: "assimilacao" as const, label: "Empenho", owner: "Cora", id: safeUuid(),
      res: rollAssimilacaoPool({ d6Count: 3, keepCount: 2, rng: () => 0.2 }),
      confirmed: false, keepAll: false, secret: false, sheetId: id,
    };
    db = reader;
    await expect(confirmAssimilation(campaignId, "reader", pending, [0, 1])).rejects.toMatchObject({ code: "permission-denied" });
    db = owner;
    await expect(confirmAssimilation(campaignId, "owner", { ...pending, secret: true }, [0, 1])).rejects.toMatchObject({ code: "permission-denied" });
    expect(await balance()).toBe(2);
    await new Promise(resolve => setTimeout(resolve, 300));
    const confirm = () => confirmAssimilation(campaignId, "owner", pending, [0, 1]);
    const results = await Promise.all([confirm(), confirm()]);
    expect(results.map(r => r.logId)).toEqual([pending.id, pending.id]);
    await expect(confirmAssimilation(campaignId, "owner", pending, [2])).rejects.toThrow("outra seleção");
    expect(await balance()).toBe(1);
    const occupation = { ...pending, id: safeUuid(), origin: "ocupacao" as const };
    await new Promise(resolve => setTimeout(resolve, 350));
    await confirmAssimilation(campaignId, "owner", occupation, [0,1]);
    expect((await getDocFromServer(ref)).get("systemData.ocupacaoUsada")).toBe(true);
    expect(await balance()).toBe(1);
    await expect(confirmAssimilation(campaignId,"owner",{...occupation,id:safeUuid()},[0,1])).rejects.toThrow("Origem indisponível");
    const expensive = { ...pending, id: safeUuid(), res: { ...pending.res, keepCount: 3 } };
    await expect(confirmAssimilation(campaignId, "owner", expensive, [0])).rejects.toThrow("Pontos insuficientes");
    expect((await getDocFromServer(doc(owner, "campaigns", campaignId, "diceLogs", expensive.id))).exists()).toBe(false);
    db = gm;
    const test = { ...pending, id: safeUuid(), isAssimilationTest: true, secret: true, keepAll: true,
      res: rollAssimilacaoPool({ d6Count: 2, keepAll: true, rng: () => 0.85 }) };
    const submit = () => confirmAssimilation(campaignId, "gm", test, [0,1]);
    await expect(confirmAssimilation(campaignId, "gm", test, [0])).rejects.toThrow("Seleção inválida");
    const outcome = await submit();
    expect(outcome.testOutcome).toBeDefined();
    const draws = async () => (await getDocFromServer(ref)).get("systemData.pendingAssimilationDraws");
    const initialDraws = await draws();
    await submit();
    expect(await draws()).toEqual(initialDraws);
    expect(await balance()).toBe(1);
    await expect(getDocFromServer(doc(owner, "campaigns", campaignId, "secretDiceLogs", test.id))).rejects.toMatchObject({ code: "permission-denied" });
  } finally {
    await Promise.all(clients.map(client => terminate(client)));
    await Promise.all(clients.map(client => deleteApp(client.app)));
  }
});
