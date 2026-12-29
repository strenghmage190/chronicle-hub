"use client";

import { useRef, useState } from "react";
import { changeMartial } from "@/lib/firebase/ordemMartial";
import { extraAttackLimit, shoveBonus, type MartialState, type MartialFollowUp } from "@/lib/systems/ordemMartial";
import type { CommandEdition } from "@/lib/systems/ordemCommands";
import type { Weapon } from "../devkit/ordemCombat";

type Props = {
  cid: string; id: string; edition: CommandEdition; nex: number; unit: string;
  powers: { extra: boolean; counter: boolean; force: boolean; breath: boolean };
  state: MartialState; blocked: boolean; vigor: number; pv: number; pvMax: number; weapons: Weapon[];
  attack: (key: string, followUp: MartialFollowUp) => void;
};

export function OrdemMartial({ cid, id, edition, nex, unit, powers, state, blocked, vigor, pv, pvMax, weapons, attack }: Props) {
  const [count, setCount] = useState(1);
  const [attacker, setAttacker] = useState("");
  const [defense, setDefense] = useState("15");
  const [inflicted, setInflicted] = useState("");
  const [opposition, setOpposition] = useState("");
  const [renew, setRenew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const { pending, strike, maneuver, healing } = state;
  const attacks = extraAttackLimit(edition, nex);
  const eligible = pending?.kind === "extra" && edition === "arquivo" ? weapons : weapons.filter(w => w.skill === "Luta");
  const retry = !!strike && state.forceUsed === strike.id && !!maneuver?.tied;
  const canForce = powers.force && strike?.hit && strike.melee && strike.damage !== undefined &&
    (state.forceUsed !== strike.id || retry);
  const damage = inflicted === "" ? strike?.damage ?? 0 : Number(inflicted);
  const canManoeuvre = canForce && opposition !== "" && Number.isSafeInteger(Number(opposition)) &&
    damage >= 0 && damage <= strike.damage!;

  async function act(action: Parameters<typeof changeMartial>[3]) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await changeMartial(cid, id, edition, action);
      setRenew(false);
    } catch (err) {
      setError(err instanceof Error && !("code" in err) ? err.message : "Não foi possível registrar a habilidade.");
    } finally {
      setBusy(false);
      running.current = false;
    }
  }
  return <details className="ordem-live-limits ordem-advancement">
    <summary>Habilidades de combate</summary>
    <fieldset disabled={busy}>
      {pending && <div className="ol-actions">
        <p>{pending.name} · {pending.remaining} ataque(s) restante(s)</p>
        {eligible.map(weapon => <button type="button" key={weapon.key ?? weapon.name}
          onClick={() => attack(weapon.key ?? weapon.name, pending)}>Atacar {pending.name} com {weapon.name}</button>)}
        {!eligible.length && <small>Equipe uma arma elegível.</small>}
        <button type="button" onClick={() => void act({ kind: "cancel", pending: pending.id })}>Encerrar ataques adicionais</button>
      </div>}
      {powers.extra && !pending && <div className="ol-actions">
        {attacks > 1 && <label>Quantidade de ataques adicionais
          <select aria-label="Quantidade de ataques adicionais" value={Math.min(count, attacks)} onChange={e => setCount(+e.target.value)}>
            {Array.from({ length: attacks }, (_, index) => <option key={index + 1}>{index + 1}</option>)}
          </select>
        </label>}
        <button type="button" disabled={!strike?.target || edition === "legado" && !strike.melee}
          onClick={() => strike && void act({ kind: "extra", strike: strike.id, count: Math.min(count, attacks) })}>
          Ataque Extra · {2 * Math.min(count, attacks)} {unit}
        </button>
        <small>{strike?.target ? "Alvo · " + strike.target.name : "Registre o alvo na rolagem de ataque."}</small>
      </div>}
      {powers.counter && !pending && <div className="ol-actions">
        {blocked && !state.counterUsed ? <>
          <label>Atacante no alcance corpo a corpo<input aria-label="Atacante no alcance corpo a corpo" value={attacker} maxLength={80}
            onChange={e => setAttacker(e.target.value)} /></label>
          <label>Defesa do atacante<input aria-label="Defesa do atacante" type="number" min={1} max={999} value={defense}
            onChange={e => setDefense(e.target.value)} /></label>
          <button type="button" disabled={!attacker.trim() || !Number.isInteger(+defense) || +defense < 1 || +defense > 999}
            onClick={() => void act({ kind: "counter", target: { name: attacker.trim(), defense: Number(defense) } })}>Revidar · 2 {unit}</button>
        </> : <small>{state.counterUsed ? "Revidar foi usado após este bloqueio." : "Revidar fica disponível após aplicar um bloqueio."}</small>}
      </div>}
      {canForce && <div className="ol-actions" key={strike.id}>
        <label>Dano efetivo após RD<input aria-label="Dano efetivo após RD" type="number" min={0} max={strike.damage}
          value={inflicted === "" ? strike.damage : inflicted} disabled={retry} onChange={e => setInflicted(e.target.value)} /></label>
        <label>Total do teste oposto<input aria-label="Total do teste oposto" type="number" value={opposition}
          onChange={e => setOpposition(e.target.value)} /></label>
        <button type="button" disabled={!canManoeuvre || retry && maneuver?.kind !== "trip"} onClick={() => void act({
          kind: "trip", strike: strike.id, inflicted: damage, opposition: +opposition,
        })}>Derrubar · {retry ? "repetir teste" : "1 " + unit}</button>
        <button type="button" disabled={!canManoeuvre || retry && maneuver?.kind !== "shove"} onClick={() => void act({
          kind: "shove", strike: strike.id, inflicted: damage, opposition: +opposition,
        })}>Empurrar · +{retry ? maneuver?.bonus : shoveBonus(damage)} · {retry ? "repetir teste" : "1 " + unit}</button>
      </div>}
      {maneuver && <p role="status">{maneuver.target} · {maneuver.kind === "trip" ? "Derrubar" : "Empurrar"} · {maneuver.total} contra {maneuver.opposing} · {
        maneuver.tied ? "Empate. Role de novo com o oponente." : maneuver.won ? maneuver.kind === "trip" ? "Alvo derrubado"
          : "Empurrado " + maneuver.distance.toLocaleString("pt-BR") + " m" : "Manobra resistida"
      }</p>}
      {powers.force && state.prone && !pending &&
        <button type="button" onClick={() => void act({ kind: "prone" })}>Atacar alvo derrubado · 1 {unit}</button>}
      {powers.breath && <div className="ol-actions">
        <button type="button" disabled={(state.breaths ?? 0) >= vigor || pv <= 0 || pv >= pvMax}
          onClick={() => void act({ kind: "breath" })}>Pegar Fôlego · ação de movimento · 2 {unit}</button>
        <small>Usos na missão · {state.breaths ?? 0}/{vigor}</small>
        {healing && <small role="status">Dados {healing.dice.join(" e ")} · recuperou {healing.restored} PV</small>}
        {!!state.breaths && (renew
          ? <button type="button" onClick={() => void act({ kind: "mission" })}>Confirmar nova missão</button>
          : <button type="button" onClick={() => setRenew(true)}>Nova missão</button>)}
      </div>}
      {error && <p role="alert">{error}</p>}
    </fieldset>
  </details>;
}
