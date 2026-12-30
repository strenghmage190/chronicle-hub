"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronRight, MoonStar, Tent } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import { finishRefuge, openRefuge, sendChoice } from "@/lib/firebase/ordemRest";
import { actionName, doing, eligible, mealNames, participant, shelterName, type Refuge } from "@/lib/systems/ordemGroupRest";
import { ORDEM_REST_CONDITIONS } from "@/lib/systems/ordemRules";
import { useOrdemRefuge } from "../character/useOrdemRefuge";
import { OrdemArchiveRest } from "../devkit/OrdemArchiveRest";
import { OrdemTraces } from "../devkit/OrdemTraces";
import { studyElement } from "../devkit/OrdemAffinity";
import "./ordem-group-rest.css";

export function OrdemGroupRest({cid,uid,characters,host}:{
  cid:string;uid:string;characters:CharacterData[];host:HTMLElement|null;
}) {
  const {scene,entries,problem}=useOrdemRefuge(cid,uid,null);
  const [setting,configure]=useState(false);
  const [excluded,skip]=useState<string[]>([]);
  const [condition,select]=useState<Refuge["condition"]>("normal");
  const [byRank,rank]=useState(false);
  const [editing,edit]=useState("");
  const [confirm,ask]=useState(false);
  const [expanded,expand]=useState(false);
  const [busy,lock]=useState(false);
  const [error,fail]=useState("");
  const team=characters.filter(eligible);
  const selected=team.filter(a=>!excluded.includes(a.id));
  const active=scene?.phase==="open";
  useEffect(()=>{
    edit("");ask(false);configure(false);fail("");
  },[scene?.round,active]);
  const ready=scene?.ids.filter(id=>entries?.[id]?.choice).length??0;
  const friends=scene?.ids.filter(id=>entries?.[id] && doing(entries[id].choice,"relaxar")).length??0;
  const editor=active && team.find(a=>a.id===editing);
  const details=editor && participant(editor);
  async function run(job:()=>Promise<unknown>){
    if(busy)return;
    lock(true);fail("");
    try{await job();configure(false);ask(false);edit("");expand(true)}
    catch(e){fail(e instanceof Error?e.message:"Não foi possível atualizar a cena.")}
    finally{lock(false)}
  }
  return <section className="oc-refuge" aria-label="Interlúdio coletivo">
    <header>
      <div className="oc-eye" aria-hidden><OrdemTraces element="Medo"/></div>
      <div aria-live="polite">
        <small>{active?"Abrigo "+shelterName(scene.condition)?.toLowerCase():"Medo  /  Ordo Realitas"}</small>
        <h2>Interlúdio coletivo</h2>
        {active?<p>{ready} de {scene.ids.length} prontos · {friends} relaxando</p>:
          <p>{scene?.phase==="closed"?"Recuperação aplicada à equipe.":"Reúna a equipe em um abrigo."}</p>}
      </div>
      {!active && !setting && <button className="oc-start" disabled={busy||scene===undefined} onClick={()=>{configure(true);fail("")}}>
        <Tent size={19}/>Preparar abrigo</button>}
      {active && <div className="chronicle-progress" role="progressbar" aria-label="Ações enviadas" aria-valuenow={ready} aria-valuemin={0} aria-valuemax={scene.ids.length}><i style={{width:100*ready/scene.ids.length+"%"}}/></div>}
    </header>
    {problem && <p role="alert">{problem}</p>}
    {error && <p role="alert">{error}</p>}
    {!active && setting && <fieldset disabled={busy}>
      <legend>Condição do abrigo</legend>
      <div className="oc-shelters">{ORDEM_REST_CONDITIONS.map(s=>
        <button key={s.id} aria-pressed={condition===s.id} onClick={()=>select(s.id)}>{s.label} <b>{s.multiplierLabel}</b></button>)}</div>
      <p>{ORDEM_REST_CONDITIONS.find(s=>s.id===condition)?.desc}</p>
      <label><input type="checkbox" checked={byRank} onChange={e=>rank(e.target.checked)}/>Evolução por patentes · fichas com Determinação</label>
      <h3>Participantes · {selected.length}</h3>
      <div className="oc-roster">{team.map(a=><label key={a.id} data-refuge={studyElement({nex:Number(a.systemData?.nex),affinity:String(a.systemData?.affinity??"")})}>
        <input type="checkbox" checked={!excluded.includes(a.id)} onChange={e=>skip(e.target.checked?excluded.filter(t=>t!==a.id):[...excluded,a.id])}/>
        {a.name}
      </label>)}</div>
      <p>Somente fichas públicas de Ordem 1. Os nomes escolhidos aparecem para a mesa.</p>
      <footer><button onClick={()=>configure(false)}>Voltar</button>
        <button className="oc-start" disabled={!selected.length} onClick={()=>run(()=>openRefuge(cid,selected.map(a=>a.id),condition,byRank))}>
          <MoonStar size={17}/>Iniciar interlúdio</button></footer>
    </fieldset>}
    {!active && scene && !setting && <button aria-expanded={expanded} onClick={()=>expand(!expanded)}>
      {expanded?"Ocultar resultados":"Ver resultados"}</button>}
    {scene && !setting && (active||expanded) && <div className="oc-plans">
      {active && <p>Selecione um agente para conferir ou preencher as ações.</p>}
      {scene.ids.map((id,i)=>{
        const c=entries?.[id]?.choice;
        const actor=team.find(a=>a.id===id);
        const element=actor?studyElement({nex:Number(actor.systemData?.nex),affinity:String(actor.systemData?.affinity??"")}):"Medo";
        const targets=c?.targets.map(t=>scene.names[scene.ids.indexOf(t)])??[];
        const patient=c?.patient && scene.names[scene.ids.indexOf(c.patient)];
        return <div key={id} data-refuge={element}>
          <button disabled={!active||!actor||busy||!entries} onClick={()=>edit(id)}>
            <b>{c?<Check size={16}/>:<span aria-hidden>○</span>}{scene.names[i]}</b>
            <span>{!actor?"Ficha indisponível":!c?"Aguardando ações":[c.first,c.second].map(a=>a==="alimentar"?
              [mealNames[c.meal],c.extra&&mealNames[c.extra]].filter(Boolean).join(" + "):actionName(a)).filter(Boolean).join(" · ")}
              {!!targets.length && <small>Cuidados → {targets.join(", ")}</small>}
              {patient && <small>Ferimento → {patient}</small>}</span>
            {active && <ChevronRight size={17}/>}
          </button>
          {!active && <p>{entries?.[id]?.receipt?.record}</p>}
        </div>;
      })}
      {active && <footer>
        <button disabled={busy} onClick={()=>ask(!confirm)}>{confirm?"Voltar":"Cancelar interlúdio"}</button>
        {confirm?<button disabled={busy} onClick={()=>run(()=>finishRefuge(cid,scene.round,true))}>Descartar sem aplicar</button>:
        <button className="oc-start" disabled={busy||ready!==scene.ids.length} onClick={()=>run(()=>finishRefuge(cid,scene.round))}>
          <Check size={17}/>{busy?"Aplicando…":"Encerrar e recuperar"}</button>}
      </footer>}
    </div>}
    {host && active && editor && details && createPortal(<OrdemArchiveRest key={scene.round+editor.id}
      stats={details.meters} element={studyElement(details.meters)} context={details.context}
      group={{scene,id:editor.id,choice:entries?.[editor.id]?.choice,submit:c=>sendChoice(cid,scene.round,editor.id,c)}}
      close={()=>edit("")} complete={()=>{}}/>,host)}
  </section>;
}
