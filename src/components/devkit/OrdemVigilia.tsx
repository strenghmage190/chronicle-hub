"use client";

import { useThreatRoll, type Publish } from "./useThreatRoll";
import { useState } from "react";
import { ChevronUp, Pencil, Dices, Plus, Trash2 } from "lucide-react";
import { ORDEM_ELEMENT_SYMBOLS } from "@/lib/systems/ordemAssets";
import { ShieldSeal } from "./OrdemShieldSeal";
import type { Fighter } from "./ordemEncounter";
import { rollAction } from "./ordemThreat";
import { betaList, rite, testPair, vigiliaAttributes, vigiliaProfile, vigiliaRoll, type Rite, type Vigilia } from "./ordemVigilia";
import "./ordem-vigilia.css";

const dice = [4,6,8,10,12];
const phases = ["Suporte","À distância","Corpo a corpo","Final","Suporte → corpo a corpo"];
const elements = Object.keys(ORDEM_ELEMENT_SYMBOLS);
const skills = betaList.map(s => s.name);

export function VigiliaRoll({ action, data, apply, publish }: { publish?: Publish; action: Rite; data: Vigilia; apply?: (n: number) => void }) {
  const { record, pending, failed } = useThreatRoll(publish);
  const [result, show] = useState<{ text: string; damage?: number | null }>();
  const [dt, change] = useState(action.dt ? String(action.dt) : "");
  const pair = testPair(data,action.skill);
  const opposed = action.dt === 0;
  function test() {
    const r = vigiliaRoll(pair,Number(dt) + Number(opposed),action.bonus);
    const text = r.rolls.join(" + ") + " = " + r.total + " · RA " + r.high + " · RB " + r.low;
    const status = opposed && !dt && !r.outcome.includes("crítico") ? "Comparar com o alvo" : r.outcome;
    const damage = status === "Comparar com o alvo" ? null : r.damage;
    void record({ formula: "d" + pair.join(" + d"), faces: pair, rolls: r.rolls, total: r.total,
      difficulty: dt ? +dt + Number(opposed) : undefined, verdict: status, damage });
    show({ text: text + " · " + status, damage });
  }
  function extra(formula: string) {
    const value = rollAction(formula,false);
    if (value) void record({ ...value, verdict: "Dano" });
    show(value ? { text: formula + " · " + value.rolls.join(" + ") + " = " + value.total, damage: value.total } : { text: "Confira a fórmula do dano." });
  }
  return <fieldset disabled={pending} className="ov-roll">
    {action.skill && <>
      <label>{opposed ? "Oposição a superar" : "DT"}<input type="number" min="0" max="99" value={dt} placeholder={opposed ? "?" : "7"}
        onChange={e => { change(e.target.value); show(undefined); }}/></label>
      <button type="button" onClick={test} disabled={(!dt && !opposed) || !Number.isInteger(+dt) || +dt < 0 || +dt > 99}>
        <Dices size={16}/>Rolar d{pair[0]} + d{pair[1]}{action.bonus != null && " · RA+" + action.bonus}
      </button>
    </>}
    {action.extra && <button type="button" onClick={() => extra(action.extra)}>Rolar {action.extra}</button>}
    {action.reduced && <button type="button" onClick={() => extra(action.reduced!)}>Sucesso · {action.reduced}</button>}
    {result && <output>{result.text}{result.damage != null && <b> · Dano {result.damage}</b>}</output>}
    {pending && <small role="status">Registrando…</small>}
    {failed && <span role="alert">Falha no histórico. <button type="button" onClick={() => record(failed)}>Reenviar resultado</button></span>}
    {!failed && apply && !!result?.damage && result.damage > 0 && <button type="button" onClick={() => apply(result.damage!)}>Aplicar dano</button>}
  </fieldset>;
}

function die(label: string, value: number, change: (n: number) => void) {
  return <label>{label}<select value={value} onChange={e => change(Number(e.target.value))}>
    {dice.map(n => <option key={n} value={n}>d{n}</option>)}
  </select></label>;
}

