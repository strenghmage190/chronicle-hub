"use client";

import { impactType, emptyImpact, validImpact, type Impact } from "@/lib/systems/ordemImpact";
import { ImpactFields } from "./OrdemTarget";

import { Fragment, useEffect, useId, useState, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Dices, Plus, RotateCcw, Shield, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { safeUuid } from "@/lib/utils";
import { ORDEM_ELEMENT_SYMBOLS, ORDEM_PAPERS, getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import { OrdemBestiaryPanel } from "./OrdemBestiaryPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { imageFor } from "./ordemBestiary";
import { agentScore, type RollContext } from "./OrdemTableRolls";
import { ritualStyle } from "./OrdemSkills";
import type { RecordAction, Publish } from "./useThreatRoll";
import { ThreatEditor, ActionRoll } from "./OrdemThreat";
import { VigiliaEditor, VigiliaRoll, VigiliaSheet } from "./OrdemVigilia";
import { creatures } from "./ordemVigilia";
import { inks } from "./OrdemElementDie";
import { wound } from "./ordemThreat";
import { AttackModal } from "./OrdemCombat";
import { checkBonus } from "./ordemBonuses";
import type { ActivePower } from "./ordemPowers";
import type { ArsenalCommit } from "@/lib/firebase/ordemArsenal";
import { arsenal, remainingAmmo, modifiedWeapon, type AttackTraits, type Weapon } from "./ordemCombat";
import { advance, arrange, fighter, phases, remove, restart, rollOrder, setHealth, toggleUsed, type Encounter, type Fighter, type InitiativeRoll } from "./ordemEncounter";
import "./ordem-initiative.css";

type View = "add" | "edit" | "order" | "reset" | "attack" | "roll" | "damage";
const seal = (r: Fighter) => r.kind === "Ameaça" ? "ameaca" : r.kind === "NPC" ? "npc" : "credencial";
const titles = { add: "Participantes", edit: "Registro", order: "Ordem de ação", reset: "Reiniciar combate?", attack: "Preparar ataque", damage: "Dano e cura" };

function RecordEditor({ row, set, beta }: { row: Fighter; set: (next: Fighter) => void; beta: boolean }) {
  function field(key: "init" | "hp" | "max" | "defense" | "agility" | "bonus", label: string, min = 0, max = 999) {
    return <label>{label}<input type="number" required min={min} max={max} value={Number.isNaN(row[key]) ? "" : row[key]}
      onChange={e => set({ ...row, [key]: e.target.valueAsNumber })}/></label>;
  }
  return <div className="oiq-fields">
    {row.kind !== "Agente" && <label className="oiq-wide">Nome<input required maxLength={60} value={row.name} onChange={e => set({ ...row, name: e.target.value })}/></label>}
    {!beta && field("init", "Iniciativa", -99)}
    {field("hp", "PV atuais", 0, row.max)}
    {row.kind !== "Agente" && <>
      {field("max", "PV máximos", 1)}
      {field("defense", beta ? "Armadura" : "Defesa", beta ? 0 : 1)}
      {!beta && <>{field("agility", "Agilidade", 0, 10)}{field("bonus", "Bônus de iniciativa", -50, 99)}</>}
      {row.kind === "Ameaça" && <>
        <label>Elemento<select value={row.element} onChange={e => set({ ...row, element: e.target.value })}>
          {Object.keys(ORDEM_ELEMENT_SYMBOLS).map(e => <option key={e}>{e}</option>)}
        </select></label>
        <label className="oiq-wide">{beta ? "Manifestação" : "Presença perturbadora"}<input value={row.presence} onChange={e => set({ ...row, presence: e.target.value })}/></label>
        {!beta && <label className="oiq-wide oiq-check"><input type="checkbox" checked={row.enigma} onChange={e => set({ ...row, enigma: e.target.checked })}/>Enigma do Medo resolvido</label>}
      </>}
    </>}
    <label className="oiq-wide">Condições e notas do mestre<textarea rows={2} value={row.notes} onChange={e => set({ ...row, notes: e.target.value })}/></label>
  </div>;
}

type Receipts = ReturnType<typeof rollOrder>["receiptsById"];

function InitiativeDice({ roll, tie }: { roll: InitiativeRoll; tie?: boolean }) {
  return <small className="oiq-dice font-mono-num">
    {tie && "Desempate "}
    {roll.rolls.map((n,i) => <i key={i} aria-label={n + (i === roll.keptIndex ? " usado" : " descartado")}
      data-kept={i === roll.keptIndex}>{n}</i>)}
    {roll.bonus >= 0 ? "+" : "−"}{Math.abs(roll.bonus)}{tie && " = " + roll.total}
  </small>;
}

function token(row:Fighter) {
  return sanitizeImageUrl(row.customPortrait) || imageFor(row.portrait);
}

function ThreatMark({ row, compact }: { row: Fighter; compact?: boolean }) {
  const symbol = getOrdemElementCutoutSrc(row.element, "light");
  return <span className="oiq-mark" style={{ "--mark": inks[row.element] ?? "var(--ink)",
    "--glyph": symbol ? 'url("' + symbol + '")' : "none" } as CSSProperties}>
    {token(row) ? <img width={56} height={56} className="size-14 object-contain" src={token(row)} alt="" /> : symbol && <i aria-hidden="true"/>}
    <span>{!compact && row.name}<small>{[row.element, ...(row.profile?.secondary ?? [])].filter(Boolean).join(" · ") || "Ameaça"}</small>
      <small>{row.profile && "VD " + row.profile.vd + " · "}{row.max} PV · Defesa {Number.isFinite(row.defense) ? row.defense : "—"}</small>
    </span>
  </span>;
}

export function Initiative({ bestiaryRequest, impact, context, state, agents, guard, save, health, revision, conditions, recordAction, forge }: {
  bestiaryRequest?: number;
  impact?: {
    pending:{id:string;label:string;value:Impact}[];
    apply:(p:Impact,log?:string)=>Promise<boolean>;
    preview:(p:Impact)=>string;
  };
  recordAction?: RecordAction;
  forge?: (row: Fighter, update: (row: Fighter) => void) => React.ReactNode;
  context: RollContext; state: Encounter; agents: {
    arsenal?: { traits: AttackTraits; edition: RollContext["edition"]; ammo: Record<string, number>; cursed: boolean;
      effort: { unit: string; balance: number }; persist: ArsenalCommit };
    element?: string; shortcuts?: React.ReactNode; pv: number; pvMax: number; defense?: number; activePowers?: ActivePower[]; equipped?: Weapon[]; score?: (key: string) => number }[]; guard: number;
  revision?: string; conditions?: (id: string) => string;
  save: (next: Encounter, effect?: { id: string; label: string }) => void | Promise<boolean>; health: (agent: number, hp: number) => void;
}) {
  const { edition, actors, host, skin, stage, element } = context;
  const beta = edition === "vigilia";
  const sequence = state.finalPhase ? ["Suporte", ...phases.slice(1), "Final"] : phases;
  const [finalPhase, includeFinal] = useState(false);
  const formId = useId();
  const [view, setView] = useState<View | null>(null);
  const openedAt = useRef(revision);
  function open(next: View | null) {
    if (!view) openedAt.current = revision;
    setView(next);
  }
  const seenBestiary = useRef(0);
  const [expanded, expand] = useState(false);
  useEffect(()=>{
    if(edition !== "arquivo" || !bestiaryRequest || bestiaryRequest===seenBestiary.current)return;
    seenBestiary.current=bestiaryRequest;
    if(!view){
      openedAt.current=revision;
      expand(true);
      setView("add");
    }
  },[bestiaryRequest,edition,revision,view]);
  const stale = view && openedAt.current !== revision;
  const [draft, set] = useState<Fighter | null>(null);
  const [uploading,setUploading]=useState(false);
  const [template, keep] = useState(false);
  const [preview, reveal] = useState<{ id: number; receipts: Receipts }>();
  function rollInitiative() {
    const { rows, receiptsById } = rollOrder({ ...state, rows: queue }, edition);
    order(rows);
    reveal({ id: (preview?.id ?? 0) + 1, receipts: receiptsById });
    touch(true);
  }
  const [queue, order] = useState(state.rows);
  const [source, from] = useState("");
  const [target, to] = useState("");
  const [weapon, equip] = useState(0);
  const [request,setRequest]=useState<string>();
  const [fields,setFields]=useState(emptyImpact);
  const [amount, change] = useState("1");
  const [reduction, reduce] = useState("0");
  const [heal, cure] = useState(false);
  const [discard, confirm] = useState(false);
  const [dirty, touch] = useState(false);
  const [notice, announce] = useState("");
  const score = (i: number, key: string) => agents[i].score?.(key) ?? agentScore(context, i, key);
  function live(r: Fighter) {
    if (r.agent == null) return r;
    const i = r.agent;
    return { ...r, name: actors[i], hp: agents[i].pv, max: agents[i].pvMax,
      defense: agents[i].defense ?? (i === 0 ? guard : beta ? (i === 1 ? 2 : 0) : (i === 1 ? 16 : 12)),
      agility: score(i, "agi"), bonus: score(i, "Iniciativa") + checkBonus(agents[i].activePowers ?? [], "Iniciativa") };
  }
  const rows = state.rows.map(live);
  const [selected, inspect] = useState("");
  const sheet = beta && rows.find(r => r.id === selected);
  const active = rows.find(r => r.id === state.active) ?? rows[0];
  const attacker = rows.find(r => r.id === source);
  const victim = rows.find(r => r.id === target);
  const agent = attacker?.agent == null ? undefined : agents[attacker.agent];
  const attackElement = attacker?.kind === "Ameaça" ? attacker.element : agent?.element;
  const equipped = agent?.equipped ?? [];
  const liveArsenal = agent?.arsenal;
  const [secret, setSecret] = useState(false);
  const weapons = liveArsenal || equipped.length ? equipped : arsenal[edition];
  const current = weapons[weapon];
  const rounds = current && liveArsenal ? remainingAmmo(current, liveArsenal.ammo) : undefined;
  const actions = (r: Fighter) => beta ? r.vigilia?.actions ?? [] : r.profile?.actions ?? [];
  const custom = attacker && actions(attacker)[weapon - weapons.length];
  const publish: Publish | undefined = recordAction && attacker && victim && custom
    ? roll => recordAction(attacker.name, victim.name, custom.name, secret, roll) : undefined;
  const [effect, describe] = useState<string>();
  const [condition, label] = useState("");
  const full = view === "edit" && draft != null && draft.kind !== "Agente";
  function close() { expand(false); open(null); confirm(false); touch(false); }
  function cancel() {
    if(uploading)return;
    if (discard) confirm(false);
    else if (dirty) confirm(true);
    else close();
  }
  async function commit(next: Encounter, message = "") {
    if (stale || await save(next, view === "damage" && !heal && condition.trim() ? { id: target, label: condition.trim() } : undefined) === false) return false;
    announce(message);
    close();
    return true;
  }
  function edit(r: Fighter) { keep(false); set(r); open("edit"); }
  function attack(actor: Fighter, index = 0, targetId?: string) {
    const other = rows.find(r => r.id !== actor.id);
    if (!other) return;
    setSecret(actor.kind !== "Agente");
    from(actor.id);
    to(targetId ?? other.id);
    const hasGear = actor.agent != null && agents[actor.agent]?.equipped?.length;
    equip(actions(actor).length ? arsenal[edition].length + index : beta && state.phase === 1 && !hasGear && actor.agent == null ? 1 : 0);
    open("attack");
  }
  function harm(id: string, n = 1, text?: string) {
    describe(text); label(""); setRequest(undefined); setFields(emptyImpact);
    to(id); change(String(n)); reduce("0"); cure(false); open("damage");
  }
  async function apply(r: Fighter, reserve = false) {
    if (view==="damage" && impact) {
      if (!stale && await impact.apply(proposal,request)) close();
      return;
    }
    const row = { ...r, name: r.name.trim() };
    const next = reserve ? remove(state, row.id, row) : arrange(state, row);
    if (beta && full && row.kind === "Ameaça") inspect(reserve ? "" : row.id);
    if (template && full && row.kind === "Ameaça") next.templates = [...(state.templates ?? []), { ...row, id: safeUuid(), hp: row.max }];
    if (await commit(next, row.name + " · " + (reserve ? "Na reserva" : row.hp + " PV")) &&
      r.agent != null && agents[r.agent].pv !== r.hp) health(r.agent, r.hp);
  }
  function shift(i: number, delta: number) {
    const moved = [...queue];
    [moved[i], moved[i + delta]] = [moved[i + delta], moved[i]];
    order(moved); touch(true);
  }
  const action = beta ? "Próxima fase" : "Próximo turno";
  const prior = beta ? "Fase anterior" : "Turno anterior";
  const used = beta ? "Ação" : "Reação";
  const delta = heal ? +amount : -Math.max(0, +amount - +reduction);
  const proposal={...(heal ? emptyImpact : fields),target,amount:+amount,type:heal?"Cura":fields.type,condition:heal?"":condition,reduction:heal?0:+reduction};
  const nextHp = victim ? setHealth(victim.hp, victim.max, delta) : 0;
  const inQueue = draft && rows.some(r => r.id === draft.id);
  const art = view === "edit" && draft?.kind === "Ameaça" && draft.element && draft.element !== "Realidade" ? draft.element : element;
  const picker = view === "add" && <div className="oiq-reserve">
    <div className="ol-actions">{(["Ameaça","NPC"] as const).map(kind =>
      <button key={kind} onClick={() => edit(fighter(safeUuid(),kind, beta))}><Plus/>{kind}</button>)}</div>
    {beta && <>
      <small>Playtest beta · incluir cópia</small>
      {creatures.map(r => <div className="ov-entry" key={r.id}>
        <button onClick={() => edit({ ...r, id: safeUuid() })}>
          <ShieldSeal name={r.vigilia?.source.startsWith("Missão 2") ? "mata" : "vau"}/>
          <span>{r.name}<small>{r.vigilia?.source} · {r.max} PV</small></span>
        </button>
        <button aria-label={"Incluir " + r.name} title="Incluir direto" onClick={() => {
          const copy = { ...r, id: safeUuid() };
          inspect(copy.id);
          apply(copy);
        }}><Plus size={17}/></button>
      </div>)}
      <details className="ov-guide"><summary>Ellén Trechend · Perseguição</summary>
        Missão 2 · pp. 73–74. Cinco rodadas. No início de cada uma, sorteie dois alvos distintos para 1d6 físico e 1d6 emocional, respectivamente.
        Confira os limites de avanço no fim das rodadas 3, 4 e 5 (15, 20 e 30 PA). Na primeira passagem com 15 PA, Percepção ou Sobrevivência DT 10 para notar a vala.
      </details>
    </>}
    {edition==="arquivo" && <OrdemBestiaryPanel expanded={expanded} edit={edit} />}
    {!!state.templates?.length && <small>Bestiário · incluir cópia</small>}
    {state.templates?.map(r => <button key={r.id} onClick={() => edit({ ...r, id: safeUuid() })}>
      {beta ? <><ShieldSeal name="ameaca"/><span>{r.name}<small>{r.element || "Ameaça"} · {r.max} PV</small></span></>
        : <ThreatMark row={r}/>}<Plus size={17}/>
    </button>)}
    {state.reserve.length > 0 && <small>Reserva · selecione para incluir</small>}
    {state.reserve.map(live).map(r => <button key={r.id} onClick={() => edit(r)}>
      <ShieldSeal name={seal(r)}/><span>{r.name}<small>{r.kind} · {r.hp} PV</small></span><ChevronRight size={17}/>
    </button>)}
  </div>;
  const Editor = beta ? VigiliaEditor : ThreatEditor;
  const update = (r: Fighter) => { set(r); touch(true); };
  const editor = view === "edit" && draft && <form id={formId} onSubmit={e => { e.preventDefault(); if (!uploading && draft.name.trim()) apply(draft); }}>
    {full ? <>
      {!beta && draft.kind === "Ameaça" && <ThreatMark row={draft} compact/>}
      <Editor edition={edition} row={draft} set={update} npc={draft.kind === "NPC" ?
        <RecordEditor row={draft} set={update} beta={beta}/> : undefined}/>
      {edition==="arquivo" && draft.kind==="Ameaça" && <details className="oiq-bestiary">
        <summary>Retrato ou token próprio</summary>
        <ImageUpload key={draft.id} label="Imagem da ameaça" onUploadingChange={setUploading} squarePreview value={sanitizeImageUrl(draft.customPortrait)}
          onChange={url=>{
            const customPortrait=sanitizeImageUrl(url)??"";
            set(current=>current?.id===draft.id ? {...current,customPortrait} : current);
            touch(true);
          }}/>
      </details>}
      {forge?.(draft,update)}
      {draft.kind === "Ameaça" && <label className="oth-flag"><input type="checkbox" checked={template} onChange={e => { keep(e.target.checked); touch(true); }}/>Salvar cópia no bestiário</label>}
    </> : <RecordEditor row={draft} set={update} beta={beta}/>}
    {inQueue && <button type="button" className="oiq-out" disabled={uploading || !draft.name.trim()} onClick={e => {
      if (e.currentTarget.form?.reportValidity()) apply(draft, true);
    }}>Mover para a reserva</button>}
  </form>;
  if (stale) return <section className="ol-sheet osh-board oiq" role="alert">
    O combate mudou durante a consulta. Confira a nova ordem antes de repetir a ação.
    <button className="osh-action" onClick={close}>Atualizar combate</button>
  </section>;
  if (beta && (full || picker)) return <section data-mode="combate" className="ol-sheet osh-board oiq ov-inline" aria-label="Combate em campo">
    <div className="osh-line">
      <button autoFocus onClick={cancel}><ChevronLeft size={16}/>{discard ? "Continuar" : "Combate"}</button>
      <b>{picker ? "Participantes" : draft?.kind === "NPC" ? (inQueue ? "Editar NPC" : "Novo NPC") : inQueue ? "Editar ameaça" : "Nova ameaça"}</b>
    </div>
    {discard && <div role="alert"><p>Descartar as alterações desta ficha?</p>
      <button onClick={close}>Descartar</button></div>}
    <div hidden={discard}>{picker || editor}
      {full && draft && <div className="ov-submit">
        <button onClick={cancel}>Cancelar</button>
        <button form={formId} type="submit" className="osh-action" disabled={uploading || !draft.name.trim()}>{inQueue ? "Salvar" : "Incluir"}</button>
      </div>}
    </div>
  </section>;
  return <section className="ol-sheet osh-board oiq" data-mode="combate" aria-label="Combate em campo">
    <div className="osh-line">
      <span>{beta ? "Fases" : "Iniciativa"} · <b>Rodada {state.round}</b></span>
      <div className="oiq-steps">
        <button aria-label={prior} title={prior} disabled={!rows.length || advance(state, -1) === state} onClick={() => commit(advance(state,-1))}><ChevronLeft size={17}/></button>
        <button className="osh-action" disabled={!rows.length} onClick={() => commit(advance(state,1))}>{action}<ChevronRight size={15}/></button>
      </div>
    </div>
    {!!impact?.pending.length && <div className="o-target">
      <strong>Para aplicar · {impact.pending.length}</strong>
      {impact.pending.map(({id,label:title,value})=><button type="button" key={id} onClick={()=>{
        harm(value.target,value.amount); setFields(value); label(value.condition); setRequest(id);
      }}>Revisar · {title}</button>)}
    </div>}
    {beta && <div className="oiq-phases">{sequence.map((p,i) => <b key={p} aria-current={i === state.phase}>{p}</b>)}</div>}
    <div className="oiq-bar">
      <button onClick={() => open("add")}><Plus size={16}/>Participante</button>
      <button disabled={!rows.length} onClick={() => { includeFinal(!!state.finalPhase); reveal(undefined); order(rows); open("order"); }}><Dices size={16}/>{beta ? "Ordem" : "Iniciativa"}</button>
      <button disabled={!rows.length} aria-label="Reiniciar combate" title="Reiniciar combate" onClick={() => open("reset")}><RotateCcw size={15}/></button>
    </div>
    {!rows.length && <p>Sem participantes. Inclua uma ameaça ou NPC.</p>}
    <div className="oiq-list">
      {rows.map((r,i) => <Fragment key={r.id}><div className="osh-actor" aria-current={r.id === state.active} data-down={!r.hp}>
        <button className="oiq-person" aria-label={(beta && r.kind === "Ameaça" ? "Ficha de " : "Editar ") + r.name}
          aria-expanded={beta && r.kind === "Ameaça" ? selected === r.id : undefined}
          onClick={() => beta && r.kind === "Ameaça" ? inspect(selected === r.id ? "" : r.id) : edit(r)}>
          <b>{beta ? i + 1 : r.init}</b>{!beta && token(r) ? <img width={32} height={32} alt="" className="object-contain size-8" src={token(r)} /> : <ShieldSeal name={seal(r)}/>}
          <span>{r.name}{conditions?.(r.id) && <small>{conditions(r.id)}</small>}{r.kind !== "Agente" && <small>{r.kind}{r.kind === "Ameaça" && r.element && " · " + r.element}{!beta && r.kind === "Ameaça" && r.hp <= wound(r.max) && " · Machucado"}</small>}</span>
        </button>
        <button className="oiq-hp" aria-label={"Dano e cura de " + r.name} onClick={() => harm(r.id)}>{r.hp} PV</button>
        <button title={used + " usada"} aria-label={used + " de " + r.name} aria-pressed={state.used.includes(r.id)}
          onClick={() => save(toggleUsed(state,r.id))}>{state.used.includes(r.id) ? <Check size={17}/> : <Shield size={16}/>}</button>
      </div>
      {r.agent != null && agents[r.agent].shortcuts}
      </Fragment>)}
    </div>
    {sheet && <VigiliaSheet key={sheet.id} row={sheet} targets={rows.filter(r => r.id !== sheet.id)}
      prepare={recordAction ? (i,id) => attack(sheet,i,id) : undefined} attack={() => attack(sheet)} edit={() => edit(sheet)} close={() => inspect("")} harm={harm} health={() => harm(sheet.id)}/>}
    {active && !sheet && <div className="oiq-foot">
      <span aria-live="polite">{beta ? "Ações simultâneas" : "Vez de " + active.name}</span>
      <button className="osh-action" disabled={rows.length < 2} onClick={() => attack(active)}><Swords size={16}/>Atacar</button>
    </div>}
    {!sheet && notice && <small role="status">{notice}</small>}
    {view && host && createPortal(<div {...skin} style={{ ...skin.style, ...ritualStyle(art),
      "--wear": stage / 4, "--worn": stage ? 'url("' + ORDEM_PAPERS[stage > 2 ? 5 : 6] + '")' : "none",
      "--seal": 'url("' + getOrdemElementCutoutSrc(art) + '")',
    } as CSSProperties}>
      {view === "roll" ? attacker && victim && current && <AttackModal edition={liveArsenal?.edition ?? edition} activePowers={agent?.activePowers}
        traits={liveArsenal?.traits} persist={liveArsenal?.persist} effort={liveArsenal?.effort} cursed={liveArsenal?.cursed} rounds={rounds} secret={secret}
        weapon={modifiedWeapon(current, agent?.activePowers ?? [])}
        target={{ element: attackElement, name: victim.name, defense: victim.defense, apply: n => { harm(victim.id,n); setFields({...emptyImpact,type:impactType(current.detail)}); } }}
        value={key => attacker.agent != null ? score(attacker.agent, key) :
          beta ? 8 : key === "agi" ? attacker.agility : key === "for" ? 2 : 5}
        close={close}/> :
      <Modal open onClose={cancel} frameClassName="ol-sheet ocl-modal oiq-modal" maxWidthClass={edition==="arquivo" && picker ? "max-w-3xl" : full ? "max-w-lg" : "max-w-md"}
        eyebrow={beta ? "Vigília · " + sequence[state.phase] : "Combate · Rodada " + state.round}
        title={discard ? "Descartar alterações?" : view === "edit" && draft ? draft.kind === "Agente" ? draft.name : draft.kind : titles[view]}
        emblem={<ShieldSeal name={view === "edit" && draft ? seal(draft) : "combate"}/>}
        footer={<div className="ol-actions">
          {discard ? <><button onClick={() => confirm(false)}>Continuar</button><button className="ol-primary" onClick={close}>Descartar</button></> :
          <>
            <button onClick={cancel}>{view === "add" ? "Fechar" : "Cancelar"}</button>
            {view === "edit" && draft && <button form={formId} type="submit" className="ol-primary" disabled={uploading || !draft.name.trim()}>{inQueue ? "Salvar" : "Incluir"}</button>}
            {view === "reset" && <button className="ol-primary" onClick={() => commit(restart(state))}>Reiniciar</button>}
            {view === "order" && <button className="ol-primary" onClick={() => commit(restart({ ...state, rows: queue, finalPhase }))}>Iniciar</button>}
            {view === "attack" && !custom && <button className="ol-primary" disabled={!current} onClick={() => open("roll")}>Preparar</button>}
            {view === "damage" && victim && <button className="ol-primary" disabled={!!(impact && !validImpact(proposal)) || !amount || !Number.isInteger(+amount) || +amount < 0 || (+amount === 0 && (heal || !condition.trim())) || (!heal && (!Number.isInteger(+reduction) || +reduction < 0))}
              onClick={() => apply({ ...victim, hp: nextHp })}>Aplicar</button>}
          </>}
        </div>}>
        {discard ? <p>As alterações ainda não foram salvas.</p> : null}
        <div hidden={discard}>
          {picker}
          {editor}
          {view === "order" && <>
            <small>{beta ? "Organize os lugares em sentido horário. Ações na mesma fase são simultâneas. Iniciar volta à rodada 1." :
              "As ameaças compartilham uma rolagem. Ajuste a ordem pelas setas. Iniciar volta à rodada 1."}</small>
            {beta && <label className="oth-flag"><input type="checkbox" checked={finalPhase} onChange={e => { includeFinal(e.target.checked); touch(true); }}/>Fase final das missões · movimento</label>}
            {!beta && <div className="ol-actions"><button onClick={rollInitiative}><Dices/>Rolar iniciativa</button></div>}
            <div key={preview?.id} aria-live="polite">
              {queue.map((r,i) => {
                const receipt = preview?.receipts.get(r.id);
                return <div key={r.id} className="oiq-position" style={receipt ? { "--delay": Math.min(i, 8) * 85 + "ms" } as CSSProperties : undefined}>
                  <b>{beta ? i+1 : r.init}</b><span>{r.name}
                    {receipt && <>
                      {r.kind === "Ameaça" && <small>Grupo de ameaças</small>}
                      <InitiativeDice roll={receipt.initial}/>
                      {receipt.tie && <InitiativeDice roll={receipt.tie} tie/>}
                    </>}
                  </span>
                  <button disabled={!i} aria-label={"Subir " + r.name} onClick={() => shift(i,-1)}><ArrowUp size={17}/></button>
                  <button disabled={i === queue.length-1} aria-label={"Descer " + r.name} onClick={() => shift(i,1)}><ArrowDown size={17}/></button>
                </div>;
              })}
            </div>
          </>}
          {view === "reset" && <p>Voltar à primeira rodada e limpar as marcações de {used.toLowerCase()}? Os PV e os participantes serão mantidos.</p>}
          {view === "attack" && attacker && <div className="oiq-fields">
            <label className="oiq-wide">Atacante<select value={source} onChange={e => {
              const actor = rows.find(r => r.id === e.target.value)!;
              equip(actions(actor).length ? arsenal[edition].length : 0);
              setSecret(actor.kind !== "Agente");
              from(e.target.value); if (target === e.target.value) to(source);
            }}>{rows.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
            <label className="oiq-wide">Alvo<select value={target} onChange={e => to(e.target.value)}>
              {rows.filter(r => r.id !== source).map(r => <option key={r.id} value={r.id}>{r.name} · {r.hp} PV{beta && " · Armadura " + r.defense}</option>)}
            </select></label>
            {!!weapons.length && <label className="oiq-wide">{equipped.length ? "Arma equipada" : actions(attacker).length ? "Ação ou arma de exemplo" : "Arma de exemplo"}<select value={weapon} onChange={e => equip(Number(e.target.value))}>
              {actions(attacker).map((a,i) => <option key={i} value={weapons.length+i}>{a.name}{a.count > 1 && " ×" + a.count} · {a.type}</option>)}
              {weapons.map((w,i) => <option key={w.key ?? w.name} value={i}>{w.name} · {w.skill}</option>)}
            </select></label>}
            {custom && publish && <label className="oiq-wide oiq-check">
              <input type="checkbox" checked={secret} onChange={e => setSecret(e.target.checked)}/>
              {secret ? "Rolagem secreta · só o mestre" : "Pública · mostra nomes, ação e dados"}
            </label>}
            {custom && "skill" in custom && attacker.vigilia && victim ? <div className="oiq-wide oth-custom">
              <strong>{custom.type} · {custom.skill || "Efeito"}</strong>
              <p>{custom.effect}</p>
              {custom.type === "Corpo a corpo" && custom.dt === 7 && <small>Em ataque mútuo, compare os totais. O maior acerta se atingir DT 7. Em empate a partir de 7, ambos acertam.</small>}
              <VigiliaRoll key={JSON.stringify([source,target,weapon,secret])} publish={publish} data={attacker.vigilia} action={custom} apply={n => harm(victim.id,n,custom.effect)}/>
            </div> : custom && "range" in custom && victim ? <div className="oiq-wide oth-custom">
              <strong>{custom.range} · Defesa {victim.defense}</strong>
              <p>{[custom.test,custom.damage,custom.effect].filter(Boolean).join(" · ")}</p>
              {custom.count > 1 && <small>Role cada um dos {custom.count} ataques separadamente.</small>}
              <ActionRoll element={attackElement} edition={edition} defense={victim.defense} key={JSON.stringify([source,target,weapon,secret])} publish={publish} action={custom} apply={n => harm(victim.id,n,custom.effect)}/>
            </div> : liveArsenal ? current ? <>
              <small className="oiq-wide">{rounds !== undefined && ("Munição " + rounds + "/" + current.capacity + " · ")}
                {liveArsenal.effort.balance} {liveArsenal.effort.unit} · Gastos na ficha</small>
              <label className="oiq-wide oiq-check"><input type="checkbox" checked={secret} onChange={e => setSecret(e.target.checked)}/>
                Ataque e dano secretos</label>
            </> : <small className="oiq-wide">Equipe uma arma no inventário do agente para atacar.</small>
            : <small className="oiq-wide">Simulação sem gasto de munição.{attacker.agent == null && (beta ? " Físico d8 e perícia d8." : " Força 2 e perícia +5.")}</small>}
            {custom && victim && publish && <button type="button" className="oiq-wide oth-manual" onClick={() => harm(victim.id,0,custom.effect)}>
              Aplicar efeito ou dano manual
            </button>}
          </div>}
          {view === "damage" && victim && <>
            <div className="oiq-total">{victim.name}<b>{impact ? impact.preview(proposal) : victim.hp+" → "+nextHp+" / "+victim.max+" PV"}</b></div>
            <div className="oiq-fields">
              <label>Operação<select disabled={!!request} value={heal ? "heal" : "damage"} onChange={e => cure(e.target.value === "heal")}><option value="damage">Dano</option><option value="heal">Cura</option></select></label>
              <label>Quantidade<input type="number" disabled={!!request} min={heal || (!impact && effect == null) ? 1 : 0} value={amount} onChange={e => change(e.target.value)}/></label>
              {!heal && impact && <div className="o-target">
                {effect && <small>Só para o Mestre · {effect}</small>}
                <ImpactFields value={proposal} change={v=>{setFields(v);label(v.condition);}}/>
              </div>}
              {!heal && !impact && effect != null && recordAction && <>
                {effect && <p className="oiq-wide oth-custom">Só para o mestre · {effect}</p>}
                <label className="oiq-wide">Condição pública (opcional)
                  <input maxLength={48} value={condition} placeholder="Ex. Caído" onChange={e => label(e.target.value)}/>
                </label>
              </>}
              {!heal && <label className="oiq-wide">{impact ? "Redução adicional" : "Redução manual"}<input type="number" min="0" value={reduction} onChange={e => reduce(e.target.value)}/></label>}
            </div>
          </>}
        </div>
      </Modal>}
    </div>,host)}
  </section>;
}
