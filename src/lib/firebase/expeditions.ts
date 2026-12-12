import { collection, doc, getDocFromServer, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { normalizeGroupSheet } from "@/lib/systems/groupSheet";
import { expeditionWorkerId } from "@/lib/systems/refugeWorkers";
import { expeditionSummary, MAX_EXPEDITION_STOPS, reconcileCargo, tallyExpedition, type Expedition, type ExpeditionReport, type ExpeditionStop } from "@/lib/systems/expedition";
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
export async function appendExpeditionStop(campaign: string, sheet: string, tripId: string, stop: ExpeditionStop) {
  const trip = doc(group(campaign, sheet), "expeditions", tripId);
  const clean = { ...stop, title: stop.title.trim(), wounds: stop.wounds.trim() };
  if (!clean.title || clean.title.length > 120 || clean.wounds.length > 500) {
    throw new Error("Informe o local e use até 500 caracteres para ferimentos e ocorrências.");
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    let previousCount = 0;
    try {
      await runTransaction(trip.firestore, async (tx) => {
        const saved = (await tx.get(trip)).data() as Expedition | undefined;
        if (saved?.status !== "away") throw new Error("A expedição já retornou.");
        const stops = saved.stops ?? [];
        previousCount = stops.length;
        if (stops.some(({ id }) => id === clean.id)) return;
        if (stops.length >= MAX_EXPEDITION_STOPS) throw new Error("A expedição atingiu o limite de paradas.");
        const updated = [...stops, clean];
        tallyExpedition({ ...saved, stops: updated });
        tx.update(trip, { stops: updated, updatedAt: serverTimestamp() });
      });
      return;
    } catch (error) {
      if (typeof error !== "object" || !error || !("code" in error) || error.code !== "permission-denied") throw error;
      // Firestore can evaluate append-only rules against a newer log before retrying the transaction.
      const latest = (await getDocFromServer(trip)).data() as Expedition | undefined;
      if (latest?.stops?.some(({ id }) => id === clean.id)) return;
      if (latest?.status !== "away" || (latest.stops?.length ?? 0) <= previousCount || attempt === 4) throw error;
    }
  }
}

export async function recordExpedition(
  campaign: string,
  sheet: string,
  uid: string,
  entry: Expedition,
  report?: ExpeditionReport,
) {
  const ref = group(campaign, sheet),
    trip = doc(ref, "expeditions", entry.id);
  await runTransaction(requireFirebaseDb(), async (tx) => {
    const [groupSnap, tripSnap] = await Promise.all([tx.get(ref), tx.get(trip)]);
    const data = normalizeGroupSheet(groupSnap.data(), campaign, "assimilacao", sheet);
    const saved = tripSnap.data() as Expedition | undefined;
    if (report ? saved?.status !== "away" : !!saved)
      throw Error("Esta etapa da expedição já foi registrada.");
    const total = report && saved ? tallyExpedition(saved, report) : undefined;
    const reserveBreakdown = reconcileCargo(
      data.assimilacao.reserveBreakdown,
      saved?.carried ?? entry.carried,
      total,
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
    if (report && saved && total) {
      tx.update(trip, {
        consumed: total.consumed, found: total.found, wounds: report.wounds.trim(),
        status: "returned", updatedAt: serverTimestamp(),
      });
      const draft = doc(ref.firestore, "campaigns", campaign, "expeditionDrafts", `${sheet}_${entry.id}`);
      tx.set(draft, {
        sheetId: sheet,
        tripId: entry.id,
        title: `Expedição · ${saved.title}`.slice(0, 160),
        summary: expeditionSummary(saved, report, total).slice(0, 20000),
        createdAt: serverTimestamp(),
      });
    } else
      tx.set(trip, {
        title: entry.title,
        party: entry.party,
        carried: entry.carried,
        status: "away",
        updatedAt: serverTimestamp(),
      });
  });
}
