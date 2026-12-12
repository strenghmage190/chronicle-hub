import { pair, type Effect } from "../systems/etmosScene";
import type { Transaction, DocumentReference } from "firebase/firestore";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";
import { isSceneField, normalizeEtmos, type Etmos } from "../systems/etmos";

type Log = Parameters<typeof publicRollData>[1];
// Sorteios são feitos antes da transação. Uma repetição do Firestore só recalcula o saldo.
export async function commitEtmos(
  campaign: string,
  id: string,
  change: (d: Etmos) => Etmos,
  log?: Log,
  secret = false,
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaign, "characters", id);
  const event = log
    ? doc(collection(db, "campaigns", campaign, secret ? "secretDiceLogs" : "diceLogs"))
    : null;
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.data()?.system !== "etmos") throw Error("Orador indisponível.");
    const current = normalizeEtmos(snap.data()?.systemData);
    const next = change(current);
    patchEtmos(tx, ref, current, next);
    if (log && event) {
      markRoll(tx, log.rollerUid, event);
      tx.set(event, publicRollData(campaign, log));
    }
    return { current, next };
  });
}

function patchEtmos(tx: Transaction, ref: DocumentReference, current: Etmos, next: Etmos) {
  const patch: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof Etmos)[]) {
    if (JSON.stringify(current[key]) !== JSON.stringify(next[key]))
      patch[(isSceneField(key) ? "systemData.scene." : "systemData.") + key] = next[key];
  }
  if (Object.keys(patch).length) tx.update(ref, { ...patch, updatedAt: serverTimestamp() });
}
// Exclusivo do Escudo. Os dois documentos continuam sob as permissões normais da campanha.
export async function applyEtmosPair(
  campaign: string,
  actorId: string,
  targetId: string,
  effect: Effect,
  amount: number,
  expected: [Etmos, Etmos],
) {
  if (actorId === targetId || [campaign, actorId, targetId].some((s) => !s || s.includes("/")))
    throw Error("Escolha duas fichas da mesma mesa.");
  const db = requireFirebaseDb();
  const room = doc(db, "campaigns", campaign);
  const refs = [actorId, targetId].map((id) => doc(room, "characters", id));
  await runTransaction(db, async (tx) => {
    const [settings, a, b] = await Promise.all([tx.get(room), tx.get(refs[0]), tx.get(refs[1])]);
    if ([settings, a, b].some((s) => s.get("system") !== "etmos")) throw Error("Confira as fichas de Etmos.");
    if (effect === "Golpe do familiar" && !settings.get("etmosFamiliar"))
      throw Error("Familiares desativados.");
    const current = [a, b].map((s) => normalizeEtmos(s.get("systemData")));
    if (JSON.stringify(current) !== JSON.stringify(expected))
      throw Error("As fichas mudaram. Confira a prévia novamente.");
    const result = pair(current[0], current[1], effect, amount, targetId, !!settings.get("etmosProezas"));
    patchEtmos(tx, refs[0], current[0], result.actor);
    patchEtmos(tx, refs[1], current[1], result.target);
  });
}

// As concessões coletivas permanecem atômicas, inclusive em uma nova tentativa.
export async function commitClass(campaign: string, ids: string[], edit: (data: Etmos)=>Etmos) {
  const db = requireFirebaseDb();
  const refs = Array.from(new Set(ids), (id) => doc(db, "campaigns", campaign, "characters", id));
  return runTransaction(db, async (tx) => {
    const snapshots = await Promise.all(refs.map((ref) => tx.get(ref)));
    const result=new Map<string,Etmos>()
    for (const snap of snapshots) {
      if (snap.data()?.system !== "etmos") throw Error("Confira a turma antes de continuar.");
      const d = normalizeEtmos(snap.data()?.systemData);
      const next=edit(d)
      patchEtmos(tx, snap.ref, d, next);
      result.set(snap.id,next)
    }
    return result
  });
}
