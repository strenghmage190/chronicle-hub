import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import { publicRollData, markRoll } from "./dice";
import type { Gamma, Result } from "@/components/character/gamma";

export async function saveGamma(
  cid: string,
  id: string,
  uid: string,
  name: string,
  g: Gamma,
  fields: Record<string, unknown>,
  pv: number,
  pd: number,
  result?: Result,
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", cid, "characters", id);
  const log = doc(collection(db, "campaigns", cid, "diceLogs"));
  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    const data = snapshot.data()?.systemData;
    const current = data?.ordemDossiers?.vigilia;
    if (
      !snapshot.exists() ||
      (data?.ordemEdition && data.ordemEdition !== "vigilia") ||
      (current?.gamma?.rev ?? 0) !== g.rev - 1 ||
      (current?.meters?.pv ?? pv) !== pv ||
      (current?.meters?.pd ?? pd) !== pd
    )
      throw Error("Ficha alterada. Confira o saldo.");
    const prefix = "systemData.ordemDossiers.vigilia.";
    tx.update(ref, {
      ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [prefix + k, v])),
      [prefix + "gamma"]: g,
      updatedAt: serverTimestamp(),
    });
    if (!result) return;
    const r = result;
    const formula = r.faces.map((f) => "d" + f).join(" + ") + " (" + r.attr + ")";
    markRoll(tx, uid, log);
    tx.set(
      log,
      publicRollData(cid, {
        rollerUid: uid,
        rollerName: name,
        system: "ordem_paranormal",
        rollType: "ordem_check",
        label: r.name,
        summary:
          formula +
          " → " +
          r.rolls.join(", ") +
          " = " +
          r.total +
          " · DT " +
          r.dt +
          " · " +
          r.outcome +
          (r.attack ? " · Dano " + r.potential : ""),
        outcome: r.outcome.startsWith("Falha")
          ? "failure"
          : r.outcome.endsWith("crítico")
            ? "critical"
            : "success",
        details: {
          characterId: id,
          edition: "vigilia",
          dice: r.rolls,
          formula,
          total: r.total,
          difficulty: r.dt,
          raw: r.raw,
          fear: r.fear,
          discard: r.discard,
          modifier: r.modifier,
          cost: r.cost,
        },
      }),
    );
  });
}
