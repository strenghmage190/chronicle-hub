import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { normalizeGroupSheet, type RefugioReserveBreakdown } from "@/lib/systems/groupSheet";
import { expeditionWorkerId } from "@/lib/systems/refugeWorkers";
import { reconcileCargo, type Expedition } from "@/lib/systems/expedition";
const group = (campaign: string, sheet: string) =>
  doc(requireFirebaseDb(), "campaigns", campaign, "groupSheets", sheet);
export function watchExpeditions(
  campaign: string,
  sheet: string,
  next: (rows: Expedition[]) => void,
  fail: (e: Error) => void,
) {
  if (!getFirebaseDb()) {
    next([]);
    return () => {};
  }
  return onSnapshot(
    collection(group(campaign, sheet), "expeditions"),
    (s) => next(s.docs.map((d) => ({ ...d.data(), id: d.id }) as Expedition)),
    fail,
  );
}
export async function recordExpedition(
  campaign: string,
  sheet: string,
  uid: string,
  entry: Expedition,
  report?: { consumed: RefugioReserveBreakdown; found: RefugioReserveBreakdown; wounds: string },
) {
  const ref = group(campaign, sheet),
    trip = doc(ref, "expeditions", entry.id);
  await runTransaction(requireFirebaseDb(), async (tx) => {
    const [groupSnap, tripSnap] = await Promise.all([tx.get(ref), tx.get(trip)]);
    const data = normalizeGroupSheet(groupSnap.data(), campaign, "assimilacao", sheet);
    const saved = tripSnap.data() as Expedition | undefined;
    if (report ? saved?.status !== "away" : !!saved)
      throw Error("Esta etapa da expedição já foi registrada.");
    const reserveBreakdown = reconcileCargo(
      data.assimilacao.reserveBreakdown,
      saved?.carried ?? entry.carried,
      report,
    );
    const party = new Set((saved ?? entry).party.map(({ id }) => id).filter((id) => id.startsWith("worker:")));
    const workers = (data.assimilacao.workers ?? []).map((worker) => {
      if (!party.delete(expeditionWorkerId(worker.id))) return worker;
      if (report) return worker.expeditionId === entry.id ? { ...worker, expeditionId: null } : worker;
      if (worker.expeditionId) throw new Error(`${worker.name} já está em expedição.`);
      return { ...worker, expeditionId: entry.id };
    });
    if (!report && party.size) throw new Error("Há moradores indisponíveis nesta expedição.");
    const audit = { updatedBy: uid, updatedAt: serverTimestamp() };
    if (groupSnap.exists()) tx.update(ref, { "assimilacao.reserveBreakdown": reserveBreakdown, "assimilacao.workers": workers, ...audit });
    else tx.set(ref, { ...data, assimilacao: { ...data.assimilacao, reserveBreakdown, workers }, ...audit });
    if (report) tx.update(trip, { ...report, status: "returned", updatedAt: serverTimestamp() });
    else
      tx.set(trip, {
        title: entry.title,
        party: entry.party,
        carried: entry.carried,
        status: "away",
        updatedAt: serverTimestamp(),
      });
  });
}
