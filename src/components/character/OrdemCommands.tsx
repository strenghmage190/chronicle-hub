"use client";

import { useState } from "react";
import { changeOrders } from "@/lib/firebase/ordemCommands";
import {
  ordersOf,
  validDamage,
  standardOrder,
  validOrderTargets,
  exposesWeakness,
  type StandardOrder,
  validMovementTargets,
  type BreachAttack,
  type CommandEdition,
} from "@/lib/systems/ordemCommands";
import { commander } from "@/lib/systems/ordemInspiration";
import type { CharacterData } from "@/lib/v5/types";
import type { Weapon } from "../devkit/ordemCombat";
import { readOrdemDossier } from "./ordemDossierData";

export type RecentDamage = { id: string; expires: number; total: number };

type Props = {
  campaignId: string;
  edition: CommandEdition;
  character: CharacterData;
  uid: string;
  allies: CharacterData[];
  damage?: RecentDamage;
  weapons: Weapon[];
  openAttack: (key: string, attack: BreachAttack) => void;
};

export function OrdemCommands({
  campaignId,
  edition,
  character,
  uid,
  allies,
  damage,
  weapons,
  openAttack,
}: Props) {
  const [targets, setTargets] = useState<string[]>([]);
  const [standardKind, setStandardKind] = useState<StandardOrder>("official");
  const [standardTargets, setStandardTargets] = useState<string[]>([]);
  const [standardConfirmed, setStandardConfirmed] = useState(false);
  const [range, setRange] = useState(false);
  const [target, setTarget] = useState("");
  const [defense, setDefense] = useState("");
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("");
  const [recipient, setRecipient] = useState(character.id);
  const [inReach, setInReach] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const { meters, commandNex, value } = readOrdemDossier(character, edition);
  const command = commander(edition, meters.identity.role, "Comandante de Campo", commandNex);
  const orders = ordersOf(character.systemData, edition);
  const unit = meters.determination ? "PD" : "PE";
  const balance = meters.determination ? meters.pd : meters.pe;
  const now = Date.now();
  const team = [character, ...allies];
  const movements = allies.flatMap((leader) => {
    const move = ordersOf(leader.systemData, edition).movement?.[character.id];
    return move && orders.claimedMovement?.[leader.id] !== move ? [{ leader: leader.id, id: move }] : [];
  });
  const standards = allies.flatMap((leader) => {
    const grant = ordersOf(leader.systemData, edition).standard?.[character.id];
    return grant && orders.claimedStandard?.[leader.id] !== grant.id
      ? [{ leader: leader.id, id: grant.id }]
      : [];
  });
  const standardOptions = command
    ? (["lead", "official"] as const).flatMap((kind) => {
        const option = standardOrder(edition, kind, commandNex);
        return option ? [{ kind, ...option }] : [];
      })
    : [];
  const chosenOrder = standardOptions.find((option) => option.kind === standardKind) ?? standardOptions[0];
  const spentAction = meters.turnUses.some((name) =>
    ["Estrategista", "Liderar em Combate", "Oficial Comandante"].includes(name),
  );
  const breachAttacks = team.flatMap((leader) => {
    const grant = ordersOf(leader.systemData, edition).breach;
    return grant?.recipient === character.id &&
      orders.claimedAttack?.[leader.id] !== grant.id &&
      validDamage(grant.signal, now)
      ? [{ leader: leader.id, grant }]
      : [];
  });
  const eligibleDamage = allies.filter((ally) => {
    const signal = ordersOf(ally.systemData, edition).damage;
    return !!signal && validDamage(signal, now) && signal.id !== orders.breach?.signal.id;
  });
  const selected = eligibleDamage.find((ally) => ally.id === source);
  const signal = selected && ordersOf(selected.systemData, edition).damage;
  const readyDamage =
    allies.some((ally) => {
      const { meters: peer, commandNex: peerCommand } = readOrdemDossier(ally, edition);
      return commander(edition, peer.identity.role, "Comandante de Campo", peerCommand)?.breach;
    }) &&
    damage &&
    damage.expires > now &&
    damage.id !== orders.damage?.id;
  const nextSignal = damage && {
    id: damage.id,
    expires: damage.expires,
    target: target.trim(),
    defense: Number(defense),
    damage: Number(amount),
  };

  async function act(action: Parameters<typeof changeOrders>[4], success: string) {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      await changeOrders(campaignId, character.id, uid, edition, action);
      setStatus(success);
    } catch (err) {
      setStatus(err instanceof Error && !("code" in err) ? err.message : "Não foi possível salvar a ordem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset disabled={busy} className="ordem-live-limits ordem-advancement">
      <legend>Ordens de combate</legend>
      <button
        type="button"
        onClick={() => void act({ kind: "turn" }, "Turno iniciado.")}
      >
        Iniciar próximo turno{movements.length > 0 && " · receber ação de movimento"}
        {standards.length > 0 && " · receber ação padrão"}
      </button>
      {readyDamage && nextSignal && (
        <details>
          <summary>Confirmar dano para Brecha na Guarda</summary>
          <label>
            Inimigo atingido
            <input maxLength={80} value={target} onChange={(e) => setTarget(e.target.value)} />
          </label>
          <label>
            Defesa do inimigo
            <input
              type="number"
              min="1"
              max="999"
              value={defense}
              onChange={(e) => setDefense(e.target.value)}
            />
          </label>
          <label>
            Dano efetivo
            <input
              type="number"
              min="1"
              max={damage.total}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={!validDamage(nextSignal, now) || nextSignal.damage > damage.total}
            onClick={() =>
              void act({ kind: "damage", signal: nextSignal }, "Dano confirmado para o Comandante.")
            }
          >
            Confirmar dano
          </button>
        </details>
      )}
      {command?.strategist && (
        <details>
          <summary>Estrategista</summary>
          <p>
            Gaste uma ação padrão e 1 {unit} por aliado em alcance {command.range}. Você pode escolher até{" "}
            {Math.max(0, value("int"))}.
          </p>
          {allies.map((ally) => (
            <label key={ally.id}>
              <input
                type="checkbox"
                checked={targets.includes(ally.id)}
                onChange={(e) =>
                  setTargets(
                    e.target.checked ? [...targets, ally.id] : targets.filter((id) => id !== ally.id),
                  )
                }
              />
              {ally.name}
            </label>
          ))}
          <label>
            <input type="checkbox" checked={range} onChange={(e) => setRange(e.target.checked)} /> Confirmo o
            alcance e a ação padrão
          </label>
          <button
            type="button"
            disabled={
              !range ||
              !validMovementTargets(targets, value("int"), character.id) ||
              balance < targets.length ||
              spentAction
            }
            onClick={() =>
              void act({ kind: "strategy", targets }, "Ordem enviada para o próximo turno dos aliados.")
            }
          >
            Direcionar aliados
          </button>
        </details>
      )}
      {command && exposesWeakness(edition, commandNex) && (
        <p>Indicar Fraquezas · aliados sob suas ordens recebem +2 no ataque e +1 pela margem de ameaça.</p>
      )}
      {chosenOrder && (
        <details>
          <summary>
            {standardOptions.length > 1 ? "Liderar em Combate e Oficial Comandante" : chosenOrder.name}
          </summary>
          {standardOptions.length > 1 && (
            <label>
              Ordem de ação padrão
              <select
                value={chosenOrder.kind}
                onChange={(event) => {
                  setStandardKind(event.target.value === "lead" ? "lead" : "official");
                  setStandardConfirmed(false);
                }}
              >
                {standardOptions.map((option) => (
                  <option key={option.kind} value={option.kind}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p>
            {chosenOrder.cost} {unit} · ação {chosenOrder.full ? "completa" : "padrão"} · alcance{" "}
            {chosenOrder.reach}.{chosenOrder.terrain && " Os aliados também ignoram terreno difícil."}
          </p>
          {allies.map((ally) => (
            <label key={ally.id}>
              <input
                type="checkbox"
                checked={standardTargets.includes(ally.id)}
                onChange={(event) => {
                  setStandardTargets(
                    event.target.checked
                      ? [...standardTargets, ally.id]
                      : standardTargets.filter((id) => id !== ally.id),
                  );
                  setStandardConfirmed(false);
                }}
              />
              {ally.name}
            </label>
          ))}
          <label>
            <input
              type="checkbox"
              checked={standardConfirmed}
              onChange={(event) => setStandardConfirmed(event.target.checked)}
            />
            Confirmo a ação {chosenOrder.full ? "completa" : "padrão"} e todos os aliados{" "}
            {edition === "arquivo" ? "visíveis " : ""}em alcance {chosenOrder.reach}
          </label>
          <button
            type="button"
            disabled={
              !standardConfirmed ||
              spentAction ||
              balance < chosenOrder.cost ||
              !validOrderTargets(standardTargets, character.id) ||
              standardTargets.some((id) => !allies.some((ally) => ally.id === id))
            }
            onClick={() =>
              void act(
                { kind: "standard", ability: chosenOrder.kind, targets: standardTargets },
                "Ação padrão enviada para o próximo turno.",
              ).then(() => setStandardConfirmed(false))
            }
          >
            Usar {chosenOrder.name} · {chosenOrder.cost} {unit}
          </button>
        </details>
      )}
      {command?.breach && (
        <details>
          <summary>Brecha na Guarda</summary>
          <label>
            Dano confirmado por aliado
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                setRecipient(character.id);
                setInReach(false);
              }}
            >
              <option value="">Escolher dano</option>
              {eligibleDamage.map((ally) => (
                <option key={ally.id} value={ally.id}>
                  {ally.name} · {ordersOf(ally.systemData, edition).damage?.target}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quem faz o ataque
            <select
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setInReach(false);
              }}
            >
              {team
                .filter((ally) => ally.id !== source)
                .map((ally) => (
                  <option key={ally.id} value={ally.id}>
                    {ally.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={inReach} onChange={(e) => setInReach(e.target.checked)} />
            Confirmo que o inimigo e o combatente estão em alcance curto
          </label>
          <button
            type="button"
            disabled={
              !signal ||
              !inReach ||
              !!meters.reaction ||
              balance < 2 ||
              meters.turnUses.includes("Brecha na Guarda")
            }
            onClick={() =>
              signal &&
              void act(
                { kind: "breach", source, signalId: signal.id, recipient },
                "Ataque adicional concedido.",
              )
            }
          >
            Abrir brecha · 2 {unit}
          </button>
        </details>
      )}
      {breachAttacks.map((attack) => (
        <div key={attack.grant.id}>
          <strong>Brecha na Guarda · {attack.grant.signal.target}</strong>
          <label>
            Arma para o ataque adicional
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) openAttack(e.target.value, attack);
              }}
            >
              <option value="">Escolher arma equipada</option>
              {weapons.map((weapon) => (
                <option key={weapon.key ?? weapon.name} value={weapon.key ?? weapon.name}>
                  {weapon.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      ))}
      {status && <p role="status">{status}</p>}
    </fieldset>
  );
}
