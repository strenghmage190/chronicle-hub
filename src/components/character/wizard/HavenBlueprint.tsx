import { useState, useId, type KeyboardEvent } from "react";
import { annexTitles, havenLayouts, placementTarget, type Space } from "@/lib/v5/havenRooms";
import { havenBases, havenPlans } from "@/lib/v5/havenPlans";
import type { Advantage } from "@/lib/v5/types";
import styles from "./HavenStudio.module.css";

function Fittings({ kind }: {kind: string}) {
  switch (kind) {
    case "Biblioteca": return <>{[-29,13].map(x=><g key={x} transform={`translate(${x} -13)`}><rect width="16" height="23"/>{[4,8,12,16,20].map(y=><path key={y} d={`M1 ${y}h14`}/>)}</g>)}<ellipse rx="7" ry="5"/></>;
    case "Cela": return <><rect x="-25" y="-14" width="50" height="26"/>{[-18,-11,-4,3,10,17].map(x=><path key={x} d={`M${x} -14v26`}/>)}<rect x="-3" y="-2" width="6" height="6"/></>;
    case "Laboratório": return <><path d="M-32 -13h64v9h-53v16h-11z"/><circle cx="-14" cy="-9" r="3"/><path d="M-1 -11h9v5h-9z M12 -11h14 M12 -8h14"/><ellipse cx="14" cy="7" rx="9" ry="5"/></>;
    case "Posto médico": return <><rect x="-24" y="-13" width="16" height="26" rx="2"/><path d="M-22 -7h12m-11 4h10"/><rect x="7" y="-11" width="18" height="22"/><path d="M9 -2h14m-12 5v4"/></>;
    case "Arsenal oculto": return <><rect x="-25" y="-13" width="50" height="26"/><rect x="-21" y="-9" width="42" height="18"/><circle r="6"/><path d="M-6 0H6M0 -6V6m15-10v8"/></>;
    case "Passagem secreta": return <><path strokeDasharray="5 3" d="M-42 -5h31l12-9h38 M-42 6h37L7 -3h31"/><path d="M30 -9h12l-5 -5m5 5-5 5"/></>;
    case "Câmara de sono diurno": return <><path d="M-25 -10l8-7h30l13 7v19l-13 7h-30l-8-7z"/><path d="M-19 -8l6-4h24l10 6V6l-10 6h-24l-6-5z"/><path d="M-8 -10v21"/></>;
    case "Estudo": return <><rect x="-29" y="-12" width="58" height="21" rx="2"/><path d="M-25 -8h14v12h-14z M12 -8h12v9H12z"/><path d="M-7 10v6H7v-6"/></>;
    case "Filtro de entrada": return <>{[-23,0,23].map(x=><g key={x} transform={`translate(${x} 0)`}><rect x="-6" y="-10" width="12" height="20"/><path d="M-4 -5h8m-8 4h8m-8 4h8"/></g>)}</>;
    case "Garagem blindada": return <><rect x="-24" y="-12" width="48" height="24" rx="7"/><path d="M-13 -9l4 5h18l4-5m-26 18 4-5H9l4 5"/></>;
    default: return <><ellipse rx="22" ry="10"/>{[-13,0,13].map(x=><path key={x} d={`M${x-3} -12v-4h6v4m-6 24v4h6v-4`}/>)}</>;
  }
}

