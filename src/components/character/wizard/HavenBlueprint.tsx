import { useState, useId, type KeyboardEvent } from "react";
import { havenPeople, type HavenResidents } from "@/lib/v5/havenLedger";
import { HavenInterior } from "./HavenInterior";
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
    default: return null;
  }
}

function Improvement({ name, room, dots }: {name:string; room:Space; dots:number}) {
  const {x,y,w,h}=room;
  const cx=x+w*.7, cy=y+h*.48;
  const scale = 0.65 + 0.1 * Math.min(dots, 5);
  switch(name) {
    case "Proteção mística": return <g transform={`translate(${cx} ${cy}) scale(${scale})`} stroke="#6fc9c7" fill="none"><circle r="15"/><circle r="11"/><path d="M0 -13l11 19h-22z M0 13l11-19h-22z"/></g>;
    case "Sistema de segurança": return <g transform={`translate(${x+4} ${y+4}) scale(${scale})`}><path d="M0 0l52 7-21 23z" fill="#7ce5dc" opacity=".22"/><path d="M0 0l52 7M0 0l31 30m-32-28 7 4 3-4-7-4z" stroke="#84c9c9" fill="none"/></g>;
    case "Guardas": return <g transform={`translate(${x+w-30} ${y+4}) scale(${scale})`} stroke="#e2c888" fill="none"><path d="M0 0h22v14H0z M3 3h16v6H3z"/><circle cx="11" cy="18" r="3"/></g>;
    case "Luxo": return <g fill="none" stroke="#d7ba74"><rect x={x+5} y={y+5} width={w-10} height={h-10}/><path transform={`translate(${x+12} ${y+h-19})`} d="M0 0h32v11H0z M4 2v6h24V2M16 2v6"/></g>;
    case "Comprometido": return <path className={styles.breach} transform={`translate(${x+w*.28} ${y}) scale(${scale})`} d="M-12 0h6l4 8 4-15 4 9h8" fill="none" stroke="#ff7079" strokeWidth="3"/>;
    case "Assombrado": return <g fill="none" stroke="#88cfdd" opacity=".65">{Array.from({length:dots+1},(_,i)=>i*4).map(d=><path key={d} d={`M${x+5} ${y+h-31-d}q18 -10 35 -4t45 -4`}/>)}</g>;
    case "Sinistro": return <path transform={`translate(${x+w-24} ${y+h-3})`} d="M0 0l-6-12 5-7-9-9m9 9 5-4" stroke="#d18891" fill="none"/>;
    default: return <path transform={`translate(${x+6} ${y+h-7})`} d="M0 -12v12h12m-8-5 7-7m-5 0h5v5" fill="none" stroke="#8cd4d1"/>;
  }
}

