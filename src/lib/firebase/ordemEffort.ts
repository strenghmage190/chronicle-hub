import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { ordemEdition, readOrdemDossier } from "@/components/character/ordemDossierData";
import { remainingTemp, effortLimit, permitsEffort } from "@/lib/systems/ordemEffort";
import type { CommandEdition } from "@/lib/systems/ordemCommands";
import type { CharacterData } from "../v5/types";
import { requireFirebaseDb } from "./config";

export function spendEffortFields(actor: CharacterData, edition: CommandEdition, cost: number, minimum: number) {
  if (cost === 0) return {};
  const { meters, experience, effortSpent } = readOrdemDossier(actor, edition);
  const unit = meters.determination ? "pd" : "pe";
  if (!Number.isSafeInteger(cost) || cost < 0 || meters[unit] < cost) throw Error("Saldo insuficiente.");
  const limit = effortLimit(meters.nex, meters.identity.role, meters.identity.origin, experience);
  if (!permitsEffort(limit, effortSpent, cost, minimum)) {
    throw Error("Limite por turno: " + effortSpent + "/" + limit + " " + unit.toUpperCase() + " gastos.");
  }
  const prefix = "systemData.ordemDossiers." + edition + ".meters.";
  return {
    [edition === "arquivo" ? "systemData." + unit + "Current" : prefix + unit]: meters[unit] - cost,
    [prefix + "effortSpent"]: effortSpent + cost,
    ...(edition==="arquivo" && unit==="pd" && meters.tempPD && {
      [prefix+"tempPD"]: remainingTemp(meters,meters.pd-cost),
    }),
  };
}

export async function spendSheetEffort(cid: string, id: string, edition: CommandEdition,
  cost: number, minimum: number, fields: Record<string, unknown> = {}, expected: Record<string, unknown> = {}) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", cid, "characters", id);
  await runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    const actor = snapshot.data() as CharacterData | undefined;
    if (!actor || actor.system !== "ordem_paranormal" || ordemEdition(actor.systemData?.ordemEdition) !== edition)
      throw Error("A ficha mudou. Abra a ação novamente.");
    if (Object.entries(expected).some(([path, value]) => JSON.stringify(snapshot.get(path)) !== JSON.stringify(value)))
      throw Error("A ficha mudou. Confira os efeitos antes de usar a habilidade.");
    tx.update(ref, { ...fields, ...spendEffortFields(actor, edition, cost, minimum), updatedAt: serverTimestamp() });
  });
}
