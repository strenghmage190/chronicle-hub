import { remainingTemp } from "@/lib/systems/ordemEffort";
import type { CharacterData, DiceLogEntry, InitiativeEntry } from "../v5/types";
import { ordemEdition, readOrdemDossier } from "@/components/character/ordemDossierData";
import { bonus, guardBonus } from "@/components/devkit/ordemBonuses";
import { physicalTypes, damageTypes, resistance, wornProtection } from "@/components/devkit/ordemProtection";
import { receiveHit } from "@/components/devkit/ordemCatalogEffects";
import { addCondition, conditions, tickConditions, vitalNames } from "@/components/devkit/ordemStudyConditions";
import { danger, initialDanger } from "@/components/devkit/ordemGuard";
import { toxins, poison, resolveHazards, rollDie, type TurnStats } from "@/components/devkit/ordemField";
import type { Effect } from "@/components/devkit/ordemEffects";
import type { Fighter } from "@/components/devkit/ordemEncounter";
import { resolveHorror, horrorFields, type HorrorRules } from "./ordemHorror";
import { applySheetFields } from "./sheetPatch";

export const targetOf = (e:InitiativeEntry) => JSON.stringify([e.id,e.kind,e.characterId??"",e.npcId??""]);
export const impactConditions = conditions.filter(c=>!vitalNames.includes(c.name));
export type Impact = {
  target:string; type:string; poison?:string; amount:number; condition:string; rounds:number; reduction:number;
};
export const emptyImpact:Impact = {target:"",type:"Físico",amount:0,condition:"",rounds:0,reduction:0};
export function impactType(text:string) {
  return damageTypes.find(t=>text.toLowerCase().includes(t.toLowerCase())) ??
    (/eletricidade/i.test(text) ? "Energia" : "Físico");
}
function valid(n:number, max=99999) { return Number.isSafeInteger(n) && n>=0 && n<=max; }
export function validImpact(p:Impact) {
  return !!p && valid(p.amount) && valid(p.rounds,99) && valid(p.reduction) &&
    (damageTypes.includes(p.type) || p.type==="Cura") &&
    (p.poison===undefined || (p.condition==="Envenenado" && typeof p.poison==="string" && Object.hasOwn(toxins,p.poison) && p.rounds>0)) &&
    (p.condition==="" || impactConditions.some(c=>c.name===p.condition)) && (!!p.amount || !!p.condition);
}
export function impactRequest(event: Pick<DiceLogEntry,"system"|"rollType"|"details">, entries:InitiativeEntry[]) {
  const d = event.details;
  const p = d?.impact as Impact;
  if (event.system!=="ordem_paranormal" || d?.edition!=="arquivo" || !validImpact(p) ||
      !entries.some(e=>targetOf(e)===p.target)) return;
  if (event.rollType==="ordem_damage" && p.type!=="Cura" && p.amount===d.total) return p;
  if (event.rollType==="ordem_ritual" && Array.isArray(d.effects) &&
      p.amount===d.effects.reduce((n,e)=>n+(e && !e.resource && valid(e.total)?e.total:0),0) && p.type!=="Cura") return p;
}

function affected(effects:Effect[],p:Impact) {
  if (p.poison) return [...effects,{...poison(p.poison,()=>1),rounds:p.rounds}];
  return !p.condition ? effects : addCondition(effects,p.condition,p.rounds || "Cena");
}
export function applyImpact(character:CharacterData,p:Impact,rules:HorrorRules={},roll=rollDie) {
  if (!validImpact(p) || character.system!=="ordem_paranormal" || character.isPrivate ||
      ordemEdition(character.systemData?.ordemEdition)!=="arquivo") throw Error("Confira o alvo e a edição da ficha.");
  const {meters:m,bag,value,pdLimit} = readOrdemDossier(character,"arquivo");
  const active = m.activePowers;
  const prefix="ordemDossiers.arquivo.meters.";
  const fields:Record<string,unknown>={};
  const effects = affected(m.effects,p);
  if (p.condition) fields[prefix+"effects"] = JSON.parse(JSON.stringify(effects));
  const mental = p.type==="Mental";
  const key = mental ? m.determination ? "pd" : "san" : "pv";
  const group = physicalTypes.includes(p.type) ? "Físico" : p.type;
  const block = p.amount>0 && !mental && p.type!=="Cura" && m.reaction==="Bloqueio" && !m.blocked;
  const rd = p.reduction + resistance(p.type,wornProtection(bag),active,{}).total +
    (block ? value("Fortitude") + (bonus(active,["blockVig"]) ? value("vig") : 0) : 0);
  let next=m[key];
  if (p.type==="Cura") next=Math.min(m.pvMax,m.pv+p.amount);
  else if (mental) next=Math.max(0,m[key]-Math.max(0,p.amount-rd));
  else if (p.amount) {
    const immune=bonus(active,["immune",...(p.type==="Sangue"?["immuneBlood"]:[])]);
    const incoming = Math.floor(p.amount/(guardBonus(active,0,group).half?2:1));
    const damage=receiveHit(m,immune?0:Math.max(0,incoming-rd),group,incoming-rd>=m.pvMax/2);
    next=Math.max(0,m.pv-damage.hit);
    if (damage.absorbed || active.some(a=>a.singleHit)) fields[prefix+"activePowers"]=damage.activePowers.filter(a=>!a.passive);
    if (damage.used) fields[prefix+"used"]=damage.used;
    if (block) fields[prefix+"blocked"]=true;
  }
  if (next!==m[key]) {
    fields[key+"Current"]=next;
    if(key==="pd" && m.tempPD) fields[prefix+"tempPD"]=remainingTemp(m,next);
    const status=danger(m,{[key]:next});
    if (mental && m.determination && p.amount-rd>m.pd) status.mad=true;
    fields[prefix+"danger"]=status;
  } else if (mental && m.determination && p.amount-rd>m.pd) fields[prefix+"danger"]={...m.danger,mad:true};
  const result=resolveHorror({...m,effects},key,mental?p.amount-rd:m.pv-next,rules,value,roll,pdLimit);
  if (result) {
    Object.assign(fields,horrorFields(result));
    if (mental) next=Number(fields[key+"Current"]);
  }
  const data=applySheetFields(character.systemData??{},fields);
  return {data, rd, key, before:m[key], next, effects:result?.effects??effects,report:result?.horrorLog[0]};
}

export function hitVictim(row:Fighter,p:Impact):Fighter {
  if (!validImpact(p) || row.kind==="Agente" || p.type==="Mental") throw Error("Este alvo não tem uma trilha compatível.");
  return {...row, hp:p.type==="Cura"?Math.min(row.max,row.hp+p.amount):Math.max(0,row.hp-Math.max(0,p.amount-p.reduction)),
    effects:affected(row.effects??[],p)};
}

export function nextVictim(row:Fighter,roll=rollDie):Fighter {
  if (!row.effects?.length || row.kind==="Agente") return row;
  const stats:TurnStats={pv:row.hp,pvMax:row.max,san:0,sanMax:0,pe:0,pd:0,used:[],activePowers:[],
    effects:row.effects,determination:false,danger:initialDanger(false)};
  const value=(k:string)=>k==="vig"?row.profile?.vig??1:row.profile?.fort??0;
  const {patch}=resolveHazards(stats,stats.effects,value,[],()=>0,roll);
  return {...row,hp:patch.pv,effects:tickConditions(patch.effects)};
}
