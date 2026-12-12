import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";
import { normalizeEtmos, type Etmos } from "../systems/etmos";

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
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.data()?.system !== "etmos") throw Error("Orador indisponível.");
    const current = normalizeEtmos(snap.data()?.systemData);
    const next = change(current);
    const patch: Record<string, unknown> = {};
    for (const key of Object.keys(next) as (keyof Etmos)[]) {
      if (JSON.stringify(current[key]) !== JSON.stringify(next[key]))
        patch["systemData." + key] = next[key];
    }
    if (Object.keys(patch).length) tx.update(ref, { ...patch, updatedAt: serverTimestamp() });
    if (log && event) {
      markRoll(tx, log.rollerUid, event);
      tx.set(event, publicRollData(campaign, log));
    }
  });
}
