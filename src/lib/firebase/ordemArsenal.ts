import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import type { CharacterData } from "../v5/types";
import { ordemEdition, spendWeapon } from "@/components/character/ordemDossierData";
import { remainingAmmo, type CombatRecord, type Weapon } from "@/components/devkit/ordemCombat";
import type { Edition } from "../systems/ordemEdition";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";

type Actor = {
  id: string; fromShield?: boolean; edition: Edition; ammo: Record<string, number>; cursed: boolean; unit: string;
};
export type ArsenalCommit = (weapon: Weapon, event: CombatRecord | "reload", cost: number, secret: boolean) => Promise<void>;

export function arsenalCommit(cid: string, member: { uid: string; displayName: string }, actor: Actor): ArsenalCommit {
  return async (weapon, event, cost, secret) => {
    const db = requireFirebaseDb();
    const ref = doc(db, "campaigns", cid, "characters", actor.id);
    const log = doc(collection(db, "campaigns", cid, secret ? "secretDiceLogs" : "diceLogs"));
    const { edition } = actor;
    // Os dados já foram rolados. Uma repetição da transação nunca sorteia outro resultado.
    await runTransaction(db, async tx => {
      const character = (await tx.get(ref)).data() as CharacterData | undefined;
      if (!character || (character.system && character.system !== "ordem_paranormal") ||
          (actor.fromShield && character.isPrivate) ||
          ordemEdition(character.systemData?.ordemEdition) !== edition) {
        throw Error("A ficha mudou. Abra o arsenal novamente.");
      }
      if (event === "reload" || event.kind === "attack") {
        const systemData = spendWeapon(character, {
          edition, weapon, rounds: remainingAmmo(weapon, actor.ammo), cost,
          fear: event === "reload" ? undefined : event.fear, unit: actor.unit, cursed: actor.cursed, reload: event === "reload",
        });
        if (systemData !== character.systemData) tx.update(ref, { systemData, updatedAt: serverTimestamp() });
      }
      if (event === "reload") return;
      const difficulty = event.kind === "attack" ? event.difficulty : undefined;
      const powers = event.kind === "attack" ? event.powers : undefined;
      const verdict = [event.outcome, powers?.join(" · ")].filter(Boolean).join(" · ");
      markRoll(tx, member.uid, log);
      tx.set(log, publicRollData(cid, {
        rollerUid: member.uid, rollerName: member.displayName,
        system: "ordem_paranormal", rollType: "ordem_" + event.kind, label: event.label,
        summary: [event.formula + " = " + event.total, difficulty && "DT " + difficulty, verdict,
          cost && cost + " " + actor.unit].filter(Boolean).join(" · "),
        outcome: event.kind === "damage" ? "event" : event.outcome.startsWith("Falha") ? "failure" :
          event.outcome.endsWith("crítico") ? "critical" : "success",
        details: { characterId: actor.id, edition, dice: event.dice, diceSides: event.diceSides,
          formula: event.formula, total: event.total, difficulty, verdict,
          ...(event.kind === "attack" && event.fear && { fear: event.fear }),
          ...(cost && { cost, resource: actor.unit }) },
      }));
    });
  };
}
