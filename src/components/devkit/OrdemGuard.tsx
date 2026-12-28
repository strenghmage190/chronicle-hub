"use client";
import { receiveHit, elements } from "./ordemCatalogEffects";
import { bonus, guardBonus } from "./ordemBonuses";
import { OrdemCombatSeal } from "./OrdemCombatSeal";

import { useState, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Shield, HeartPulse, ShieldHalf, Swords, Footprints } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { OrdemAffinity } from "./OrdemAffinity";
import { fieldReflexes } from "./ordemPowers";
import { defenses } from "./ordemGuard";
import type { Edition } from "./ordemRoll";
import type { sampleMeters } from "./OrdemMeters";
import "./ordem-guard.css";

type Stats = ReturnType<typeof sampleMeters>;
type Props = {
  edition: Edition;
  stats: Stats;
  value: (key: string) => number;
  update: (patch: Partial<Stats>) => void;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  combatBar?: HTMLElement | null;
  armor: number;
  spend: () => void;
  applyDamage?: (patch: Partial<Stats>, spendArmor: boolean, hit:number) => void;
};
export function OrdemGuard({ combatBar, stats, value, edition, update, host, skin, armor, spend, applyDamage }: Props) {
  const [mode, setMode] = useState<"defense" | "survival" | null>(null);
  const [amount, setAmount] = useState("");
  const [cover, setCover] = useState(0);
  const [range, setRange] = useState(0);
  const [reduction, setReduction] = useState(false);
  const [damageType, setDamageType] = useState("Físico");
  const [massive, setMassive] = useState(false);
  const paranormal = damageType === "Paranormal" || elements.includes(damageType);
  const beta = edition === "vigilia", legacy = edition === "legado";
  const { danger: state, reaction, effects } = stats;
  const vulnerable = effects.some(e => e.name === "Vulnerável");
  const extra = guardBonus(stats.activePowers, stats.protection, damageType);
  const guard = defenses(edition, value, stats.protection + extra.defense - (vulnerable ? 2 : 0));
  if (bonus(stats.activePowers, ["blockVig"])) guard.block += value("vig");
  const trained = (key: string) => value(key) > (key === "Reflexos" ? fieldReflexes(stats.activePowers) : 0);
  const dodge = guard.dodge + (stats.activePowers.some(item => item.protectiveField) ? 5 : 0);
  const mentalLimit = legacy && stats.identity.origin === "Cultista" && stats.nex >= 95 ? 5 : 3;
  const down = effects.some(e => e.name.startsWith("Moribundo"));
  const alert = beta ? down || !stats.pv : state.dying || state.mad;
  const dt = 7 + range + cover + (range && effects.some(e => e.name === "Caído") ? 3 : 0);
  const armored = beta && reduction && armor > 0;
  const block = reaction === "Bloqueio" && !stats.blocked;
  const rd = beta ? armored ? 10 : 0 : extra.rd + (paranormal ? 0 : guard.rd) + (block && reduction ? guard.block : 0);
  const damage = receiveHit(stats, bonus(stats.activePowers, damageType === "Sangue" ? ["immune", "immuneBlood"] : ["immune"]) ? 0 : Math.max(0, Math.trunc(Number(amount) / (extra.half ? 2 : 1)) - rd), damageType, massive);
  const { hit, absorbed } = damage;
  const close = () => { setMode(null); setMassive(false); setAmount(""); setReduction(false); };
  const reactions = [
    { name: "Esquiva", skill: "Reflexos", detail: "Defesa " + dodge, Icon: Footprints },
    { name: "Bloqueio", skill: "Fortitude", detail: "RD " + guard.block, Icon: ShieldHalf },
    { name: "Contra-ataque", skill: "Luta", detail: "Após erro", Icon: Swords },
  ];
  function counter(body: boolean) {
    const active = body ? state.dying : state.mad;
    const count = body ? state.turns : state.mentalTurns;
    const limit = body ? guard.limit : mentalLimit;
    const label = body ? "Morrendo" : "Enlouquecendo";
    const key = body ? "turns" : "mentalTurns";
    const condition = body ? "dying" : "mad";
    const help = body ? "Medicina" : "Diplomacia";
    return <div className="od-crisis" data-active={active}>
      <strong>{label} · {count}/{limit}</strong>
      <div className="od-marks" aria-hidden>{Array.from({ length: limit }, (_, i) =>
        <i key={i} data-mark={i < count} />)}</div>
      <div className="od-row">
        <button disabled={!count} aria-label={"Corrigir " + label} onClick={() =>
          update({ danger: { ...state, [key]: count - 1 } })}>−</button>
        <button disabled={count >= limit} onClick={() =>
          update({ danger: { ...state, [key]: count + Number(active), [condition]: true } })}>
          {active ? "Iniciar turno" : "Marcar crise"}</button>
        <button disabled={!active || count >= limit} onClick={() => {
          const vital = body ? "pv" : stats.determination ? "pd" : "san";
          const attempts = body ? "aid" : "calm";
          update({ [vital]: Math.max(1, stats[vital]),
            danger: { ...state, [condition]: false, [attempts]: state[attempts] + 1 } });
        }}>{body ? "Estabilizar" : "Acalmar"}</button>
      </div>
      <small>{count >= limit ? body ? "Limite atingido · morte" : "Limite atingido · insanidade"
        : help + " · DT " + (20 + 5 * (body ? state.aid : state.calm)) + (body && count === 2 ? " · Verificar lesão opcional." : "")}</small>
    </div>;
  }
  function openDefense() {
    setReduction(block);
    setMode("defense");
  }
  return <>
    {combatBar && !beta && createPortal(<>
      <button type="button" aria-haspopup="dialog" onClick={openDefense}>
        <OrdemCombatSeal action="defense" /><span>Defesa</span><b>{guard.defense}</b>
      </button>
      <button type="button" aria-haspopup="dialog" onClick={openDefense}
        title={reaction ? reaction + " usada nesta rodada" : trained("Reflexos") ? "Ver reações" : "Exige treino em Reflexos"}>
        <OrdemCombatSeal action="dodge" /><span>Esquiva</span>
        <b data-unavailable={!!reaction || !trained("Reflexos")}>{reaction ? "Sem reação" : trained("Reflexos") ? dodge : "Sem treino"}</b>
      </button>
    </>, combatBar)}
    <div className="od-strip">
      <button aria-haspopup="dialog" onClick={openDefense}><Shield size={16} />
        {beta ? "Armadura" : "Defesa"} <b>{beta ? armor : guard.defense}</b></button>
      <button aria-haspopup="dialog" data-alert={alert} onClick={() => setMode("survival")}><HeartPulse size={16} />
        {alert ? "Em risco" : beta ? "Socorro · estável" : "Socorro"}</button>
      {!beta && <OrdemAffinity stats={stats} update={update} edition={edition} host={host} skin={skin} />}
    </div>
    {mode && host && createPortal(<div {...skin}>
      <Modal open onClose={close} maxWidthClass="max-w-md" frameClassName="ol-sheet od-modal"
        title={mode === "defense" ? beta ? "Cobertura e armadura" : "Defesa e reações" : "Sobrevivência"}
        eyebrow={stats.identity.name || "Registro de campo"}
        footer={<div className="ol-actions"><button onClick={close}>Fechar</button>
          {mode === "defense" && <button disabled={!(Number(amount) > 0) || (beta && cover === -1)}
            className="ol-primary" onClick={() => {
              const patch = { pv: Math.max(0, stats.pv - hit),
                ...((absorbed || stats.activePowers.some(e => e.singleHit)) && { activePowers: damage.activePowers }), ...(damage.used && { used: damage.used }), blocked: stats.blocked || (block && reduction) };
              if (applyDamage) applyDamage(patch, armored,hit);
              else {
                if (armored) spend();
                update(patch);
              }
              close();
            }}>Aplicar · −{hit} PV</button>}</div>}>
        {mode === "survival" ? beta ? <>
          <div className="od-banner"><HeartPulse />{down ? "Moribundo" : stats.pv ? "Em vigília" : "Verificar lesão"}</div>
          <p>A 0 PV ou ao sofrer dano nesse estado, use Lesão. Se estiver moribundo, faça o teste de morte ao fim das rodadas seguintes.</p>
          <p>Para dano emocional externo a 0 PD, use Trauma.</p>
          <div className="od-row"><button onClick={() => {
            update({ pv: Math.max(1, stats.pv), effects: effects.filter(e => !e.name.startsWith("Moribundo") && e.name !== "Inconsciente") });
            close();
          }} disabled={!down && !!stats.pv}>Confirmar sobrevivência · mínimo 1 PV</button></div>
        </> : <>
          {counter(true)}{counter(false)}
          <small>Confirme o socorro após o sucesso de um aliado. Os turnos se acumulam na cena, mesmo após estabilizar.</small>
        </> : <>
          <div className="od-banner"><Shield />
            {beta ? cover === -1 ? "Cobertura total" : "DT " + dt : "Defesa " + guard.defense}
            <span>{beta ? armor + " de armadura" : (guard.movement + bonus(stats.activePowers, ["speed"])).toLocaleString("pt-BR") + " m"}</span>
          </div>
          {beta ? <div className="od-row">
            <label>Alcance<select value={range} onChange={e => setRange(+e.target.value)}>
              <option value={0}>Curto</option><option value={3}>Longo</option></select></label>
            <label>Cobertura<select value={cover} onChange={e => setCover(+e.target.value)}>
              <option value={0}>Sem cobertura</option><option value={3}>Leve</option><option value={-1}>Total</option></select></label>
          </div> : <>
            <div className="od-row">
              <label>Proteção e ajustes<input type="number" value={stats.protection} onFocus={e => e.target.select()}
                onChange={e => update({ protection: Math.trunc(+e.target.value) })} /></label>
              <span>{vulnerable ? "Vulnerável −2" : legacy ? "10 + maior de FOR e AGI" : "10 + AGI"}</span>
            </div>
            <div className="od-row od-reactions">{reactions.map(({ name, skill, detail, Icon }) =>
              <button key={name} title={skill} disabled={!!reaction || !trained(skill)} aria-pressed={reaction === name}
                onClick={() => { update({ reaction: name, blocked: false }); setReduction(name === "Bloqueio"); }}>
                <Icon size={18}/>{name}<small>{trained(skill) ? detail : "Sem treino"}</small>
              </button>)}</div>
            {reaction ? <div className="od-row"><span>{reaction} usada</span><button onClick={() => {
              update({ reaction: "" }); setReduction(false);
            }}>Nova rodada</button></div> : <small>Uma reação por rodada. Bloqueio e contra-ataque exigem corpo a corpo.</small>}
          </>}
          <label>Dano recebido<input type="number" min={0} inputMode="numeric" value={amount}
            placeholder="0" onChange={e => setAmount(e.target.value)} /></label>
          {(beta || block) && <label className="od-check">
            <input type="checkbox" checked={beta ? armored : reduction} disabled={beta && !armor}
              onChange={e => setReduction(e.target.checked)} />
            {beta ? "Gastar 1 de armadura · RD 10" : "Aplicar bloqueio neste golpe"}
          </label>}
          {!beta && <label className="od-check">Tipo de dano
            <select value={damageType} onChange={e => setDamageType(e.target.value)}>
              <option>Físico</option><option>Paranormal</option>{elements.map(element => <option key={element}>{element}</option>)}<option>Outro</option>
            </select></label>}
          {stats.activePowers.some(e => e.bonuses?.escape && !stats.used.includes(e.name)) &&
            <label className="od-check"><input type="checkbox" checked={massive} onChange={e => setMassive(e.target.checked)} />Dano massivo</label>}
          <div className="od-result" role="status">{damage.used && "Escapar da Morte · "}{absorbed > 0 && absorbed + " PV temporários · "}{extra.half && "Metade · "}RD {rd} · PV {stats.pv} → {Math.max(0, stats.pv - hit)}</div>
        </>}
      </Modal>
    </div>, host)}
  </>;
}
