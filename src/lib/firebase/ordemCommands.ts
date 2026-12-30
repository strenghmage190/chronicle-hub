import { horrorRules, resolveHorror } from "../systems/ordemHorror";
import { advanceField, rollDie } from "@/components/devkit/ordemField";
import { resistance, wornProtection } from "@/components/devkit/ordemProtection";
import { danger } from "@/components/devkit/ordemGuard";
import { martialPath } from "@/lib/systems/ordemMartial";
import { spendEffortFields } from "./ordemEffort";
import {
  collection,
  doc,
  getDocsFromServer,
  query,
  where,
  runTransaction,
  serverTimestamp,
  type Transaction,
  type CollectionReference,
} from "firebase/firestore";
import { ordemEdition, readOrdemDossier } from "@/components/character/ordemDossierData";
import { advancePowerTurn } from "@/components/devkit/ordemPowers";
import {
  ordersOf,
  ordersPath,
  validDamage,
  standardOrder,
  exposesWeakness,
  weaknessBonuses,
  validOrderTargets,
  type StandardOrder,
  type CommandGrant,
  validMovementTargets,
  type BreachAttack,
  type CommandEdition,
  type DamageSignal,
} from "@/lib/systems/ordemCommands";
import { commander } from "@/lib/systems/ordemInspiration";
import type { CampaignInitiativeState, CharacterData } from "../v5/types";
import { safeUuid } from "../utils";
import { requireFirebaseDb } from "./config";

const prefixFor = (edition: CommandEdition) => "systemData.ordemDossiers." + edition + ".meters.";
const fieldFor = (edition: CommandEdition, name: string) => "systemData." + ordersPath(edition) + "." + name;

async function agent(tx: Transaction, agents: CollectionReference, id: string, edition: CommandEdition) {
  const data = (await tx.get(doc(agents, id))).data() as CharacterData | undefined;
  if (
    !data ||
    data.isPrivate ||
    data.system !== "ordem_paranormal" ||
    ordemEdition(data.systemData?.ordemEdition) !== edition
  ) {
    throw Error("Ficha indisponível para a ordem.");
  }
  return data;
}

type Action =
  | { kind: "strategy"; targets: string[] }
  | { kind: "standard"; ability: StandardOrder; targets: string[] }
  | { kind: "damage"; signal: DamageSignal }
  | { kind: "breach"; source: string; signalId: string; recipient: string }
  | { kind: "turn" };

export async function changeOrders(
  campaignId: string,
  id: string,
  uid: string,
  edition: CommandEdition,
  action: Action,
) {
  const db = requireFirebaseDb();
  const agents = collection(db, "campaigns", campaignId, "characters");
  const event = safeUuid();
  const dice = turnDice();
  const leaders = action.kind === "turn" ? await turnLeaders(campaignId, id) : [];
  return runTransaction(db, async (tx) => {
    const own = action.kind === "turn" ? (await tx.get(doc(agents, id))).data() as CharacterData | undefined : await agent(tx, agents, id, edition);
    if (own?.userId !== uid || own.system !== "ordem_paranormal" || ordemEdition(own.systemData?.ordemEdition) !== edition) throw Error("Use a sua própria ficha.");
    const { meters, commandNex, value } = readOrdemDossier(own, edition);
    const command = commander(edition, meters.identity.role, "Comandante de Campo", commandNex);
    const orders = ordersOf(own.systemData, edition);
    const prefix = prefixFor(edition);
    const now = Date.now();
    const update = (patch: Record<string, unknown>) =>
      tx.update(doc(agents, id), { ...patch, updatedAt: serverTimestamp() });
    const pay = (cost: number, minimum = cost) => spendEffortFields(own, edition, cost, minimum);

    if (action.kind === "damage") {
      if (
        !validDamage(action.signal, now) ||
        action.signal.expires > now + 120_000 ||
        orders.damage?.id === action.signal.id
      ) {
        throw Error("Use o dano efetivo de um ataque recente.");
      }
      update({ [fieldFor(edition, "damage")]: action.signal });
      return;
    }
    const spentAction = meters.turnUses.some((name) =>
      ["Estrategista", "Liderar em Combate", "Oficial Comandante"].includes(name),
    );
    const weakness = exposesWeakness(edition, commandNex);
    if (action.kind === "standard") {
      const option = command && standardOrder(edition, action.ability, commandNex);
      if (!option || spentAction || !validOrderTargets(action.targets, id))
        throw Error("Confira o NEX, os aliados e a ação.");
      await Promise.all(action.targets.map((target) => agent(tx, agents, target, edition)));
      const grant: CommandGrant = { id: event, kind: action.ability, weakness };
      update({
        ...pay(option.cost),
        [prefix + "turnUses"]: [...meters.turnUses, option.name],
        [fieldFor(edition, "standard")]: {
          ...orders.standard,
          ...Object.fromEntries(action.targets.map((target) => [target, grant])),
        },
      });
      return;
    }
    if (action.kind === "strategy") {
      if (!command?.strategist || spentAction || !validMovementTargets(action.targets, value("int"), id))
        throw Error("Confira o Intelecto e a ação padrão.");
      await Promise.all(action.targets.map((target) => agent(tx, agents, target, edition)));
      update({
        ...pay(action.targets.length, 1),
        [prefix + "turnUses"]: [...meters.turnUses, "Estrategista"],
        [fieldFor(edition, "movementWeakness")]: {
          ...orders.movementWeakness,
          ...Object.fromEntries(action.targets.map((target) => [target, weakness])),
        },
        [fieldFor(edition, "movement")]: {
          ...orders.movement,
          ...Object.fromEntries(action.targets.map((target) => [target, event])),
        },
      });
      return;
    }
    if (action.kind === "breach") {
      if (
        !command?.breach ||
        meters.reaction ||
        meters.turnUses.includes("Brecha na Guarda") ||
        action.source === id ||
        action.source === action.recipient
      )
        throw Error("Confira a reação, a rodada e o aliado escolhido.");
      const source = await agent(tx, agents, action.source, edition);
      if (action.recipient !== id) await agent(tx, agents, action.recipient, edition);
      const signal = ordersOf(source.systemData, edition).damage;
      if (
        !signal ||
        signal.id !== action.signalId ||
        !validDamage(signal, now) ||
        orders.breach?.signal.id === signal.id
      ) {
        throw Error("O dano informado expirou ou já abriu uma brecha.");
      }
      update({
        ...pay(2),
        [prefix + "reaction"]: "Brecha na Guarda",
        [prefix + "turnUses"]: [...meters.turnUses, "Brecha na Guarda"],
        [fieldFor(edition, "breach")]: {
          id: event,
          recipient: action.recipient,
          signal,
          weakness: weakness && action.recipient !== id,
        },
      });
      return;
    }
    const live = (await tx.get(doc(db, "campaigns", campaignId, "liveState", "initiative"))).data() as CampaignInitiativeState | undefined;
    if (live?.active && live.entries.some(entry => entry.kind === "pc" && entry.characterId === id)) {
      throw Error("O Escudo inicia o turno desta ficha pela iniciativa.");
    }
    await writeTurn(tx, agents, id, own, edition, leaders, dice());
  });
}

