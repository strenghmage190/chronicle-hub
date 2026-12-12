import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp } from "firebase/firestore";
import { buildMapHexUpdateData, normalizeMapHexDocument } from "./map";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { normalizeWorldClock } from "./live";
import { refugeSectorRef } from "./refugeMap";
import { refugeMapId, normalizeRefugeSector } from "@/lib/map/refugeMap";
import {
  generateRefugeHexCoords, normalizeGroupSheet, REFUGIO_RESERVE_TYPE_META, refugeEffectiveRadius,
} from "@/lib/systems/groupSheet";
import {
  normalizeRefugeWorkers, REFUGE_WORKER_LIMIT, type RefugeWorker,
} from "@/lib/systems/refugeWorkers";
import {
  canGatherInHex, refugeActivity, simulateRefugeCycle, type RefugeCycleOverrides,
} from "@/lib/systems/refugeCycle";
import type { CampaignWorldClock } from "@/lib/v5/types";

interface RefugeCycleLog {
  day: number;
  report: string;
}

export function subscribeRefugeCycleLog(
  campaignId: string, sheetId: string, onData: (logs: RefugeCycleLog[]) => void, onError: (err: Error) => void,
) {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }
  const logs = collection(db, "campaigns", campaignId, "groupSheets", sheetId, "refugeCycles");
  return onSnapshot(query(logs, orderBy("day", "desc"), limit(30)), (snapshot) =>
    onData(snapshot.docs.map((row) => ({ day: row.get("day"), report: row.get("report") }))), onError);
}

export async function saveRefugeWorker(campaignId: string, sheetId: string, uid: string, worker: RefugeWorker) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "groupSheets", sheetId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const sheet = normalizeGroupSheet(snap.data(), campaignId, "assimilacao", sheetId);
    const { workers = [], buildings, residentNpcIds } = sheet.assimilacao;
    const current = workers.find((item) => item.id === worker.id);
    if (current?.expeditionId) throw new Error("O morador ainda está em expedição.");
    const [next] = normalizeRefugeWorkers([{ ...worker, expeditionId: null }]);
    if (!next) throw new Error("Informe o nome do morador.");
    if (!current && workers.length >= REFUGE_WORKER_LIMIT) throw new Error("Limite de moradores atingido.");
    if (next.npcId && (!residentNpcIds.includes(next.npcId) || workers.some((item) => item.id !== next.id && item.npcId === next.npcId))) {
      throw new Error("Este NPC precisa estar vinculado à ficha como morador e disponível para cadastro.");
    }
    const building = buildings.find((item) => item.id === next.buildingId);
    if (next.buildingId && (!building || building.hexQ == null || building.hexR == null)) {
      throw new Error("Posicione a construção antes de alocar um morador.");
    }
    if (next.sourceHexKey) {
      const activity = building && refugeActivity(building)?.key;
      const resource = next.role === "hunter" && activity === "hunt" ? "animals"
        : next.role === "gatherer" && activity === "wood" ? "wood" : null;
      const source = await tx.get(doc(db, "campaigns", campaignId, "mapHexes", next.sourceHexKey));
      if (!resource || !source.exists() || source.get("mapId") !== "player_map" ||
        !canGatherInHex(normalizeMapHexDocument(campaignId, source.id, source.data()), resource)) {
        throw new Error("Selecione um setor explorado com recursos disponíveis.");
      }
    }

    const updated = current ? workers.map((item) => item.id === next.id ? next : item) : [...workers, next];
    const audit = { updatedBy: uid, updatedAt: serverTimestamp() };
    if (snap.exists()) tx.update(ref, { "assimilacao.workers": updated, ...audit });
    else tx.set(ref, { ...sheet, assimilacao: { ...sheet.assimilacao, workers: updated }, ...audit });
  });
}

export async function removeRefugeWorker(campaignId: string, sheetId: string, uid: string, workerId: string) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "groupSheets", sheetId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const sheet = normalizeGroupSheet(snap.data(), campaignId, "assimilacao", sheetId);
    const workers = sheet.assimilacao.workers ?? [];
    const target = workers.find((item) => item.id === workerId);
    if (!target) return;
    if (target.expeditionId) throw new Error("O morador ainda está em expedição.");
    tx.update(ref, {
      "assimilacao.workers": workers.filter((item) => item.id !== workerId),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  });
}

export function refugeForecastKey(result: ReturnType<typeof simulateRefugeCycle>) {
  return JSON.stringify([
    result.production, result.consumed, result.adjustments, result.reserves,
    result.reportLines, result.projects, [...result.depleted],
  ]);
}

