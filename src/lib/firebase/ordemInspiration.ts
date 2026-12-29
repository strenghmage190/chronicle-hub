import { exposesWeakness, weaknessBonuses } from "@/lib/systems/ordemCommands";
import { arsenalShotPath, readArsenalShot, rerollArsenalShot } from "@/lib/systems/ordemArsenalShot";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { readOrdemDossier, ordemEdition } from "@/components/character/ordemDossierData";
import {
  commander,
  inspirationPath,
  inspirationState,
  inspiredRoll,
  validInspiration,
  type InspirationPool,
} from "@/lib/systems/ordemInspiration";
import type { Edition } from "@/lib/systems/ordemEdition";
import type { CharacterData } from "../v5/types";
import { requireFirebaseDb } from "./config";
import { markRoll, publicRollData } from "./dice";

type Context = { campaignId: string; id: string; uid: string; edition: Exclude<Edition, "vigilia"> };
type Action =
  | {
      kind: "request";
      leader: string;
      label: string;
      difficulty: number;
      pool: InspirationPool & { id: string; expires: number };
    }
  | { kind: "grant"; target: string; requestId: string; extra: boolean }
  | { kind: "reroll" | "cancel"; requestId: string };

export async function changeInspiration(context: Context, action: Action) {
  const { campaignId, id, uid, edition } = context;
  const db = requireFirebaseDb();
  const agents = collection(db, "campaigns", campaignId, "characters");
  const own = doc(agents, id);
  const log = doc(collection(db, "campaigns", campaignId, "diceLogs"));
  const path = inspirationPath(edition);
  // Freeze the draws before the first transaction attempt.
  const numbers = Array.from({ length: 36 }, () => Math.random());
  return runTransaction(db, async (tx) => {
    async function read(characterId: string) {
      const snap = await tx.get(doc(agents, characterId));
      const character = snap.data() as CharacterData | undefined;
      if (
        !character ||
        character.isPrivate ||
        character.system !== "ordem_paranormal" ||
        ordemEdition(character.systemData?.ordemEdition) !== edition
      )
        throw Error("Ficha indisponível para Inspirar Confiança.");
      return character;
    }
    const actor = await read(id);
    if (actor.userId !== uid) throw Error("Use a sua própria ficha para Inspirar Confiança.");
    const now = Date.now();
    const shot = readArsenalShot(actor.systemData,edition);
    const current = inspirationState(actor.systemData, edition);
    const update = (fields: Record<string, unknown>) =>
      tx.update(own, { ...fields, updatedAt: serverTimestamp() });
    const field = (name: string) => "systemData." + path + "." + name;
    const leadership = (character: CharacterData) => {
      const { meters } = readOrdemDossier(character, edition);
      return commander(edition, meters.identity.role, meters.identity.trail, meters.nex);
    };
    if (action.kind === "request") {
      const leader = await read(action.leader);
      if (leader.userId === uid || !leadership(leader))
        throw Error("Escolha um Comandante de Campo disponível.");
      const { id: testId, expires, ...pool } = action.pool;
      if (pool.attack && (shot?.id !== testId || shot.wounds || shot.rerolled || !shot.test?.inspirationPool)) {
        throw Error("Abra o ataque salvo no Arsenal.");
      }
      if (
        !testId ||
        testId === current.lastTest ||
        (current.request && validInspiration(current.request, now))
      ) {
        throw Error("Já existe um pedido para esse teste.");
      }
      const request = {
        id: testId,
        leader: action.leader,
        label: pool.attack ? shot!.test!.label : action.label,
        difficulty: pool.attack ? shot!.defense : action.difficulty,
        pool: pool.attack ? shot!.test!.inspirationPool! : pool,
        expires: Math.min(pool.attack ? shot!.test!.inspirationPool!.expires : expires, now + 120_000),
      };
      if (!validInspiration(request, now)) throw Error("Teste indisponível para rerrolagem.");
      update({ [field("request")]: request, [field("lastTest")]: testId });
      return;
    }
    if (action.kind === "grant") {
      const rules = leadership(actor);
      const target = await read(action.target);
      const request = inspirationState(target.systemData, edition).request;
      if (
        !rules ||
        (action.extra && !rules.potential) ||
        target.userId === uid ||
        !request ||
        request.id !== action.requestId ||
        request.leader !== id ||
        !validInspiration(request, now)
      ) {
        throw Error("Pedido indisponível ou expirado.");
      }
      const { meters } = readOrdemDossier(actor, edition);
      const resource = meters.determination ? "pd" : "pe";
      const cost = action.extra ? 4 : 2;
      if (current.grant?.id === request.id || meters.reaction || meters[resource] < cost) {
        throw Error("Confira a reação e o saldo de esforço.");
      }
      const prefix = "systemData.ordemDossiers." + edition + ".meters.";
      update({
        [field("grant")]: { id: request.id, target: action.target, extra: action.extra },
        [prefix + "reaction"]: "Inspirar Confiança",
        [edition === "arquivo" ? "systemData." + resource + "Current" : prefix + resource]:
          meters[resource] - cost,
      });
      return;
    }
    const request = current.request;
    if (!request || request.id !== action.requestId) throw Error("O pedido mudou.");
    if (action.kind === "cancel") {
      update({ [field("request")]: null });
      return;
    }
    const leader = await read(request.leader);
    const grant = inspirationState(leader.systemData, edition).grant;
    if (
      !validInspiration(request, now) ||
      !grant ||
      grant.target !== id ||
      grant.id !== request.id ||
      !leadership(leader) ||
      (grant.extra && !leadership(leader)?.potential)
    )
      throw Error("A inspiração expirou ou ainda não foi concedida.");
    if (request.pool.attack && (shot?.id!==request.id || shot.wounds || shot.rerolled)) {
      throw Error("O ataque salvo já foi resolvido.");
    }
    const weakness = request.pool.attack && !!shot && !("commanderWeakness" in shot.dice && shot.dice.commanderWeakness) &&
      exposesWeakness(edition,readOrdemDossier(leader,edition).meters.nex);
    const rerollRequest = weakness ? {
      ...request,pool:{...request.pool,bonus:request.pool.bonus+weaknessBonuses().attack},
    } : request;
    let i = 0;
    const result = inspiredRoll(
      edition,
      rerollRequest,
      grant.extra,
      (faces) => 1 + Math.floor(numbers[i++] * faces),
    );
    const patch: Record<string,unknown> = { [field("request")]: null };
    const inspirationBonus = weakness ? weaknessBonuses().attack : 0;
    if (request.pool.attack && shot) {
      const next = rerollArsenalShot(shot,{...result,inspirationBonus});
      result.outcome = next.outcome;
      patch["systemData."+arsenalShotPath(edition)] = next.shot;
    }
    update(patch);
    markRoll(tx, uid, log);
    tx.set(
      log,
      publicRollData(campaignId, {
        rollerUid: uid,
        rollerName: actor.playerName || actor.name,
        system: "ordem_paranormal",
        rollType: request.pool.attack ? "ordem_attack" : "ordem_check",
        label: result.label,
        summary: [
          weakness ? "Inspirar Confiança · Indicar Fraquezas" : "Inspirar Confiança",
          result.formula + " = " + result.total,
          "DT " + result.difficulty,
          result.outcome,
        ].join(" · "),
        outcome: result.outcome.startsWith("Falha") ? "failure" : result.outcome.endsWith("crítico") ? "critical" : "success",
        details: {
          characterId: id,
          edition,
          dice: result.dice,
          diceSides: result.diceSides,
          formula: result.formula,
          total: result.total,
          difficulty: result.difficulty,
        },
      }),
    );
    return {...result,inspirationBonus};
  });
}
