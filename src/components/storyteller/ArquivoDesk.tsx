"use client";

import { useState } from "react";
import { ShieldSeal, type SealName } from "../devkit/OrdemShieldSeal";
import { chaseResult, stealthResults } from "../devkit/ordemShield";
import { ORDEM_MEMBRANE_RULES } from "@/lib/systems/ordemRules";
import { draftField, useRitualDraft } from "../character/wizard/useRitualDraft";
import "./arquivo-desk.css";

export type DeskAction = "Combate"|"Bestiário"|"Forja"|"Investigação"|"Notas"|"Dados"|"Tela cheia";
type Scene = "Perseguição"|"Furtividade";
type Tool = DeskAction | Scene;
const tools: [Tool,SealName][] = [
  ["Combate","combate"],["Bestiário","ameaca"],["Investigação","pista"],["Forja","gerador"],
  ["Perseguição","temporal"],["Furtividade","segredo"],["Notas","notas"],["Dados","rolagem"],
];
type Actor = {id:string; name:string};
type Marks = {success:number; failure:number; visibility:number};
const zero:Marks={success:0,failure:0,visibility:0};

function Counter({title,n,change,max=99,min=0,disabled=false}:{
  title:string;n:number;change:(n:number)=>void;max?:number;min?:number;disabled?:boolean;
}){
  return <span className="ar-counter">
    <button disabled={n<=min} aria-label={"Diminuir "+title} onClick={()=>change(n-1)}>−</button>
    <output>{n}</output>
    <button disabled={disabled||n>=max} aria-label={"Aumentar "+title} onClick={()=>change(n+1)}>+</button>
  </span>;
}

export function ArquivoDesk({actors,stage,scope,name,action,fullscreen}:{
  actors:Actor[];stage:number;scope:string;name:string;action:(tool:DeskAction)=>void;fullscreen:boolean;
}){
  const [scene,select]=useState<Scene>();
  const [marks,write]=useState<Record<string,Marks>>({});
  const [group,groupBy]=useState(false);
  const [goal,aim]=useState(3);
  const [limit,allow]=useState(3);
  const [reset,ask]=useState(false);
  const draft=useRitualDraft("ordem:campo:"+scope,{
    marks:draftField(marks,write),group:draftField(group,groupBy),goal:draftField(goal,aim),limit:draftField(limit,allow),
  });
  const values=actors.map(a=>marks[a.id]?.visibility??0);
  const status=stealthResults(values,group);
  const chase=scene==="Perseguição";
  const stageName=ORDEM_MEMBRANE_RULES[stage]?.label;
  function open(tool:Tool){
    ask(false);
    if(tool==="Perseguição"||tool==="Furtividade")select(scene===tool?undefined:tool);
    else action(tool);
  }
  return <div className="ar-ops">
    <div className="ar-heading">
      <div><small>Ordo Realitas · {name}</small><h2>Mesa de operações</h2></div>
      <button onClick={()=>action("Tela cheia")} aria-pressed={fullscreen}>{fullscreen?"Sair da tela cheia":"Tela cheia"}</button>
    </div>
    <nav aria-label="Operações do Mestre">
      {tools.map(([tool,seal])=><button key={tool} className="ar-command" onClick={()=>open(tool)}
        aria-expanded={tool==="Perseguição"||tool==="Furtividade"?scene===tool:undefined}>
        <ShieldSeal name={seal}/><span>{tool}</span>
      </button>)}
    </nav>
    {scene && <section className="ar-scene" aria-label={scene}>
      <div className="ar-line"><h3>{scene}</h3><button onClick={()=>select(undefined)}>Fechar ×</button></div>
      <small>{draft.status==="unavailable"?"Sem gravação local":"Privado · Neste navegador"} · Sobrevivendo ao Horror, {chase?"p. 90":"p. 92"}</small>
      {chase?<div className="ar-line">
        <span>Meta de sucessos</span><Counter title="meta" min={1} max={10} n={goal} change={aim}/>
        <span>Limite de falhas</span><Counter title="limite" min={1} max={10} n={limit} change={allow}/>
      </div>:<div className="ar-line">
        <label><input type="checkbox" checked={group} onChange={e=>groupBy(e.target.checked)}/> Visibilidade coletiva</label>
        {group && <b>Grupo · {values.reduce((a,b)=>a+b,0)} / 5</b>}
        <span>Confira quem será visto ao fim da rodada.</span>
      </div>}
      {!actors.length && <p>Adicione agentes à equipe para acompanhar a cena.</p>}
      {actors.map(({id,name},i)=>{
        const m=marks[id]??zero;
        const result=chase?chaseResult(m.success,m.failure,goal,limit):status[i];
        const stop=result!=="Em curso";
        const set=(k:keyof Marks,n:number)=>write({...marks,[id]:{...m,[k]:n}});
        return <div className="ar-line" key={id}>
          <strong>{name}</strong>
          {chase?<><span>Sucessos</span><Counter title={"sucessos de "+name} n={m.success} disabled={stop} change={n=>set("success",n)}/>
            <span>Falhas</span><Counter title={"falhas de "+name} n={m.failure} disabled={stop} change={n=>set("failure",n)}/></>
            :<><span>Visibilidade</span><Counter title={"visibilidade de "+name} n={m.visibility} change={n=>set("visibility",n)}/></>}
          <b aria-live="polite">{result}</b>
        </div>;
      })}
      {actors.length>0 && <div className="ar-line">
        {reset && <button onClick={()=>ask(false)}>Cancelar</button>}
        <button onClick={()=>{
          if(!reset)return ask(true);
          write(Object.fromEntries(Object.entries(marks).map(([id,m])=>[id,chase?{...m,success:0,failure:0}:{...m,visibility:0}])));
          ask(false);
        }}>{reset?"Confirmar reinício":"Reiniciar "+scene.toLowerCase()}</button>
      </div>}
    </section>}
    <div className="ar-caption"><span>{actors.length} em campo · Membrana {stageName}</span>
      {Object.entries({Equipe:".osh-team",Interlúdio:".oc-refuge",Manual:".osh-tools"}).map(([label,target])=>
        <button key={label} onClick={event=>{
          const panel=event.currentTarget.closest(".osh-desk")?.querySelector(target);
          panel?.scrollIntoView({block:"start"});
          panel?.querySelector("button")?.focus({preventScroll:true});
        }}>{label}</button>)}
    </div>
  </div>;
}
