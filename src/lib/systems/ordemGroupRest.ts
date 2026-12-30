import type { CharacterData } from "../v5/types";
import { archiveSceneFields, ordemEdition, readOrdemDossier } from "@/components/character/ordemDossierData";
import { archiveRest, restGear, type ArchivePlan, type RestContext } from "@/components/devkit/ordemArchiveRest";
import { ORDEM_INTERLUDE_ACTIONS, ORDEM_REST_CONDITIONS, type OrdemMealType } from "./ordemRules";

export type Refuge = {
  round:string; phase:"open"|"closed"|"cancelled"; condition:ArchivePlan["condition"];
  byRank:boolean; ids:string[]; names:string[];
};
export type Choice = Pick<ArchivePlan,"first"|"second"|"meal"|"wound"> & {
  targets:string[]; patient:string; extra:OrdemMealType|"";
};
export type GroupEntry = {round:string; owner:string; choice:Choice; receipt?:RestReceipt};
type Recovery=ReturnType<typeof archiveRest>;
export type RestReceipt={
  record:string; tests:Recovery["tests"]; rows:{key:"pv"|"pe"|"san"|"pd";before:number;after:number;gain:number;max:number}[];
};
export const actionName=(id:string)=>id==="cuidados"?"Cuidados":id==="tratar"?"Tratar ferimento":
  ORDEM_INTERLUDE_ACTIONS.find(a=>a.id===id)?.label;
export const shelterName=(id:string)=>ORDEM_REST_CONDITIONS.find(s=>s.id===id)?.label;
export const mealNames={nutritivo:"Nutritivo",energetico:"Energético",favorito:"Favorito",rapido:"Rápido"};
export const eligible=(actor:CharacterData)=>actor.system==="ordem_paranormal" && !actor.isPrivate &&
  ordemEdition(actor.systemData?.ordemEdition)==="arquivo";
export function participant(actor:CharacterData) {
  const {meters,bag,equipment,rank,peLimit,pdLimit,value,experience}=readOrdemDossier(actor,"arquivo");
  const context={int:value("int"),training:value("Medicina"),rank,peLimit,pdLimit,experience,...restGear(bag,equipment)};
  return {meters,context};
}
export const doing=(c:Choice,a:string)=>c.first===a||c.second===a;

export function checkChoice(scene:Refuge,id:string,c:Choice,{meters,context}:{meters:ReturnType<typeof participant>['meters'];context:RestContext}) {
  if(!scene.ids.includes(id) || !c || !actionName(c.first) || (c.second!=="" && !actionName(c.second)) ||
    !Object.hasOwn(mealNames,c.meal) || !Array.isArray(c.targets) || typeof c.patient!=="string") throw Error("Ações inválidas.");
  if (c.extra && (!Object.hasOwn(mealNames,c.extra) || !doing(c,"alimentar") || meters.identity.origin!=="Chef"))
    throw Error("Apenas Chef pode servir dois pratos ao se alimentar.");
  if (c.wound!==null && (!Number.isSafeInteger(c.wound)||!meters.effects[c.wound]?.wound))
    throw Error("O ferimento mudou. Escolha novamente.");
  if (doing(c,"cuidados")!==!!c.targets.length || c.targets.length>context.int ||
    new Set(c.targets).size!==c.targets.length || c.targets.some(t=>!scene.ids.includes(t)))
    throw Error("Escolha pacientes para os cuidados, até o limite de Intelecto.");
  if (doing(c,"tratar")!==!!c.patient || (c.patient && !scene.ids.includes(c.patient)))
    throw Error("Escolha quem terá um ferimento tratado.");
  const plan:ArchivePlan={first:c.first,second:c.second,condition:scene.condition,byRank:scene.byRank,
    meal:c.meal,companions:0,assisted:false,wound:c.wound,kit:!!context.hasKit,
    self:c.patient===id || c.targets.includes(id)};
  const {blocked}=archiveRest(meters,plan,context);
  if(blocked) throw Error(blocked);
  return plan;
}

// Básico pp. 46, 92–93 e 312. Cada médico rola uma vez por ação.
// O segundo passo distribui os sucessos, sem depender da ordem das fichas.
export function resolveGroup(scene:Refuge,actors:CharacterData[],choices:Choice[],roll:(faces:number)=>number) {
  if(scene.phase!=="open" || !scene.ids.length || scene.ids.length!==actors.length ||
    new Set(scene.ids).size!==actors.length || !shelterName(scene.condition)) throw Error("Interlúdio indisponível.");
  const group=actors.map((actor,i)=>{
    if(actor.id!==scene.ids[i] || !eligible(actor)) throw Error("A equipe mudou. Reabra o interlúdio.");
    const person=participant(actor);
    const choice=choices[i];
    const plan=checkChoice(scene,actor.id,choice,person);
    return {...person,choice,plan,id:actor.id};
  });
  const relaxing=group.filter(p=>doing(p.choice,"relaxar")).length;
  const chef=group.find(p=>p.choice.extra);
  const assisted=new Set<string>(),treated=new Set<string>();
  const checks=group.map(({meters,plan,context,choice})=>{
    const {tests}=archiveRest(meters,plan,context,roll);
    for(const t of tests) if(t.outcome.startsWith("Sucesso")) {
      if(t.action==="cuidados") choice.targets.forEach(id=>assisted.add(id));
      else treated.add(choice.patient);
    }
    return tests;
  });
  return group.map(({id,meters:m,context,choice,plan},i)=>{
    const dinner=chef && doing(choice,"alimentar") ? chef.choice : undefined;
    const companions=doing(choice,"relaxar")?relaxing-1:0;
    const index=choice.wound??m.effects.findIndex(e=>!!e.wound);
    const result=archiveRest(m,{...plan,self:false,assisted:assisted.has(id),companions,
      meal:dinner?.meal??plan.meal,extra:dinner?.extra||undefined,
      treated:treated.has(id) && index>=0,wound:index},context);
    const {patch}=result;
    const max={pv:result.pvMax,pe:context.peLimit,san:m.sanMax,pd:context.pdLimit+patch.tempPD};
    const keys:RestReceipt["rows"][number]["key"][]=m.determination?["pv","pd"]:["pv","pe","san"];
    const rows=keys.map(key=>{
      const before=m[key],after=patch[key]??before;
      return {key,before,after,gain:after-before,max:max[key]};
    });
    const tests=checks[i];
    const record=[
      shelterName(scene.condition),actionName(plan.first),actionName(plan.second),
      companions>0 && "Companhia +"+companions,
      doing(choice,"alimentar") && (dinner?"Chef · "+mealNames[dinner.meal]+" + "+mealNames[dinner.extra as OrdemMealType]:mealNames[choice.meal]),
      ...tests.map(t=>"Medicina "+t.total+" · "+t.outcome+" (DT 20)"),
      result.prolonged && "Cuidados prolongados",result.healed && result.healed.name+" curado",
      result.review>0 && "+"+result.review+" ao revisar o caso",
      ...rows.filter(r=>r.gain).map(r=>r.key.toUpperCase()+" "+r.before+" → "+r.after),
      patch.tempPD>0 && patch.tempPD+" PD temporários",
    ].filter(Boolean).join(" · ");
    return {id,receipt:{record,rows,tests},fields:archiveSceneFields(m,{...patch,lastRest:record})};
  });
}
