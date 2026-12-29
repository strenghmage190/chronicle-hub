"use client";

import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { subscribeWorldClock } from "@/lib/firebase/live";
import { calendarToday, subscribeDue } from "@/lib/firebase/scenePlans";
import { formatFirebaseError } from "@/lib/firebase/auth";

export default function DueScenes({onOpen}: {onOpen:()=>void}) {
  const {campaign} = useCampaign();
  const {id} = campaign;
  const calendar = calendarToday(campaign).day;
  const [day,setDay] = useState<number>();
  const [due,setDue] = useState(false);
  const [error,setError] = useState("");
  const [retry,setRetry] = useState(0);
  useEffect(()=>subscribeWorldClock(id, c=>setDay(c?.day ?? 1), e=>setError(formatFirebaseError(e))),[id,retry]);
  useEffect(()=>{
    setDue(false);
    if (day === undefined) return;
    return subscribeDue(id,day,calendar,setDue,e=>setError(formatFirebaseError(e)));
  },[id,day,calendar,retry]);
  if (error && campaign.system === "ordem_paranormal") return <details className="ordo-warning">
    <summary>Rever pendências</summary>
    <div role="alert">{error}
      <button onClick={() => { setError(""); setRetry(v => v + 1); }}>Tentar novamente</button>
    </div>
  </details>;
  if (error) return <div role="alert">{error} <button className="btn-ghost-glass min-h-11 px-3"
    onClick={()=>{setError("");setRetry(v=>v+1);}}>Rever pendências</button></div>;
  return due ? <div role="status"><button className="btn-ghost-glass min-h-11 px-3" onClick={onOpen}>
    Há consequências pendentes · Revisar em privado
  </button></div> : null;
}