function Improvement({ name, room }: {name:string; room:Space}) {
  const {x,y,w,h}=room;
  const cx=x+w*.7, cy=y+h*.48;
  switch(name) {
    case "Proteção mística": return <g transform={`translate(${cx} ${cy})`} stroke="#6fc9c7" fill="none"><circle r="15"/><circle r="11"/><path d="M0 -13l11 19h-22z M0 13l11-19h-22z"/></g>;
    case "Sistema de segurança": return <g transform={`translate(${x+4} ${y+4})`}><path d="M0 0l52 7-21 23z" fill="#7ce5dc" opacity=".22"/><path d="M0 0l52 7M0 0l31 30m-32-28 7 4 3-4-7-4z" stroke="#84c9c9" fill="none"/></g>;
    case "Guardas": return <g transform={`translate(${x+w-30} ${y+4})`} stroke="#e2c888" fill="none"><path d="M0 0h22v14H0z M3 3h16v6H3z"/><circle cx="11" cy="18" r="3"/></g>;
    case "Luxo": return <g fill="none" stroke="#d7ba74"><rect x={x+5} y={y+5} width={w-10} height={h-10}/><path transform={`translate(${x+12} ${y+h-19})`} d="M0 0h32v11H0z M4 2v6h24V2M16 2v6"/></g>;
    case "Comprometido": return <path className={styles.breach} transform={`translate(${x+w*.28} ${y})`} d="M-12 0h6l4 8 4-15 4 9h8" fill="none" stroke="#ff7079" strokeWidth="3"/>;
    case "Assombrado": return <g fill="none" stroke="#88cfdd" opacity=".65">{[0,5,10].map(d=><path key={d} d={`M${x+5} ${y+h-31-d}q18 -10 35 -4t45 -4`}/>)}</g>;
    case "Sinistro": return <path transform={`translate(${x+w-24} ${y+h-3})`} d="M0 0l-6-12 5-7-9-9m9 9 5-4" stroke="#d18891" fill="none"/>;
    default: return <path transform={`translate(${x+6} ${y+h-7})`} d="M0 -12v12h12m-8-5 7-7m-5 0h5v5" fill="none" stroke="#8cd4d1"/>;
  }
}

