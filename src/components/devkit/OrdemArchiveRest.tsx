"use client";

import { useState, type CSSProperties } from "react";
import { BedDouble, BookOpen, Check, Coffee, Dumbbell, Eye, Flame, HeartPulse, Minus, Plus, Search, Stethoscope, Utensils, Wrench, Zap, Bandage } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { getOrdemElementCutoutSrc } from "@/lib/systems/ordemAssets";
import { ORDEM_INTERLUDE_ACTIONS, ORDEM_REST_CONDITIONS, type OrdemMealType } from "@/lib/systems/ordemRules";
import { archiveRest, type Action, type ArchivePlan, type RestContext } from "./ordemArchiveRest";
import { rollDie } from "./ordemField";
import { OrdemTraces } from "./OrdemTraces";
import { OrdemElementDice } from "./OrdemElementDie";
import type { sampleMeters } from "./OrdemMeters";
import "./ordem-archive-rest.css";

type Stats = ReturnType<typeof sampleMeters>;
const options = {
  dormir:["Dormir",BedDouble],relaxar:["Relaxar",Coffee],alimentar:["Alimentar-se",Utensils],
  cuidados:["Cuidados",Stethoscope],tratar:["Tratar ferimento",Bandage],ler:["Ler",BookOpen],
  exercitar:["Exercitar-se",Dumbbell],revisar:["Revisar caso",Search],manutencao:["Manutenção",Wrench],
} as const;
const labels={pv:"PV",pe:"PE",san:"SAN",pd:"PD"};
const icons={pv:HeartPulse,pe:Zap,san:Eye,pd:Flame};
const meals={nutritivo:"Nutritivo",energetico:"Energético",favorito:"Favorito",rapido:"Rápido"};
const signed=(n:number)=>(n>0?"+":"")+n;

