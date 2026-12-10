import { useState } from "react";
import { DraftingCompass } from "lucide-react";
import { havenId, havenOptions, havenLevels, setHavenPurchase } from "@/lib/v5/domainPurchases";
import { annexTitles, havenLayouts, placementTarget, type Space } from "@/lib/v5/havenRooms";
import { havenBases, havenPlans, havenTotals, resolveHavenPlan } from "@/lib/v5/havenPlans";
import type { Advantage } from "@/lib/v5/types";
import { havenBenefits, havenPeople, havenResidentPlaces, type HavenResidents } from "@/lib/v5/havenLedger";
import { HavenDrawing } from "./HavenBlueprint";
import styles from "./HavenStudio.module.css";

interface Props {
  residents?:HavenResidents; people?:Advantage[]; assign?:(site:string,id:string,room:string)=>void;
  haven: number;
  setHaven: (level: number) => void;
  purchases: Advantage[];
  setModule: (name: string, dots: number) => void;
  place: (name: string, dots: number, room: string, annex: boolean, offset?: number) => void;
  site: string;
  setSite: (value: string) => void;
  name: string;
  setName: (value: string) => void;
}

export function DomainPanel({ haven, setHaven, purchases, setModule, place, site, setSite, name, setName, residents={}, people=purchases, assign }: Props) {
  const [pending, setPending] = useState<number | null>(null);
  const [selected, select] = useState("");
  const [tool, setTool] = useState("");
  const [dots, setDots] = useState(1);
  const [moving, move] = useState(false);
  const plan = resolveHavenPlan(haven,site);
  const budget = havenTotals(purchases);
  const next = pending === null ? purchases : setHavenPurchase(purchases, "Refúgio", pending);
  const preview = havenTotals(next);
  const changes = purchases.filter(row => row.id.startsWith("haven:")).flatMap(row => {
    const dots = next.find(item => item.id === row.id)?.dots ?? 0;
    return dots < row.dots ? [row.name.replace("Refúgio · ", "") + " (" + row.dots + " → " + dots + ")"] : [];
  });

  const layout = plan && havenLayouts[plan.id];
  const space = layout && [...layout.rooms,...layout.slots].find(s=>s.name===selected);
  const installed = (s:Space) => purchases.filter(row=>plan && placementTarget(row,plan.id)===s.name);
  const owned = purchases.find(row=>row.id===havenId(tool));
  const option = havenOptions.find(o=>o.name===tool);
  function reset() {select("");setTool("");move(false);}
  function compatible(s:Space, key:string) {
    return Boolean(s.side) === Boolean(annexTitles[key]) && (!s.side || installed(s).every(row=>row.id===havenId(key)));
  }
  function install(key:string, level:number, target:Space) {
    place(key,level,target.name,Boolean(target.side));
    select(target.name);setTool(key);setDots(level);move(false);
  }
  function chooseSpace(s:Space) {
    if (moving && tool && compatible(s,tool)) { install(tool,dots,s); return; }
    select(s.name);move(false);
    const first=installed(s)[0];
    setTool(first?.id.slice(6) ?? "");setDots(first?.dots ?? 1);
  }
  function chooseTool(key:string) {
    const row=purchases.find(a=>a.id===havenId(key));
    const levels=havenLevels(havenOptions.find(o=>o.name===key)!,haven);
    setTool(key);setDots(row?.dots ?? levels[0]);
    if (space && compatible(space,key)) {move(false);return;}
    select(row && plan ? placementTarget(row,plan.id) ?? "" : "");
    move(!row || !plan || !placementTarget(row,plan.id));
  }
  return <section className={styles.studio} aria-label="Planta do refúgio">
    <header className={styles.heading}><div><DraftingCompass/><h3 className="font-display">O Arquiteto do Refúgio</h3></div>
      <span>{budget.cost} em Vantagens · {budget.flaws} em Defeitos</span></header>
    <div className={styles.bases} role="group" aria-label="Porte do refúgio">{havenBases.map((label,n)=>
      <button key={label} type="button" className="btn-ghost-glass" aria-pressed={haven===n} onClick={()=>{
        setPending(null);if(n<haven) setPending(n);else if(n!==haven){reset();setHaven(n);}
      }}>{label} <small>{n} pt</small></button>)}</div>
    {pending !== null && <section className={styles.confirm} aria-label="Confirmar redução">
      <p role="status">Reduzir para {havenBases[pending]} devolve {budget.cost - preview.cost} em Vantagens e remove {budget.flaws - preview.flaws} pontos de Defeitos.
        {changes.length > 0 && " Ajustes: " + changes.join(", ") + "."}</p>
      <button type="button" className="btn-danger" onClick={() => {reset();setHaven(pending); setPending(null);}}>Confirmar redução</button>
      <button type="button" className="btn-ghost-glass" onClick={() => setPending(null)}>Cancelar</button>
    </section>}
    {!plan || !layout ? <p className={styles.empty}>Escolha um porte para abrir o projeto do seu refúgio.</p> : <>
    <div className={styles.properties} role="group" aria-label="Imóvel">{havenPlans.filter(p=>p.base===haven).map(p=>
      <button type="button" className="btn-ghost-glass" key={p.id} aria-pressed={p.id===plan.id} onClick={()=>{reset();setSite(p.id);}}>
        <svg viewBox="140 80 480 280" aria-hidden="true">{havenLayouts[p.id].rooms.map(r=>
          <rect key={r.name} x={r.x} y={r.y} width={r.w} height={r.h} fill={havenLayouts[p.id].floor} stroke={havenLayouts[p.id].accent} strokeWidth="9"/>)}</svg>{p.name}</button>)}</div>
    <div className={styles.workspace}><div className={styles.desk}>
      <HavenDrawing plan={plan} purchases={purchases} name={name} residents={residents} people={people} selected={selected} onSpace={chooseSpace}
        eligible={moving && tool ? s=>compatible(s,tool) : undefined}/>
      <div className={styles.mobileRooms} role="group" aria-label="Selecionar espaço por nome">
        {[...layout.rooms,...layout.slots].filter(s=>!moving||compatible(s,tool)).map(s=><button key={s.name} type="button" className="btn-ghost-glass" aria-pressed={s.name===selected} onClick={()=>chooseSpace(s)}>{s.name}</button>)}
      </div>
      <label className={styles.name}>Nome do refúgio<input className="input-dark" placeholder={plan.name} maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
    </div><aside className={styles.catalog}>
      <header><h4 className="font-display">{space?.name || "Mesa de desenho"}</h4>
        <p role="status">{moving ? "Clique em "+(annexTitles[tool]?"uma expansão livre":"um ambiente")+" para posicionar "+tool+"." : space ? installed(space).map(a=>a.id.slice(6)+" · "+a.dots+" pt").join(" / ") || "Espaço disponível." : "Selecione um ambiente na planta ou uma instalação abaixo."}</p></header>
      {option && <fieldset className={styles.inspector}><legend>{tool}</legend>
        <div className={styles.chips} role="group" aria-label={"Nível de "+tool}>{havenLevels(option,haven).map(n=>
          <button type="button" className="btn-ghost-glass" key={n} aria-pressed={dots===n} onClick={()=>{
            setDots(n);if(owned && !moving && plan && placementTarget(owned,plan.id)===selected) setModule(tool,n);
          }}>{n} pt</button>)}</div>
        <div className={styles.chips}>{space && compatible(space,tool) && (!owned || placementTarget(owned,plan.id)!==space.name) &&
          <button className="btn-accent" type="button" onClick={()=>install(tool,dots,space)}>Instalar aqui</button>}
          {owned && <><button type="button" className="btn-ghost-glass" onClick={()=>move(true)}>Mover</button>
          <button type="button" className="btn-ghost-glass" onClick={()=>{setModule(tool,0);reset();}}>Remover</button></>}
          {(moving || space) && <button type="button" className="btn-ghost-glass" onClick={reset}>Limpar seleção</button>}</div>
      </fieldset>}
      {["Anexos","Melhorias","Defeitos"].map(group=>{
        const options=havenOptions.filter(o=>(o.flaw?"Defeitos":annexTitles[o.name]?"Anexos":"Melhorias")===group && (!space || moving || Boolean(space.side)===Boolean(annexTitles[o.name])));
        return options.length>0 && <fieldset key={group}><legend>{group}</legend><div className={styles.chips}>{options.map(o=>
          <button type="button" className="btn-ghost-glass" key={o.name} disabled={haven<o.minHaven} aria-pressed={tool===o.name}
            onClick={()=>chooseTool(o.name)}>{o.name}{purchases.some(a=>a.id===havenId(o.name))?" ✓":haven<o.minHaven?" · "+o.minHaven+"•":""}</button>)}</div></fieldset>;
      })}
      {space && !option && <button type="button" className="btn-ghost-glass" onClick={reset}>Ver todas as instalações</button>}
      <section className={styles.tactics}><h4>Resumo tático</h4><dl>{havenBenefits(haven,purchases).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><small>V5 · Livro Básico, pp. 188–189</small></section>
      {assign && havenPeople(people).length>0 && <fieldset><legend>Ocupantes do refúgio</legend>{havenPeople(people).map(person=>
        <fieldset key={person.id}><legend>{person.name.replace("Refúgio · ","")}</legend><div className={styles.chips}>{["",...havenResidentPlaces(plan.id,purchases)].map(room=>
        <button className="btn-ghost-glass" type="button" key={room} aria-pressed={(residents[plan.id]?.[person.id]??"")===room} onClick={()=>assign(plan.id,person.id,room)}>{room.replace("haven:","")||"Sem posto"}</button>)}</div></fieldset>)}</fieldset>}
    </aside></div></>}
  </section>;
}
