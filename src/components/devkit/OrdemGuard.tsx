"use client";
import type { ScarTrigger } from "@/lib/systems/ordemSurvivor";
import { fieldConditions, rollDie, sumDice } from "./ordemField";
import { useStudyField } from "./OrdemField";
import { receiveHit, elements } from "./ordemCatalogEffects";
import { bonus, guardBonus } from "./ordemBonuses";
import { ProtectionPanel, ResistancePanel } from "./OrdemProtectionPanel";
import { damageTypes, physicalTypes, protectionBonus, resistance, type StudyProtection } from "./ordemProtection";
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
import { conditionState } from "./ordemStudyConditions";

type Stats = ReturnType<typeof sampleMeters>;
export type ScarReaction = {
  unit: string;
  available: (trigger: ScarTrigger) => boolean;
  apply: (trigger: ScarTrigger, patch: Partial<Stats>) => void;
};

type Props = {
  affinityHost?: HTMLElement | null;
  nextTurn?: () => void;
  scar?: ScarReaction;
  edition: Edition;
  stats: Stats;
  value: (key: string) => number;
  update: (patch: Partial<Stats>) => void;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  protection?: StudyProtection;
  combatBar?: HTMLElement | null;
  armor: number;
  spend: () => void;
  autoMassive?:boolean;
  applyDamage?: (patch: Partial<Stats>, spendArmor: boolean, hit:number, trigger:ScarTrigger) => void;
};
export function OrdemGuard({ autoMassive, protection, affinityHost, nextTurn, scar, combatBar, stats, value, edition, update, host, skin, armor, spend, applyDamage }: Props) {
  const [mode, setMode] = useState<"defense" | "survival" | null>(null);
  const [section, setSection] = useState("Defesa");
  const field = useStudyField();
  const localRD = useState<Record<string,number>>({});
  const [manual, setManual] = field?.rdState ?? localRD;
  const active = field?.checks ?? stats.activePowers;
  const [ranged, setRanged] = useState(false);
  const [extraDamage, setExtra] = useState(0);
  const [chance, setChance] = useState(0);
  const [melee, setMelee] = useState(false);
  const prone = field?.is("Caído") ? ranged ? 5 : -5 : 0;
  const repel = field?.round.once.includes("Repulsora") && stats.reaction==="Bloqueio" && !stats.blocked ? 5 : 0;
  const lethal = field?.has("Letárgica");
  const limitExtra = field?.bag["Proteção pesada"]?.equipped && field.bag["Proteção pesada"].curses?.includes("Letárgica") ? 2 : 1;
  const retaliate = field?.has("Repulsiva") && field.round.scene.includes("Repulsiva");
  const showHit = !protection || section === "Reações";
  const [amount, setAmount] = useState("");
  const [cover, setCover] = useState(0);
  const [range, setRange] = useState(0);
  const [reduction, setReduction] = useState(false);
  const [damageType, setDamageType] = useState("Físico");
  const [passedWill, setPassedWill] = useState(false);
  const [useScar, setScar] = useState(false);
  const [massive, setMassive] = useState(false);
  const damageGroup = physicalTypes.includes(damageType) ? "Físico" : damageType === "Medo" ? "Paranormal" : damageType;
  const paranormal = damageGroup === "Paranormal" || elements.includes(damageType);
  function chooseType(type: string) {
    setDamageType(type);
    setScar(false);
    setPassedWill(false);
  }
  const beta = edition === "vigilia", legacy = edition === "legado";
  const { danger: state, reaction, effects } = stats;
  const vulnerable = effects.some(e => e.name === "Vulnerável");
  const extra = guardBonus(stats.activePowers, stats.protection, damageGroup);
  const gear = protection && protectionBonus(protection.worn, active, stats.protection, protection.overloaded);
  const modifier = gear?.total ?? stats.protection + extra.defense;
  const condition = edition==="arquivo" ? conditionState(field?.conditions ?? fieldConditions(stats)) : undefined;
  const guard = defenses(edition, value, modifier + prone + repel + (condition?.defense ?? (vulnerable ? -2 : 0)));
  if (protection?.overloaded) guard.movement -= 3;
  if (bonus(stats.activePowers, ["blockVig"])) guard.block += value("vig");
  const speed = guard.movement + bonus(active, ["speed"]);
  const trained = (key: string) => value(key) > (key === "Reflexos" ? fieldReflexes(stats.activePowers) : 0);
  const dodge = guard.dodge + (stats.activePowers.some(item => item.protectiveField) ? 5 : 0);
  const mentalLimit = Math.max(legacy && stats.identity.origin === "Cultista" && stats.nex >= 95 ? 5 : 3, bonus(stats.activePowers, ["mentalTurns"]));
  const down = effects.some(e => e.name.startsWith("Moribundo"));
  const alert = beta ? down || !stats.pv : state.dying || state.mad;
  const dt = 7 + range + cover + (range && effects.some(e => e.name === "Caído") ? 3 : 0);
  const armored = beta && reduction && armor > 0;
  const block = reaction === "Bloqueio" && !stats.blocked;
  const baseRD = protection ? resistance(damageType, protection.worn, active, manual).total
    : extra.rd + (paranormal ? 0 : guard.rd);
  const rd = beta ? armored ? 10 : 0 : baseRD + (block && reduction && damageType !== "Mental" ? guard.block : 0);
  const trigger = damageType === "Mental" ? "mental" : damageType === "Gasto de esforço" ? "effort" : "physical";
  const scarActive = useScar && scar?.available(trigger);
  const affectedTrack = trigger === "mental" ? (stats.determination ? "pd" : "san")
    : trigger === "effort" ? (stats.determination ? "pd" : "pe") : "pv";
  const ignored = lethal && chance && chance <= limitExtra && trigger === "physical" ? Math.min(extraDamage,Number(amount)) : 0;
  const incoming = Math.max(0, Math.trunc(Number(amount)) - ignored);
  const canAvoid = !beta && (paranormal || trigger === "mental") && bonus(stats.activePowers, ["avoidOnWill"]) > 0;
  const avoided = canAvoid && passedWill;
  const net = avoided || bonus(stats.activePowers, damageType === "Sangue" ? ["immune", "immuneBlood"] : ["immune"]) ? 0 : Math.max(0, Math.trunc(incoming / (extra.half || scarActive ? 2 : 1)) - rd);
  const damage = receiveHit(stats,net,damageGroup,autoMassive ? net*2>=stats.pvMax : massive);
  const { absorbed } = damage;
  const mentalRD = protection ? rd : bonus(stats.activePowers, ["mental"]);
  const hit = trigger === "physical" ? damage.hit : scarActive || (trigger === "mental" && avoided) ? 0
    : Math.max(0, incoming - (trigger === "mental" ? mentalRD : 0));
  const after = Math.max(0, stats[affectedTrack] - hit);
  const close = () => { setMode(null); setMassive(false); setAmount(""); setExtra(0); setChance(0); setMelee(false); setReduction(false); setScar(false); setPassedWill(false); };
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
          field && active ? field.advance() : update({ danger: { ...state, [key]: count + Number(active), [condition]: true } })}>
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
    setSection("Defesa");
    setReduction(block);
    setMode("defense");
  }
  return <>
    {combatBar && !beta && createPortal(<>
      <button type="button" aria-haspopup="dialog" onClick={openDefense}>
        <OrdemCombatSeal action="defense" /><span>Defesa</span><b>{guard.defense}</b>
      </button>
      <button type="button" aria-haspopup="dialog" onClick={() => { openDefense(); setSection("Reações"); }}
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
      {!beta && <OrdemAffinity studyHost={affinityHost} stats={stats} update={update} edition={edition} host={host} skin={skin} />}
    </div>
    {mode && host && createPortal(<div {...skin}>
      <Modal open onClose={close} maxWidthClass="max-w-md" frameClassName="ol-sheet od-modal"
        title={mode === "defense" ? beta ? "Cobertura e armadura" : "Defesa e reações" : "Sobrevivência"}
        eyebrow={stats.identity.name || "Registro de campo"}
        footer={<div className="ol-actions"><button onClick={close}>Fechar</button>
          {mode === "defense" && !showHit && <button className="ol-primary" onClick={() => setSection("Reações")}>Calcular dano</button>}
          {mode === "defense" && showHit && <button disabled={!!(lethal && trigger==="physical" && extraDamage && !chance) || !(Number(amount) > 0) || (beta && cover === -1)}
            className="ol-primary" onClick={() => {
              const patch = trigger === "physical" ? { pv: after,
                ...((absorbed || stats.activePowers.some(e => e.singleHit)) && { activePowers: damage.activePowers }), ...(damage.used && { used: damage.used }), blocked: stats.blocked || (block && reduction) }
                : { [affectedTrack]: after };
              if (field && trigger === "physical") {
                const log = ["Dano recebido · −"+Math.min(stats.pv,hit)+" PV"];
                if (ignored) log.push("Letárgica · ignorou "+ignored);
                if (retaliate && melee) log.push("Repulsiva · "+sumDice(2,8)+" de Morte no atacante");
                field.report(log,{taken:field.round.taken+hit});
              }
              if (scarActive) scar?.apply(trigger, patch);
              else if (applyDamage) applyDamage(patch, armored,hit,trigger);
              else {
                if (armored) spend();
                const shaken = field?.is("Fascinado") ? {effects:effects.filter(e=>e.name!=="Fascinado")} : {};
                update({...patch,...shaken});
              }
              close();
            }}>Aplicar · −{hit} {affectedTrack.toUpperCase()}</button>}</div>}>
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
          {protection && <div className="od-row od-sections" role="group" aria-label="Configurar defesa">
            {["Defesa", "Resistências", "Reações"].map(name => <button type="button" key={name}
              aria-pressed={section === name} onClick={() => setSection(name)}>{name}</button>)}
          </div>}
          <div className="od-banner">{protection ? <OrdemCombatSeal action={section === "Reações" ? "dodge" : "defense"} /> : <Shield />}
            {beta ? cover === -1 ? "Cobertura total" : "DT " + dt : "Defesa " + guard.defense}
            <span>{beta ? armor + " de armadura" : (condition?.movement(speed) ?? speed).toLocaleString("pt-BR") + " m"}</span>
          </div>
          {beta ? <div className="od-row">
            <label>Alcance<select value={range} onChange={e => setRange(+e.target.value)}>
              <option value={0}>Curto</option><option value={3}>Longo</option></select></label>
            <label>Cobertura<select value={cover} onChange={e => setCover(+e.target.value)}>
              <option value={0}>Sem cobertura</option><option value={3}>Leve</option><option value={-1}>Total</option></select></label>
          </div> : <>
            {!!prone && <div className="of-panel"><label>Caído<select value={Number(ranged)} onChange={e=>setRanged(!!+e.target.value)}>
              <option value={0}>Corpo a corpo · −5</option><option value={1}>Distância · +5</option></select></label></div>}
            {protection && gear ? <>
              {section === "Defesa" && <ProtectionPanel gear={protection} agi={value("agi")} effects={gear.effects}
                penalty={(condition?.defense ?? 0)+prone+repel} adjustment={stats.protection} adjust={n => update({ protection: n })} />}
              {section === "Resistências" && <ResistancePanel gear={protection} active={active}
                type={damageType} choose={chooseType} manual={manual} change={n => setManual({ ...manual, [damageType]: n })} />}
            </> : <div className="od-row">
              <label>Proteção e ajustes<input type="number" value={stats.protection} onFocus={e => e.target.select()}
                onChange={e => update({ protection: Math.trunc(+e.target.value) })} /></label>
              <span>{vulnerable ? "Vulnerável −2" : legacy ? "10 + maior de FOR e AGI" : "10 + AGI"}</span>
            </div>}
            {showHit && <>
            <div className="od-row od-reactions">{reactions.map(({ name, skill, detail, Icon }) =>
              <button key={name} title={skill} disabled={!!reaction || !trained(skill) || !!field?.blocked || !!field?.is("Indefeso")} aria-pressed={reaction === name}
                onClick={() => { update({ reaction: name, blocked: false }); setReduction(name === "Bloqueio"); }}>
                <Icon size={18}/>{name}<small>{trained(skill) ? detail : protection ? "Treine " + skill : "Sem treino"}</small>
              </button>)}</div>
            {reaction ? <div className="od-row"><span>{protection ? "Reação · " + reaction : reaction + " usada"}{protection && reaction === "Esquiva" && " · Defesa " + dodge}
              {protection && reaction === "Bloqueio" && stats.blocked && " · RD aplicada"}</span><button onClick={() => {
              if (nextTurn) nextTurn();
              else update(protection ? { reaction: "", blocked: false } : { reaction: "" });
              setReduction(false);
            }}>Nova rodada</button></div> : <small>Uma reação por rodada. Bloqueio e contra-ataque exigem corpo a corpo.</small>}
            {protection && reaction === "Contra-ataque" && (protection.counter ?
              <div className="od-row"><button onClick={() => { close(); protection.counter?.attack(); }}>
                Atacar com {protection.counter.name}</button></div> : <small>Equipe uma arma de Luta no Inventário para atacar.</small>)}
            </>}
          </>}
          {showHit && <>
          {field && block && field.has("Repulsora") && <div className="of-panel"><button disabled={!!repel || field.balance<2+field.surcharge}
            onClick={()=>field.spend(2+field.surcharge,["Repulsora · +5 Defesa"],{once:[...field.round.once,"Repulsora"]})}>
            Repulsora · +5 Defesa · {repel?"ativa":(2+field.surcharge)+" "+field.unit.toUpperCase()}</button></div>}
          {trigger==="physical" && (retaliate || lethal) && <div className="of-panel">
            {retaliate && <label><input type="checkbox" checked={melee} onChange={e=>setMelee(e.target.checked)}/>Ataque corpo a corpo · devolver 2d8 de Morte</label>}
            {lethal && <><label>Extra crítico ou furtivo incluído<input type="number" min={0} value={extraDamage} onChange={e=>setExtra(Math.max(0,Math.floor(+e.target.value)))}/></label>
              <button disabled={!extraDamage || !!chance} onClick={()=>setChance(rollDie(4))}>Letárgica · {chance?"d4 "+chance+" · "+(chance<=limitExtra?"extra ignorado":"dano completo"):limitExtra*25+"%"}</button></>}
          </div>}
          <label>Dano recebido<input type="number" min={0} inputMode="numeric" value={amount}
            placeholder="0" onChange={e => setAmount(e.target.value)} /></label>
          {(beta || (block && (!protection || trigger === "physical"))) && <label className="od-check">
            <input type="checkbox" checked={beta ? armored : reduction} disabled={beta && !armor}
              onChange={e => setReduction(e.target.checked)} />
            {beta ? "Gastar 1 de armadura · RD 10" : "Aplicar bloqueio neste golpe"}
          </label>}
          {!beta && <label className="od-check">Tipo de dano
            <select value={damageType} onChange={e => chooseType(e.target.value)}>
              {(protection ? damageTypes : ["Físico", "Mental", ...(scar ? ["Gasto de esforço"] : []), "Paranormal", ...elements, "Outro"])
                .map(type => <option key={type}>{type}</option>)}
            </select></label>}
          {canAvoid && <label className="od-check">
            <input type="checkbox" checked={passedWill} onChange={e => setPassedWill(e.target.checked)} />
            Inabalável · passou em Vontade contra um efeito que reduz o dano à metade
          </label>}
          {scar && <label className="od-check">
            <input type="checkbox" checked={!!scarActive} disabled={!scar.available(trigger)} onChange={e => setScar(e.target.checked)} />
            Cicatrizado · {trigger === "physical" ? "metade do dano por 1 " + scar.unit + " máximo" : "ignorar por 1 PV máximo"}
          </label>}
          {trigger === "physical" && !autoMassive && stats.activePowers.some(e => e.bonuses?.escape && !stats.used.includes(e.name)) &&
            <label className="od-check"><input type="checkbox" checked={massive} onChange={e => setMassive(e.target.checked)} />Dano massivo</label>}
          <div className="od-result" role="status">
            {trigger === "physical" && <>{damage.used && "Escapar da Morte · "}{absorbed > 0 && absorbed + " PV temporários · "}{extra.half && "Metade · "}RD {rd} · </>}
            {protection && trigger === "mental" && "RD " + rd + " · "}
            {affectedTrack.toUpperCase()} {stats[affectedTrack]} → {after}
            {scarActive && " · sacrifício permanente de 1 " + (trigger === "physical" ? scar?.unit : "PV")}
          </div>
          </>}
        </>}
      </Modal>
    </div>, host)}
  </>;
}
