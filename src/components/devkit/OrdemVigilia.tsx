"use client";

import { useState } from "react";
import { Dices, Plus, Trash2 } from "lucide-react";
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

export function VigiliaRoll({ action, data, apply }: { action: Rite; data: Vigilia; apply?: (n: number) => void }) {
  const [result, show] = useState<{ text: string; damage?: number | null }>();
  const [dt, change] = useState(action.dt ? String(action.dt) : "");
  const pair = testPair(data,action.skill);
  const opposed = action.dt === 0;
  function test() {
    const r = vigiliaRoll(pair,Number(dt) + Number(opposed),action.bonus);
    const text = r.rolls.join(" + ") + " = " + r.total + " · RA " + r.high + " · RB " + r.low;
    const status = opposed && !dt && !r.outcome.includes("crítico") ? "Comparar com o alvo" : r.outcome;
    show({ text: text + " · " + status, damage: status === "Comparar com o alvo" ? null : r.damage });
  }
  function extra(formula: string) {
    const value = rollAction(formula,false);
    show(value ? { text: formula + " · " + value.rolls.join(" + ") + " = " + value.total, damage: value.total } : { text: "Confira a fórmula do dano." });
  }
  return <div className="ov-roll">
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
    {apply && !!result?.damage && result.damage > 0 && <button type="button" onClick={() => apply(result.damage!)}>Aplicar dano</button>}
  </div>;
}

function die(label: string, value: number, change: (n: number) => void) {
  return <label>{label}<select value={value} onChange={e => change(Number(e.target.value))}>
    {dice.map(n => <option key={n} value={n}>d{n}</option>)}
  </select></label>;
}

export function VigiliaEditor({ row, set }: { row: Fighter; set: (r: Fighter) => void }) {
  const p = row.vigilia ?? vigiliaProfile();
  const [tab, select] = useState(0);
  const [editing, expand] = useState(-1);
  const patch = (change: Partial<Vigilia>) => set({ ...row, vigilia: { ...p, ...change } });
  const available = skills.filter(s => !(s in p.skills));
  function text(key: "passive"|"tactics"|"puzzle", label: string) {
    return <label>{label}<textarea rows={p[key].length > 100 ? 3 : 2} value={p[key]} onChange={e => patch({ [key]: e.target.value })}/></label>;
  }
  return <div className="oth ov">
    <div className="oth-tabs" role="group" aria-label="Seções da ameaça">
      {["Combate","Dados e perícias","Ações"].map((name,i) => <button type="button" key={name} aria-pressed={tab === i} onClick={e => {
        if (e.currentTarget.form?.reportValidity()) { select(i); e.currentTarget.closest(".chronicle-scroll")?.scrollTo(0,0); }
      }}>{name}</button>)}
    </div>
    <div className="ov-strip">
      <ShieldSeal name={p.source.startsWith("Missão 2") ? "mata" : "vau"}/>
      <div><strong>{p.source || "Contos da Vigília"}</strong>{tab !== 0 && <span>{row.name || "Informe o nome em Combate"}</span>}</div>
      <b>{row.hp || 0} / {row.max || 0} PV</b>
    </div>
    {tab === 0 && <>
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
    </>}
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
