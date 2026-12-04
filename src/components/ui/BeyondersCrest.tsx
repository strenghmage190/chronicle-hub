"use client";

import { useState } from "react";
import { Crown, Orbit } from "lucide-react";
import { getBeyondersBloodlineCrestSrc, getBeyondersFactionEmblemSrc, getCrestMedallion } from "@/lib/systems/beyondersAssets";

export function BeyondersCrest({ id, kind, name, medallionOnly = false }: { medallionOnly?: boolean; id: string; kind: "faction" | "bloodline"; name: string }) {
  const custom = kind === "bloodline" ? getBeyondersBloodlineCrestSrc(id) : getBeyondersFactionEmblemSrc(id);
  const medal = getCrestMedallion(kind, id);
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const Mark = kind === "bloodline" ? Crown : Orbit;
  const frame = kind === "bloodline" ? "border-rose-400/50 bg-[#291721]" : "border-amber-300/50 bg-[#241e17]";
  return <span role="img" aria-label={name} title={name} className={'relative inline-grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-double text-[#d6aa5e] ' + frame}>
    {medal ? <img src={medal} alt="" className="size-full object-contain p-1" /> : <Mark aria-hidden strokeWidth={1.25} />}
    {!medallionOnly && custom && custom !== failed && <img key={custom} src={custom} alt=""
      onLoad={() => setLoaded(custom)} onError={() => setFailed(custom)}
      className={'absolute inset-0 size-full rounded-full bg-[#17141a] object-contain ' + (loaded === custom ? 'opacity-100' : 'opacity-0')} />}
  </span>;
}