export function VigiliaEditor({ row, set, npc }: { npc?: React.ReactNode; row: Fighter; set: (r: Fighter) => void }) {
  const p = row.vigilia ?? vigiliaProfile();
  const [tab, select] = useState(0);
  const [editing, expand] = useState(-1);
  const patch = (change: Partial<Vigilia>) => set({ ...row, vigilia: { ...p, ...change } });
  const available = skills.filter(s => !(s in p.skills));
  function text(key: "passive"|"tactics"|"puzzle", label: string) {
    return <label>{label}<textarea rows={p[key].length > 100 ? 3 : 2} value={p[key]} onChange={e => patch({ [key]: e.target.value })}/></label>;
  }
  return <div className="oth ov">
    <div className="oth-tabs" role="group" aria-label="Seções do participante">
      {["Combate","Dados e perícias","Ações"].map((name,i) => <button type="button" key={name} aria-pressed={tab === i} onClick={e => {
        if (e.currentTarget.form?.reportValidity()) { select(i); e.currentTarget.closest(".chronicle-scroll")?.scrollTo(0,0); }
      }}>{name}</button>)}
    </div>
    <div className="ov-strip">
      <ShieldSeal name={p.source.startsWith("Missão 2") ? "mata" : "vau"}/>
      <div><strong>{p.source || "Contos da Vigília"}</strong>{tab !== 0 && <span>{row.name || "Informe o nome em Combate"}</span>}</div>
      <b>{row.hp || 0} / {row.max || 0} PV</b>
    </div>
    {tab === 0 && (npc ?? <>
      <label>Nome<input maxLength={60} value={row.name} onChange={e => set({ ...row, name: e.target.value })}/></label>
      <div className="oth-three">
        {(["hp","max","defense"] as const).map((k,i) => <label key={k}>{["PV atuais","PV máximos","Armadura"][i]}
          <input required type="number" min={k === "max" ? 1 : 0} max={k === "hp" ? row.max : 999}
            value={Number.isNaN(row[k]) ? "" : row[k]} onChange={e => set({ ...row, [k]: e.target.valueAsNumber })}/></label>)}
      </div>
      <div className="oth-pair">
        <label>Elemento<select value={row.element} onChange={e => set({ ...row, element: e.target.value })}>
          <option value="">Não indicado</option>{elements.map(n => <option key={n}>{n}</option>)}
        </select></label>
        <label>Afinidades<input value={p.secondary} onChange={e => patch({ secondary: e.target.value })}/></label>
      </div>
      <label>Manifestação e presença<textarea rows={row.presence.length > 100 ? 3 : 2} value={row.presence} onChange={e => set({ ...row, presence: e.target.value })}/></label>
      {text("tactics","Tática e gatilhos")}
      <label>Condições e notas do mestre<textarea rows={2} value={row.notes} onChange={e => set({ ...row, notes: e.target.value })}/></label>
    </>)}
    {tab === 1 && <>
      <div className="oth-three ov-dice">{vigiliaAttributes.map(a => <div key={a.key}>
        {die(a.label,p.attrs[a.key],n => patch({ attrs: { ...p.attrs, [a.key]: n } }))}
      </div>)}</div>
      {Object.entries(p.skills).map(([skill,n]) => <div className="ov-skill" key={skill}>
        {die(skill,n,d => patch({ skills: { ...p.skills,[skill]: d } }))}
        <VigiliaRoll key={testPair(p,skill).join()} data={p} action={rite(skill,null,"",skill)}/>
        <button type="button" aria-label={"Remover " + skill} disabled={p.actions.some(a => a.skill === skill)} onClick={() => {
          const next = { ...p.skills }; delete next[skill]; patch({ skills: next });
        }}><Trash2 size={15}/></button>
      </div>)}
      <label>Adicionar perícia<select value="" onChange={e => patch({ skills: { ...p.skills,[e.target.value]: 4 } })}>
        <option disabled value="">Escolha uma perícia</option>{available.map(n => <option key={n}>{n}</option>)}
      </select></label>
      <small>Para remover uma perícia em uso, troque a perícia da ação primeiro.</small>
    </>}
    {tab === 2 && <>
      <details open={!!p.passive || !!p.puzzle}><summary>Passivas e Enigma de Medo</summary>
        {text("passive","Passivas")}{text("puzzle","Como resolver")}
        <label className="oth-flag"><input type="checkbox" checked={row.enigma} onChange={e => set({ ...row, enigma: e.target.checked })}/>Enigma resolvido</label>
      </details>
      {p.actions.map((a,i) => {
        function edit(change: Partial<Rite>) {
          patch({ actions: p.actions.map((r,j) => i === j ? { ...a,...change } : r) });
        }
        return <article key={i}>
          <details open={editing === i} onToggle={e => { if (e.currentTarget.open) expand(i); else expand(prev => prev === i ? -1 : prev); }}>
            <summary>{a.name || "Nova ação"} · {a.type}</summary>
            <div className="oth-pair">
              <label>Nome da ação<input required value={a.name} onChange={e => edit({ name: e.target.value })}/></label>
              <label>Fase<select value={a.type} onChange={e => edit({ type: e.target.value })}>{phases.map(v => <option key={v}>{v}</option>)}</select></label>
              <label>Perícia<select value={a.skill} onChange={e => edit({ skill: e.target.value })}>
                <option value="">Sem teste</option>{Object.keys(p.skills).map(s => <option key={s}>{s}</option>)}
              </select></label>
              {a.skill && <>
                <label>DT · 0 para oposto<input type="number" required min="0" max="99" value={a.dt} onChange={e => edit({ dt: +e.target.value })}/></label>
                <label>RA + bônus<input type="number" min="0" max="99" placeholder="Sem dano" value={a.bonus ?? ""} onChange={e => edit({ bonus: e.target.value === "" ? null : +e.target.value })}/></label>
              </>}
              <label>Dano no sucesso<input placeholder="Opcional" value={a.reduced ?? ""} onChange={e => edit({ reduced: e.target.value })}/></label>
              <label>Dano separado<input placeholder="Ex. 1d6" value={a.extra} onChange={e => edit({ extra: e.target.value })}/></label>
            </div>
            <label>Efeito<textarea rows={2} value={a.effect} onChange={e => edit({ effect: e.target.value })}/></label>
            <button type="button" onClick={() => { expand(-1); patch({ actions: p.actions.filter((_,j) => i !== j) }); }}><Trash2 size={16}/>Excluir ação</button>
          </details>
          {a.effect && <p>{a.effect}</p>}
          <VigiliaRoll key={JSON.stringify(a)} action={a} data={p}/>
        </article>;
      })}
      <button type="button" onClick={() => { expand(p.actions.length); patch({ actions: [...p.actions,rite("",null,"",Object.keys(p.skills)[0] ?? "")] }); }}><Plus size={17}/>Adicionar ação</button>
    </>}
  </div>;
}

