import { useEffect, useState } from "react";
import { subscribeInitiativeState } from "@/lib/firebase/live";
import type { InitiativeEntry } from "@/lib/v5/types";
import { impactConditions, targetOf, type Impact } from "@/lib/systems/ordemImpact";
import { toxins, poison } from "./ordemField";
import { damageTypes } from "./ordemProtection";
import "./ordem-target.css";

type Fields = { value:Impact; change:(p:Impact)=>void };
export function ImpactFields({value,change}:Fields) {
  const {poison:substance,...base}=value;
  const selected=impactConditions.find(c=>c.name===value.condition);
  return <>
    <label>Tipo de dano<select value={value.type} onChange={e=>change({...value,type:e.target.value})}>
      {damageTypes.map(t=><option key={t}>{t}</option>)}
    </select></label>
    <label>Condição<select value={value.condition} onChange={e=>change({...base,condition:e.target.value,rounds:0})}>
      <option value="">Nenhuma</option>
      {impactConditions.map(c=><option key={c.name}>{c.name}</option>)}
    </select></label>
    {value.condition==="Envenenado" && <label>Veneno<select value={substance??""} onChange={e=>{
      const name=e.target.value;
      change(name ? {...base,poison:name,rounds:poison(name).rounds??1} : {...base,rounds:0});
    }}>
      <option value="">Efeito manual</option>
      {Object.keys(toxins).map(name=><option key={name}>{name}</option>)}
    </select></label>}
    {selected && <>
      <label>{substance ? "Rodadas · Fortitude DT "+toxins[substance].dt : "Rodadas · 0 até o fim da cena"}<input type="number" min={substance?1:0} max="99" value={value.rounds}
        onChange={e=>change({...value,rounds:Math.min(99,Math.max(substance?1:0,Math.floor(+e.target.value)))})}/></label>
      <small>{selected.note}</small>
    </>}
  </>;
}

export function OrdemTarget({cid,value,change,onName}:Fields & {cid:string; onName?:(name:string)=>void}) {
  const [rows,setRows]=useState<InitiativeEntry[]>([]);
  const [error,fail]=useState(false);
  useEffect(()=>subscribeInitiativeState(cid,s=>setRows(s.active?s.entries:[]),()=>fail(true)),[cid]);
  if (error) return <small role="alert">Iniciativa indisponível. Role sem alvo.</small>;
  if (!rows.length && !value.target) return null;
  const missing=value.target && !rows.some(r=>targetOf(r)===value.target);
  return <div className="o-target">
    <label>Alvo na iniciativa<select value={value.target} onChange={e=>{
      const row=rows.find(r=>targetOf(r)===e.target.value);
      onName?.(row?.name ?? "");
      change({...value,target:e.target.value});
    }}>
      <option value="">Sem alvo</option>
      {missing && <option disabled value={value.target}>Alvo fora da cena</option>}
      {rows.map((r,i)=><option key={r.id} value={targetOf(r)}>{i+1} · {r.name}</option>)}
    </select></label>
    {value.target && !missing && <>
      <ImpactFields value={value} change={change}/>
      <small>O alvo fica no histórico público. O Mestre confirma o efeito no Escudo.</small>
    </>}
  </div>;
}
