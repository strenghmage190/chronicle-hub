import {
  collection,
  doc,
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
  validMovementTargets,
  type BreachAttack,
  type CommandEdition,
  type DamageSignal,
} from "@/lib/systems/ordemCommands";
import { commander } from "@/lib/systems/ordemInspiration";
import type { CharacterData } from "../v5/types";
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
  | { kind: "damage"; signal: DamageSignal }
  | { kind: "breach"; source: string; signalId: string; recipient: string }
  | { kind: "turn"; movements: { leader: string; id: string }[] };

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
  return runTransaction(db, async (tx) => {
    const own = await agent(tx, agents, id, edition);
    if (own.userId !== uid) throw Error("Use a sua própria ficha.");
    const { meters, value } = readOrdemDossier(own, edition);
    const command = commander(edition, meters.identity.role, meters.identity.trail, meters.nex);
    const orders = ordersOf(own.systemData, edition);
    const prefix = prefixFor(edition);
    const resource = meters.determination ? "pd" : "pe";
    const now = Date.now();
    const update = (patch: Record<string, unknown>) =>
      tx.update(doc(agents, id), { ...patch, updatedAt: serverTimestamp() });
    function pay(cost: number) {
      if (meters[resource] < cost) throw Error("Saldo insuficiente.");
      return {
        [edition === "arquivo" ? "systemData." + resource + "Current" : prefix + resource]:
          meters[resource] - cost,
      };
    }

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
    if (action.kind === "strategy") {
      if (
        !command?.strategist ||
        meters.turnUses.includes("Estrategista") ||
        !validMovementTargets(action.targets, value("int"), id)
      )
        throw Error("Confira o Intelecto e a ação padrão.");
      await Promise.all(action.targets.map((target) => agent(tx, agents, target, edition)));
      update({
        ...pay(action.targets.length),
        [prefix + "turnUses"]: [...meters.turnUses, "Estrategista"],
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
        [fieldFor(edition, "breach")]: { id: event, recipient: action.recipient, signal },
      });
      return;
    }
    const claimed = { ...orders.claimedMovement };
    let move = false;
    for (const item of action.movements) {
      const leader = await agent(tx, agents, item.leader, edition);
      const movement = ordersOf(leader.systemData, edition).movement?.[id];
      if (movement !== item.id || claimed[item.leader] === item.id) continue;
      claimed[item.leader] = item.id;
      move = true;
    }
    const turn = advancePowerTurn(meters);
    const effects = turn.activePowers.filter((power) => !power.passive);
    if (move)
      effects.push({
        name: "Estrategista",
        duration: "Turno",
        affinity: "",
        note: "Uma ação de movimento adicional neste turno.",
        bonuses: { extraMove: 1 },
      });
    const regeneration = meters.activePowers.find((power) => power.bonuses?.regen)?.bonuses?.regen ?? 0;
    const fastHealing =
      meters.activePowers.find((power) => power.bonuses?.fastHealing)?.bonuses?.fastHealing ?? 0;
    const gain = fastHealing + Math.min(regeneration, Math.max(0, Math.floor(meters.pvMax / 2) - meters.pv));
    update({
      ...(gain > 0 && {
        [edition === "arquivo" ? "systemData.pvCurrent" : prefix + "pv"]: Math.min(
          meters.pvMax,
          meters.pv + gain,
        ),
      }),
      [fieldFor(edition, "claimedMovement")]: claimed,
      [prefix + "reaction"]: "",
      [prefix + "blocked"]: false,
      [prefix + "turnUses"]: turn.turnUses,
      [prefix + "activePowers"]: effects,
    });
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
