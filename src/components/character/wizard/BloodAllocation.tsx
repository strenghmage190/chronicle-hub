import type {ReactNode} from "react";
import {ATTRIBUTE_CATEGORY_LABELS} from "@/lib/v5/constants";
import {categories,PriorityPillars,type Category} from "./BloodRitual";

export const pillarSlots = {
 attributes:[[4,3,2],[3,3,2],[2,2,1]],
 balanced:[[3,3,2,2,1,1],[3,2,2,1,1,1],[2,1,1]],
 specialist:[[4,3,2,1],[3,2,1],[3,2,1]],
 jack_of_all_trades:[[3,2,2,2,2,1,1],[2,2,2,1,1,1,1],[2,1,1,1,1]]
};
type Trait<K>={key:K;category:Category;label:string};
export function arrange<K extends string>(traits:readonly Trait<K>[],order:Category[],slots:number[][]){
 return Object.fromEntries(order.flatMap((cat,i)=>traits.filter(t=>t.category===cat).map((t,j)=>[t.key,slots[i][j]??0]))) as Record<K,number>;
}
export function BloodAllocation<K extends string>({traits,order,setOrder,slots,values,change,free,setFree,sealed,setSealed,skill=false,extra}:{traits:readonly Trait<K>[];order:Category[];setOrder:(o:Category[])=>void;slots:number[][];values:Record<K,number>;change:(v:Record<K,number>)=>void;free:boolean;setFree:(v:boolean)=>void;sealed:boolean;setSealed:(b:boolean)=>void;skill?:boolean;extra?:(key:K)=>ReactNode}){
 const names=skill?["Destreinado","Iniciado","Proficiente","Veterano","Mestre"]:["","Fraco (Mortal debilitado)","Médio (Padrão humano)","Bom (Acima da média)","Excepcional (Ápice humano)"];
 const match=(group:readonly Trait<K>[],quota:number[])=>[1,2,3,4].every(n=>group.filter(t=>values[t.key]===n).length===quota.filter(k=>k===n).length);
 const complete=free?match(traits,slots.flat()):order.every((cat,i)=>match(traits.filter(t=>t.category===cat),slots[i]));
 return <section className="blood-ritual"><label><input type="checkbox" checked={free} disabled={sealed} onChange={e=>setFree(e.target.checked)}/> {skill?"Distribuição livre entre colunas":"Alocação livre V5"}</label>
 {!free && <PriorityPillars order={order} onChange={o=>{setOrder(o);change(arrange(traits,o,slots));}} sealed={sealed} onSeal={()=>{if(!complete)change(arrange(traits,order,slots));setSealed(!sealed);}}/>}
 <div className="blood-chips"><button type="button" disabled={sealed} onClick={()=>change(arrange(traits,order,slots))}>Aplicar distribuição</button>{[4,3,2,1].filter(n=>slots.flat().includes(n)).map(n=><span key={n}>Nível {n} · {slots.flat().filter(k=>k===n).length-traits.filter(t=>values[t.key]===n).length} restantes</span>)}</div>
 <div className="blood-pillars">{categories.map(cat=>{const group=traits.filter(t=>t.category===cat);const quota=free?slots.flat():slots[order.indexOf(cat)];return <fieldset key={cat}><legend>{ATTRIBUTE_CATEGORY_LABELS[cat]}</legend>{!free&&<p>{quota.join(" · ")}</p>}{group.map(t=><div key={t.key}><label>{t.label}<select disabled={sealed} value={values[t.key]} onChange={e=>{const n=Number(e.target.value);const next={...values,[t.key]:n};const pool=free?traits:group;const other=pool.find(a=>a.key!==t.key&&values[a.key]===n);if(n && other && pool.filter(a=>values[a.key]===n).length>=quota.filter(v=>v===n).length)next[other.key]=values[t.key];change(next);}}>{[0,1,2,3,4].filter(n=>values[t.key]===n||(n===0?skill:quota.includes(n))).map(n=><option key={n} value={n}>{n} · {names[n]}</option>)}</select></label>{extra?.(t.key)}</div>)}</fieldset>})}</div></section>
}
