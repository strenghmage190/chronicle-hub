import { initializeApp } from "firebase/app";
import type { User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, updateDoc } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode } from "./campaigns";
import { saveGroupSheetSection } from "./groupSheet";
import { advanceRefugeCycle, refugeForecastKey, saveRefugeWorker } from "./refugeCycle";
import { upsertMapHex, normalizeMapHexDocument } from "./map";
import { paintRefugeSectors } from "./refugeMap";
import { appendExpeditionStop, recordExpedition } from "./expeditions";
import { saveExpeditionDraftAsSession } from "./diary";
import { emptyCargo } from "@/lib/systems/expedition";
import { normalizeGroupSheet, type AssimilacaoBuilding } from "@/lib/systems/groupSheet";
import { simulateRefugeCycle } from "@/lib/systems/refugeCycle";
import { expeditionWorkerId, type RefugeWorker } from "@/lib/systems/refugeWorkers";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

function client(uid: string) {
  const connection = getFirestore(initializeApp({ projectId: "demo-vampiras" }, uid));
  const endpoint = new URL("http://" + host);
  connectFirestoreEmulator(connection, endpoint.hostname, Number(endpoint.port), { mockUserToken: { sub: uid } });
  return { connection, user: { uid, displayName: uid, email: `${uid}@example.org` } as User };
}

