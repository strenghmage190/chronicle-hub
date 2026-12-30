"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MoonStar } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import { sendChoice } from "@/lib/firebase/ordemRest";
import { eligible, participant } from "@/lib/systems/ordemGroupRest";
import { OrdemArchiveRest } from "../devkit/OrdemArchiveRest";
import { studyElement } from "../devkit/OrdemAffinity";
import { archiveSceneFields } from "./ordemDossierData";
import { useOrdemRefuge } from "./useOrdemRefuge";

export function OrdemInterludeModal({character,cid,uid,save,focus,host,classic}:{
  character:CharacterData; cid:string; uid:string; save:(fields:Record<string,unknown>)=>void;
  focus?:boolean;host?:HTMLElement|null;classic?:boolean;
}) {
  const id=character.id;
  const sync=eligible(character) && !!cid;
  const {scene,entries,problem}=useOrdemRefuge(sync?cid:"",uid,id);
  const entry=entries?.[id];
  const [opened,open]=useState("");
  const active=scene?.phase==="open";
  const token=active?scene.round:"solo";
  useEffect(()=>open(""),[token,problem]);
  const key=["ordem-rest",cid,uid,id].join("/");
  const [seen,ack]=useState(()=>{try{return localStorage.getItem(key)}catch{return null}});
  const report=scene?.phase==="closed" && entry?.receipt && seen!==scene.round?entry.receipt:undefined;
  const show=opened===token || !!report;
  const element=studyElement({nex:Number(character.systemData?.nex??0),affinity:String(character.systemData?.affinity??"")});
  const disabled=sync && (problem?active:scene===undefined || !!scene && !entries);
  function close(){
    open("");
    if(scene && report){
      ack(scene.round);
      try{localStorage.setItem(key,scene.round)}catch{/* Disponível nesta sessão. */}
    }
  }
  const person=show?participant(character):null;
  return <>
    <button className={classic?"ordem-tactical-btn inline-flex min-h-10 items-center gap-1 px-2":"or-open"} data-refuge={element}
      data-collective={active||undefined} disabled={disabled} aria-haspopup="dialog" onClick={()=>open(token)}>
      <MoonStar size={17}/>{active?entry?"Ações enviadas":"Escolher ações":"Interlúdio"}
    </button>
    {active && <span className="oc-live" role="status">Interlúdio coletivo · {entry?"Aguardando o Mestre":"Escolha até duas ações"}</span>}
    {problem && <small role="status">{problem} {active?"Reabra a ficha para tentar novamente.":"Modo individual."}</small>}
    {person && createPortal(<div data-fx={focus?"off":"on"}>
      <OrdemArchiveRest key={report?scene!.round+"-report":token} stats={person.meters} element={element}
        context={person.context} close={close} report={report}
        group={active?{scene,id,choice:entry?.choice,submit:c=>sendChoice(cid,scene.round,id,c)}:undefined}
        complete={patch=>save(archiveSceneFields(person.meters,patch))}/>
    </div>,host??document.body)}
  </>;
}