function FieldMark({ forest, horse }: { forest: boolean; horse: boolean }) {
  return <svg className="ov-mark" aria-hidden="true" viewBox="0 0 122 100" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="61" cy="49" r="40" strokeDasharray="72 7 3 7"/>
    <circle cx="61" cy="49" r="36" strokeDasharray="1 4"/>
    <path d="M20 23H102L61 94ZM61 2V18M11 49H29M94 49H111" opacity=".52"/>
    {[-1,1].map(sign => <g key={sign} transform={`translate(61,0) scale(${sign},1)`}>
      <path d={forest ? "M1 84 6 62 19 50 23 29 8 40 2 34M8 40 9 23 18 8M9 23 5 11M19 34 33 23 36 5M33 23 46 12M23 42 39 35 47 22M39 35 53 32" :
        !horse ? "M0 26Q23 16 21 44L16 54 10 54 7 64 0 58M3 28 10 17 11 7M14 27 23 23 31 9M18 32 36 29 41 20M14 59 21 65 25 55M2 58 2 67" :
        "M0 80 7 77 10 55 20 42 14 29 24 11 10 19 5 30 0 27M10 55 16 49 11 63M5 30 6 42 1 58M20 42 28 50 21 35 36 47 26 30 38 35"} strokeWidth="2"/>
      <path d={horse ? "M5 44 16 39 12 48 7 49ZM2 74 5 66 6 74ZM12 29 16 19 12 22Z" : "M4 42 15 36 12 47 7 48ZM1 54 2 48 5 55Z"} fill="currentColor"/>
      <path d="M0 85Q8 81 16 85T34 85M13 77Q20 73 29 77T48 76M22 69Q32 65 41 69T59 68M31 61 42 59M18 88 34 89M39 81 47 80"/>
    </g>)}
  </svg>;
}

