import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { markRoll, publicRollData } from "./dice";
import { requireFirebaseDb } from "./config";
import { beyondersSheetOptions, type BeyondersAgent } from "../dice/sheetOptions";
import type { DiceLogEntry } from "../v5/types";

export async function payBeyondersRoll(
  campaignId: string,
  id: string,
  power: boolean,
  pe: number,
  spendWillpower: boolean,
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", id, "beyonders", "sheet");
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw Error("Ficha indisponível.");
    const context = beyondersSheetOptions(snap.get("agent"));
    const { patch, cost } = rollPayment(context, power, pe, Number(spendWillpower));
    if (Object.keys(patch).length) tx.update(ref, patch);
    return cost;
  });
}

export async function recordBeyondersClue(
  campaignId: string,
  id: string,
  skill: string,
  spend: boolean,
  secret: boolean,
  roller: Pick<DiceLogEntry, "rollerUid" | "rollerName">,
) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", id, "beyonders", "sheet");
  const log = doc(collection(db, "campaigns", campaignId, secret ? "secretDiceLogs" : "diceLogs"));
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const agent = snap.get("agent") as BeyondersAgent | undefined;
    if (!agent) throw Error("Ficha indisponível.");
    const groups = agent.habilidades ?? agent.character?.habilidades;
    const list = groups?.investigativas ?? agent.character?.skillsInvestigativas ?? [];
    const occult = skill === "Ocultismo" ? (groups?.ocultismo ?? agent.character?.ocultismo) : undefined;
    const entry = occult ?? list.find((s) => s.name === skill);
    const points = entry?.pts ?? entry?.points ?? 0;
    if (!entry || (entry.maxPts ?? points) < 1 || (spend && points < 1))
      throw Error("Reserva investigativa insuficiente.");
    if (spend && occult) {
      const path = groups?.ocultismo
        ? agent.habilidades
          ? "agent.habilidades.ocultismo"
          : "agent.character.habilidades.ocultismo"
        : "agent.character.ocultismo";
      tx.update(ref, {
        [path + ".maxPts"]: occult.maxPts ?? points,
        [path + ".pts"]: points - 1,
        [path + ".points"]: points - 1,
      });
    } else if (spend) {
      const path = groups?.investigativas
        ? (agent.habilidades ? "agent.habilidades" : "agent.character.habilidades") + ".investigativas"
        : "agent.character.skillsInvestigativas";
      tx.update(ref, {
        [path]: list.map((s) =>
          s === entry ? { ...s, maxPts: s.maxPts ?? points, pts: points - 1, points: points - 1 } : s,
        ),
      });
    }
    markRoll(tx, roller.rollerUid, log);
    tx.set(log, {
      ...roller,
      campaignId,
      system: "beyonders",
      rollType: "investigation",
      label: skill,
      outcome: "pista",
      summary: spend ? "Pista aprofundada · 1 ponto de reserva gasto" : "Pista fundamental encontrada",
      details: { characterId: id, spent: Number(spend) },
      createdAt: serverTimestamp(),
    });
  });
}

function rollPayment(
  context: ReturnType<typeof beyondersSheetOptions>,
  power: boolean,
  pe: number,
  will: number,
) {
  const patch: Record<string, number> = {};
  if (!Number.isInteger(pe) || pe < 0 || pe > context.spirituality)
    throw Error("Espiritualidade insuficiente.");
  if (pe) patch["agent.character.spirituality"] = context.spirituality - pe;
  if (!Number.isInteger(will) || will < 0) throw Error("Gasto de Vontade inválido.");
  let willCost = will;
  if (power) {
    if (context.whispers >= 1) patch["agent.character.whisperPoints"] = context.whispers - 1;
    else willCost += 2;
  }
  if (willCost > context.willpower) throw Error("Vontade insuficiente para esta ação.");
  if (willCost) patch["agent.character.willpower"] = context.willpower - willCost;
  return {
    patch,
    cost: { pe, whispers: Number("agent.character.whisperPoints" in patch), willpower: willCost },
  };
}

export async function confirmWovenRoll(
  campaignId: string,
  rollId: string,
  characterId: string | undefined,
  secret: boolean,
  payment: { power: boolean; pe: number; will: number },
  entry: Pick<
    DiceLogEntry,
    "rollerUid" | "rollerName" | "label" | "summary" | "details" | "outcome" | "rollType"
  >,
) {
  const db = requireFirebaseDb();
  const log = doc(db, "campaigns", campaignId, secret ? "secretDiceLogs" : "diceLogs", rollId);
  await runTransaction(db, async (tx) => {
    if ((await tx.get(log)).exists()) return;
    let cost = { pe: 0, willpower: 0, whispers: 0 };
    if (characterId && (payment.power || payment.pe || payment.will)) {
      const sheet = doc(db, "campaigns", campaignId, "characters", characterId, "beyonders", "sheet");
      const snap = await tx.get(sheet);
      if (!snap.exists()) throw Error("Ficha indisponível.");
      const charge = rollPayment(
        beyondersSheetOptions(snap.get("agent")),
        payment.power,
        payment.pe,
        payment.will,
      );
      tx.update(sheet, charge.patch);
      cost = charge.cost;
    }
    markRoll(tx, entry.rollerUid, log);
    tx.set(log, publicRollData(campaignId, {
      ...entry, system:"beyonders", details:{...entry.details,cost}
    }));
  });
}
