"use client";

import { OrdemCommands, type RecentDamage } from "./OrdemCommands";
import type { Weapon } from "../devkit/ordemCombat";
import type { BreachAttack } from "@/lib/systems/ordemCommands";
import { useEffect, useState } from "react";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { changeInspiration } from "@/lib/firebase/ordemInspiration";
import { readOrdemDossier, ordemEdition } from "./ordemDossierData";
import { commander, inspirationState, validInspiration } from "@/lib/systems/ordemInspiration";
import type { CharacterData } from "@/lib/v5/types";
import type { OrdemRollRecord } from "../devkit/OrdemRollModal";

type Props = {
  campaignId: string;
  character: CharacterData;
  uid: string;
  edition: "arquivo" | "legado";
  roll?: OrdemRollRecord;
  arsenal?: boolean;
  damage?: RecentDamage;
  weapons?: Weapon[];
  openAttack?: (key:string, attack:BreachAttack)=>void;
  onResult: (result: OrdemRollRecord) => void;
};

export function OrdemInspiration({ campaignId, character, uid, edition, roll, arsenal, damage, weapons, openAttack, onResult }: Props) {
  const [open, setOpen] = useState(false);
  const [team, setTeam] = useState<CharacterData[]>([]);
  const [leaderId, setLeader] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [inRange, setInRange] = useState(false);
  const [now, setNow] = useState(Date.now);
  const { request, grant, lastTest } = inspirationState(character.systemData, edition);

  useEffect(
    () =>
      open
        ? subscribeCampaignCharacters(campaignId, setTeam, () => setMessage("Equipe indisponível."))
        : undefined,
    [campaignId, open],
  );
  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [open]);

  const allies = team.filter(
    (agent) =>
      !agent.isPrivate &&
      agent.system === "ordem_paranormal" &&
      agent.userId !== uid &&
      ordemEdition(agent.systemData?.ordemEdition) === edition,
  );
  const leadership = (agent: CharacterData) => {
    const { meters, commandNex } = readOrdemDossier(agent, edition);
    return commander(edition, meters.identity.role, "Comandante de Campo", commandNex);
  };
  const ready = leadership(character);
  const leader = allies.find((agent) => agent.id === request?.leader);
  const approved = leader && inspirationState(leader.systemData, edition).grant;
  const canRoll =
    request &&
    !!request.pool.attack === !!arsenal &&
    validInspiration(request, now) &&
    approved?.id === request.id &&
    approved.target === character.id;

  async function act(action: Parameters<typeof changeInspiration>[1]) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await changeInspiration({ campaignId, id: character.id, uid, edition }, action);
      if (result) {
        onResult(result);
        setMessage(
          result.label + " · " + result.outcome + " · " + result.total + " na DT " + result.difficulty,
        );
      } else if (action.kind === "grant") {
        setInRange(false);
      }
    } catch (error) {
      setMessage(
        error instanceof Error && !("code" in error)
          ? error.message
          : "Não foi possível salvar a inspiração.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <details
      className="ol-sheet ordem-live-limits ordem-advancement"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>Inspirar Confiança{request ? " · pedido enviado" : ""}</summary>
      {open && (
        <>
          {request ? (
            <>
              <p>
                {request.label} ·{" "}
                {request.expires <= now
                  ? "Pedido expirado"
                  : canRoll
                    ? "Inspiração concedida"
                    : "Aguardando o Comandante"}
              </p>
              {request.pool.attack && !arsenal && <small>Abra Combate e escolha Retomar ataque no Arsenal.</small>}
              {canRoll && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void act({ kind: "reroll", requestId: request.id })}
                >
                  Refazer teste
                </button>
              )}
              <button
                type="button"
                disabled={busy || !!canRoll}
                onClick={() => void act({ kind: "cancel", requestId: request.id })}
              >
                Cancelar pedido
              </button>
            </>
          ) : roll?.inspirationPool &&
            roll.inspirationPool.expires > now &&
            lastTest !== roll.inspirationPool.id ? (
            <>
              <p>
                Teste recente · {roll.label} · {roll.total}
              </p>
              <label>
                Comandante de Campo
                <select value={leaderId} onChange={(e) => setLeader(e.target.value)}>
                  <option value="">Escolher aliado</option>
                  {allies.filter(leadership).map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busy || !leaderId}
                onClick={() =>
                  void act({
                    kind: "request",
                    leader: leaderId,
                    label: roll.label,
                    difficulty: roll.difficulty,
                    pool: roll.inspirationPool!,
                  })
                }
              >
                Pedir inspiração
              </button>
            </>
          ) : (
            <small>Role um teste de perícia ou atributo na ficha para pedir inspiração.</small>
          )}
          {ready && !arsenal && (
            <>
              <label>
                <input type="checkbox" checked={inRange} onChange={(e) => setInRange(e.target.checked)} />{" "}
                Aliado em alcance {ready.range}
              </label>
              {allies.map((ally) => {
                const incoming = inspirationState(ally.systemData, edition).request;
                if (!incoming || incoming.leader !== character.id || !validInspiration(incoming, now))
                  return null;
                const granted = grant?.id === incoming.id;
                const { meters } = readOrdemDossier(character, edition);
                const unit = meters.determination ? "PD" : "PE";
                const balance = meters.determination ? meters.pd : meters.pe;
                const disabled = granted || busy || !inRange || !!meters.reaction;
                return (
                  <div key={incoming.id} className="ol-actions">
                    <p>
                      {ally.name} · {incoming.label}
                      {granted && " · inspiração concedida"}
                    </p>
                    <button
                      type="button"
                      disabled={disabled || balance < 2}
                      onClick={() =>
                        void act({ kind: "grant", target: ally.id, requestId: incoming.id, extra: false })
                      }
                    >
                      Inspirar · 2 {unit}
                    </button>
                    {ready.potential && (
                      <button
                        type="button"
                        disabled={disabled || balance < 4}
                        onClick={() =>
                          void act({ kind: "grant", target: ally.id, requestId: incoming.id, extra: true })
                        }
                      >
                        Inspirar Potencial · 4 {unit} · +2d20
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}
          {!arsenal && openAttack && <OrdemCommands campaignId={campaignId} character={character} edition={edition}
            uid={uid} allies={allies} damage={damage} weapons={weapons ?? []} openAttack={openAttack} />}
          {message && <p role="status">{message}</p>}
        </>
      )}
    </details>
  );
}
