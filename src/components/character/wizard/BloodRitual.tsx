"use client";
import type { CSSProperties } from "react";
import { Fingerprint, Stamp } from "lucide-react";

import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { Touchstone } from "@/lib/v5/types";
import "./blood-ritual.css";

export const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
export const categories = ["physical", "social", "mental"] as const;
export type Category = (typeof categories)[number];
const epithets: Record<string, string> = {
  Brujah: "Rebeldes",
  Gangrel: "Ferais",
  Malkavian: "Oráculos",
  Nosferatu: "Horrores",
  Toreador: "Divas",
  Tremere: "Usurpadores",
  Ventrue: "Sangue Azul",
  Caitiff: "Sem Clã",
  "Sangue-Ralo": "Filhos do Crepúsculo",
  Lasombra: "Magisters",
  Hecata: "Clã da Morte",
  Ministério: "Serpentes",
  "Banu Haqim": "Juízes",
  Ravnos: "Temerários",
  Salubri: "Ciclopes",
  Tzimisce: "Dragões",
};
interface Clan {
  name: string;
  summary: string;
  disciplines: readonly string[];
  bane: string;
  compulsion: string;
}
const accents: Record<string,string> = {
  Brujah: "#e15065", Lasombra: "#8989df", Toreador: "#dc86a7", Nosferatu: "#82ad75",
  Tremere: "#b472bf", "Banu Haqim": "#bc526e", Ventrue: "#d5af65", Hecata: "#76bfc4",
  Malkavian: "#b394d1", Gangrel: "#d5995e", Ravnos: "#c27b59", Salubri: "#78b69f",
  Tzimisce: "#a5414f", Ministério: "#a5aa60", Caitiff: "#a5a8af", "Sangue-Ralo": "#d7aaa9",
};
export function clanStyle(name: string) {
  return {"--clan-accent": accents[name] ?? "#ba9b75"} as CSSProperties;
}
export function ClanSigil({name}: {name: string}) {
  const src = getClanSymbolSrc(name);
  return src?.startsWith("/images/wod/clans/") && !src.includes("-classic")
    ? <WodSymbol src={src.replace(".webp",".svg")} className="vitae-sigil" />
    : <Fingerprint aria-hidden="true" className="vitae-sigil" />;
}
export function ClanAltar({clans, candidate, selected, onInspect}: {
  clans: Clan[]; candidate: string; selected: string; onInspect: (name:string)=>void;
}) {
  const clan = clans.find(c=>c.name===candidate);
  return <section className="vitae-altar" style={clanStyle(candidate)}>
    <div className="vitae-medals" role="group" aria-label="Inspecionar clã">
      {clans.map(c=><button key={c.name} type="button" style={clanStyle(c.name)}
        aria-pressed={candidate===c.name} onClick={()=>onInspect(c.name)}>
        <ClanSigil name={c.name}/><span>{c.name}</span>{selected===c.name && <Stamp className="vitae-mark" aria-label="Consagrado"/>}
      </button>)}
    </div>
    {clan ? <article key={clan.name} className="vitae-dossier">
      <div className="vitae-glass" onPointerMove={event=>{
        if(event.pointerType!=="mouse" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
        const panel=event.currentTarget, box=panel.getBoundingClientRect();
        const x=(event.clientX-box.left)/box.width, y=(event.clientY-box.top)/box.height;
        panel.style.setProperty("--tilt-x",(2.5-y*5)+"deg");
        panel.style.setProperty("--tilt-y",(x*6-3)+"deg");
        panel.style.setProperty("--glint",x*100+"%");
      }} onPointerLeave={event=>{
        for(const key of ["--tilt-x","--tilt-y","--glint"]) event.currentTarget.style.removeProperty(key);
      }}><svg className="vitral-rose" viewBox="-100 -100 200 200" fill="none" aria-hidden="true">
          <circle r="96"/><circle r="90"/><circle r="48"/>{Array.from({length:12},(_,i)=><g key={i} transform={"rotate("+i*30+")"}>
            <path d="M0 -88 Q-26 -68 0 -50 Q26 -68 0 -88Z"/><path d="M0 -90 0 -96 M-12 -48 -21 -87"/></g>)}
        </svg><ClanSigil name={clan.name}/></div>
      <div><small>{epithets[clan.name]}</small><h3>{clan.name}</h3><p>{clan.summary}</p>
      <div className="vitral-rules">
        <section><h4>Perdição</h4><p>{clan.bane}</p></section><section><h4>Compulsão</h4><p>{clan.compulsion}</p></section></div>
        <div className="vitral-disciplines"><b>Disciplinas</b> {clan.disciplines.join(" · ")}</div></div>
    </article> : <p>Escolha um símbolo para conhecer o clã.</p>}
  </section>;
}

const vows = [
  "Nunca alimentar-se de inocentes",
  "A palavra dada é lei eterna",
  "Proteger os meus da luz e da Besta",
];
export function HumanitySanctuary({
  anchors,
  onChange,
  humanity,
}: {
  anchors: Touchstone[];
  onChange: (value: Touchstone[]) => void;
  humanity: number;
}) {
  function update(i: number, patch: Partial<Touchstone>) {
    onChange(anchors.map((a, index) => (index === i ? { ...a, ...patch } : a)));
  }
  return (
    <section className="blood-ritual">
      <div className="blood-tension">
        <span>A alma mortal · {humanity}</span>
        <span>A Besta Interior</span>
      </div>
      <meter min={0} max={10} value={humanity} aria-label="Humanidade" />
      <div className="blood-pillars">
        {anchors.map((anchor, i) => (
          <fieldset key={anchor.id}>
            <legend>
              Pilar {roman[i]} {i === 0 ? "· obrigatório" : ""}
            </legend>
            <label>
              Natureza do vínculo
              <select
                value={anchor.bond ?? "Família"}
                onChange={(e) => update(i, { bond: e.target.value })}
              >
                {["Família", "Amizade", "Mentoria", "Amor"].map((v, j) => (
                  <option key={v} value={v}>
                    {["⌂", "◇", "✦", "♡"][j]} {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mortal vivo
              <input
                value={anchor.name}
                maxLength={120}
                onChange={(e) => update(i, { name: e.target.value })}
              />
            </label>
            <label>
              Convicção
              <textarea
                maxLength={300}
                value={anchor.conviction}
                onChange={(e) => update(i, { conviction: e.target.value })}
              />
            </label>
            <div className="blood-chips">
              {vows.map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => update(i, { conviction: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