export async function advanceRefugeCycle(
  campaignId: string, sheetId: string, uid: string,
  expectedDay: number | null, expectedForecast: string | null, overrides: RefugeCycleOverrides, advanceClock: boolean,
) {
  const db = requireFirebaseDb();
  const base = ["campaigns", campaignId] as const;
  const ref = doc(db, ...base, "groupSheets", sheetId);
  const clockRef = doc(db, ...base, "liveState", "worldClock");
  return runTransaction(db, async (tx) => {
    const groupSnap = await tx.get(ref);
    const sheet = normalizeGroupSheet(groupSnap.data(), campaignId, "assimilacao", sheetId);
    const day = (sheet.assimilacao.refugeDay ?? 0) + 1;
    if ((expectedDay != null && day !== expectedDay) || day > 9999) throw new Error("O ciclo mudou. Revise o balanço atualizado.");
    const { workers = [] } = sheet.assimilacao;
    const mapId = refugeMapId(sheetId);
    const externalKeys = [...new Set(workers.flatMap((worker) => worker.sourceHexKey ? [worker.sourceHexKey] : []))];
    const coordinates = generateRefugeHexCoords(refugeEffectiveRadius(sheet.assimilacao));
    const externalRefs = externalKeys.map((key) => doc(db, ...base, "mapHexes", key));
    const [interior, outside, clock] = await Promise.all([
      Promise.all(coordinates.filter(({ key }) => key !== "0_0")
        .map(({ key }) => tx.get(refugeSectorRef(campaignId, mapId, key)).then((snap) => [key, normalizeRefugeSector(snap.data())] as const))),
      Promise.all(externalRefs.map((sector) => tx.get(sector))),
      advanceClock ? tx.get(clockRef) : undefined,
    ]);
    const macroHexes = outside.flatMap((snap) => snap.exists() && snap.get("mapId") === "player_map"
      ? [normalizeMapHexDocument(campaignId, snap.id, snap.data())] : []);
    const result = simulateRefugeCycle(sheet, Object.fromEntries(interior), macroHexes, overrides);
    if (expectedForecast != null && refugeForecastKey(result) !== expectedForecast) throw new Error("O balanço mudou. Revise a prévia antes de avançar.");
    const { next } = result;
    const changes = {
      refugeDay: day, workers: next.workers, stats: next.stats, morale: next.morale,
      reserveBreakdown: next.reserveBreakdown, buildings: next.buildings,
      projects: next.projects, infrastructure: next.infrastructure,
    };
    const audit = { updatedBy: uid, updatedAt: serverTimestamp() };
    if (groupSnap.exists()) {
      tx.update(ref, { ...Object.fromEntries(Object.entries(changes).map(([key, value]) => [`assimilacao.${key}`, value])), ...audit });
    } else {
      tx.set(ref, { ...sheet, assimilacao: { ...sheet.assimilacao, ...changes }, ...audit });
    }
    for (const [key, resources] of result.depleted) {
      const hex = macroHexes.find((item) => item.id === key);
      if (hex) tx.update(doc(db, ...base, "mapHexes", hex.id), buildMapHexUpdateData({ resources: { ...hex.resources, ...resources } }));
    }
    if (clock) {
      const current = normalizeWorldClock(clock.data() as Partial<CampaignWorldClock> | undefined);
      if (current.day >= 9999) throw new Error("O Relógio In-Game chegou ao limite de dias.");
      tx.set(clockRef, { ...current, day: current.day + 1, updatedAt: serverTimestamp() });
    }

    const lines = REFUGIO_RESERVE_TYPE_META.map(({ key, label }) =>
      `${label} +${result.production[key]} / −${result.consumed[key]}${result.adjustments[key] ? ` / ajuste ${result.adjustments[key]}` : ""} → ${result.reserves[key]}`);
    tx.set(doc(ref, "refugeCycles", String(day)), {
      day, report: [...lines, ...result.reportLines].join("\n").slice(0, 18000), updatedAt: serverTimestamp(), updatedBy: uid,
    });
    return day;
  });
}

export async function advanceCampaignRefugesOnNewDay(campaignId: string, uid: string): Promise<number> {
  const db = requireFirebaseDb();
  const snap = await getDocs(collection(db, "campaigns", campaignId, "groupSheets"));
  const ids = snap.docs
    .filter((row) => Boolean(row.data()?.assimilacao))
    .map((row) => row.id);
  const targets = ids.length > 0 ? ids : ["main"];
  let advanced = 0;
  for (const sheetId of targets) {
    try {
      await advanceRefugeCycle(campaignId, sheetId, uid, null, null, {}, false);
      advanced++;
    } catch {
      // Skip refuges that hit day limit or cannot advance independently.
    }
  }
  return advanced;
}
