"use client";
import { useId, type CSSProperties, type ReactNode } from "react";
import { Fingerprint, Stamp } from "lucide-react";

import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { Touchstone } from "@/lib/v5/types";
import "./blood-ritual.css";
import "./clan-altar.css";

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
type LeadPattern = "diamonds" | "art-deco" | "scales" | "geometric-star" | "shattered" | "ribbed-vault";
type GlassCondition = "pristine" | "decayed" | "shattered-prism" | "cracked-ember" | "eclipse-mist" | "dawn-light";
type GlassTheme = [accent: string, secondary: string, lead: LeadPattern, condition: GlassCondition];
const CLAN_GLASS_THEMES: Record<string,GlassTheme> = {
  Brujah:["#dc4441","#ea580c","diamonds","cracked-ember"],
  Gangrel:["#d99746","#166534","shattered","decayed"],
  Malkavian:["#b278e6","#ec4899","shattered","shattered-prism"],
  Nosferatu:["#708f37","#1a2e05","shattered","decayed"],
  Toreador:["#de5477","#f4a7ba","scales","pristine"],
  Tremere:["#ad375a","#ca8a04","art-deco","pristine"],
  Ventrue:["#dcab48","#1e3a8a","art-deco","pristine"],
  Caitiff:["#747f90","#cbd5e1","shattered","decayed"],
  "Sangue-Ralo":["#f3b353","#fb7185","diamonds","dawn-light"],
  Lasombra:["#7774da","#120d25","diamonds","eclipse-mist"],
  Hecata:["#69b3c5","#475569","ribbed-vault","eclipse-mist"],
  Ministério:["#c49b42","#653a82","scales","eclipse-mist"],
  "Banu Haqim":["#ad76d6","#971641","geometric-star","pristine"],
  Ravnos:["#de853f","#0d9488","geometric-star","shattered-prism"],
  Salubri:["#55b19a","#d5e8dc","diamonds","cracked-ember"],
  Tzimisce:["#a84554","#ccbcb4","ribbed-vault","cracked-ember"],
};
function glassTheme(name:string) { return CLAN_GLASS_THEMES[name] ?? CLAN_GLASS_THEMES.Caitiff; }
export function clanStyle(name:string) {
  const [accent,secondary]=glassTheme(name);
  return {"--clan-accent":accent,"--clan-secondary":secondary,"--clan-bg-tint":"color-mix(in srgb,"+secondary+" 34%,#110d15)"} as CSSProperties;
}

const leadPaths: Record<LeadPattern,string> = {
  diamonds:"M0 24 24 0 48 24 24 48Z",
  "art-deco":"M0 48V16L24 0l24 16v32M8 48V22L24 10l16 12v26M16 48V28l8-7 8 7v20",
  scales:"M-24 0Q0 42 24 0Q48 42 72 0M0 24Q24 66 48 24M0 24Q10 10 24 0Q38 10 48 24",
  "geometric-star":"M12 12h24v24H12ZM24 7 41 24 24 41 7 24ZM0 0 12 12M48 0 36 12M0 48l12-12m36 12L36 36",
  shattered:"M0 8 16 15 29 0M16 15 9 39 0 42M9 39l23-6 16 9M32 33l-5-16L48 8M16 15l11 2 8-17M9 39l5 9",
  "ribbed-vault":"M0 48Q2 18 24 0Q46 18 48 48M8 48Q12 22 24 10Q36 22 40 48M24 0v48",
};
function Leadwork({pattern}:{pattern:LeadPattern}) {
  const id=useId();
  return <svg className="glass-leadwork" aria-hidden="true"><defs><pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
    <path d={leadPaths[pattern]} stroke="#130e19" strokeWidth="3" fill="none"/><path d={leadPaths[pattern]} stroke="#efdcb5" strokeOpacity=".42" strokeWidth=".8" fill="none"/>
  </pattern></defs><rect width="100%" height="100%" fill={`url(#${id})`}/></svg>;
}
function RoseWindow({ angle }: { angle: number }) {
  const grain = useId();
  return <svg aria-hidden="true" className="clan-rose" viewBox="-160 -160 320 320" style={{ transform: `rotate(${angle}deg)` }}>
    <defs><filter id={grain}><feTurbulence baseFrequency=".045 .16" numOctaves="3" seed="8"/></filter></defs>
    <g stroke="#100c14" strokeWidth="3" fill="var(--clan-secondary)">
      <circle r="153"/><circle r="147" fill="var(--clan-accent)"/>
      {Array.from({length: 16}, (_, i) => <g key={i} transform={`rotate(${i * 22.5})`}>
        <path d="M0 -146 Q23 -127 0 -99 Q-23 -127 0 -146Z" fill="#ffddac" fillOpacity=".58"/>
        <path d="M0 -66 Q-26 -94 0 -130 Q26 -94 0 -66Z"/>
        <path d="M0 -78 Q-11 -99 0 -114 Q11 -99 0 -78Z" fill="var(--clan-accent)"/>
      </g>)}
      <circle r="69" fill="var(--clan-accent)"/><circle r="63" fill="#f2d3bd" fillOpacity=".5"/>
    </g>
    <circle r="151" filter={`url(#${grain})`} opacity=".24" style={{mixBlendMode:"overlay",clipPath:"circle(47% at 50% 50%)"}}/>
  </svg>;
}

export function ClanSigil({name}: {name: string}) {
  const src = getClanSymbolSrc(name);
  return src?.startsWith("/images/wod/clans/") && !src.includes("-classic")
    ? <WodSymbol src={src.replace(".webp",".svg")} className="vitae-sigil" />
    : <Fingerprint aria-hidden="true" className="vitae-sigil" />;
}
export function ClanAltar({clans, candidate, selected, onInspect,children}: {
  clans: Clan[]; candidate: string; selected: string; onInspect: (name:string)=>void; children?:ReactNode;
}) {
  const clan = clans.find(c=>c.name===candidate);
  return <section className="vitae-altar" style={clanStyle(candidate)}>
    <div className="vitae-medals" role="group" aria-label="Inspecionar clã">
      {clans.map(c=><button key={c.name} type="button" style={clanStyle(c.name)}
        aria-pressed={candidate===c.name} onClick={()=>onInspect(c.name)}>
        <ClanSigil name={c.name}/><span>{c.name}</span>{selected===c.name && <Stamp className="vitae-mark" aria-label="Consagrado"/>}
      </button>)}
    </div>
    {clan ? <article className="blood-ritual clan-stage" data-lead-pattern={glassTheme(candidate)[2]} data-glass-condition={glassTheme(candidate)[3]}>
      <Leadwork key={candidate} pattern={glassTheme(candidate)[2]}/>
      <div className="glass-weather" aria-hidden="true"/>
      <div className="clan-window"><RoseWindow angle={clans.indexOf(clan)*12}/><div className="clan-emblem"><ClanSigil name={candidate}/></div></div>
      <header className="clan-name"><h3>{clan.name}</h3><em>{epithets[candidate]}</em><p>{clan.summary}</p></header>
      <div className="clan-lore"><section><h4>Compulsão</h4><p>{clan.compulsion}</p></section>
      <section><h4>Perdição</h4><p>{clan.bane}</p></section></div>
      {selected!==candidate && <p className="glass-list">{clan.disciplines.join(" · ")}</p>}
      {children}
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
