import { deleteApp, initializeApp } from "firebase/app";
import {
  connectFirestoreEmulator, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, terminate, updateDoc,
  type Firestore,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { safeUuid } from "@/lib/utils";
import { applyAssimilationRollPressure, setAssimilationAdaptationsSpent } from "./assimilationRollSymbols";
import { createCharacter } from "./characters";
import { logDiceRoll, logSecretDiceRoll } from "./dice";

let db: Firestore;
vi.mock("./config", () => ({ getFirebaseDb: () => db, requireFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("persiste gastos de símbolos, limita o total e protege as ações do Mestre", async () => {
  const projectId = "demo-vampiras-qa";
  const campaignId = safeUuid();
  const root = `http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${campaignId}`;
  const seeded = await fetch(root, {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: {
        system: { stringValue: "assimilacao" },
        storytellerId: { stringValue: "gm" },
        memberIds: { arrayValue: { values: [{ stringValue: "gm" }, { stringValue: "player" }] } },
      },
    }),
  });
  expect(seeded.ok).toBe(true);

  const apps = ["gm", "player"].map((uid) => initializeApp({ projectId }, uid + campaignId));
  const clients = apps.map((app, index) => {
    const client = getFirestore(app);
    const url = new URL("http://" + host);
    connectFirestoreEmulator(client, url.hostname, Number(url.port), {
      mockUserToken: { sub: index === 0 ? "gm" : "player" },
    });
    return client;
  });
  const [gm, player] = clients;
  const baseRoll = {
    system: "assimilacao",
    rollType: "assimilacao_pool",
    label: "Sobrevivência",
    summary: "2 adaptações · 5 pressões",
    outcome: "pressure",
  } as const;

  try {
    db = player;
    const characterId = await createCharacter({
      campaignId, userId: "player", name: "Infectado", playerName: "Jogador", system: "assimilacao",
    });
    const sheet = doc(player, "campaigns", campaignId, "characters", characterId);
    await updateDoc(sheet, {
      "systemData.equipment": [{ id: "faca", name: "Faca", quality: "Intacto", notes: "da oficina" }],
      updatedAt: serverTimestamp(),
    });
    const id = await logDiceRoll(campaignId, {
      ...baseRoll, rollerUid: "player", rollerName: "Jogador",
      details: { symbolsSpendable: true, adaptacao: 2, pressao: 5, characterId },
    });
    const readRoll = () => getDocFromServer(doc(player, "campaigns", campaignId, "diceLogs", id));
    const playerRoll = doc(player, "campaigns", campaignId, "diceLogs", id);

    await setAssimilationAdaptationsSpent(campaignId, { id }, 1);
    await setAssimilationAdaptationsSpent(campaignId, { id }, 2);
    await expect(updateDoc(playerRoll, { adaptationsSpent: 3 })).rejects.toMatchObject({ code: "permission-denied" });
    await expect(updateDoc(playerRoll, { adaptationsSpent: 1, summary: "alterado" }))
      .rejects.toMatchObject({ code: "permission-denied" });
    await setAssimilationAdaptationsSpent(campaignId, { id }, 1);
    await expect(applyAssimilationRollPressure(campaignId, { id }, 0, { kind: "complication" }))
      .rejects.toMatchObject({ code: "permission-denied" });

    db = gm;
    await expect(setAssimilationAdaptationsSpent(campaignId, { id }, 2))
      .rejects.toMatchObject({ code: "permission-denied" });
    const bank = doc(gm, "campaigns", campaignId, "liveState", "collapsePressure");
    await setDoc(bank, { value: 8, updatedAt: serverTimestamp() });
    const attempts = await Promise.allSettled([
      applyAssimilationRollPressure(campaignId, { id }, 0, { kind: "collapse" }),
      applyAssimilationRollPressure(campaignId, { id }, 0, { kind: "collapse" }),
    ]);
    expect(attempts.map((attempt) => attempt.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect((await getDocFromServer(bank)).get("value")).toBe(9);
    await setDoc(bank, { value: 10, updatedAt: serverTimestamp() });
    await expect(applyAssimilationRollPressure(campaignId, { id }, 1, { kind: "collapse" }))
      .rejects.toThrow("Banco de Pressão cheio");

    const clocks = doc(gm, "campaigns", campaignId, "liveState", "assimilationClocks");
    const open = { id: "aberto", title: "Sair da mata", successes: 1, target: 4, pressures: 0 };
    const closed = { ...open, id: "fechado", successes: 4 };
    await setDoc(clocks, { items: [closed, open], updatedAt: serverTimestamp() });
    await expect(applyAssimilationRollPressure(campaignId, { id }, 1, { kind: "clock", clockId: "fechado" }))
      .rejects.toThrow("não está mais aberto");
    await applyAssimilationRollPressure(campaignId, { id }, 1, { kind: "clock", clockId: "aberto" });
    expect((await getDocFromServer(clocks)).get("items")).toEqual([closed, { ...open, pressures: 1 }]);

    await applyAssimilationRollPressure(campaignId, { id }, 2, { kind: "wear", itemId: "faca" });
    expect((await getDocFromServer(sheet)).get("systemData.equipment"))
      .toEqual([{ id: "faca", name: "Faca", quality: "Desgastado", notes: "da oficina" }]);

    const eventId = await applyAssimilationRollPressure(campaignId, { id }, 3, {
      kind: "event", uid: "gm", card: { code: "A♥", title: "Incêndio inesperado", category: "Fenômenos naturais" },
    });
    const event = doc(gm, "campaigns", campaignId, "secretDiceLogs", eventId!);
    expect((await getDocFromServer(event)).data()).toMatchObject({
      rollType: "assim_event", label: "Incêndio inesperado", details: { sourceRollId: id },
    });
    await expect(getDocFromServer(doc(player, event.path))).rejects.toMatchObject({ code: "permission-denied" });
    await applyAssimilationRollPressure(campaignId, { id }, 4, { kind: "complication" });
    await expect(applyAssimilationRollPressure(campaignId, { id }, 5, { kind: "complication" }))
      .rejects.toThrow("Pressão disponível mudou");
    expect((await readRoll()).data()).toMatchObject({
      adaptationsSpent: 1,
      pressureUses: ["collapse", "clock", "wear", "event", "complication"],
      summary: baseRoll.summary,
    });

    // Wait for the existing per-roller write cooldown after logging the event.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const secretId = await logSecretDiceRoll(campaignId, {
      ...baseRoll, rollerUid: "gm", rollerName: "Mestre",
      details: { symbolsSpendable: true, adaptacao: 1, pressao: 1 },
    });
    const secret = { id: secretId, isSecret: true };
    await setAssimilationAdaptationsSpent(campaignId, secret, 1);
    await applyAssimilationRollPressure(campaignId, secret, 0, { kind: "complication" });
    await expect(getDocFromServer(doc(player, "campaigns", campaignId, "secretDiceLogs", secretId)))
      .rejects.toMatchObject({ code: "permission-denied" });

    db = player;
    const rep = await logDiceRoll(campaignId, {
      ...baseRoll, rollerUid: "player", rollerName: "Jogador",
      details: { symbolsSpendable: false, adaptacao: 1, pressao: 1 },
    });
    await expect(updateDoc(doc(player, "campaigns", campaignId, "diceLogs", rep), { adaptationsSpent: 1 }))
      .rejects.toMatchObject({ code: "permission-denied" });
  } finally {
    await Promise.all(clients.map(terminate));
    await Promise.all(apps.map(deleteApp));
  }
}, 30000);
