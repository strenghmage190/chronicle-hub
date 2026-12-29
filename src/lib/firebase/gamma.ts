import { nextScene } from "@/components/devkit/ordemEffects";
import { advance, initial, type Phase } from "@/components/character/gamma";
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
  peer?: { id: string; rev: number },
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", cid, "characters", id);
  const log = doc(collection(db, "campaigns", cid, "diceLogs"));
  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    const data = snapshot.data()?.systemData;
    if (peer) {
      const other = await tx.get(doc(db, "campaigns", cid, "characters", peer.id));
      const target = other.data();
      if (
        snapshot.data()?.isPrivate ||
        target?.isPrivate ||
        target?.systemData?.ordemEdition !== "vigilia" ||
        (target.systemData.ordemDossiers?.vigilia?.gamma?.rev ?? 0) !== peer.rev
      )
        throw Error("Reação expirada.");
    }
    const current = data?.ordemDossiers?.vigilia;
    if (
      !snapshot.exists() ||
      data?.ordemEdition !== "vigilia" ||
      (current?.gamma?.rev ?? 0) !== g.rev - 1 ||
      (current?.meters?.pv ?? pv) !== pv ||
      (current?.meters?.pd ?? pd) !== pd
    )
      throw Error("Ficha alterada. Confira o saldo.");
    const prefix = "systemData.ordemDossiers.vigilia.";
    tx.update(ref, {
      ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [prefix + k, v])),
      [prefix + "gamma"]: {...g,access:Object.fromEntries(g.bonds.flatMap((b,i)=>b.uid&&b.degree===3?[[b.uid,i]]:[]))},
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
          fearDie:r.fearDie??0, fearBonus:r.fearBonus??0, criticalDie:r.criticalDie??0,
          discard: r.discard,
          modifier: r.modifier,
          cost: r.cost,
          sources: r.sources ?? [],
          damage: r.potential,
          consequence:r.consequence??"",
          high: r.high,
          low: r.low,
        },
      }),
    );
  });
}

export async function advanceGammaGroup(cid: string, agents: { id: string; rev: number }[], phase: Phase) {
  const db = requireFirebaseDb();
  await runTransaction(db, async (tx) => {
    const rows = await Promise.all(agents.map(({ id }) => tx.get(doc(db, "campaigns", cid, "characters", id))));
    rows.forEach((row, i) => {
      const data = row.data()?.systemData;
      const sheet = data?.ordemDossiers?.vigilia;
      const g: Gamma = { ...initial, ...sheet?.gamma };
      if (data?.ordemEdition !== "vigilia" || g.rev !== agents[i].rev || g.pending)
        throw Error("Ficha alterada ou teste pendente.");
      const prefix = "systemData.ordemDossiers.vigilia.";
      const reset = phase === "cena" || phase === "missão";
      const meters = reset
        ? {
            activePowers: [],
            turnUses: [],
            cursed: false,
            effects: nextScene(sheet?.meters?.effects ?? []),
            reaction: "",
            blocked: false,
            injuries: 0,
            traumas: 0,
            ...(phase === "missão" ? { used: [] } : {}),
          }
        : {};
      tx.update(row.ref, {
        [prefix + "gamma"]: { ...advance(g, phase), rev: g.rev + 1 },
        updatedAt: serverTimestamp(),
        ...Object.fromEntries(Object.entries(meters).map(([k, v]) => [prefix + "meters." + k, v])),
      });
    });
  });
}
