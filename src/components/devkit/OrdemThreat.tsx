"use client";

import { useThreatRoll, type Publish } from "./useThreatRoll";
import OrdemRecordedRoll, { type RecordedRoll } from "./OrdemRecordedRoll";
import { useRef, useState } from "react";
import { Dices, Plus, Trash2, Zap } from "lucide-react";
import { ORDEM_ELEMENT_SYMBOLS } from "@/lib/systems/ordemAssets";
import type { Fighter } from "./ordemEncounter";
import { pool, resolve, type Edition } from "./ordemRoll";
import { profile, rollAction, suggestion, wound, type ThreatAction, type ThreatProfile } from "./ordemThreat";
import "./ordem-threat.css";

const tabs = ["Combate", "Atributos & Defesas", "Ações & Habilidades"];
const elements = [...Object.keys(ORDEM_ELEMENT_SYMBOLS), "Realidade"];
const attributes = ["AGI", "FOR", "INT", "PRE", "VIG"];
const blank: ThreatAction = { name: "", type: "Padrão", count: 1, range: "Corpo a corpo", test: "", damage: "", effect: "" };

function number(label: string, n: number, update: (v: number) => void, min = 0, max = 9999) {
  return <label>{label}<input type="number" min={min} max={max} required value={Number.isNaN(n) ? "" : n}
    onChange={e => update(e.target.valueAsNumber)}/></label>;
}
function choice(label: string, value: string, options: string[], update: (v: string) => void) {
  return <label>{label}<select value={value} onChange={e => update(e.target.value)}>
    {options.map(o => <option key={o}>{o}</option>)}
  </select></label>;
}
function remove(label: string, click: () => void) {
  return <button type="button" aria-label={"Excluir " + label} title={"Excluir " + label} onClick={click}><Trash2 size={16}/></button>;
}

export function ActionRoll({ action, apply, publish, defense, edition, element }: { element?: string; publish?: Publish; defense?: number; edition?: Edition; action: ThreatAction; apply?: (value: number) => void }) {
  const { record, pending, failed } = useThreatRoll(publish);
  const attempt = useRef(0);
  const [result, set] = useState<{ message: string; damage?: number; animation?: RecordedRoll; id?: number }>();
  function roll(test: boolean) {
    const value = rollAction(test ? action.test : action.damage,test);
    if (!value) return set({ message: test ? "Use um teste como 3d20+10." : "Use dano como 2d8+6 Energia." });
    const check = test && edition && defense != null
      ? resolve(pool(edition,value.rolls.length,value.bonus),value.rolls,defense) : undefined;
    void record({ ...value, element, verdict: check?.outcome ?? (test ? "Teste" : "Dano"),
      difficulty: test ? defense : undefined, keptIndex: check?.keptIndex });
    set({ message: (test ? check?.outcome ?? "Teste" : "Dano") + " · " + (value.rolls.length ? "[" + value.rolls.join(", ") + "] → " : "") + value.total,
      damage: test ? undefined : value.total, id: ++attempt.current,
      animation: edition === "arquivo" ? { ...value, outcome: check?.outcome,
        keptIndex: test ? check?.keptIndex ?? value.rolls.indexOf(Math.max(...value.rolls)) : null,
        sources: [[test ? "Teste da ameaça" : "Dano fixo", value.bonus]] } : undefined });
  }
  const receipt = <>
    {result && <output>{result.message}</output>}
    {!failed && apply && result?.damage != null && result.damage > 0 && <button type="button" onClick={() => apply(result.damage!)}>Aplicar dano</button>}
  </>;
  return <fieldset disabled={pending} className="oth-roll">
    <button type="button" disabled={!action.test.trim()} onClick={() => roll(true)}><Dices size={16}/>Rolar teste</button>
    <button type="button" disabled={!action.damage.trim()} onClick={() => roll(false)}><Dices size={16}/>Rolar dano</button>
    {result?.animation ? <OrdemRecordedRoll key={result.id} element={element} roll={result.animation}>{receipt}</OrdemRecordedRoll> : receipt}
    {pending && <small role="status">Registrando…</small>}
    {failed && <span role="alert">Falha no histórico. <button type="button" onClick={() => record(failed)}>Reenviar resultado</button></span>}
  </fieldset>;
}