it.skipIf(!host)("grava o ciclo, o relógio e a coleta juntos, uma vez e com permissão de Mestre", async () => {
  const master = client("cycle-master");
  const player = client("cycle-player");
  db = master.connection;
  const { id, inviteCode } = await createCampaign(master.user, { name: "Farol", system: "assimilacao" });
  const hut: AssimilacaoBuilding = { id: "hunt", name: "Posto de Caça", category: "recursos", level: 1,
    cost: 2, effect: "", built: true, hexQ: 1, hexR: 0 };
  await saveGroupSheetSection(id, master.user.uid, { "assimilacao.buildings": [hut] }, "assimilacao");
  await upsertMapHex(id, { q: 2, r: -1, name: "Pinhal", biome: "forest", danger: "safe", certainty: "confirmed",
    looted: false, resources: { animals: "available" }, notes: "", createdBy: master.user.uid }, false);

  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  const worker: RefugeWorker = { id: "gael", name: "Gael", role: "hunter", status: "healthy", buildingId: hut.id,
    npcId: null, sourceHexKey: "2_-1", expeditionId: null, skillBonus: 0 };
  const trip = { id: "night-watch", title: "Vigília externa", status: "away" as const,
    party: [{ id: expeditionWorkerId(worker.id), name: worker.name }], carried: emptyCargo() };
  await saveRefugeWorker(id, "main", player.user.uid, worker);
  await paintRefugeSectors(id, "refuge_main", ["1_0", "2_0"], { hasRoad: true });
  await paintRefugeSectors(id, "refuge_main", ["1_0"], { refugeTerrain: "grass", hasRiver: true });
  expect((await getDocFromServer(doc(db, "campaigns", id, "mapHexes", "refuge_main_1_0"))).data())
    .toMatchObject({ hasRoad: true, refugeTerrain: "grass", hasRiver: true });

  const readGroup = async () => normalizeGroupSheet((await getDocFromServer(doc(db, "campaigns", id, "groupSheets", "main"))).data(), id, "assimilacao");
  const readSector = async () => normalizeMapHexDocument(id, "2_-1", (await getDocFromServer(doc(db, "campaigns", id, "mapHexes", "2_-1"))).data()!);
  await recordExpedition(id, "main", player.user.uid, trip);
  expect((await readGroup()).assimilacao.workers?.[0].expeditionId).toBe(trip.id);
  expect(simulateRefugeCycle(await readGroup(), {}, [await readSector()]).production.animals).toBe(0);
  const beforeWater = (await readGroup()).assimilacao.reserveBreakdown.water;
  const stop = { id: "spring", title: "Nascente", consumed: emptyCargo(),
    found: { ...emptyCargo(), water: 4 }, wounds: "Gael torceu o tornozelo." };
  await Promise.all([
    appendExpeditionStop(id, "main", trip.id, stop),
    appendExpeditionStop(id, "main", trip.id, { ...stop, id: "hut", title: "Cabana", found: emptyCargo(), wounds: "" }),
  ]);
  await appendExpeditionStop(id, "main", trip.id, stop);
  const spent = { ...emptyCargo(), water: 1 };
  const report = { consumed: spent, found: emptyCargo(), wounds: "Chegou mancando." };
  const returns = await Promise.allSettled([1, 2].map(() => recordExpedition(id, "main", player.user.uid, trip, report)));
  expect(returns.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  const returned = (await getDocFromServer(doc(db, "campaigns", id, "groupSheets", "main", "expeditions", trip.id))).data();
  expect(returned?.stops).toHaveLength(2);
  expect(returned).toMatchObject({ status: "returned", consumed: spent, found: stop.found });
  expect((await readGroup()).assimilacao.workers?.[0].expeditionId).toBeNull();
  expect((await readGroup()).assimilacao.reserveBreakdown.water).toBe(beforeWater + 3);
  const draftId = "main_" + trip.id;
  await expect(getDocFromServer(doc(db, "campaigns", id, "expeditionDrafts", draftId)))
    .rejects.toMatchObject({ code: "permission-denied" });
  db = master.connection;
  const draftRef = doc(db, "campaigns", id, "expeditionDrafts", draftId);
  const draft = (await getDocFromServer(draftRef)).data()!;
  expect(draft.summary).toContain("Nascente");
  expect(draft.summary).toContain("Gael torceu o tornozelo.");
  expect(draft.summary).toContain("Chegou mancando.");
  const sessionId = await saveExpeditionDraftAsSession(id, draftId, {
    sessionNumber: 1, title: draft.title, summary: draft.summary, realDate: "", inGameDate: "", activeQuests: [], isPublished: false,
  });
  expect((await getDocFromServer(draftRef)).exists()).toBe(false);
  expect((await getDocFromServer(doc(db, "campaigns", id, "sessions", sessionId))).get("isPublished")).toBe(false);
  db = player.connection;
  await expect(getDocFromServer(doc(db, "campaigns", id, "sessions", sessionId))).rejects.toMatchObject({ code: "permission-denied" });
  const forecast = refugeForecastKey(simulateRefugeCycle(await readGroup(), {}, [await readSector()]));
  await expect(advanceRefugeCycle(id, "main", player.user.uid, 1, forecast, {}, false)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(updateDoc(doc(db, "campaigns", id, "groupSheets", "main"), { "assimilacao.refugeDay": 9 })).rejects.toMatchObject({ code: "permission-denied" });
  expect((await readSector()).resources.animals).toBe("available");

  db = master.connection;
  const attempts = await Promise.allSettled([1, 2].map(() => advanceRefugeCycle(id, "main", master.user.uid, 1, forecast, {}, true)));
  expect(attempts.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  expect((await readGroup()).assimilacao.refugeDay).toBe(1);
  expect((await readSector()).resources.animals).toBe("scarce");
  expect((await getDocFromServer(doc(db, "campaigns", id, "liveState", "worldClock"))).get("day")).toBe(2);
  expect((await getDocFromServer(doc(db, "campaigns", id, "groupSheets", "main", "refugeCycles", "1"))).get("report"))
    .toContain("Pinhal: caça escassa.");

  db = player.connection;
  await paintRefugeSectors(id, "refuge_main", ["-1_0", "1_0", "0_0"], { refugeTerrain: "woods" });
  for (const key of ["-1_0", "1_0"]) {
    expect((await getDocFromServer(doc(db, "campaigns", id, "mapHexes", `refuge_main_${key}`))).get("refugeTerrain")).toBe("woods");
  }
  expect((await getDocFromServer(doc(db, "campaigns", id, "mapHexes", "refuge_main_1_0"))).data())
    .toMatchObject({ hasRoad: true, hasRiver: true });
  expect((await getDocFromServer(doc(db, "campaigns", id, "mapHexes", "refuge_main_0_0"))).exists()).toBe(false);
}, 30000);
