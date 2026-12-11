import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { hexKey } from "@/lib/map/hexGrid";
import { REFUGE_TERRAINS, type RefugeTerrain } from "@/lib/map/refugeMap";
import { getFirebaseDb, requireFirebaseDb } from "./config";

export function subscribeRefugeTerrain(
  campaignId: string,
  mapId: string,
  onData: (terrain: Record<string, RefugeTerrain>) => void,
  onError: (error: Error) => void
) {
  const db = getFirebaseDb();
  if (!db) {
    onData({});
    return () => {};
  }
  const hexes = collection(db, "campaigns", campaignId, "mapHexes");
  return onSnapshot(query(hexes, where("mapId", "==", mapId)), (snapshot) => {
    const terrain: Record<string, RefugeTerrain> = {};
    for (const sector of snapshot.docs) {
      const { q, r, refugeTerrain } = sector.data();
      if (typeof refugeTerrain === "string" && Object.hasOwn(REFUGE_TERRAINS, refugeTerrain)) {
        terrain[hexKey(q, r)] = refugeTerrain as RefugeTerrain;
      }
    }
    onData(terrain);
  }, onError);
}

export function saveRefugeTerrain(
  campaignId: string,
  mapId: string,
  q: number,
  r: number,
  refugeTerrain: RefugeTerrain
) {
  const sector = doc(requireFirebaseDb(), "campaigns", campaignId, "mapHexes", `${mapId}_${hexKey(q, r)}`);
  return setDoc(sector, { campaignId, mapId, q, r, refugeTerrain, updatedAt: serverTimestamp() });
}
