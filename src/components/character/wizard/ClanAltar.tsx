"use client";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import "./clan-altar.css";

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
const palettes: Record<string, [string, string]> = {
  Brujah: ["#db493d", "#692a13"], Gangrel: ["#ce994c", "#385437"],
  Malkavian: ["#aa94dc", "#513766"], Nosferatu: ["#65af88", "#174d40"],
  Toreador: ["#dc7296", "#792143"], Tremere: ["#b54b76", "#442773"],
  Ventrue: ["#7099d1", "#967038"], Caitiff: ["#a69b9e", "#605348"],
  "Sangue-Ralo": ["#e09885", "#905c71"], Lasombra: ["#827eda", "#222d68"],
  Hecata: ["#b9c19d", "#3e6868"], Ministério: ["#b9b858", "#3b6750"],
  "Banu Haqim": ["#d3a04f", "#713846"], Ravnos: ["#dc8846", "#654070"],
  Salubri: ["#78b6ad", "#586e96"], Tzimisce: ["#c05465", "#672f46"],
};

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

export function ClanAltar({clans, clan, onClan, available, pair, onPair, renderPowers, levels, children}: {
  clans: Clan[]; clan: Clan; onClan: (name: string) => void;
  available: readonly string[]; pair: string[]; onPair: (names: string[]) => void; renderPowers: (name: string) => ReactNode; levels: Record<string, number>; children: ReactNode;
}) {
  const [angle, setAngle] = useState(0);
  const [secondary, setSecondary] = useState(false);
  const [accent, shade] = palettes[clan.name] ?? ["#bf9c74", "#63435b"];
  const [tip, setTip] = useState<{name: string; x: number} | null>(null);
  function showTip(button: HTMLButtonElement, name: string) {
    const dock = button.parentElement!.getBoundingClientRect();
    setTip({name, x: Math.max(52, Math.min(dock.width - 52, button.getBoundingClientRect().left - dock.left + button.offsetWidth / 2))});
  }
  const maskId = useId();
  const emblem = getClanSymbolSrc(clan.name);
  function choose(name: string) {
    if (secondary && name === pair[0]) return;
    const other = pair.find(d => d !== name);
    onPair(secondary && pair[0] ? [pair[0], name] : [name, ...(other ? [other] : [])]);
    setSecondary(!secondary);
  }
  return <section className="blood-ritual clan-stage" style={{"--clan-accent":accent,"--clan-secondary":shade} as CSSProperties} onPointerMove={event=>{
      if(event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r=event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--moon-x", `${40 + 20*(event.clientX-r.left)/r.width}%`);
      event.currentTarget.style.setProperty("--moon-y", `${35 + 30*(event.clientY-r.top)/r.height}%`);
    }}>
    <div className="clan-crown"><div onScroll={()=>setTip(null)} className="blood-dock" role="group" aria-label="Clãs">{clans.map(c =>
      <button key={c.name} type="button" onMouseEnter={e=>showTip(e.currentTarget,c.name)} onMouseLeave={()=>setTip(null)} onFocus={e=>showTip(e.currentTarget,c.name)} onBlur={()=>setTip(null)} aria-label={c.name} aria-pressed={c.name===clan.name}
        onClick={() => { if (c.name !== clan.name) { setAngle(a=>a+15); setSecondary(false); onClan(c.name); } }}>
        {getClanSymbolSrc(c.name) ? <WodSymbol src={getClanSymbolSrc(c.name)}/> : c.name.slice(0,2)}
      </button>)}</div>{tip && <span className="clan-tooltip" aria-hidden="true" style={{left:tip.x}}>{tip.name}</span>}</div>
    <div className="clan-window">
      <RoseWindow angle={angle}/>
      <div className="clan-emblem" key={clan.name}>{emblem ? <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs><mask id={maskId} style={{maskType:"alpha"}}><image href={emblem} width="100" height="100"/></mask></defs>
        <foreignObject width="100" height="100" mask={`url(#${maskId})`}><div className="clan-glint"/></foreignObject>
      </svg> : clan.name.slice(0,2)}</div>
    </div>
    <header className="clan-name"><h3>{clan.name}</h3><em>{epithets[clan.name]}</em><p>{clan.summary}</p></header>
    <div className="clan-lore">{[["Compulsão",clan.compulsion],["Perdição",clan.bane]].map(([label,rule])=>
      <section key={label}><h4>{label}</h4><p>{rule}</p></section>)}</div>
    {available.length > 0 && <section className="clan-disciplines">
      <h4>Disciplinas do clã</h4>
      <p aria-live="polite">Escolha a disciplina de {secondary ? "1 ponto" : "2 pontos"}.</p>
      <div className="clan-lancets">{available.map(name => {
        const points = levels[name] ?? 0;
        return <article key={name} className="clan-lancet" data-lit={points > 0}>
          <button className="clan-discipline" type="button" aria-pressed={points > 0} onClick={()=>choose(name)}>
            <WodSymbol src={getDisciplineSymbolSrc(name)}/>
            <strong>{name}</strong>
            <span aria-hidden="true" className="clan-diamonds">{Array.from({length:Math.max(2,points)}, (_, i)=>
              <i key={i} data-filled={i < points}/>)}</span>
            <small>{points === 2 ? "Principal · 2 pts" : points === 1 ? "Secundária · 1 pt" : points ? points + " pts" : "Acender disciplina"}</small>
          </button>
          {points > 0 && renderPowers(name)}
        </article>;
      })}</div>
    </section>}
    {children}
  </section>;
}