function results(stats:Stats, result:ReturnType<typeof archiveRest>, context:RestContext) {
  const caps={pv:result.pvMax,pe:context.peLimit,san:stats.sanMax,pd:context.pdLimit+result.patch.tempPD};
  const keys:(keyof typeof labels)[]=stats.determination?["pv","pd"]:["pv","pe","san"];
  return keys.map(key=>{
    const before=stats[key], after=result.patch[key]??before;
    return {key,before,after,gain:after-before,max:caps[key]};
  });
}
export function OrdemArchiveRest({stats,element,context,complete,close}:{
  stats:Stats; element:string; context:RestContext; complete:(patch:Partial<Stats>)=>void; close:()=>void;
}){
  const wounds=stats.effects.flatMap((e,i)=>e.wound?[{name:e.name,i}]:[]);
  const [plan,set]=useState<ArchivePlan>(()=>({
    first:"dormir",second:"relaxar",condition:"normal",meal:"nutritivo",companions:0,
    kit:!!context.hasKit,self:false,assisted:false,wound:wounds[0]?.i??null,
  }));
  const [slot,select]=useState<"first"|"second">("second");
  const [receipt,save]=useState<{record:string;result:ReturnType<typeof archiveRest>;rows:ReturnType<typeof results>}>();
  const preview=archiveRest(stats,plan,context);
  const rows=receipt?.rows??results(stats,preview,context);
  const actions=[plan.first,plan.second];
  const sleep=actions.includes("dormir"), relax=actions.includes("relaxar"), eating=actions.includes("alimentar");
  const care=actions.includes("cuidados"),treat=actions.includes("tratar"),medical=care||treat;
  const pd=stats.determination;
  const shelter=ORDEM_REST_CONDITIONS.find(s=>s.id===plan.condition)!;
  const hints={nutritivo:"+"+preview.limit+" PV ao dormir",energetico:"+"+preview.limit+" PE ao dormir",
    favorito:pd?"+2 PD temporários na próxima cena":"+2 SAN ao relaxar",rapido:"+5 ao revisar o caso"};
  function pick(action:Action|""){
    let {first,second}=plan;
    if(slot==="first" && action) first=action;
    else second=action;
    if(first===second && ["dormir","relaxar","alimentar"].includes(first)) {
      second=plan.first;
      first=slot==="first"?first:plan.second||plan.first;
      if(first===second) second="";
    }
    if(first==="dormir" && (second==="cuidados"||second==="tratar")) {
      first=second;
      second="dormir";
    }
    set({...plan,first,second,self:second==="dormir" && (first==="cuidados" || first==="tratar"),
      assisted:false,treated:false});
    select(slot==="first"?"second":"first");
  }
  function plate(field:"meal"|"extra"){
    const value=plan[field];
    return <div className="oa-plate">
      <div className="oa-choice" role="group" aria-label={field==="meal"?"Prato":"Segundo prato"}>
        {(Object.keys(meals) as OrdemMealType[]).filter(key=>!pd||key!=="energetico").map(key=>
          <button key={key} aria-pressed={value===key} onClick={()=>set({...plan,[field]:key})}>{meals[key]}</button>)}
      </div>
      {value && <small>{hints[value]}</small>}
    </div>;
  }
  function apply(){
    if(receipt || preview.blocked)return;
    const result=archiveRest(stats,plan,context,rollDie);
    const rows=results(stats,result,context);
    const record=[
      actions.map(a=>a==="alimentar"?[plan.meal,plan.extra].map(k=>k && meals[k]).filter(Boolean).join(" / "):a&&options[a][0]).filter(Boolean).join(" + "),
      (sleep||relax) && (context.collector?"Precária · Coletora":result.adapted?"Normal":shelter.label),
      ...result.tests.map(t=>options[t.action as Action][0]+(plan.self?" em si":" em aliados")+" · "+t.rolls.join(", ")+" "+signed(result.test.bonus)+" = "+t.total+" · "+t.outcome+" (DT 20)"),
      result.prolonged && "Cuidados · +"+result.limit+" PV de base",result.healed && result.healed.name+" curado",
      ...rows.filter(r=>r.gain).map(r=>labels[r.key]+" "+r.before+" → "+r.after),
      result.patch.tempPD>0 && result.patch.tempPD+" PD temporários",
      result.review>0 && "+"+result.review+" ao revisar o caso",
    ].filter(Boolean).join(" · ");
    save({record,result,rows});
    complete({...result.patch,lastRest:record});
  }
  const tone=element==="Sangue"?"sangue":element==="Morte"?"morte":element==="Energia"?"energia":element==="Conhecimento"?"conhecimento":"medo";
  return <Modal open title="Interlúdio" eyebrow={"Ordo Realitas  /  "+element} onClose={close}
    emblem={<span className="oa-emblem" style={{"--mark":'url("'+getOrdemElementCutoutSrc(element,"light")+'")'} as CSSProperties} aria-hidden/>}
    frameClassName={"oa-night oa-"+tone} maxWidthClass="max-w-3xl"
    footer={<div className="oa-footer">
      {!receipt && <div className="oa-mobile" aria-live="polite">{preview.blocked||rows.map(r=><span key={r.key}>{labels[r.key]} <b>{signed(r.gain)}</b></span>)}</div>}
      {receipt?<button className="oa-go" onClick={close}>Voltar à ficha</button>:<>
        <button onClick={close}>Cancelar</button>
        <button className="oa-go" disabled={!!preview.blocked} onClick={apply}><Check size={17}/>{medical?"Rolar e concluir":"Concluir interlúdio"}</button>
      </>}
    </div>}>
    <div className="oa-body">
      <section className="oa-main" key={receipt?"result":"plan"}>
        {receipt?<div role="status" className="oa-record" data-rolled="true">
          <h3>Nova cena</h3>
          {receipt.result.tests.map((test,i)=><div key={i}>
            <b>{options[test.action as Action][0]} · {test.outcome}</b>
            <OrdemElementDice element={element} rolls={test.rolls} faces={receipt.result.test.faces} keptIndex={test.keptIndex} total={test.total}/>
          </div>)}
          <p>{receipt.record}</p>
          {medical && !plan.self && receipt.result.tests.some(test=>test.outcome.startsWith("Sucesso")) &&
            <small>Avise os pacientes para marcar o cuidado recebido antes de dormir neste interlúdio.</small>}
        </div>:<>
          <div className="oa-slots" role="group" aria-label="Editar ação">
            {(["first","second"] as const).map((key,i)=>{
              const a=plan[key];
              return <button key={key} aria-pressed={slot===key} onClick={()=>select(key)}>
                <span>0{i+1}</span><b>{a?options[a][0]:"Sem ação"}</b>
              </button>;
            })}
          </div>
          <div className="oa-grid" role="group" aria-label={slot==="first"?"Primeira ação":"Segunda ação"}>
            {(Object.keys(options) as Action[]).map(id=>{
              const [label,Icon]=options[id];
              return <button key={id} aria-pressed={plan[slot]===id} onClick={()=>pick(id)}>
                <Icon size={18} strokeWidth={1.7} aria-hidden/>{label}
              </button>;
            })}
          </div>
          <div className="oa-tools">
            <button onClick={()=>set({...plan,first:plan.second||plan.first,second:plan.first,self:false})} disabled={!plan.second}>Inverter ordem</button>
            <button onClick={()=>{set({...plan,second:"",self:false});select("second")}} disabled={!plan.second}>Remover 2ª ação</button>
          </div>
          {(sleep||relax) && <>
            <h3>Condição do abrigo</h3>
            {context.collector?<small>Coletora · descanso sempre precário.</small>:<div className="oa-choice" role="group" aria-label="Condição do abrigo">
              {ORDEM_REST_CONDITIONS.map(s=><button key={s.id} aria-pressed={plan.condition===s.id} onClick={()=>set({...plan,condition:s.id})}>
                {s.label}<b>{s.multiplierLabel}</b>
              </button>)}
            </div>}
            {preview.adapted && <small>{stats.identity.origin} considera o abrigo normal.</small>}
            {pd && preview.rank>0 && <label><input type="checkbox" checked={!!plan.byRank} onChange={e=>set({...plan,byRank:e.target.checked})}/>Evolução por patentes · {context.rank}</label>}
          </>}
          {relax && <div className="oa-group"><span>Companheiros relaxando</span>
            <button aria-label="Remover companheiro" disabled={!plan.companions} onClick={()=>set({...plan,companions:plan.companions-1})}><Minus size={16}/></button>
            <output>{plan.companions}</output>
            <button aria-label="Adicionar companheiro" disabled={plan.companions>=99} onClick={()=>set({...plan,companions:plan.companions+1})}><Plus size={16}/></button>
          </div>}
          {eating && <>
            <h3>Refeição</h3>{plate("meal")}
            <label><input type="checkbox" checked={!!plan.extra} onChange={e=>set({...plan,extra:e.target.checked?plan.meal:undefined})}/>Ingrediente Secreto · Chef</label>
            {plan.extra && plate("extra")}
          </>}
          {medical && <div className="oa-aid">
            <h3>Medicina · DT 20</h3>
            {care && <small>Cuidados prolongados · Veterano. Soma uma recuperação base de PV ao sono de até {context.int} {context.int===1?"paciente":"pacientes"}.</small>}
            {treat && <small>Tratar ferimento · Treinado. Cura um ferimento ao dormir após o tratamento.</small>}
            <div className="oa-choice">
              <button aria-pressed={!plan.self} onClick={()=>set({...plan,self:false})}>Atender aliados</button>
              <button aria-pressed={plan.self} disabled={!sleep} onClick={()=>set({...plan,self:true,first:care?"cuidados":"tratar",second:"dormir"})}>Em mim · −1d20</button>
            </div>
            <label><input type="checkbox" checked={plan.kit} onChange={e=>set({...plan,kit:e.target.checked})}/>Kit de Medicina {context.hasKit?"· na mochila":plan.kit?"· emprestado":"· sem kit, −5"}</label>
            <b>{preview.test.formula.replace("+-","−")} {preview.test.low?"· menor dado":""}</b>
          </div>}
          {sleep && <div className="oa-external">
            {!(plan.self && care) && <label><input type="checkbox" checked={plan.assisted} onChange={e=>set({...plan,assisted:e.target.checked})}/>Recebi cuidados prolongados de um aliado</label>}
            {!!wounds.length && !(plan.self && treat) && <label><input type="checkbox" checked={!!plan.treated} onChange={e=>set({...plan,treated:e.target.checked})}/>Um aliado tratou meu ferimento</label>}
            {(plan.assisted||plan.treated) && <small>Marque apenas após sucesso em Medicina neste interlúdio.</small>}
            {(plan.treated||plan.self && treat) && wounds.map(({name,i})=><label key={i}>
              <input type="radio" name="oa-wound" checked={i===plan.wound} onChange={()=>set({...plan,wound:i})}/>{name} · nº {i+1}
            </label>)}
          </div>}
          {actions.map((a,i)=>{
            const prep=ORDEM_INTERLUDE_ACTIONS.find(o=>o.id===a&&o.category==="preparo");
            return prep && <small key={i}>{prep.label} · {a==="revisar"?"Teste com a DT do Mestre"+(preview.review?" (+"+preview.review+")":""):prep.summary}</small>;
          })}
          {preview.blocked && <strong role="alert">{preview.blocked}</strong>}
          {stats.lastRest && <details><summary>Último interlúdio</summary>{stats.lastRest}</details>}
        </>}
      </section>
      <section className="oa-result" aria-label="Recuperação" aria-live="polite">
        <div className="oa-sigil"><OrdemTraces element={element}/></div>
        <h3>{receipt?"Recuperação":"Prévia"}</h3>
        {rows.map(({key,before,after,max,gain})=>{
          const Icon=icons[key];
          const percent=(n:number)=>Math.min(100,n*100/Math.max(1,max))+"%";
          return <div key={key} className="oa-bar">
            <div><Icon size={17}/><b>{labels[key]}</b><span>{before} → <b>{after}</b> / {max}</span><strong>{signed(gain)}</strong></div>
            <div aria-hidden><i style={{width:percent(after)}}/><i style={{width:percent(Math.min(before,after))}}/></div>
          </div>;
        })}
        {!receipt && <>
          <small>Recuperação base · {preview.limit} {plan.byRank?"pela patente":pd?"PD por turno":"PE por turno"}</small>
          {relax && context.crown && !pd && <small>Coroa de Espinhos impede recuperar SAN.</small>}
          {relax && context.notebook && !pd && !context.crown && <small>Notebook · +1 SAN</small>}
          {medical && plan.self && !preview.blocked && <small>Se passar, {care?"o sono rende mais "+preview.limit+" PV, até o máximo.":"o ferimento escolhido será curado."}</small>}
          {!!stats.tempPD && <small>Expiram {stats.tempPD} PD temporários.</small>}
          {!!preview.patch.tempPD && <small>+{preview.patch.tempPD} PD temporários até o fim da próxima cena.</small>}
          <p>Concluir inicia uma nova cena. Confirme o abrigo com o Mestre.</p>
        </>}
      </section>
    </div>
  </Modal>;
}
