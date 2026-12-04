import { doc, runTransaction } from "firebase/firestore";
import { combatResources } from "../../../packages/beyonders-sheet/combat";
import { cleanSheetValue, decodeAgent } from "../systems/beyonders";
import { combatAmount, computeBeyondersDamageTransition, type DamageInput } from "../systems/beyondersCombatV2";
import { requireFirebaseDb } from "./config";

function updateCombat<T>(campaignId: string, characterId: string, transition: (agent: Record<string, unknown>) =>
  { patch: Record<string, number | boolean>; result: T }) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "characters", characterId, "beyonders", "sheet");
  return runTransaction(db, async tx => {
    const sheet = await tx.get(ref);
    const agent = sheet.data()?.agent;
    if (!agent?.character) throw new Error("Ficha Beyonders indisponível.");
    const { patch, result } = transition(decodeAgent(agent));
    const updates = Object.fromEntries(Object.entries(patch).map(([key, value]) => [`agent.character.${key}`, value]));
    tx.update(ref, cleanSheetValue(updates) as Record<string, number | boolean>);
    return result;
  });
}

export function applyBeyondersDamage(campaignId: string, characterId: string, input: DamageInput) {
  return updateCombat(campaignId, characterId, agent => computeBeyondersDamageTransition(agent, input));
}

export function healBeyondersCharacter(campaignId: string, characterId: string, amount: number) {
  return updateCombat(campaignId, characterId, agent => {
    const { vitality } = combatResources(agent);
    const nextHp = Math.min(vitality.max, vitality.current + combatAmount(amount));
    const patch: Record<string, number | boolean> = { vitality: nextHp };
    if (nextHp > 0) patch.inAgonia = false;
    return { patch, result: { previousHp: vitality.current, nextHp } };
  });
}