export function ThreatEditor({ row, set, npc, edition }: { edition?: Edition; npc?: React.ReactNode; row: Fighter; set: (r: Fighter) => void }) {
  const [tab, select] = useState(0);
  const [preview, show] = useState(false);
  const p = profile(row);
  const base = suggestion(p.vd);
  const patch = (data: Partial<ThreatProfile>) => set({ ...row, profile: { ...p, ...data } });
  const field = (key: "hp"|"max"|"init"|"defense"|"agility", label: string, min = 0, max = 9999) =>
    number(label,row[key],n => set({ ...row, [key]: n }),min,max);
  function check(label: string, attr: number, bonus: number, update: (n: number) => void) {
    return <div className="oth-check">{number(label,bonus,update,-99,999)}
      <small>{attr === 0 ? "2↓" : attr || "–"}d20{bonus < 0 ? "" : "+"}{bonus || 0}</small></div>;
  }
  const values = [row.agility,p.for,p.int,p.pre,p.vig];
  const injured = row.hp <= wound(row.max);
  return <div className="oth">
    <div className="oth-tabs" role="group" aria-label="Seções do participante">
      {tabs.map((label,i) => <button type="button" key={label} aria-pressed={tab === i} onClick={e => {
        if (e.currentTarget.form?.reportValidity()) {
          select(i);
          e.currentTarget.closest(".chronicle-scroll")?.scrollTo(0,0);
        }
      }}>{label}</button>)}
    </div>
    {tab !== 0 && !row.name.trim() && <small>Informe o nome em Combate para salvar.</small>}
    {tab === 0 && (npc ?? <>
      <div className="oth-name">
        <label>Nome<input maxLength={60} value={row.name} onChange={e => set({ ...row, name: e.target.value })}/></label>
        {number("VD",p.vd,vd => patch({ vd }),0,999)}
        <button type="button" title="Sugerir status pelo VD" aria-label="Sugerir status pelo VD" aria-expanded={preview}
          disabled={!(p.vd > 0 && p.vd <= 400)} onClick={() => show(!preview)}><Zap size={18}/>Base</button>
      </div>
      {preview && p.vd > 0 && p.vd <= 400 && <div className="oth-base">
        Estimativa · VD {base.base} · {base.hp} PV · Defesa {base.defense} · {base.test} · {base.damage}
        <button type="button" onClick={() => {
          set({ ...row, max: base.hp, hp: row.hp === row.max ? base.hp : Math.min(row.hp,base.hp), defense: base.defense,
            profile: { ...p, actions: [...p.actions, { ...blank, name: "Ataque básico", test: base.test, damage: base.damage }] } });
          show(false);
        }}>Ajustar PV e Defesa e adicionar ataque</button>
      </div>}
      <div className="oth-three oth-identity">
        {choice("Elemento",row.element,row.element ? elements : ["", ...elements],element => set({ ...row, element, profile: { ...p, secondary: p.secondary.filter(v => v !== element) } }))}
        {choice("Tipo",p.type,["Criatura","Pessoa","Animal"],type => patch({ type }))}
        {choice("Tamanho",p.size,["Minúsculo","Pequeno","Médio","Grande","Enorme","Colossal"],size => patch({ size }))}
      </div>
      <details><summary>Secundários · {p.secondary.join(", ") || "nenhum"}</summary>
        <div className="oth-tags">{elements.filter(v => v !== row.element).map(v => <button type="button" key={v} aria-pressed={p.secondary.includes(v)}
          onClick={() => patch({ secondary: p.secondary.includes(v) ? p.secondary.filter(s => s !== v) : [...p.secondary,v] })}>{v}</button>)}</div>
      </details>
      <div className="oth-four">
        {field("hp","PV atuais",0,row.max)}{field("max","PV máx.",1)}{field("defense","Defesa",1)}{field("init","Iniciativa",-99)}
      </div>
      <div className="oth-wound" data-injured={injured}>
        <span style={{ width: (row.max ? Math.min(100,row.hp/row.max*100) : 0) + "%" }}/>
        <b>{injured ? "Machucado" : "Machucado em"} · {wound(row.max) || 0} PV</b>
      </div>
      <div className="oth-four">
        {check("Fortitude",p.vig,p.fort,fort => patch({ fort }))}
        {check("Reflexos",row.agility,p.reflex,reflex => patch({ reflex }))}
        {check("Vontade",p.pre,p.will,will => patch({ will }))}
        {check("Bônus INI",row.agility,row.bonus,bonus => set({ ...row, bonus }))}
      </div>
      <strong>Presença perturbadora</strong>
      <div className="oth-three">
        <label>DT<input type="number" min="0" value={p.dt} onChange={e => patch({ dt: e.target.value })}/></label>
        <label>Dano mental<input value={p.mental} onChange={e => patch({ mental: e.target.value })}/></label>
        <label>NEX imune %<input type="number" min="0" max="100" value={p.immune} onChange={e => patch({ immune: e.target.value })}/></label>
      </div>
      {row.presence && row.presence !== `Vontade DT ${p.dt} · ${p.mental} mental` && <details><summary>Registro original</summary>{row.presence}</details>}
      <label className="oth-flag"><input type="checkbox" checked={row.enigma} onChange={e => set({ ...row, enigma: e.target.checked })}/>Enigma do Medo resolvido</label>
      <label>Condições e notas do mestre<textarea rows={2} value={row.notes} onChange={e => set({ ...row, notes: e.target.value })}/></label>
    </>)}
    {tab === 1 && <>
      <div className="oth-stats">
        {field("agility","AGI",0,10)}
        {(["for","int","pre","vig"] as const).map(k => <div key={k}>{number(k.toUpperCase(),p[k],n => patch({ [k]: n }),0,10)}</div>)}
      </div>
      <div className="oth-pair">
        {check("Percepção",p.pre,p.perception,perception => patch({ perception }))}
        <label>Sentidos especiais<input value={p.senses} placeholder="Faro, visão no escuro" onChange={e => patch({ senses: e.target.value })}/></label>
        <div>{number("Deslocamento (m)",p.speed,speed => patch({ speed }))}<small>{Number(((p.speed || 0)/1.5).toFixed(2))} quadrados</small></div>
        <label>Outros movimentos<input placeholder="Voo, natação…" value={p.movement} onChange={e => patch({ movement: e.target.value })}/></label>
      </div>
      {p.skills.map((s,i) => {
        const edit = (change: Partial<typeof s>) => patch({ skills: p.skills.map((v,j) => i === j ? { ...s, ...change } : v) });
        return <div className="oth-skill" key={i}>
          <label>Perícia<input value={s.name} required onChange={e => edit({ name: e.target.value })}/></label>
          {choice("Base",s.attr,attributes,attr => edit({ attr }))}
          {check("Bônus",values[attributes.indexOf(s.attr)],s.bonus,bonus => edit({ bonus }))}
          {remove("perícia",() => patch({ skills: p.skills.filter((_,j) => j !== i) }))}
        </div>;
      })}
      <button type="button" onClick={() => patch({ skills: [...p.skills,{ name: "", attr: "AGI", bonus: 0 }] })}><Plus size={16}/>Perícia</button>
      {([["resist","Resistências",["Balístico 10","Corte 10","Impacto 10"]],["immunity","Imunidades",["Medo","Veneno","Dano"]],["weak","Vulnerabilidades",elements.slice(0,5)]] as const).map(([key,label,tags]) =>
        <div key={key}><label>{label}<input value={p[key]} onChange={e => patch({ [key]: e.target.value })}/></label>
          <div className="oth-tags">{tags.map(v => {
            const items = p[key].split(",").map(t => t.trim()).filter(Boolean);
            return <button key={v} type="button" aria-pressed={items.includes(v)} onClick={() =>
              patch({ [key]: (items.includes(v) ? items.filter(t => t !== v) : [...items,v]).join(", ") })}>{v}</button>;
          })}</div>
        </div>)}
    </>}
    {tab === 2 && <>
      <label>Enigma do Medo<textarea rows={2} placeholder="Como resolver o enigma?" value={p.puzzle} onChange={e => patch({ puzzle: e.target.value })}/></label>
      {p.passive.map((v,i) => <div className="oth-passive" key={i}>
        <label>Habilidade passiva<textarea rows={2} required value={v} onChange={e => patch({ passive: p.passive.map((t,j) => i === j ? e.target.value : t) })}/></label>
        {remove("passiva",() => patch({ passive: p.passive.filter((_,j) => i !== j) }))}
      </div>)}
      <div className="oth-pair">
        <button type="button" onClick={() => patch({ passive: [...p.passive,""] })}><Plus size={16}/>Passiva</button>
        <button type="button" onClick={() => patch({ actions: [...p.actions,blank] })}><Plus size={16}/>Adicionar ação</button>
      </div>
      {p.actions.map((a,i) => {
        const edit = (change: Partial<ThreatAction>) => patch({ actions: p.actions.map((v,j) => i === j ? { ...a, ...change } : v) });
        return <article key={i}>
          <div className="oth-name">
            <label>Nome da ação<input value={a.name} required onChange={e => edit({ name: e.target.value })}/></label>
            {number("Vezes",a.count,count => edit({ count }),1,99)}
            {remove("ação",() => patch({ actions: p.actions.filter((_,j) => i !== j) }))}
          </div>
          <div className="oth-pair">
            <div className="oth-type">{choice("Ação",a.type,["Padrão","Completa","Movimento","Livre","Reação"],type => edit({ type }))}</div>
            <label>Alcance<input value={a.range} onChange={e => edit({ range: e.target.value })}/></label>
            <label>Teste<input placeholder="3d20+10" value={a.test} onChange={e => edit({ test: e.target.value })}/></label>
            <label>Dano<input placeholder="2d8+6 Energia" value={a.damage} onChange={e => edit({ damage: e.target.value })}/></label>
          </div>
          <label>Efeito e DT<textarea rows={2} value={a.effect} onChange={e => edit({ effect: e.target.value })}/></label>
          <ActionRoll key={JSON.stringify([row.element, a])} edition={edition} element={row.element} action={a}/>
        </article>;
      })}
    </>}
  </div>;
}
