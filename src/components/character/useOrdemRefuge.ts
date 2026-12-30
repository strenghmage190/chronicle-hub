"use client";

import { useEffect, useState } from "react";
import { watchChoices, watchRefuge } from "@/lib/firebase/ordemRest";
import type { GroupEntry, Refuge } from "@/lib/systems/ordemGroupRest";

// O Escudo acompanha todas as respostas. A ficha só acompanha a própria.
export function useOrdemRefuge(cid:string, uid:string, actor:string|null) {
  const scope=JSON.stringify([cid,uid,actor]);
  const [state,set]=useState<{scope:string;scene?:Refuge|null;entries?:Record<string,GroupEntry>;problem?:string}>();
  useEffect(()=>{
    if(!cid||!uid)return;
    let listening=true, stop:(()=>void)|undefined, round="";
    set({scope});
    const fail=()=>{
      if(listening)set(previous=>({scope,scene:previous?.scope===scope?previous.scene:undefined,
        problem:"Não foi possível sincronizar o interlúdio."}));
    };
    const unsubscribe=watchRefuge(cid,scene=>{
      if(!listening)return;
      stop?.();
      round=scene?.round??"";
      if(!scene || scene.phase==="cancelled" || (actor && !scene.ids.includes(actor))) {
        set({scope,scene:null,entries:{}});
        return;
      }
      set({scope,scene});
      stop=watchChoices(cid,scene.round,actor,entries=>{
        if(listening && round===scene.round)set({scope,scene,entries});
      },fail);
    },fail);
    return ()=>{listening=false;stop?.();unsubscribe()};
  },[cid,uid,actor,scope]);
  return state?.scope===scope?state:{scope};
}