export async function turnLeaders(campaignId: string, id?: string) {
  if (!id) return [];
  const agents = collection(requireFirebaseDb(), "campaigns", campaignId, "characters");
  const roster = await getDocsFromServer(query(agents, where("isPrivate", "==", false), where("system", "==", "ordem_paranormal")));
  return roster.docs.flatMap(snap => {
    const data = snap.data() as CharacterData;
    const edition = ordemEdition(data.systemData?.ordemEdition);
    if (snap.id === id || edition === "vigilia" || data.system !== "ordem_paranormal") return [];
    const orders = ordersOf(data.systemData, edition);
    return orders.movement?.[id] || orders.standard?.[id] ? [snap.id] : [];
  });
}

export function turnCharacter(state?: Pick<CampaignInitiativeState, "active" | "entries" | "turnIndex">) {
  const entry = state?.active ? state.entries[state.turnIndex] : undefined;
  return entry?.kind === "pc" ? entry.characterId : undefined;
}

// Repetições da mesma transação reaproveitam as faces já sorteadas.
export function turnDice() {
  const faces:number[] = [];
  return () => {
    let i=0;
    return (sides:number) => 1 + Math.floor((faces[i++] ??= Math.random())*sides);
  };
}

export async function advanceInitiativeCharacter(
  tx: Transaction, campaignId: string,
  before: CampaignInitiativeState | undefined, after: Omit<CampaignInitiativeState, "updatedAt">,
  leaders: string[], roll = rollDie,
) {
  const id = turnCharacter(after);
  if (!id || (turnCharacter(before) === id && before?.round === after.round)) return;
  const agents = collection(requireFirebaseDb(), "campaigns", campaignId, "characters");
  const own = (await tx.get(doc(agents, id))).data() as CharacterData | undefined;
  if (!own || own.system !== "ordem_paranormal") return;
  const edition = ordemEdition(own.systemData?.ordemEdition);
  if (edition==="arquivo" && before?.active && (after.round<before.round ||
      (after.round===before.round && after.turnIndex<=before.turnIndex))) return;
  if (edition !== "vigilia") await writeTurn(tx, agents, id, own, edition, leaders, roll);
}

