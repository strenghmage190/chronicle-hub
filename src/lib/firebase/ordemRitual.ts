import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { normalizeOrdemData, type OrdemRitual, type OrdemSystemData } from "@/lib/systems/ordem";
import { resolveRitual, ritualBudget } from "@/lib/systems/ordemCombat";
import { parseOrdemRitual, type OrdemRitualVersionView } from "@/lib/systems/ordemRitualParser";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";

export async function castFromShield(
  campaignId: string, uid: string, characterId: string, data: OrdemSystemData,
  ritual: OrdemRitual, version: OrdemRitualVersionView,
) {
  const db = requireFirebaseDb();
  const campaign = doc(db, "campaigns", campaignId);
  const sheet = doc(campaign, "characters", characterId);
  const roll = doc(collection(campaign, "diceLogs"));
  const budget = ritualBudget(data, version.costPe);
  if (!budget.allowed) throw new Error("Confira o custo e o saldo do agente.");
  // O Firestore pode repetir a transação. As faces são sorteadas uma única vez.
  const { occultRes, costInfo, passed, dmgRes, summary } = resolveRitual(data, version);
  await runTransaction(db, async tx => {
    const snapshot = await tx.get(sheet);
    const character = snapshot.data();
    if (!character || (character.system && character.system !== "ordem_paranormal")) {
      throw new Error("Ficha de Ordem indisponível.");
    }
    const current = normalizeOrdemData(character.systemData);
    const source = current.rituals.find(r => r.id === ritual.id);
    const latest = source && parseOrdemRitual(source).versions.find(v => v.key === version.key);
    const fresh = ritualBudget(current, latest?.costPe);
    if (!source || source.name !== ritual.name || source.element !== ritual.element ||
        JSON.stringify(latest) !== JSON.stringify(version) || fresh.unit !== budget.unit ||
        fresh.available !== budget.available || current.attributes.int !== data.attributes.int ||
        current.skills.Ocultismo !== data.skills.Ocultismo) {
      throw new Error("A ficha mudou. Confira o ritual e o saldo antes de conjurar.");
    }
    const temp=character.systemData?.ordemDossiers?.arquivo?.meters?.tempPD;
    if (version.costPe > 0) tx.update(sheet, {
      ...(budget.unit==="PD" && temp && {"systemData.ordemDossiers.arquivo.meters.tempPD":Math.max(0,temp-version.costPe)}),
      [budget.unit === "PD" ? "systemData.pdCurrent" : "systemData.peCurrent"]: budget.remaining,
      updatedAt: serverTimestamp(),
    });
    markRoll(tx, uid, roll);
    tx.set(roll, publicRollData(campaignId, {
      rollerUid: uid, rollerName: character.name, system: "ordem_paranormal", rollType: "ordem_ritual",
      label: `${ritual.name} · ${version.label} (${version.costPe} ${budget.unit})`,
      summary, outcome: occultRes.outcome,
      details: {
        characterId, dice: occultRes.dice, chosen: occultRes.chosen, bonus: occultRes.bonus,
        total: occultRes.total, dt: costInfo.dt, passed,
        ...(dmgRes ? { damageTotal: dmgRes.total, damageDice: dmgRes.dice } : {}),
      },
    }));
  });
  return summary;
}
