import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { hexKey, parseHexKey } from "@/lib/map/hexGrid";
import { normalizeRefugeSector, type RefugeSector, type RefugeSectors, type RefugeTerrain } from "@/lib/map/refugeMap";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export function refugeSectorRef(campaignId: string, mapId: string, key: string) {
  return doc(requireFirebaseDb(), "campaigns", campaignId, "mapHexes", `${mapId}_${key}`);
}

export function subscribeRefugeSectors(
  campaignId: string,
  mapId: string,
  onData: (sectors: RefugeSectors) => void,
  onError: (error: Error) => void
) {
  const db = getFirebaseDb();
  if (!db) {
    onData({});
    return () => {};
  }
  const hexes = collection(db, "campaigns", campaignId, "mapHexes");
  return onSnapshot(query(hexes, where("mapId", "==", mapId)), (snapshot) => {
    const sectors: RefugeSectors = {};
    for (const sector of snapshot.docs) {
      const { q, r } = sector.data();
      sectors[hexKey(q, r)] = normalizeRefugeSector(sector.data());
    }
    onData(sectors);
  }, onError);
}

export function paintRefugeSectors(campaignId: string, mapId: string, keys: string[], patch: Partial<RefugeSector>) {
  const cells = [...new Set(keys)].filter((key) => key !== "0_0");
  const refs = cells.map((key) => refugeSectorRef(campaignId, mapId, key));
  // Terrain is sufficient to create a sector. Merge it directly so listeners can
  // show the local stroke immediately and concurrent road/river edits survive.
  if (patch.refugeTerrain) {
    const batch = writeBatch(requireFirebaseDb());
    cells.forEach((key, index) => {
      const coords = parseHexKey(key);
      if (!coords) throw new Error("Setor inválido.");
      batch.set(refs[index], { campaignId, mapId, ...coords, ...patch, updatedAt: serverTimestamp() }, { merge: true });
    });
    return batch.commit();
  }

  return runTransaction(requireFirebaseDb(), async (tx) => {
    const snapshots = await Promise.all(refs.map((ref) => tx.get(ref)));
    for (const [index, key] of cells.entries()) {
      const coords = parseHexKey(key);
      if (!coords) throw new Error("Setor inválido.");
      const current = normalizeRefugeSector(snapshots[index].data());
      tx.set(refs[index], { campaignId, mapId, ...coords, ...current, ...patch, updatedAt: serverTimestamp() });
    }
  });
}

export function saveRefugeTerrain(campaignId: string, mapId: string, q: number, r: number, refugeTerrain: RefugeTerrain) {
  return paintRefugeSectors(campaignId, mapId, [hexKey(q, r)], { refugeTerrain });
}
