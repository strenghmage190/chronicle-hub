import type { Impact } from "@/lib/systems/ordemImpact";
import { martialPath, type MartialFollowUp, type MartialTarget } from "@/lib/systems/ordemMartial";
import { spendEffortFields } from "./ordemEffort";
import { arsenalShotPath, readArsenalShot, type ArsenalShot } from "@/lib/systems/ordemArsenalShot";
import { inspirationState, validInspiration } from "@/lib/systems/ordemInspiration";
import { consumeBreach } from "./ordemCommands";
import { ordersPath, type BreachAttack } from "@/lib/systems/ordemCommands";
import { applySheetFields } from "@/lib/systems/sheetPatch";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import type { CharacterData } from "../v5/types";
import { ordemEdition, readOrdemDossier, spendWeapon } from "@/components/character/ordemDossierData";
import { remainingAmmo, type CombatRecord, type Weapon } from "@/components/devkit/ordemCombat";
import type { Edition } from "../systems/ordemEdition";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";

type Actor = {
  id: string; breach?: BreachAttack; fromShield?: boolean; edition: Edition; ammo: Record<string, number>; cursed: boolean; unit: string;
};
type ShotChange = { save:ArsenalShot } | { finish:string; rerolled:boolean };
type MartialRoll = { id: string; target?: MartialTarget; followUp?: MartialFollowUp };
export type ArsenalCommit = (weapon: Weapon, event: CombatRecord | "reload", cost: number, secret: boolean, shotChange?: ShotChange, minimum?: number, martialRoll?: MartialRoll, impact?: Impact) => Promise<void>;

export function arsenalCommit(cid: string, member: { uid: string; displayName: string }, actor: Actor): ArsenalCommit {
  return async (weapon, event, cost, secret, shotChange, minimum = cost, martialRoll, impact) => {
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
      const saved = readArsenalShot(character.systemData,edition);
      const request = inspirationState(character.systemData,edition).request;
      const waiting = request?.id === saved?.id && !!request && validInspiration(request,Date.now());
      if (event !== "reload" && event.kind === "attack" && edition !== "vigilia" && !secret && waiting) {
        throw Error("Resolva ou cancele a inspiração do ataque anterior.");
      }
      if (shotChange && "finish" in shotChange && (waiting || !saved || saved.id!==shotChange.finish || !!saved.rerolled!==shotChange.rerolled || saved.wounds)) {
        throw Error("Esse ataque já foi resolvido ou está aguardando inspiração.");
      }
      const combat = edition !== "vigilia" && event !== "reload" && martialRoll
        ? readOrdemDossier(character, edition) : undefined;
      if (event !== "reload" && event.kind === "attack" && martialRoll?.followUp) {
        const offered = martialRoll.followUp;
        const current = combat && combat.martialState.pending;
        const eligible = current?.kind === "extra" ? combat?.martial.extra
          : current?.kind === "counter" ? combat?.martial.counter : combat?.martial.force;
        const freeTarget = current?.kind === "extra" && edition === "arquivo";
        if (!current || !eligible || current.id !== offered.id || current.remaining !== offered.remaining ||
            (!freeTarget && (current.defense !== event.difficulty || weapon.skill !== "Luta")))
          throw Error("Ataque adicional indisponível. Confira a arma e o alvo.");
      }
      if (event === "reload" || event.kind === "attack") {
        const orders = event !== "reload" && actor.breach && edition !== "vigilia"
          ? await consumeBreach(tx, collection(db,"campaigns",cid,"characters"),actor.id,edition,character,actor.breach,event.difficulty)
          : undefined;
        let systemData = spendWeapon(character, {
          edition, weapon, rounds: remainingAmmo(weapon, actor.ammo), cost,
          fear: event === "reload" ? undefined : event.fear, unit: actor.unit, cursed: actor.cursed, reload: event === "reload",
        });
        if (edition !== "vigilia" && cost) {
          const fields = spendEffortFields(character, edition, cost, minimum);
          systemData = applySheetFields(systemData, Object.fromEntries(
            Object.entries(fields).map(([key, value]) => [key.slice("systemData.".length), value]),
          ));
        }
        if (combat && martialRoll && event !== "reload") {
          const state = combat.martialState;
          const pending = martialRoll.followUp ? state.pending : undefined;
          const target = pending && !(pending.kind === "extra" && edition === "arquivo") ? pending : martialRoll.target;
          const strike = target && target.name.length > 0 && target.name.length <= 80 && target.name.trim() === target.name &&
            target.defense === event.difficulty
            ? { id: martialRoll.id, target: { name: target.name, defense: target.defense },
                melee: weapon.skill === "Luta", hit: event.outcome.startsWith("Acerto") }
            : null;
          systemData = applySheetFields(systemData, { [martialPath(edition)]: {
            ...state, strike, prone: null, maneuver: null,
            ...(pending && { pending: pending.remaining > 1 ? { ...pending, remaining: pending.remaining - 1 } : null }),
          } });
        }
        if (orders && edition !== "vigilia") systemData = applySheetFields(systemData, { [ordersPath(edition)]: orders });
        if (shotChange && "save" in shotChange && edition !== "vigilia" && !secret) {
          // Weapon e pool contêm campos opcionais que o Firestore não aceita como undefined.
          systemData = applySheetFields(systemData, { [arsenalShotPath(edition)]: JSON.parse(JSON.stringify(shotChange.save)) });
        }
        if (systemData !== character.systemData) tx.update(ref, { systemData, updatedAt: serverTimestamp() });
      }
      if (event === "reload") return;
      if (event.kind === "damage" && combat && martialRoll &&
          combat.martialState.strike?.id === martialRoll.id && combat.martialState.strike.damage === undefined) {
        tx.update(ref, { ["systemData." + martialPath(edition) + ".strike"]: {
          ...combat.martialState.strike, hit: true, damage: Math.max(0, event.total),
        }, updatedAt: serverTimestamp() });
      }
      if (event.kind === "damage" && shotChange && "finish" in shotChange && saved) {
        tx.update(ref, { ["systemData."+arsenalShotPath(edition)]: { ...saved, wounds:event.dice, test:null }, updatedAt:serverTimestamp() });
      }
      const difficulty = event.kind === "attack" ? event.difficulty : undefined;
      const powers = event.kind === "attack" ? event.powers : undefined;
      const verdict = [event.outcome, powers?.join(" · "), actor.breach && "Brecha na Guarda · " + actor.breach.grant.signal.target].filter(Boolean).join(" · ");
      markRoll(tx, member.uid, log);
      tx.set(log, publicRollData(cid, {
        rollerUid: member.uid, rollerName: member.displayName,
        system: "ordem_paranormal", rollType: "ordem_" + event.kind, label: event.label,
        summary: [event.formula + " = " + event.total, difficulty && "DT " + difficulty, verdict,
          cost && cost + " " + actor.unit].filter(Boolean).join(" · "),
        outcome: event.kind === "damage" ? "event" : event.outcome.startsWith("Falha") ? "failure" :
          event.outcome.endsWith("crítico") ? "critical" : "success",
        details: { characterId: actor.id, edition, dice: event.dice, diceSides: event.diceSides,
          ...(impact && !secret && edition==="arquivo" && event.kind==="damage" && {impact:{...impact,amount:Math.max(0,event.total)}}),
          formula: event.formula, total: event.total, difficulty, verdict,
          ...(event.kind === "attack" && event.fear && { fear: event.fear }),
          ...(cost && { cost, resource: actor.unit }) },
      }));
    });
  };
}
