"use client";

import { useState } from "react";
import { Crown, Orbit } from "lucide-react";

export function BeyondersCrest({ src, kind, name }: { src?: string; kind: "faction" | "bloodline"; name: string }) {
  const [failed, setFailed] = useState<string>();
  const Mark = kind === "bloodline" ? Crown : Orbit;
  return <span title={name} className="inline-grid size-12 shrink-0 place-items-center rounded-full border border-double border-amber-300/40 bg-[#231b28] text-[#d6aa5e]">
    {src && src !== failed
      ? <img className="size-full rounded-full object-contain" src={src} alt={name} onError={() => setFailed(src)} />
      : <Mark aria-label={name} strokeWidth={1.25} />}
  </span>;
}
