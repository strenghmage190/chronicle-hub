"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Modal } from "@/components/ui/Modal";
import { loadOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import { uploadImageToCloudinary } from "@/lib/upload/cloudinary";
import type { OrdemWizardStepsProps } from "../OrdemWizardSteps";
import { creationDraftKey, draftField, useRitualDraft } from "../useRitualDraft";
import { prepareTravessia } from "./travessia";

type Review = {agent:unknown; pending:string[]};
export function Travessia({campaign,userId,defaultPlayerName,onCreated,onClose,onQuick}:
  OrdemWizardStepsProps & {onQuick:()=>void}) {
  const host=useRef<HTMLDialogElement>(null);
  const frame=useRef<HTMLIFrameElement>(null);
  const lock=useRef(false);
  const created=useRef("");
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [state,setState]=useState<Record<string,unknown>>({});
  const [player,setPlayer]=useState(defaultPlayerName);
  const [privateSheet,setPrivate]=useState(false);
  const [review,setReview]=useState<Review>();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const draft=useRitualDraft(creationDraftKey("ordem_paranormal",campaign.id,userId)+":arquivo:travessia",{
    state:draftField(state,setState),player:draftField(player,setPlayer),privateSheet:draftField(privateSheet,setPrivate),
  });
  function send(type:string, payload?:unknown) {
    frame.current?.contentWindow?.postMessage({channel:"travessia",type,state:payload},"*");
  }
  useEffect(()=>{
    const dialog=host.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  useEffect(()=>{
    if(ready)return;
    const timeout=setTimeout(()=>setFailed(true),20000);
    return ()=>clearTimeout(timeout);
  },[ready]);
  useEffect(()=>{
    if(ready && draft.status)send("saved",draft.status!=="unavailable");
  },[ready,draft.status,state]);
  useEffect(()=>{
    function receive(event:MessageEvent) {
      if(!frame.current || event.source!==frame.current.contentWindow || event.origin!=="null" ||
        event.data?.channel!=="travessia" || lock.current || review)return;
      const {type,state:next}=event.data;
      if(type==="exit")return created.current?onCreated(created.current):onClose();
      if(created.current)return;
      if(type==="ready")return setReady(true);
      if(type==="quick")return onQuick();
      if(!next || typeof next!=="object" || Array.isArray(next))return;
      if(type==="draft" && next.version===11)setState(next);
      if(type==="confirm" && next.agent && Array.isArray(next.pending) && next.pending.every((v:unknown)=>typeof v==="string")){
        if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
        setReview(next);
      }
    }
    window.addEventListener("message",receive);
    return ()=>window.removeEventListener("message",receive);
  },[onClose,onCreated,onQuick,review]);

  function cancel(){
    if(lock.current)return;
    setReview(undefined);
    setError("");
    send("cancel");
  }
  async function submit(){
    if(!review || lock.current || created.current)return;
    lock.current=true;
    setBusy(true);
    setError("");
    try {
      const catalog=await loadOfficialCompendiumItems("ordem_paranormal");
      const {photo,...agent}=prepareTravessia(review.agent,catalog);
      let avatarUrl=null;
      if(photo){
        const blob=await (await fetch(photo)).blob();
        avatarUrl=await uploadImageToCloudinary(new File([blob],"retrato.webp",{type:blob.type}));
      }
      if(!host.current)return;
      const id=await createCharacter({...agent,system:"ordem_paranormal",campaignId:campaign.id,userId,
        playerName:player.trim()||defaultPlayerName,isPrivate:privateSheet,initialCharacter:{avatarUrl}});
      created.current=id;
      draft.clear();
      if(!host.current)return;
      setReview(undefined);
      send("created");
    }catch(err){
      setError(err instanceof Error && err.name==="ZodError"?"Confira os dados e as categorias do inventário na revisão.":formatFirebaseError(err));
    }finally{
      lock.current=false;
      setBusy(false);
    }
  }
  if(typeof document==="undefined")return null;
  return createPortal(<dialog ref={host} aria-label="Travessia da Membrana"
    className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-none bg-black p-0 text-stone-100"
    onCancel={e=>{e.preventDefault();if(review)cancel();else if(created.current)onCreated(created.current);else onClose();}}>
    <iframe title="Travessia da Membrana" className="block h-full w-full border-0"
      ref={frame} sandbox="allow-scripts allow-downloads" allow="fullscreen *" inert={!ready||!!review}
      src="/travessia/index.html" onLoad={()=>send("start",state.version===11?state:null)}/>
    {!ready && <div className="absolute inset-0 grid place-content-center gap-6 bg-black text-center">
      <p role="status">{failed?"A Travessia não carregou.":"Abrindo o dossiê…"}</p>
      {failed && <button onClick={onQuick}>Criação rápida</button>}
      <button onClick={onClose}>Voltar</button>
    </div>}
    <Modal open={!!review} title="Arquivar ficha" eyebrow="Ordo Realitas" subtitle={campaign.name} onClose={cancel}
      footer={<div className="flex items-center justify-between gap-4">
        <button disabled={busy} type="button" onClick={cancel}>Revisar</button>
        <button disabled={busy} className="rounded bg-red-800 px-4 py-2 font-bold text-white" type="button" onClick={submit}>
          {busy?"Arquivando…":"Criar ficha"}</button></div>}>
      <div className="grid gap-4">
        <label>Jogador<input className="block w-full border-b bg-transparent p-2" maxLength={80}
          value={player} onChange={e=>setPlayer(e.target.value)}/></label>
        <label><input type="checkbox" checked={privateSheet} onChange={e=>setPrivate(e.target.checked)}/> Ficha privada</label>
        {!!review?.pending.length && <details><summary>Escolhas pendentes ({review.pending.length})</summary>
          <ul>{review.pending.map((item,i)=><li key={i}>{item}</li>)}</ul></details>}
        {error && <p role="alert">{error}</p>}
      </div>
    </Modal>
  </dialog>,document.body);
}