export function VigiliaSheet({ row, targets, edit, close, harm, health, attack, prepare }: {
  prepare?: (index: number, target: string) => void;
  row: Fighter; targets: Fighter[]; edit: () => void; close: () => void;
  harm: (id: string, damage: number) => void; health: () => void; attack: () => void;
}) {
  const p = row.vigilia ?? vigiliaProfile();
  const [target, choose] = useState("");
  const [current, select] = useState(-1);
  const victim = targets.find(r => r.id === target) ?? targets[0];
  const forest = p.source.startsWith("Missão 2");
  return <section className="ov-field" aria-label={"Ficha de " + row.name}>
    <header>
      <FieldMark forest={forest} horse={p.source.endsWith("p. 43")}/>
      <div>
        <small>{p.source || "Contos da Vigília"}</small>
        <h3>{row.name}</h3>
        <span>{[row.element, p.secondary, row.defense ? "Armadura " + row.defense : ""].filter(Boolean).join(" · ")}</span>
      </div>
      <button onClick={close} aria-label="Recolher ficha" title="Recolher ficha"><ChevronUp size={19}/></button>
    </header>
    <button className="ov-life" onClick={health} aria-label="Ajustar vida">
      <span><i style={{width: (100 * row.hp / row.max) + "%"}}/></span>{row.hp} / {row.max} PV
    </button>
    <div className="ov-trio">{vigiliaAttributes.map(a => <div key={a.key}>
      <b>d{p.attrs[a.key]}</b>{a.label}
    </div>)}</div>
    {row.notes && <p>{row.notes}</p>}
    {p.actions.map((a,i) => <div className="ov-move" key={i}>
      <button aria-expanded={current === i} onClick={() => select(current === i ? -1 : i)}>
        <Dices size={17}/><span>{a.name}<small>{a.type}</small></span>
        <b>{a.skill && "d" + testPair(p,a.skill).join("+d")}{a.bonus !== null && a.skill ? " · RA+" + a.bonus : a.extra ? (a.skill ? " · " : "") + a.extra : ""}</b>
      </button>
      {current === i && <div className="ov-use">
        {a.effect && <p>{a.effect}</p>}
        {victim && <label>Alvo<select value={victim.id} onChange={e => choose(e.target.value)}>
          {targets.map(t => <option key={t.id} value={t.id}>{t.name} · {t.hp} PV</option>)}
        </select></label>}
        {prepare && victim ? <button type="button" onClick={() => prepare(i,victim.id)}>Preparar ataque</button> :
          <VigiliaRoll key={victim?.id} data={p} action={a} apply={victim ? n => { select(-1); harm(victim.id,n); } : undefined}/>}
      </div>}
    </div>)}
    <details><summary>Perícias · {Object.keys(p.skills).length}</summary>
      {Object.keys(p.skills).map(s => <div className="ov-skill" key={s}><b>{s}</b>
        <VigiliaRoll data={p} action={rite(s,null,"",s)}/></div>)}
    </details>
    {(row.presence || p.tactics || p.passive || p.puzzle) && <details>
      <summary>Presença e tática{p.puzzle && (row.enigma ? " · Enigma resolvido" : " · Enigma")}</summary>
      {[row.presence,p.tactics,p.passive,p.puzzle].map((s,i) => s && <p key={i}>{s}</p>)}
    </details>}
    <footer><button onClick={edit}><Pencil size={15}/>Editar ficha</button>
      <button disabled={!victim} onClick={attack}>Outros ataques</button></footer>
  </section>;
}
