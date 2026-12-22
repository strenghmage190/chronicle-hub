import { useState } from "react";
import { ChevronDown, DraftingCompass } from "lucide-react";
import { havenId, havenOptions, havenLevels, setHavenPurchase } from "@/lib/v5/domainPurchases";
import { annexTitles, havenLayouts, placementTarget, type Space } from "@/lib/v5/havenRooms";
import { havenAtScale, havenScales, havenPlans, havenTotals, resolveHavenPlan } from "@/lib/v5/havenPlans";
import type { Advantage } from "@/lib/v5/types";
import { havenBenefits, havenPeople, havenResidentPlaces, type HavenResidents } from "@/lib/v5/havenLedger";
import { havenFamilies, havenFamily } from "@/lib/v5/havenFamilies";
import { HavenDrawing } from "./HavenBlueprint";
import styles from "./HavenStudio.module.css";

interface Props {
  residents?:HavenResidents; people?:Advantage[]; assign?:(site:string,id:string,room:string)=>void;
  canBuy?: (name: string, dots: number) => boolean;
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

export function DomainPanel({ canBuy = () => true, haven, setHaven, purchases, setModule, place, site, setSite, name, setName, residents={}, people=purchases, assign }: Props) {
  const [pending, setPending] = useState<number | null>(null);
  const [selected, select] = useState("");
  const [tool, setTool] = useState("");
  const [previewTool, setPreviewTool] = useState("");
  const [dots, setDots] = useState(1);
  const [editingSite, setEditingSite] = useState(false);
  const [moving, move] = useState(false);
  const plan = resolveHavenPlan(haven,site);
  const budget = havenTotals(purchases);
  const pendingCost = pending === null ? haven : havenAtScale(pending, site)?.base ?? 0;
  const next = pending === null ? purchases : setHavenPurchase(purchases, "Refúgio", pendingCost);

  function applyScale(scale: number) {
    const target = havenAtScale(scale, site);
    reset();
    setPending(null);
    setEditingSite(true);
    if (haven !== (target?.base ?? 0)) setHaven(target?.base ?? 0);
    setSite(target?.id ?? "");
  }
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
  const highlighted = previewTool || tool;
  const previewRow = purchases.find(row => row.id === havenId(highlighted));
  const installedAt = plan && previewRow && placementTarget(previewRow, plan.id);
  function reset() {setPreviewTool("");select("");setTool("");move(false);}
  function compatible(s:Space, key:string) {
    return Boolean(s.side) === Boolean(annexTitles[key]) && (!s.side || installed(s).every(row=>row.id===havenId(key)));
  }
  function install(key:string, level:number, target:Space) {
    if (!canBuy(key,level)) return;
    place(key,level,target.name,Boolean(target.side));
    select(target.name);setTool(key);setDots(level);move(false);
  }
  function chooseSpace(s:Space) {
    if (moving && tool) {
      if (compatible(s,tool)) install(tool,dots,s);
      return;
    }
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
    {plan && <button className={styles.propertyToggle} type="button" aria-expanded={editingSite} onClick={()=>{
      setEditingSite(!editingSite); setPending(null);
    }}>{editingSite ? "Fechar edição do imóvel" : "Editar imóvel"} <ChevronDown size={16}/></button>}
    {(!plan || editingSite) && <><fieldset className={styles.scales}>
      <legend>Escala da planta · custo em Vantagens</legend>
      <div className={styles.bases}>{havenScales.map((label, scale) => {
        const cost = havenAtScale(scale, site)?.base ?? 0;
        const affordable = canBuy("Refúgio", cost);
        return <button key={label} type="button" className="btn-ghost-glass"
          title={affordable ? undefined : "Saldo de Vantagens insuficiente"} disabled={!affordable}
          aria-pressed={(plan?.scale ?? 0) === scale}
          onClick={() => cost < haven ? setPending(scale) : applyScale(scale)}>
          <b>{scale}</b> {label} <small>{cost} pt</small>
        </button>;
      })}</div>
    </fieldset>
    {pending !== null && <section className={styles.confirm} aria-label="Confirmar redução">
      <p role="status">Reduzir para {havenScales[pending]} devolve {budget.cost - preview.cost} em Vantagens e remove {budget.flaws - preview.flaws} pontos de Defeitos.
        {changes.length > 0 && " Ajustes: " + changes.join(", ") + "."}</p>
      <button type="button" className="btn-danger" onClick={() => applyScale(pending)}>Confirmar redução</button>
      <button type="button" className="btn-ghost-glass" onClick={() => setPending(null)}>Cancelar</button>
    </section>}
    {plan && <>
    <div className={styles.properties} role="group" aria-label="Imóvel">{havenPlans.filter(p=>p.scale===plan.scale).map(p=>
      <button type="button" className="btn-ghost-glass" key={p.id} aria-pressed={p.id===plan.id} onClick={()=>{reset();setSite(p.id);setEditingSite(false);}}>
        <svg viewBox="140 80 480 280" aria-hidden="true">{havenLayouts[p.id].rooms.map(r=>
          <rect key={r.name} x={r.x} y={r.y} width={r.w} height={r.h} fill={havenLayouts[p.id].floor} stroke={havenLayouts[p.id].accent} strokeWidth="9"/>)}</svg>{p.name}</button>)}</div>
      <label className={styles.name}>Nome do refúgio<input className="input-dark" placeholder={plan.name} maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
    </>}</>}
    {!plan || !layout ? <p className={styles.empty}>Sem refúgio · escolha uma escala para abrir a planta.</p> : <>
    <div className={styles.workspace}><div className={styles.desk}>
      <HavenDrawing plan={plan} purchases={purchases} name={name} residents={residents} people={people} selected={selected} onSpace={chooseSpace}
        highlight={highlighted ? s => installedAt ? s.name === installedAt : compatible(s, highlighted) : undefined}
        eligible={moving && tool ? s=>compatible(s,tool) : undefined}/>
      <details className={styles.roomList}><summary>Selecionar espaço pelo nome</summary><div className={styles.chips}>
        {[...layout.rooms,...layout.slots].filter(s=>!moving||compatible(s,tool)).map(s=><button key={s.name} type="button" className="btn-ghost-glass" aria-pressed={s.name===selected} onClick={()=>chooseSpace(s)}>{s.name}</button>)}
      </div></details>

    </div><aside className={styles.catalog}>
      <header><h4 className="font-display">{space?.name || "Editar planta"}</h4>
        <p role="status">{moving ? "Clique em "+(annexTitles[tool]?"uma expansão livre":"um ambiente")+" para posicionar "+tool+"." : space ? installed(space).map(a=>a.id.slice(6)+" · "+a.dots+" pt").join(" / ") || "Espaço disponível." : "Escolha uma sala para editá-la ou toque em + para construir um anexo."}</p></header>
      {option && <fieldset className={styles.inspector}><legend>{tool}</legend>
        <div className={styles.chips} role="group" aria-label={"Nível de "+tool}>{havenLevels(option,haven).map(n=>
          <button type="button" className="btn-ghost-glass" key={n} title={!canBuy(tool,n) ? "Saldo insuficiente para este nível" : undefined} disabled={!canBuy(tool,n)} aria-pressed={dots===n} onClick={()=>{
            setDots(n);if(owned && !moving && plan && placementTarget(owned,plan.id)===selected) setModule(tool,n);
          }}>{n} pt</button>)}</div>
        <div className={styles.chips}>{space && compatible(space,tool) && (!owned || placementTarget(owned,plan.id)!==space.name) &&
          <button className="btn-accent" type="button" disabled={!canBuy(tool,dots)} onClick={()=>install(tool,dots,space)}>Instalar aqui</button>}
          {owned && <><button type="button" className="btn-ghost-glass" onClick={()=>move(true)}>Mover</button>
          <button type="button" className="btn-ghost-glass" onClick={()=>{setModule(tool,0);reset();}}>Remover</button></>}
          {(moving || space) && <button type="button" className="btn-ghost-glass" onClick={reset}>Limpar seleção</button>}</div>
      </fieldset>}
      {havenFamilies.map(group=>{
        const options=havenOptions.filter(o=>havenFamily(o)===group && (!space || moving || Boolean(space.side)===Boolean(annexTitles[o.name])));
        return options.length>0 && <details className={styles.fold} key={group} data-family={group} open={group==="Segurança" || options.some(o=>o.name===tool)}><summary>{group==="Defeitos" ? "✂ Defeitos do refúgio" : group}<ChevronDown size={16}/></summary><div className={styles.chips}>{options.map(o=>{
          const requiresBase = haven < o.minHaven;
          const paid = purchases.find(a=>a.id===havenId(o.name));
          const affordable = requiresBase || canBuy(o.name,paid?.dots ?? havenLevels(o,haven)[0]);
          return <button type="button" className="btn-ghost-glass" key={o.name} disabled={requiresBase || !affordable} aria-pressed={tool===o.name}
            onPointerEnter={()=>setPreviewTool(o.name)} onPointerLeave={()=>setPreviewTool("")}
            onFocus={()=>setPreviewTool(o.name)} onBlur={()=>setPreviewTool("")}
            onClick={()=>chooseTool(o.name)}>{o.name}{paid?" ✓":requiresBase?" · Base "+o.minHaven:!affordable?" · Sem saldo":""}</button>;})}</div></details>;
      })}
      {space && !option && <button type="button" className="btn-ghost-glass" onClick={reset}>Ver todas as instalações</button>}
      <details className={styles.fold}><summary>Resumo tático<ChevronDown size={16}/></summary><div className={styles.tactics}><dl>{havenBenefits(haven,purchases).filter(([,value])=>!value.startsWith("+0 ")).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><small>V5 · Livro Básico, pp. 188–189</small></div></details>
      {assign && havenPeople(people).length>0 && <details className={styles.fold}><summary>Ocupantes do refúgio<ChevronDown size={16}/></summary>{havenPeople(people).map(person=>
        <fieldset key={person.id}><legend>{person.name.replace("Refúgio · ","")}</legend><div className={styles.chips}>{["",...havenResidentPlaces(plan.id,purchases)].map(room=>
        <button className="btn-ghost-glass" type="button" key={room} aria-pressed={(residents[plan.id]?.[person.id]??"")===room} onClick={()=>assign(plan.id,person.id,room)}>{room.replace("haven:","")||"Sem posto"}</button>)}</div></fieldset>)}</details>}
    </aside></div></>}
  </section>;
}
