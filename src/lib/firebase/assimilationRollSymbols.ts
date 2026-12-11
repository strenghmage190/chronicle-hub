import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import type { DiceLogEntry } from "@/lib/v5/types";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";
import { spendableAssimilationSymbols, type AssimilationObjectiveClock, type AssimilationPressureUse } from "@/lib/systems/assimilationRollSymbols";

export type PressureAction =
  | { kind: Exclude<AssimilationPressureUse, "clock" | "wear" | "event"> }
  | { kind: "event"; uid: string; card: { code: string; title: string; category: string } }
  | { kind: "clock"; clockId: string }
  | { kind: "wear"; itemId: string };

type RollAddress = Pick<DiceLogEntry, "id" | "isSecret">;

export async function setAssimilationAdaptationsSpent(campaignId: string, roll: RollAddress, spent: number) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, roll.isSecret ? "secretDiceLogs" : "diceLogs", roll.id);
  await runTransaction(db, async (tx) => {
    const entry = (await tx.get(ref)).data() as DiceLogEntry | undefined;
    if (!entry) throw new Error("Rolagem indisponível.");
    const { adaptations } = spendableAssimilationSymbols(entry);
    const current = entry.adaptationsSpent ?? 0;
    if (spent === current) return;
    if (!Number.isInteger(spent) || spent < 0 || spent > adaptations || Math.abs(spent - current) !== 1) {
      throw new Error("O gasto de Adaptações mudou. Confira o total e tente novamente.");
    }
    tx.update(ref, { adaptationsSpent: spent });
  });
}

const equipmentQualities = ["Intacto", "Desgastado", "Danificado", "Quebrado"] as const;

export async function applyAssimilationRollPressure(
  campaignId: string,
  roll: RollAddress,
  expectedSpent: number,
  action: PressureAction,
) {
  const db = requireFirebaseDb();
  const campaign = doc(db, "campaigns", campaignId);
  const ref = doc(campaign, roll.isSecret ? "secretDiceLogs" : "diceLogs", roll.id);
  const eventLog = action.kind === "event" ? doc(collection(campaign, "secretDiceLogs")) : null;
  await runTransaction(db, async (tx) => {
    const entry = (await tx.get(ref)).data() as DiceLogEntry | undefined;
    if (!entry) throw new Error("Rolagem indisponível.");
    const spent = entry.pressureUses ?? [];
    if (spent.length !== expectedSpent || spent.length >= spendableAssimilationSymbols(entry).pressures) {
      throw new Error("A Pressão disponível mudou. Confira a rolagem e tente novamente.");
    }

    switch (action.kind) {
      case "collapse": {
        const bank = doc(campaign, "liveState", "collapsePressure");
        const current = (await tx.get(bank)).data()?.value ?? 0;
        if (current >= 10) throw new Error("Banco de Pressão cheio.");
        tx.set(bank, { value: current + 1, updatedAt: serverTimestamp() });
        break;
      }
      case "clock": {
        const clocks = doc(campaign, "liveState", "assimilationClocks");
        const items = ((await tx.get(clocks)).data()?.items ?? []) as AssimilationObjectiveClock[];
        const target = items.find((clock) => clock.id === action.clockId && clock.successes < clock.target);
        if (!target) throw new Error("Esse relógio não está mais aberto.");
        tx.set(clocks, {
          items: items.map((clock) => clock.id === target.id ? { ...clock, pressures: clock.pressures + 1 } : clock),
          updatedAt: serverTimestamp(),
        });
        break;
      }
      case "wear": {
        const characterId = entry.details.characterId;
        if (typeof characterId !== "string" || !characterId || characterId.includes("/")) {
          throw new Error("A rolagem não tem ficha vinculada.");
        }
        const sheet = doc(campaign, "characters", characterId);
        const character = (await tx.get(sheet)).data();
        if (!character || (character.system ?? entry.system) !== "assimilacao") throw new Error("Ficha de Assimilação indisponível.");
        const { equipment } = normalizeAssimilacaoData(character.systemData);
        const item = equipment.find((item) => item.id === action.itemId);
        const currentQuality = item ? equipmentQualities.indexOf(item.quality) : -1;
        const next = equipmentQualities[currentQuality + 1];
        if (!item || currentQuality < 0 || !next) throw new Error("Esse item não pode mais receber desgaste.");
        tx.update(sheet, {
          "systemData.equipment": equipment.map((current) => current.id === item.id ? { ...current, quality: next } : current),
          updatedAt: serverTimestamp(),
        });
        break;
      }
    }

    if (action.kind === "event" && eventLog) {
      markRoll(tx, action.uid, eventLog);
      tx.set(eventLog, publicRollData(campaignId, {
        rollerUid: action.uid,
        rollerName: "Assimilador",
        system: "assimilacao",
        rollType: "assim_event",
        label: action.card.title,
        summary: action.card.category,
        outcome: "event",
        details: { card: action.card.code, sourceRollId: roll.id, sourceRollSecret: Boolean(roll.isSecret) },
      }));
    }
    tx.update(ref, { pressureUses: [...spent, action.kind] });
  });
  return eventLog?.id;
}