async function writeTurn(tx: Transaction, agents: CollectionReference, id: string,
  own: CharacterData, edition: CommandEdition, leaders: string[], roll: typeof rollDie) {
  const { meters, martialState, bag, value } = readOrdemDossier(own, edition);
  const combatKey = "systemData." + martialPath(edition);
  const orders = ordersOf(own.systemData, edition);
  const prefix = prefixFor(edition);
  const claimed = { ...orders.claimedMovement };
  let move = false,
    markWeakness = false;
  const claimedStandard = { ...orders.claimedStandard };
  let standard: CommandGrant | undefined;
  const senders = await Promise.all(leaders.map(async leader => ({
    leader, data: (await tx.get(doc(agents, leader))).data() as CharacterData | undefined,
  })));
  for (const {leader, data} of senders) {
    if (!data || data.isPrivate || data.system !== "ordem_paranormal" ||
        ordemEdition(data.systemData?.ordemEdition) !== edition) continue;
    const leaderOrders = ordersOf(data.systemData, edition);
    const movement = leaderOrders.movement?.[id];
    if (movement && claimed[leader] !== movement) {
      claimed[leader] = movement;
      move = true;
      markWeakness ||= leaderOrders.movementWeakness?.[id] === true;
    }
    const grant = leaderOrders.standard?.[id];
    if (!grant || claimedStandard[leader] === grant.id) continue;
    claimedStandard[leader] = grant.id;
    markWeakness ||= grant.weakness && edition === "legado";
    if (!standard || grant.kind === "official") standard = grant;
  }
  const hazards=edition==="arquivo" && meters.effects.some(e=>e.poison || e.name==="Em chamas");
  const rules=hazards ? horrorRules((await tx.get(agents.parent!)).data()??{}) : {};
  const field = edition==="arquivo" ? advanceField(meters,value,meters.activePowers,
    type=>resistance(type,wornProtection(bag),meters.activePowers,{}).total,roll,undefined,(before,hit)=>{
      const result=resolveHorror(before,"pv",hit,rules,value,roll);
      if (result) Object.assign(before,result);
    }) : undefined;
  const turn = field?.patch ?? advancePowerTurn(meters);
  const effects = turn.activePowers.filter((power) => !power.passive);
  if (move)
    effects.push({
      name: "Estrategista",
      duration: "Turno",
      affinity: "",
      note: "Uma ação de movimento adicional neste turno.",
      bonuses: { extraMove: 1 },
    });
  if (standard)
    effects.push({
      name: standard.kind === "official" ? "Oficial Comandante" : "Liderar em Combate",
      duration: "Turno",
      affinity: "",
      note: "Uma ação padrão adicional neste turno.",
      bonuses: {
        extraStandard: 1,
        ...(standard.kind === "official" && edition === "legado" && { immuneTerrain: 1 }),
      },
    });
  if (markWeakness && edition === "legado")
    effects.push({
      name: "Indicar Fraquezas",
      duration: "Turno",
      affinity: "",
      note: "+2 no ataque e +1 na margem de ameaça.",
      bonuses: weaknessBonuses(),
    });
  const regeneration = meters.activePowers.find((power) => power.bonuses?.regen)?.bonuses?.regen ?? 0;
  const fastHealing =
    meters.activePowers.find((power) => power.bonuses?.fastHealing)?.bonuses?.fastHealing ?? 0;
  const gain = fastHealing + Math.min(regeneration, Math.max(0, Math.floor(meters.pvMax / 2) - meters.pv));
  tx.update(doc(agents, id), {
    updatedAt: serverTimestamp(),
    [prefix + "effortSpent"]: 0,
    ...(Object.keys(martialState).length > 0 && {
      [combatKey]: { ...martialState, strike: null, pending: null, prone: null, maneuver: null, counterUsed: false,
        ...(martialState.extraRound === "manual" && { extraRound: null }) },
    }),
    ...(field && {
      [prefix+"effects"]: JSON.parse(JSON.stringify(field.patch.effects)),
      [prefix+"danger"]: danger(meters,field.patch),
      [prefix+"turnLog"]:field.log,
      ...(field.patch.horrorLog!==meters.horrorLog && {[prefix+"horrorLog"]:field.patch.horrorLog}),
      [prefix+"used"]:field.patch.used,
      "systemData.pvCurrent":field.patch.pv,
    }),
    ...(!field && gain > 0 && {
      [edition === "arquivo" ? "systemData.pvCurrent" : prefix + "pv"]: Math.min(
        meters.pvMax,
        meters.pv + gain,
      ),
    }),
    [fieldFor(edition, "claimedMovement")]: claimed,
    [fieldFor(edition, "claimedStandard")]: claimedStandard,
    [prefix + "reaction"]: "",
    [prefix + "blocked"]: false,
    [prefix + "turnUses"]: turn.turnUses,
    [prefix + "activePowers"]: effects,
  });
}

export async function consumeBreach(
  tx: Transaction,
  agents: CollectionReference,
  id: string,
  edition: CommandEdition,
  actor: CharacterData,
  attack: BreachAttack,
  defense: number,
) {
  const leader = await agent(tx, agents, attack.leader, edition);
  const orders = ordersOf(actor.systemData, edition);
  const breach = ordersOf(leader.systemData, edition).breach;
  if (
    breach?.id !== attack.grant.id ||
    breach.recipient !== id ||
    breach.signal.defense !== defense ||
    !validDamage(breach.signal, Date.now()) ||
    orders.claimedAttack?.[attack.leader] === breach.id
  )
    throw Error("A brecha expirou ou já foi usada.");
  return { ...orders, claimedAttack: { ...orders.claimedAttack, [attack.leader]: breach.id } };
}
