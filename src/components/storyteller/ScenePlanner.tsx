"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { TurnSeal } from "@/components/live/TurnSeal";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeSpotlight, subscribeWorldClock } from "@/lib/firebase/live";
import {
  calendarToday, decideScene, prepareSceneEncounter, readSceneReferences, removeScene,
  revealSceneClue, saveScene, startScene, subscribePlans, type Decision, type SceneDraft, type ScenePlan,
} from "@/lib/firebase/scenePlans";
import type { GeneratedScene } from "@/lib/systems/sceneGenerator";
import type { CampaignSpotlight, NpcPublic } from "@/lib/v5/types";
import { SceneEditor } from "./SceneEditor";

const quiet = "btn-ghost-glass min-h-11 px-3";
const main = "btn-accent min-h-11 px-4";
const status = {
  draft:"Rascunho", played:"Iniciada", pending:"Agendada",
  confirmed:"Confirmada", discarded:"Descartada", deferred:"Adiada",
};

function fresh(order: number, seed?: GeneratedScene): SceneDraft {
  return {
    order, title: seed?.title ?? "", body: seed?.situation ?? "", scenario:seed?.title ?? "",
    conditions:seed ? [seed.suggestedTestLabel,seed.effect,seed.threatHint].filter(Boolean).join("\n") : "",
    imageUrl:null, npcIds:[], encounterId:"", clue:"", trackUrl:"",
    hook:"", basis:"clock", delay:3, sessionNumber:1,
  };
}

type Edit = {initial: SceneDraft; previous?: ScenePlan};
type References = Awaited<ReturnType<typeof readSceneReferences>>;

