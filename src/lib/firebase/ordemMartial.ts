import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { readOrdemDossier, ordemEdition } from "@/components/character/ordemDossierData";
import { bonus as activeBonus, checkBonus, skillDice } from "@/components/devkit/ordemBonuses";
import { pool, resolve } from "@/components/devkit/ordemRoll";
import { extraAttackLimit, martialPath, recoverBreath, shoveBonus, shoveDistance, type MartialFollowUp, type MartialState, type MartialTarget } from "@/lib/systems/ordemMartial";
import type { CommandEdition } from "@/lib/systems/ordemCommands";
import type { CampaignInitiativeState, CharacterData } from "../v5/types";
import { safeUuid } from "../utils";
import { requireFirebaseDb } from "./config";
import { spendEffortFields } from "./ordemEffort";

type Action =
  | { kind: "extra"; strike: string; count: number }
  | { kind: "counter"; target: MartialTarget }
  | { kind: "prone" }
  | { kind: "cancel"; pending: string }
  | { kind: "shove" | "trip"; strike: string; inflicted: number; opposition: number }
  | { kind: "breath" | "mission" };

function validTarget(target: MartialTarget) {
  return target.name === target.name.trim() && target.name.length > 0 && target.name.length <= 80 &&
    Number.isSafeInteger(target.defense) && target.defense > 0 && target.defense <= 999;
}

const d10 = () => Math.floor(Math.random() * 10) + 1;

export async function changeMartial(cid: string, id: string, edition: CommandEdition, action: Action) {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", cid, "characters", id);
  const key = "systemData." + martialPath(edition);
  const event = safeUuid();
  const recovery = [d10(), d10()];
  // Repetições da transação reutilizam as mesmas faces.
  const faces = Array.from({ length: 30 }, () => Math.floor(Math.random() * 20) + 1);
  return runTransaction(db, async tx => {
    const actor = (await tx.get(ref)).data() as CharacterData | undefined;
    if (!actor || actor.system !== "ordem_paranormal" || ordemEdition(actor.systemData?.ordemEdition) !== edition)
      throw Error("Ficha indisponível para esta habilidade.");
    const { martial, martialState: state, meters, progressionNex, value } = readOrdemDossier(actor, edition);
    function save(patch: Partial<MartialState>, cost = 0, extras: Record<string, number | string[]> = {}, minimum = cost) {
      tx.update(ref, {
        [key]: { ...state, ...patch },
        ...spendEffortFields(actor!, edition, cost, minimum),
        ...extras, updatedAt: serverTimestamp(),
      });
    }
    function queue(kind: MartialFollowUp["kind"], target: MartialTarget, remaining = 1) {
      if (state.pending || !validTarget(target)) throw Error("Conclua o ataque pendente e confira o alvo.");
      return { ...target, id: event, kind, remaining };
    }
    if (action.kind === "cancel") {
      if (state.pending?.id !== action.pending) throw Error("O ataque adicional mudou.");
      return save({ pending: null });
    }
    if (action.kind === "breath" || action.kind === "mission") {
      if (!martial.breath) throw Error("Pegar Fôlego indisponível para esta ficha.");
      if (action.kind === "mission") return save({ breaths: 0, healing: null });
      if ((state.breaths ?? 0) >= value("vig") || meters.pv <= 0 || meters.pv >= meters.pvMax)
        throw Error("Confira os usos de missão e os PV.");
      const moves = 1 + activeBonus(meters.activePowers, ["extraMove"]);
      if (meters.turnUses.filter(name => name === "Pegar Fôlego").length >= moves)
        throw Error("A ação de movimento deste turno já foi usada para recuperar PV.");
      const pv = recoverBreath(value("vig"), meters.pv, meters.pvMax, recovery);
      const turnUses = [...meters.turnUses, "Pegar Fôlego"];
      return save({ breaths: (state.breaths ?? 0) + 1, healing: { dice: recovery, restored: pv - meters.pv } }, 2, {
        "systemData.ordemDossiers.legado.meters.pv": pv,
        "systemData.ordemDossiers.legado.meters.turnUses": turnUses,
      });
    }
    if (action.kind === "counter") {
      if (!martial.counter || state.counterUsed || meters.reaction !== "Bloqueio" || !meters.blocked)
        throw Error("Revidar exige um bloqueio aplicado e ainda disponível.");
      return save({ counterUsed: true, pending: queue("counter", action.target) }, 2);
    }
    if (action.kind === "prone") {
      if (!martial.force || !state.prone) throw Error("Derrube o alvo com Força Opressora primeiro.");
      return save({ prone: null, pending: queue("prone", state.prone) }, 1);
    }
    if (action.kind !== "extra" && action.kind !== "trip" && action.kind !== "shove") return;
    const strike = state.strike;
    if (!strike?.target || strike.id !== action.strike) throw Error("Registre um ataque recente com alvo.");
    if (action.kind === "extra") {
      if (!martial.extra || (edition === "legado" && !strike.melee) ||
          !Number.isSafeInteger(action.count) || action.count < 1 || action.count > extraAttackLimit(edition, progressionNex))
        throw Error("Confira a arma e a quantidade de ataques adicionais.");
      const live = edition === "arquivo"
        ? (await tx.get(doc(db, "campaigns", cid, "liveState", "initiative"))).data() as CampaignInitiativeState | undefined
        : undefined;
      const entry = live?.active ? live.entries.find(item => item.kind === "pc" && item.characterId === id) : undefined;
      const round = entry && live ? entry.id + ":" + live.round : "manual";
      const used = edition === "arquivo" ? state.extraRound === round : meters.turnUses.includes("Ataque Extra");
      if (used) throw Error(edition === "arquivo" ? "Ataque Extra já foi usado nesta rodada." : "Ataque Extra já foi usado neste turno.");
      return save({ pending: queue("extra", strike.target, action.count), ...(edition === "arquivo" && { extraRound: round }) },
        2 * action.count, {
          ["systemData.ordemDossiers." + edition + ".meters.turnUses"]: [...meters.turnUses, "Ataque Extra"],
        }, 2);
    }
    const retry = state.forceUsed === strike.id && state.maneuver?.tied && state.maneuver.kind === action.kind;
    if (!martial.force || !strike.melee || !strike.hit || strike.damage === undefined || (state.forceUsed === strike.id && !retry))
      throw Error("Força Opressora exige um ataque corpo a corpo acertado e resolvido.");
    if (!Number.isSafeInteger(action.inflicted) || action.inflicted < 0 || action.inflicted > strike.damage ||
        !Number.isSafeInteger(action.opposition) || Math.abs(action.opposition) > 999)
      throw Error("Confira o dano efetivo e o teste oposto.");
    const bonus = retry ? state.maneuver!.bonus : action.kind === "shove" ? shoveBonus(action.inflicted) : 0;
    const dice = pool(edition, skillDice(meters.activePowers, value("for"), "for"), value("Luta") +
      checkBonus(meters.activePowers, "Luta") + bonus);
    const rolled = faces.slice(0, dice.faces.length);
    const { total } = resolve(dice, rolled, action.opposition);
    const margin = total - action.opposition;
    const won = margin > 0;
    const tied = margin === 0;
    return save({
      forceUsed: strike.id,
      prone: won && action.kind === "trip" ? strike.target : null,
      maneuver: { kind: action.kind, target: strike.target.name, dice: rolled, total, opposing: action.opposition,
        won, tied, bonus, distance: action.kind === "shove" ? shoveDistance(margin) : 0 },
    }, retry ? 0 : 1);
  });
}
