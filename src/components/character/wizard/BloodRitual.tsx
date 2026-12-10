"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Fingerprint, Grid2X2, X } from "lucide-react";

import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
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
const fragments = [
  "0 0,48% 0,44% 42%,0 34%", "48% 0,100% 0,100% 27%,44% 42%",
  "0 34%,44% 42%,31% 100%,0 100%", "44% 42%,100% 27%,100% 65%,68% 100%",
  "44% 42%,68% 100%,31% 100%", "100% 65%,100% 100%,68% 100%",
];

export function AwakeningVeil({ clan, name }: { clan: string; name: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const crest = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<string[]>([]);
  useLayoutEffect(() => {
    const studio = overlay.current?.closest(".ritual-studio");
    if (!studio || !overlay.current || !crest.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = overlay.current.getBoundingClientRect();
    const target = crest.current.getBoundingClientRect();
    const endX = target.x + target.width / 2 - bounds.x;
    const endY = target.y + target.height / 2 - bounds.y;
    const sources = studio.querySelectorAll(".studio-bar h1, .sanctuary-photo");
    setThreads(Array.from(sources, source => {
      const rect = source.getBoundingClientRect();
      const x = rect.x + rect.width / 2 - bounds.x;
      const y = rect.y + rect.height / 2 - bounds.y;
      return `M${x} ${y} Q${(x + endX) / 2} ${y} ${endX} ${endY}`;
    }));
  }, []);
  return (
    <div ref={overlay} className="vitae-awakening" role="status">
      <svg className="vitae-awakening-threads" aria-hidden="true">
        {threads.map((path, i) => <path key={i} d={path} pathLength="1"/>)}
      </svg>
      <div className="vitae-awakening-caption">
        <div ref={crest}><ClanSigil name={clan}/></div>
        <p className="ritual-inscription">O Despertar</p>
        <strong>{name}</strong>
        <span>Abrindo a ficha…</span>
      </div>
    </div>
  );
}

export function ClanAltar({clans, candidate, browsing, consecrating, onReopen, onInspect, onResetDisciplines, children}: {
  clans: Clan[]; candidate: string; browsing: boolean; consecrating: boolean; onReopen: ()=>void;
  onResetDisciplines?: () => void;
  onInspect: (name:string)=>void; children?:ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const rules = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [travel, setTravel] = useState<{previous:string; direction:number; key:number} | null>(null);
  const index = Math.max(0, clans.findIndex(c=>c.name===candidate));
  const clan = clans[index];
  const neighbor = (direction:number) => clans[(index + direction + clans.length) % clans.length];
  function inspect(name:string, direction:number) {
    dialog.current?.close();
    if (name === candidate) return;
    setTravel(last=>({previous:candidate, direction, key:(last?.key ?? 0)+1}));
    onInspect(name);
  }

  useEffect(()=>{
    if (!browsing || !clan) return;
    function walk(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        !(event.target instanceof Element) || event.target.closest("input,textarea,select,[contenteditable=true],dialog,.studio-card") ||
        dialog.current?.open || rules.current?.open || !stage.current?.getClientRects().length) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      inspect(neighbor(direction).name, direction);
    }
    document.addEventListener("keydown",walk);
    return ()=>document.removeEventListener("keydown",walk);
  });
  if (!clan) return null;
  const theme = glassTheme(clan.name);
  return <section ref={stage} className="vitae-altar cathedral" style={clanStyle(clan.name)} data-browsing={browsing} data-consecrating={consecrating || undefined}>
    <article className="blood-ritual clan-stage" data-lead-pattern={theme[2]} data-glass-condition={theme[3]}>
      <Leadwork pattern={theme[2]}/><div className="glass-weather" aria-hidden="true"/>
      {browsing ? <>
        <div className="cathedral-nav"><div className="cathedral-medals" role="group" aria-label="Inspecionar clã">
          {clans.map((c,i)=><button type="button" key={c.name} aria-label={c.name} title={c.name}
            aria-pressed={candidate===c.name} onClick={()=>inspect(c.name,i>index?1:-1)}><ClanSigil name={c.name}/></button>)}
        </div><button type="button" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><Grid2X2 size={14}/> Todos</button></div>
        <dialog ref={dialog} className="cathedral-directory" aria-label="Todos os clãs">
          <header><h3>Clãs</h3><button type="button" aria-label="Fechar" onClick={()=>dialog.current?.close()}><X/></button></header>
          <div>{clans.map((c,i)=><button type="button" key={c.name} aria-pressed={c.name===candidate}
            onClick={()=>inspect(c.name,i>index?1:-1)}><ClanSigil name={c.name}/>{c.name}</button>)}</div>
        </dialog>
        <div className="cathedral-scene" key={clan.name} style={{"--direction":travel?.direction ?? 1} as CSSProperties}>
          <div className="clan-window"><RoseWindow angle={index*12}/><div className="clan-emblem"><ClanSigil name={candidate}/></div></div>
          <header className="clan-name"><h3 aria-live="polite">{clan.name}</h3><em>{epithets[candidate]}</em></header>
        </div>
        {[-1,1].map(direction=><button className="cathedral-arrow" data-direction={direction} key={direction} type="button"
          aria-label={(direction<0?"Anterior: ":"Próximo: ")+neighbor(direction).name} onClick={()=>inspect(neighbor(direction).name,direction)}>
          {direction<0?"‹":"›"}<span><ClanSigil name={neighbor(direction).name}/>{neighbor(direction).name}</span></button>)}
        <button type="button" className="cathedral-read" aria-haspopup="dialog" onClick={()=>rules.current?.showModal()}>Sobre o clã</button>
        <dialog ref={rules} className="cathedral-directory cathedral-rules" aria-label={"Sobre "+clan.name}>
          <header><h3>{clan.name}</h3><button type="button" aria-label="Fechar" onClick={()=>rules.current?.close()}><X/></button></header>
          <p>{clan.summary}</p>
        <div className="clan-lore"><section><h4>Compulsão</h4><p>{clan.compulsion}</p></section>
          <section><h4>Perdição</h4><p>{clan.bane}</p></section></div>
        <p className="glass-list">{clan.disciplines.map(d=><span key={d}><WodSymbol src={getDisciplineSymbolSrc(d)}/>{d}</span>)}</p>
        </dialog>
        {travel && <div key={travel.key} aria-hidden="true" className="cathedral-fragments" style={{"--previous":glassTheme(travel.previous)[0],"--direction":travel.direction} as CSSProperties}>
          {fragments.map((polygon,i)=><i key={polygon} style={{clipPath:"polygon("+polygon+")","--dy":(i%2?1:-1)*(35+i*12)+"px","--spin":(i-2)*8+"deg"} as CSSProperties}/>)}</div>}
      </> : <>
        <header className="cathedral-sealed">
          <ClanSigil name={candidate}/>
          <div className="cathedral-sealed-name"><small>Clã consagrado</small><h3>{clan.name}</h3></div>
          <div className="cathedral-sealed-actions">
            {onResetDisciplines && <button type="button" className="btn-ghost-glass" onClick={onResetDisciplines}>Refazer</button>}
            <button type="button" className="btn-ghost-glass" onClick={onReopen}>Trocar clã</button>
          </div>
        </header>
        {consecrating && <div className="clan-window vitae-vessel" aria-hidden="true">
          <RoseWindow angle={index*12}/><div className="clan-emblem"><ClanSigil name={candidate}/></div>
          <svg className="vitae-liquid" viewBox="0 0 100 100">
            <g><path d="M-20 9 Q0 -1 20 8 T60 8 T100 8 T140 8 V120 H-20Z"/>
              <path className="vitae-meniscus" d="M-20 9 Q0 -1 20 8 T60 8 T100 8 T140 8"/>
              <circle cx="34" cy="15" r="1.4"/><circle cx="69" cy="21" r=".9"/></g>
          </svg>
        </div>}
      </>}
      {consecrating && <div className="vitae-scene-seal" aria-hidden="true">
        <span className="vitae-wax" data-impact><ClanSigil name={candidate}/></span>
      </div>}
      {children}
    </article>
  </section>;
}

const bondVows:Record<string,string[]> = {
  Família:["Nunca abandonar quem depende de mim","Proteger a casa de quem me acolheu","Quebrar o ciclo de violência da família"],
  Amizade:["Jamais entregar um amigo","Honrar uma promessa mesmo com medo","Estender a mão a quem ficou sozinho"],
  Mentoria:["Ensinar sem exigir obediência","Reconhecer meus erros diante de quem aprende","Guardar o conhecimento para a próxima geração"],
  Amor:["Respeitar a liberdade de quem amo","Nunca usar o sangue para prender alguém","Dizer a verdade mesmo diante da perda"],
};
export function HumanitySanctuary({
  anchors,
  onChange,
  humanity,
}: {
  anchors: Touchstone[];
  onChange: (value: Touchstone[]) => void;
  humanity: number;
}) {
  const bondGroup = useId();
  const [selectedId, select] = useState(anchors[0]?.id);
  const active = anchors.find((anchor) => anchor.id === selectedId) ?? anchors[0];
  function update(patch: Partial<Touchstone>) {
    onChange(anchors.map((anchor) => (anchor.id === active.id ? { ...anchor, ...patch } : anchor)));
  }
  return (
    <section className="blood-ritual sanctuary">
      <div className="blood-tension">
        <span>A alma mortal · {humanity}</span>
        <span>A Besta Interior · {10 - humanity}</span>
      </div>
      <meter min={0} max={10} value={humanity} aria-label="Humanidade" />
      <div className="sanctuary-wall" role="group" aria-label="Escolher pilar da humanidade">
        {anchors.map((anchor, i) => {
          const hasName = !!anchor.name.trim();
          const hasConviction = !!anchor.conviction.trim();
          const complete = hasName && hasConviction;
          const pending = !complete && (i === 0 || hasName || hasConviction);
          const status = complete ? "Completo" : pending
            ? hasName ? "Falta convicção" : "Falta nome"
            : "Opcional";
          return (
            <button
              type="button"
              key={anchor.id}
              className="sanctuary-photo"
              aria-pressed={active?.id === anchor.id}
              aria-controls={bondGroup + "-editor"}
              onClick={() => {
                select(anchor.id);
              }}
            >
              <img alt="" src={`/images/v5/mortals/pilar-${Math.max(0,Object.keys(bondVows).indexOf(anchor.bond ?? "Família"))*3+i%3+1}.webp`} />
              <small>Pilar {roman[i]}</small>
              <strong>{anchor.name.trim() || "Sem nome"}</strong>
              <span className="sanctuary-photo-status" data-state={complete ? "complete" : pending ? "pending" : "optional"}>
                {status}
              </span>
            </button>
          );
        })}
      </div>
      {active && (
        <fieldset id={bondGroup + "-editor"} className="sanctuary-editor" key={active.id}>
          <legend>
            Pilar {roman[anchors.indexOf(active)]}{active === anchors[0] ? " · obrigatório" : ""}
          </legend>
          <label>
            Mortal vivo
            <input value={active.name} maxLength={120} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <fieldset className="sanctuary-bonds">
            <legend>Natureza do vínculo</legend>
            {["Família", "Amizade", "Mentoria", "Amor"].map((bond) => (
              <label key={bond}>
                <input
                  type="radio"
                  name={bondGroup}
                  value={bond}
                  checked={(active.bond ?? "Família") === bond}
                  onChange={() => update({ bond })}
                />
                {bond}
              </label>
            ))}
          </fieldset>
          <div>
            <label htmlFor={bondGroup + "-conviction"}>Convicção</label>
            <textarea
              id={bondGroup + "-conviction"}
              maxLength={300}
              value={active.conviction}
              onChange={(e) => update({ conviction: e.target.value })}
            />
          </div>
          <div id={bondGroup + "-vows"} className="blood-chips sanctuary-vows"
            role="group" aria-label="Sugestões de convicção">
            {(bondVows[active.bond ?? "Família"] ?? bondVows.Família).map((v) => (
              <button type="button" key={v} onClick={() => update({ conviction: v })}>
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </section>
  );
}
