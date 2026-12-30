import { ORDEM_PATENTES } from "@/lib/systems/ordem";
import { effortLimit } from "@/lib/systems/ordemEffort";
import { calcOrdemInterludeRecovery, type OrdemMealType } from "@/lib/systems/ordemRules";
import { checkBonus, skillDice } from "./ordemBonuses";
import { nextScene, type Effect } from "./ordemEffects";
import type { Bag, Item } from "./ordemInventory";
import type { ActivePower } from "./ordemPowers";
import { pool, resolve } from "./ordemRoll";
import type { Plan, RestPatch } from "./ordemRest";

export type Action = Plan["first"] | "cuidados" | "tratar";
export type ArchivePlan = Pick<Plan,"condition"|"companions"|"meal"> & {
  first: Action; second: Action | ""; self: boolean; kit: boolean;
  assisted: boolean; treated?: boolean; wound: number | null; extra?: OrdemMealType; byRank?: boolean;
};
type Stats = {
  identity: {origin:string;role:string}; nex:number; activePowers: ActivePower[]; effects: Effect[];
  pv:number; pvMax:number; san:number; sanMax:number; pe:number; pd:number; tempPD:number; determination:boolean;
};
export type RestContext = {
  int:number; training:number; peLimit:number; pdLimit:number; experience?:number; rank?:string;
  hasKit?:boolean; crown?:boolean; collector?:boolean; notebook?:boolean;
};
export function restGear(bag:Bag, items:Item[]) {
  const carries = (check:(name:string)=>boolean, worn=false) => items.some(item=>{
    const slot=bag[item.key ?? item.name];
    return slot?.quantity > 0 && (!worn || slot.equipped) && check(item.name);
  });
  return {
    hasKit:carries(name=>/kit.*medicina/i.test(name)) || Object.values(bag).some(s=>s.quantity>0 && s.kit==="Medicina"),
    notebook:carries(name=>/^(notebook|tablet)$/i.test(name)),
    collector:carries(name=>name==="Coletora"),
    crown:carries(name=>name==="Coroa de Espinhos",true),
  };
}
export function medicine(active:ActivePower[], context:Pick<RestContext,"training"|"int">, self:boolean, kit:boolean) {
  const dice=skillDice(active,context.int,"int",true,"Medicina");
  return pool("arquivo", Math.max(0,dice-Number(self)), context.training+checkBonus(active,"Medicina")-(kit?0:5));
}

// Livro Básico pp. 46, 92–93. Sobrevivendo ao Horror pp. 104–105, 110.
// Sem gerador, a prévia não presume sucesso no teste nem consome dados.
export function archiveRest(m:Stats, plan:ArchivePlan, context:RestContext, roll?:(faces:number)=>number) {
  const {first,second,condition,companions,kit}=plan;
  const actions=[first,second];
  const sleep=actions.includes("dormir"), relax=actions.includes("relaxar");
  const care=actions.includes("cuidados"), treat=actions.includes("tratar");
  const self=(care || treat) && plan.self;
  const assisted=sleep && plan.assisted && !(self && care);
  const treated=sleep && plan.treated && !(self && treat);
  const wound=(treated || (self && treat)) && plan.wound!==null ? m.effects[plan.wound] : undefined;
  let blocked="";
  if (first===second && ["dormir","relaxar","alimentar"].includes(first)) blocked="Escolha duas ações diferentes.";
  else if (care && context.training<10) blocked="Cuidados prolongados exigem Medicina Veterano (+10).";
  else if (care && context.int<1) blocked="É preciso pelo menos 1 de Intelecto para prestar cuidados.";
  else if (treat && context.training<5) blocked="Tratar ferimento exige Medicina Treinado (+5).";
  else if (self && (second!=="dormir" || first==="dormir")) blocked="Para se tratar, escolha Medicina antes de dormir.";
  else if ((treated || (self && treat)) && !wound?.wound) blocked="Escolha um ferimento debilitante para tratar.";
  const test=medicine(m.activePowers,context,self,kit);
  const tests=actions.flatMap(action=>{
    if ((action!=="cuidados" && action!=="tratar") || !roll || blocked) return [];
    const rolls=test.faces.map(roll);
    return [{action,rolls,...resolve(test,rolls,20)}];
  });
  const passed=self && tests[0]?.outcome.startsWith("Sucesso");
  const prolonged=assisted || !!(passed && care);
  const healed=(treated || (passed && treat)) && wound?.wound ? wound : undefined;
  const effects=nextScene(m.effects.filter((_,i)=>!healed || i!==plan.wound));
  const pvMax=m.pvMax+(healed?.wound==="vig" ? context.experience ?? Math.floor(m.nex/5) : 0);
  const usePd=m.determination;
  const rank=ORDEM_PATENTES.findIndex(r=>r===context.rank)+1;
  const limit=usePd && plan.byRank && rank ? rank : effortLimit(m.nex,m.identity.role,m.identity.origin,context.experience);
  const adapted=!context.collector && condition==="precaria" && ["Explorador","Mateiro"].includes(m.identity.origin);
  const base={pePerTurn:limit,condition:context.collector ? "precaria" as const : adapted ? "normal" as const : condition,usePd};
  const meals=actions.includes("alimentar") ? [plan.meal,plan.extra] : [];
  const dishes=(key:OrdemMealType)=>meals.filter(x=>x===key).length;
  const tempPD=usePd ? 2*dishes("favorito") : 0;
  const patch:RestPatch & {effects:Effect[];tempPD:number}={effects,tempPD};
  if(sleep){
    const {pvGain,peGain}=calcOrdemInterludeRecovery({...base,action:"dormir"});
    // Básico p. 312. Cuidados (×2) somam uma base ao multiplicador do abrigo.
    patch.pv=Math.min(pvMax,m.pv+pvGain+limit*(dishes("nutritivo")+Number(prolonged)));
    if(!usePd) patch.pe=Math.min(context.peLimit,m.pe+peGain+limit*dishes("energetico"));
  }
  const {pdGain,sanGain}=calcOrdemInterludeRecovery({...base,action:"relaxar",companions});
  if(usePd || m.tempPD) patch.pd=Math.min(context.pdLimit,m.pd-m.tempPD+(relax?pdGain:0))+tempPD;
  if(relax && !usePd && !context.crown) patch.san=Math.min(m.sanMax,m.san+sanGain+2*dishes("favorito")+Number(!!context.notebook));
  return {patch,blocked,tests,test,limit,adapted,pvMax,healed,rank,prolonged,review:actions.includes("revisar")?5*dishes("rapido"):0};
}