export function HavenDrawing({fit,labels,compact,plan,purchases,name,selected,onSpace,eligible,highlight,residents={},people=purchases}:{
  fit?:boolean; compact?:boolean; labels?:Record<string,{name:string}>;
  plan:typeof havenPlans[number]; purchases:Advantage[]; name:string; selected?:string;
  residents?:HavenResidents; people?:Advantage[];
  highlight?:(space:Space)=>boolean; onSpace?:(space:Space)=>void; eligible?:(space:Space)=>boolean;
}) {
  const [zoom, setZoom] = useState(false);
  const [day,setDay]=useState(false);
  const threatened=purchases.find(r=>r.id==="haven:Comprometido");
  const uid = useId().replace(/:/g,"");
  const {rooms,slots,doors,accent,floor}=havenLayouts[plan.id];
  function planTransform() {
    if (!fit) return `translate(380 221) scale(${0.73 + plan.base * 0.09}) translate(-380 -221)`;
    const all = [...rooms, ...slots];
    const left = Math.min(...all.map(s=>s.x)), right = Math.max(...all.map(s=>s.x+s.w));
    const top = Math.min(...all.map(s=>s.y)), bottom = Math.max(...all.map(s=>s.y+s.h));
    const scale = Math.min(680/(right-left), 350/(bottom-top));
    return `translate(380 221) scale(${scale}) translate(${-(left+right)/2} ${-(top+bottom)/2})`;
  }
  function post(space:Space, key:string) {
    const posted=havenPeople(people).filter(person=>residents[plan.id]?.[person.id]===key);
    if (!posted.length) return null;
    return <g transform={`translate(${space.x+space.w-18} ${space.y+12})`} pointerEvents="none">
      <title>{posted.map(p=>p.name).join(" · ")}</title><circle r="9" fill="#272421" stroke="#d8b986"/><text y="3" textAnchor="middle" fill="#f0d49d" fontSize="10">{posted.length}</text>
    </g>;
  }
  function caption(key:string, fallback:string, width:number) {
    const title=labels?.[key]?.name.trim();
    if (!title) return fallback;
    const limit=Math.max(5,Math.floor((width-10)/7));
    return title.length>limit ? title.slice(0,limit-1)+"…" : title;
  }
  function interaction(space:Space) {
    const enabled=onSpace && (!eligible || eligible(space));
    return {"data-selected": selected===space.name || undefined, "data-lit":highlight?.(space) || undefined, role: onSpace ? "button" : undefined, tabIndex: enabled ? 0 : undefined, "aria-label":space.name,
      "aria-disabled": onSpace && !enabled ? true : undefined, className:enabled ? styles.touch : undefined,
      onClick: enabled ? ()=>onSpace(space) : undefined, onKeyDown: enabled ? (e:KeyboardEvent)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSpace(space);}} : undefined};
  }
  return <figure className={styles.sheet}>
    <figcaption><div><small style={{color:accent}}>Planta {plan.scale} · {havenBases[plan.base]}{name.trim() && " · " + plan.name}</small><strong>{name.trim() || plan.name}</strong></div><div className={styles.controls} role="group" aria-label="Iluminação da planta">
      <button className="btn-ghost-glass" type="button" aria-pressed={day} onClick={()=>setDay(!day)}>Simular dia</button>{!compact && <button type="button" className="btn-ghost-glass" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?"Reduzir":"Ampliar"}</button>}</div></figcaption>
    <div className={styles.viewport} data-zoom={zoom}>
    <svg viewBox="0 0 760 442" role={onSpace?"group":"img"} aria-label={"Planta modular · "+plan.name}>
      <defs><pattern id={uid+"grid"} width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#66808e" opacity=".17" strokeWidth=".8"/></pattern>
      <radialGradient id={uid+"sun"}><stop offset=".4" stopColor="#efb45e" stopOpacity="0"/><stop offset="1" stopColor="#ecae55" stopOpacity=".48"/></radialGradient></defs>
      {day && <rect width="760" height="442" fill={`url(#${uid}sun)`}/>}
      <rect width="760" height="442" fill={`url(#${uid}grid)`}/>
      <path d="M18 35V17h18m688 0h18v18M18 407v18h18m688 0h18v-18" stroke="#698087" fill="none"/>
      <g transform={planTransform()}>
      {rooms.map((r,i)=>{
        const {x,y,w,h}=r, active=selected===r.name;

        return <g key={r.name} {...interaction(r)} opacity={eligible&&!eligible(r) ? .58:1}>
          <rect x={x} y={y} width={w} height={h} fill={active?"#202f39":floor} stroke={accent} strokeWidth="4"/>
          <rect x={x+4} y={y+4} width={w-8} height={h-8} fill="none" stroke={active?"#88d9cf":"#536574"} strokeWidth="1"/>
          <svg x={x+8} y={y+6} width={w-16} height={h-30} viewBox="-51 -30 102 60" aria-hidden="true" pointerEvents="none">
            <g stroke={accent} color={accent} fill="none" strokeWidth="1.1"><HavenInterior kind={r.furnishing}/></g>
          </svg>
          {purchases.filter(row=>placementTarget(row,plan.id)===r.name).map(row=><Improvement key={row.id} name={row.id.slice(6)} room={r} dots={row.dots}/>)}
          {day && i===0 && <g transform={`translate(${x+w-28} ${y+9})`}><path d="M0 0l15 4v9q-2 8-8 12-7-4-7-12z" fill="#111924" stroke={threatened?"#ff8492":"#9be1d1"}/></g>}
          <text x={x+w/2} y={y+h-10} textAnchor="middle" fill="#d3e0df" fontSize="12">{caption(r.name,r.name,w)}</text>
          {post(r,r.name)}
          {<text x={x+9} y={y+15} fill="#82969c" fontSize="8">0{i+1}</text>}
        </g>;
      })}
      {doors.map(d=><g key={d.x+","+d.y} pointerEvents="none" transform={`translate(${d.x} ${d.y}) rotate(${d.vertical?90:0})`}>
        <path d="M0 0h18" stroke={floor} strokeWidth="11"/><path d="M0 0v-18q18 0 18 18" fill="none" stroke={accent}/>
      </g>)}
      {slots.map(s=>{
        const row=purchases.find(a=>placementTarget(a,plan.id)===s.name), key=row?.id.slice(6);
        const horiz=s.side==="N"||s.side==="S";
        // Grow away from the shared wall, keeping the doorway and other rooms fixed.
        const depth = row ? 0.66 + 0.085 * Math.min(4, row.dots) : 1;
        const w = horiz ? s.w : s.w * depth;
        const h = horiz ? s.h * depth : s.h;
        const x = s.side === "W" ? s.x + s.w - w : s.x;
        const y = s.side === "N" ? s.y + s.h - h : s.y;
        const dx=horiz?x+w*.5:s.side==="E"?x:x+w, dy=horiz?(s.side==="N"?y+h:y):y+h*.5;
        return <g key={s.name + (key ?? "")} data-built={key || undefined} {...interaction(s)} opacity={eligible&&!eligible(s) ? .44:1}>
          <rect pathLength={key ? 1 : undefined} x={x} y={y} width={w} height={h} fill={key?"#20282b":"#101b24"} stroke={selected===s.name?"#acfff2":key?"#c7b78b":"#52767e"} strokeWidth={key?3:1.2} strokeDasharray={key?undefined:"5 4"}/>
          {key ? <><rect x={x+4} y={y+4} width={w-8} height={h-8} fill="none" stroke="#6a716b"/>
          <path d={`M${dx} ${dy} ${horiz?"h":"v"}16`} stroke="#20282b" strokeWidth="9"/>
          <path transform={`translate(${dx} ${dy}) rotate(${{N:0,S:0,E:90,W:90}[s.side!]})`} d="M0 0v-16a16 16 0 0 1 16 16" fill="none" stroke="#b7c6bb"/>
          <g transform={`translate(${x+w/2} ${y+h*.39}) scale(${0.54 + 0.08 * Math.min(4,row?.dots ?? 1)})`} fill="none" stroke="#dcc89b" strokeWidth="1.5"><Fittings kind={key}/></g></>:
          <path transform={`translate(${x+w/2} ${y+h*.36})`} d="M-5 0H5M0 -5V5" stroke="#72acae"/>}
          {row && post({...s,x,y,w,h},row.id)}
          {key === "Biblioteca" && <g stroke="#b4a47e" fill="none">{[x+7,x+w-15].map(px=><g key={px}><rect x={px} y={y+8} width="8" height={h-18}/>{Array.from({length:7},(_,i)=><path key={i} d={`M${px} ${y+12+i*(h-24)/7}h8`}/>)}</g>)}</g>}
          <text x={x+w/2} y={y+h*.77} fill={key?"#ead5a5":"#97b6bc"} fontSize={key ? Math.min(11,(w-8)/((annexTitles[key]?.length || 1)*.53)) : 10} textAnchor="middle">{row && key?caption(row.id,annexTitles[key],w):s.name}</text>
        </g>;
      })}
      </g>
      <g stroke="#869bab" fill="none"><path d="M35 397h64m-64-3v6m16-6v6m16-6v6m16-6v6m16-6v6"/></g>
    </svg></div>
    {day && <p className={styles.dayReport} role="status">{rooms[0].name} · {threatened ? "Alerta de brecha: "+(placementTarget(threatened,plan.id) || "posição a definir") : "Sanctum vedado contra a luz direta"}.</p>}
    {!compact && havenPeople(people).map(person=>{
      const location=residents[plan.id]?.[person.id];
      if (!location || !(rooms.some(r=>r.name===location) || purchases.some(r=>r.id===location && placementTarget(r,plan.id)))) return null;
      return <p className={styles.dayReport} key={person.id}>{person.name.replace("Refúgio · ","")} · {labels?.[location]?.name.trim() || location.replace("haven:","")}</p>;
    })}
    {!compact && <footer><span>━ Ambiente</span><span>┄ Expansão</span><span>◈ Instalação</span></footer>}
  </figure>;
}
