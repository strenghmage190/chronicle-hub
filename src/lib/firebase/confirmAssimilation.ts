import { doc, getDocFromServer, runTransaction, serverTimestamp, type DocumentData } from "firebase/firestore";
import { formatAssimilacaoFace } from "@/lib/dice/engine";
import { rollCost, selectionTotals, type AssimilationTray } from "@/lib/dice/pendingAssimilation";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { assimilationTestPatch } from "./characters";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";

// A retry after a lost response must not spend points or apply a test twice.
export async function confirmAssimilation(
  campaignId: string, uid: string, roll: AssimilationTray, indices: number[],
) {
  const kept = selectionTotals(roll, indices);
  if (!kept.dice.length || kept.dice.length !== indices.length ||
      (roll.keepAll && kept.dice.length !== roll.res.dice.length)) throw new Error("Seleção inválida.");
  const db = requireFirebaseDb();
  const campaign = doc(db, "campaigns", campaignId);
  const log = doc(campaign, roll.secret ? "secretDiceLogs" : "diceLogs", roll.id);
  const cost = rollCost(roll);
  const pressure = kept.pressao;
  function alreadyConfirmed(saved: DocumentData) {
    if (saved.rollerUid !== uid || saved.details?.characterId !== roll.sheetId ||
        saved.rollType !== "assimilacao_pool" || saved.details?.keepCount !== roll.res.keepCount ||
        saved.details.pressao !== pressure || (saved.details.healthAdaptations ?? 0) !== kept.adapted ||
        (saved.details.origin ?? undefined) !== roll.origin || saved.details.clarity !== !!roll.clarity ||
        JSON.stringify(saved.details.keptIndices) !== JSON.stringify(indices)) {
      throw new Error("Esta rolagem já foi confirmada com outra seleção. Consulte o histórico.");
    }
    return { logId: log.id, testOutcome: undefined };
  }

  return runTransaction(db, async tx => {
    const existing = await tx.get(log);
    if (existing.exists()) return alreadyConfirmed(existing.data());

    let testOutcome: AssimilationTray["testOutcome"];
    if (roll.sheetId && (cost.determination || cost.assimilation || roll.origin || roll.isAssimilationTest)) {
      const ref = doc(campaign, "characters", roll.sheetId);
      const snapshot = await tx.get(ref);
      if (!snapshot.exists() || snapshot.data().assimilationMemorialAt) throw new Error("Ficha indisponível.");
      const sheet = normalizeAssimilacaoData(snapshot.data().systemData);
      if (sheet.determinationPoints < cost.determination || sheet.assimilationPoints < cost.assimilation)
        throw new Error("Pontos insuficientes. A rolagem segue pendente.");
      const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (roll.substitute && sheet.assimilationPoints > 0) throw new Error("Ainda há pontos de Assimilação disponíveis.");
      if (roll.origin) {
        const field = roll.origin === "ocupacao" ? "ocupacaoUsada" : "eventoMarcanteUsado";
        if (!sheet[roll.origin]?.trim() || sheet[field]) throw new Error("Origem indisponível nesta sessão.");
        patch["systemData." + field] = true;
      }
      if (cost.determination) patch["systemData.determinationPoints"] = sheet.determinationPoints - cost.determination;
      if (cost.assimilation) patch["systemData.assimilationPoints"] = sheet.assimilationPoints - cost.assimilation;
      if (roll.isAssimilationTest) {
        const test = assimilationTestPatch(sheet, { sucesso: kept.sucesso, adaptacao: kept.adaptacao, pressao: pressure }, roll.clarity);
        Object.assign(patch, test.updateFields);
        testOutcome = test.result;
      }
      tx.update(ref, patch);
    }

    markRoll(tx, uid, log);
    tx.set(log, publicRollData(campaignId, {
      rollerUid: uid, rollerName: roll.owner, system: "assimilacao", rollType: "assimilacao_pool",
      label: roll.label,
      summary: roll.damage ? `${kept.damage} de dano · ${kept.dice.length} dados` : `${kept.dice.length}/${roll.res.dice.length} mantidos · Sucesso ${kept.sucesso} · Adaptação ${kept.adaptacao} · Pressão ${pressure}`,
      details: {
        dice: kept.dice.map(d => `${d.dieType}:${formatAssimilacaoFace(d)}`),
        keptIndices: indices, keepCount: roll.res.keepCount,
        sucesso: kept.sucesso, adaptacao: kept.adaptacao, pressao: pressure,
        characterId: roll.sheetId, symbolsSpendable: !roll.isAssimilationTest && !roll.damage,
        ...(kept.adapted ? { healthAdaptations: kept.adapted } : {}),
        ...(roll.damage ? { damage: kept.damage } : {}),
        ...(roll.origin ? { origin: roll.origin } : {}),
        ...(roll.perseverance ? { perseverance: true } : {}),
        ...(roll.penalty ? { penalty: roll.penalty } : {}),
        determinationCost: cost.determination, assimilationCost: cost.assimilation, clarity: !!roll.clarity,
      },
      outcome: kept.sucesso ? "success" : pressure ? "pressure" : "neutral",
    }));
    return { logId: log.id, testOutcome };
  }).catch(async error => {
    // A concurrent commit can win before the write limit check or the acknowledgement.
    const saved = await getDocFromServer(log).catch(() => null);
    if (saved?.exists()) return alreadyConfirmed(saved.data());
    throw error;
  });
}