export function HavenDrawing({plan,purchases,name,selected,onSpace,eligible}:{
  plan:typeof havenPlans[number]; purchases:Advantage[]; name:string; selected?:string;
  onSpace?:(space:Space)=>void; eligible?:(space:Space)=>boolean;
}) {
  const [zoom, setZoom] = useState(false);
  const uid = useId().replace(/:/g,"");
  const {rooms,slots}=havenLayouts[plan.id];
  function interaction(space:Space) {
    const enabled=onSpace && (!eligible || eligible(space));
    return {role: onSpace ? "button" : undefined, tabIndex: enabled ? 0 : undefined, "aria-label":space.name,
      "aria-disabled": onSpace && !enabled ? true : undefined, className:enabled ? styles.touch : undefined,
      onClick: enabled ? ()=>onSpace(space) : undefined, onKeyDown: enabled ? (e:KeyboardEvent)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSpace(space);}} : undefined};
  }
  return <figure className={styles.sheet}>
    <figcaption><div><small>{havenBases[plan.base]} · planta baixa</small><strong>{name.trim() || plan.name}</strong></div><button type="button" className="btn-ghost-glass" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?"Reduzir":"Ampliar"}</button></figcaption>
    <div className={styles.viewport} data-zoom={zoom}>
    <svg viewBox="0 0 760 442" role={onSpace?"group":"img"} aria-label={"Planta modular · "+plan.name}>
      <defs><pattern id={uid+"grid"} width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#66808e" opacity=".17" strokeWidth=".8"/></pattern>
      </defs>
      <rect width="760" height="442" fill={`url(#${uid}grid)`}/>
      <path d="M18 35V17h18m688 0h18v18M18 407v18h18m688 0h18v-18" stroke="#698087" fill="none"/>
      <g stroke="#657a81" strokeWidth=".7" fill="none" opacity=".9"><path d="M152 98h44m136 0h95m145 0h36m-456-5v10m456-10v10M136 112v86m-5-86h10m-10 86h10"/>
        <path d="M616 336v47m-5-47h10m-10 47h10"/></g>
      <text x="378" y="92" fill="#84979c" fontFamily="monospace" fontSize="8" textAnchor="middle">A — A′</text>
      {rooms.map((r,i)=>{
        const {x,y,w,h}=r, corridor=r.name==="Corredor interno", active=selected===r.name;

        return <g key={r.name} {...interaction(r)} opacity={eligible&&!eligible(r) ? .58:1}>
          <rect x={x} y={y} width={w} height={h} fill={active?"#202f39":corridor?"#13212b":"#16202b"} stroke="#b6b5a2" strokeWidth="4"/>
          <rect x={x+4} y={y+4} width={w-8} height={h-8} fill="none" stroke={active?"#88d9cf":"#536574"} strokeWidth="1"/>
          {!corridor && <g transform={`translate(${x+w*.39} ${y+h*.4})`} stroke="#b9ae90" fill="none" strokeWidth="1.25"><Fittings kind={r.name}/></g>}
          {purchases.filter(row=>placementTarget(row,plan.id)===r.name).map(row=><Improvement key={row.id} name={row.id.slice(6)} room={r}/>)}
          <text x={x+w/2} y={corridor?y+24:y+h-15} textAnchor="middle" fill="#d3e0df" fontSize="12">{r.name}</text>
          {!corridor && <text x={x+9} y={y+15} fill="#82969c" fontSize="8">0{i<2?i+1:i}</text>}
        </g>;
      })}
      {rooms.filter(r=>r.name!=="Corredor interno").map(r=>{
        const north=r.y<208, x=r.x+19, y=north?208:246;
        return <g key={r.name} pointerEvents="none"><path d={`M${x} ${y}h21`} stroke="#16202b" strokeWidth="10"/>
          <path d={`M${x} ${y}v${north?-21:21}q21 0 21 ${north?21:-21}`} stroke="#869d9f" fill="none"/></g>;
      })}
      {slots.map(s=>{
        const row=purchases.find(a=>placementTarget(a,plan.id)===s.name), key=row?.id.slice(6);
        const {x,y,w,h}=s, horiz=s.side==="N"||s.side==="S";
        const dx=horiz?x+w*.5:s.side==="E"?x:x+w, dy=horiz?(s.side==="N"?y+h:y):y+h*.5;
        return <g key={s.name} {...interaction(s)} opacity={eligible&&!eligible(s) ? .44:1}>
          <rect x={x} y={y} width={w} height={h} fill={key?"#20282b":"#101b24"} stroke={selected===s.name?"#acfff2":key?"#c7b78b":"#52767e"} strokeWidth={key?3:1.2} strokeDasharray={key?undefined:"5 4"}/>
          {key ? <><rect x={x+4} y={y+4} width={w-8} height={h-8} fill="none" stroke="#6a716b"/>
          <path d={`M${dx} ${dy} ${horiz?"h":"v"}16`} stroke="#20282b" strokeWidth="9"/>
          <path transform={`translate(${dx} ${dy}) rotate(${{N:0,S:0,E:90,W:90}[s.side!]})`} d="M0 0v-16a16 16 0 0 1 16 16" fill="none" stroke="#b7c6bb"/>
          <g transform={`translate(${x+w/2} ${y+h*.39}) scale(.88)`} fill="none" stroke="#dcc89b" strokeWidth="1.5"><Fittings kind={key}/></g></>:
          <path transform={`translate(${x+w/2} ${y+h*.36})`} d="M-5 0H5M0 -5V5" stroke="#72acae"/>}
          {key === "Biblioteca" && <g stroke="#b4a47e" fill="none">{[x+7,x+w-15].map(px=><g key={px}><rect x={px} y={y+8} width="8" height={h-18}/>{Array.from({length:7},(_,i)=><path key={i} d={`M${px} ${y+12+i*(h-24)/7}h8`}/>)}</g>)}</g>}
          <text x={x+w/2} y={y+h*.77} fill={key?"#ead5a5":"#97b6bc"} fontSize={key?11:10} textAnchor="middle">{key?annexTitles[key]:s.name}</text>
        </g>;
      })}
      <g stroke="#869bab" fill="none"><path d="M35 397h64m-64-3v6m16-6v6m16-6v6m16-6v6m16-6v6"/></g>
    </svg></div>
    <footer><span>━ Ambiente</span><span>┄ Expansão</span><span>◈ Instalação</span></footer>
  </figure>;
}