export default function ScenePlanner({seed,npcs,close}: {
  seed?: GeneratedScene | string;
  npcs: NpcPublic[];
  close: () => void;
}) {
  const {campaign,member} = useCampaign();
  const cid = campaign.id;
  const system = campaign.system ?? "vtm_v5";
  const calendar = calendarToday(campaign);
  const [items,setItems] = useState<ScenePlan[] | null>(null);
  const [references,setReferences] = useState<References>();
  const [spotlight,setSpotlight] = useState<CampaignSpotlight | null>(null);
  const [clock,setClock] = useState<number>();
  const [error,setError] = useState("");
  const [feedback,setFeedback] = useState("");
  const [retry,setRetry] = useState(0);
  const [edit,setEdit] = useState<Edit | null>(()=>seed ? {initial:typeof seed === "string" ? {...fresh(1),trackUrl:seed} : fresh(1,seed)} : null);
  const [selected,setSelected] = useState("");
  const [busy,setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(()=>{
    let active = true;
    const fail = (e: Error)=>{
      if (active) setError(formatFirebaseError(e));
    };
    const stopPlans = subscribePlans(cid,setItems,fail);
    const stopClock = subscribeWorldClock(cid,c=>setClock(c?.day ?? 1),fail);
    const stopScene = subscribeSpotlight(cid,setSpotlight,fail);
    readSceneReferences(cid).then(data=>{if(active) setReferences(data);},fail);
    return ()=>{active=false;stopPlans();stopClock();stopScene();};
  },[cid,retry]);

  async function run(action:()=>Promise<void>, message:string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFeedback("");
    try {
      await action();
      setFeedback(message);
    } catch(e) {
      setFeedback(e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e));
    } finally {
      setBusy(false);
      lock.current=false;
    }
  }

  const dayOf = (plan: ScenePlan) => plan.basis === "calendar" ? calendar.day : clock ?? 1;
  const due = (plan: ScenePlan) => plan.status === "pending" &&
    dayOf(plan) >= (plan.dueCalendar ?? plan.dueDay ?? Infinity);
  const plans = items ?? [];
  const plan = plans.find(p=>p.id===selected) ?? plans.find(due) ?? plans.find(p=>p.status==="draft") ?? plans[0];
  const template = references?.templates.find(t=>t.id===plan?.encounterId);
  const next = Math.min(9999,(plans.at(-1)?.order ?? 0)+1);
  const decide = (decision:Decision) => run(async()=>{
    await decideScene(cid,plan,member.uid,decision);
    setRetry(n=>n+1);
  }, "Consequência registrada em privado.");
  const launch = (silent=false) => run(async()=>{
    await startScene(cid,plan,member.uid,silent,spotlight?.updatedAt);
  }, "Cena publicada.");
  const discardEdit = ()=>!edit || window.confirm("Descartar alterações do rascunho?");
  const basis = plan?.basis==="calendar" ? "calendário" : "relógio";
  const elapsed = plan ? dayOf(plan)-plan.startedDay : 0;

  return <Modal open title="Preparar sessão" eyebrow="Escudo do Mestre · Privado"
    emblem={<TurnSeal system={system}/>} maxWidthClass="max-w-3xl"
    onClose={()=>{if(!lock.current && discardEdit()) close();}}
    footer={<div role="status" className="text-sm">{busy ? "Aguardando confirmação…" : feedback ||
      "Só o cenário e a trilha são publicados ao iniciar."}</div>}>
    {error ? <div role="alert">{error} <button className={quiet} onClick={()=>{
      setError("");setItems(null);setReferences(undefined);setRetry(n=>n+1);
    }}>Tentar novamente</button></div> :
    !references || !items || clock===undefined ? <p role="status">Confirmando acesso ao roteiro…</p> :
    edit ? <SceneEditor initial={edit.initial} system={system} templates={references.templates}
      npcs={npcs} busy={busy} cancel={()=>{if(discardEdit()) {setEdit(null);setFeedback("");}}}
      save={draft=>run(async()=>{
        const id = await saveScene(cid,draft,edit.previous);
        setSelected(id);
        setEdit(null);
      },"Rascunho salvo.")}/> :
    <fieldset disabled={busy} className="min-w-0 space-y-4 text-sm [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>Dia {clock} · {calendar.label}</span>
        <button className={plan ? quiet : main} onClick={()=>{setFeedback("");setEdit({initial:fresh(next)});}}>Nova cena</button>
      </div>
      {!plan ? <p>Crie a primeira cena ou traga uma ideia do Gerador.</p> :
      <div className="grid min-w-0 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <nav aria-label="Ordem das cenas" className="chronicle-scroll max-h-44 overflow-y-auto sm:max-h-[45vh]">
          {plans.map(p=><button key={p.id} aria-current={p.id===plan.id ? "true" : undefined}
            className="block min-h-11 w-full border-l-2 border-transparent px-3 py-2 text-left aria-[current=true]:border-[var(--accent)] aria-[current=true]:bg-[var(--accent-soft)] aria-[current=true]:font-bold"
            onClick={()=>{setSelected(p.id);setFeedback("");}}>
            <span className="font-mono-num">{p.order}</span> · {p.title}
            <small className="block">{due(p) ? "Decisão pendente" : status[p.status]}</small>
          </button>)}
        </nav>
        <section key={plan.id} className="min-w-0 space-y-4">
          <div className="border-l-2 border-[var(--accent)] pl-3">
            <small>Projeção pública</small>
            <h3 className="font-display text-xl">{plan.scenario}</h3>
            {plan.imageUrl && <Image unoptimized width={480} height={270} src={plan.imageUrl} alt="" className="my-2 max-h-44 object-contain"/>}
            <p className="rpg-prose whitespace-pre-wrap">{plan.body}</p>
            <p className="mt-2 text-xs">{plan.trackUrl ? "Trilha vinculada" : "Sem som"}</p>
          </div>
          {plan.status==="draft" && <div className="flex flex-wrap gap-2">
            <button className={main} onClick={()=>launch()}>Iniciar cena</button>
            {plan.trackUrl && <button className={quiet} onClick={()=>launch(true)}>Iniciar sem som</button>}
            <button className={quiet} onClick={()=>{setEdit({initial:plan,previous:plan});setFeedback("");}}>Editar</button>
          </div>}
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <strong>Bastidores · só para Mestres</strong>
            {!!plan.npcIds.length && <p>{plan.npcIds.map(id=>npcs.find(n=>n.id===id)?.name ?? "NPC indisponível").join(" · ")}</p>}
            {plan.conditions && <p className="whitespace-pre-wrap">{plan.conditions}</p>}
            {plan.clue && <details>
              <summary className="min-h-11 cursor-pointer">Pista secreta</summary>
              <p className="whitespace-pre-wrap">{plan.clue}</p>
              <button className={quiet} onClick={()=>{
                if(window.confirm("Substituir a projeção pública pela pista inteira?"))
                  void run(()=>revealSceneClue(cid,plan,member.uid,spotlight?.updatedAt),"Pista revelada.");
              }}>Revelar pista à mesa</button>
            </details>}
            {template && <details>
              <summary className="min-h-11 cursor-pointer">Encontro · {template.name}</summary>
              {template.entries.map(e=><p key={e.id}>{[e.name,...e.conditions,e.notes].filter(Boolean).join(" · ")}</p>)}
              <button className={quiet} onClick={()=>{
                if(window.confirm("Compartilhar o encontro, incluindo notas, condições e reservas, na iniciativa?"))
                  void run(()=>prepareSceneEncounter(cid,plan,template),"Iniciativa preparada. Inicie o combate no Escudo.");
              }}>Preparar iniciativa pública</button>
            </details>}
            {plan.hook && <div className="space-y-2">
              <p>{plan.status==="draft" ? `Após ${plan.delay} dias pelo ${basis}` :
                plan.status==="pending" ? `${elapsed} dias pelo ${basis} desde a cena · ${due(plan) ? "Prazo atingido" : "Aguardando prazo"}` : status[plan.status]}</p>
              <p className="whitespace-pre-wrap">Gancho · {plan.hook}</p>
              {due(plan) && <>
                <p>Confirmar cria a sessão privada nº {plan.sessionNumber} no Diário com este gancho e os NPCs envolvidos.</p>
                <div className="flex flex-wrap gap-2">
                  <button className={main} onClick={()=>decide("confirmed")}>Confirmar</button>
                  <button className={quiet} onClick={()=>decide("deferred")}>Adiar um dia</button>
                  <button className={quiet} onClick={()=>decide("discarded")}>Descartar</button>
                </div>
              </>}
            </div>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={quiet} onClick={()=>{setEdit({initial:{...plan,order:next}});setFeedback("");}}>Duplicar</button>
            {plan.status!=="pending" && <button className="btn-danger min-h-11 px-3" onClick={()=>{
              if(window.confirm("Excluir esta cena do roteiro?")) void run(()=>removeScene(cid,plan),"Cena excluída.");
            }}>Excluir cena</button>}
          </div>
        </section>
      </div>}
      {!!references.history.length && <details>
        <summary className="min-h-11 cursor-pointer">Últimas decisões privadas</summary>
        {references.history.map(r=><p key={r.id}>{r.title} · {status[r.decision]} {r.sessionId &&
          <Link className="inline-flex min-h-11 items-center underline" href={`/c/${cid}/diary?selected=${encodeURIComponent(r.sessionId)}`}>Abrir no Diário</Link>}</p>)}
      </details>}
    </fieldset>}
  </Modal>;
}
