import {expect,it} from "vitest";
import {fearEffect,woundEffect,resolveHorror,horrorRules} from "./ordemHorror";
import {conditionState,tickConditions} from "@/components/devkit/ordemStudyConditions";
import {skillDice} from "@/components/devkit/ordemBonuses";
import {nextScene} from "@/components/devkit/ordemEffects";
import {readOrdemDossier} from "@/components/character/ordemDossierData";
import type {CharacterData} from "../v5/types";

it("mantém o Medo separado do estado básico e aplica a duração das exceções",()=>{
  const fear=fearEffect(15,()=>2);
  expect(fear).toMatchObject({rounds:2,name:"Paralisado",fear:"Paralisia"});
  expect(conditionState([fear]).defense).toBe(-10);
  const after=tickConditions(tickConditions([fear]));
  expect(after[0].name).toBe("Abalado");
  expect(tickConditions([fearEffect(4)])).toEqual([]);
  expect(nextScene([fearEffect(3),fearEffect(9)]).map(e=>e.fear)).toEqual(["Desespero"]);
  expect(fearEffect(22).fear).toBe("Choque sistêmico");
});
it("acumula ferimentos de Vigor sem alterar o atributo ou a ficha original",()=>{
  const effects=[woundEffect(5),woundEffect(5)];
  const raw={name:"Ana",systemData:{pvMax:25,pvCurrent:23,nex:25,ordemDossiers:{arquivo:{meters:{effects}}}}} as unknown as CharacterData;
  const sheet=readOrdemDossier(raw,"arquivo");
  expect(sheet.meters.pvMax).toBe(15);
  expect(sheet.stored.pvMax).toBe(25);
  expect(skillDice(sheet.meters.activePowers,4,"vig")).toBe(2);
  expect(skillDice(sheet.meters.activePowers,4,"agi")).toBe(4);
  expect(nextScene(effects)).toHaveLength(2);
  expect(woundEffect(6).wound).toBeUndefined();
});

const rules={ordemFear:true,ordemWounds:true};
const stats={...readOrdemDossier({name:"Ana",personalNotes:"",systemData:{nex:25,pvCurrent:25,pvMax:25,sanCurrent:5,sanMax:15}},"arquivo").meters,
  fearCount:0,horrorLog:[] as string[]};
const value=(k:string)=>k==="vig"?2:0;
function dice(...faces:number[]){
  return (sides:number)=>{
    const n=faces.shift();
    if (!n || n>sides) throw Error("Rolagem inesperada de d"+sides);
    return n;
  };
}
it("desliga as opções por padrão e ignora outras edições, custos e dano sem efeito",()=>{
  expect(horrorRules({ordemEdition:"vigilia",...rules})).toEqual({});
  expect(horrorRules({})).toEqual({});
  expect(resolveHorror(stats,"san",5,{},value,dice())).toBeUndefined();
  expect(resolveHorror(stats,"pv",14,{ordemFear:true},value,dice())).toBeUndefined();
  expect(resolveHorror(stats,"san",4,rules,value,dice())).toBeUndefined();
  expect(resolveHorror({...stats,san:0},"san",0,rules,value,dice())).toBeUndefined();
  expect(resolveHorror(stats,"pd",5,rules,value,dice())).toBeUndefined();
});
it("rola Medo ao zerar e em novo dano a zero, avança sobre efeito repetido e mantém o contador da cena",()=>{
  const first=resolveHorror(stats,"san",5,rules,value,dice(4,7))!;
  expect(first).toMatchObject({fearCount:1,effects:[{fear:"Abalo"}],danger:{mad:false}});
  const next=resolveHorror({...stats,...first,san:0},"san",2,rules,value,dice(7,3))!;
  expect(next).toMatchObject({fearCount:2,effects:[{fear:"Abalo"},{fear:"Alucinação"}]});
  expect(next.horrorLog[0]).toContain("+1");
  expect(next.horrorLog[0]).toContain("Alucinação");
});
it("trata Determinação, Encorajamento, Loucura, Trauma e Choque sem trocar os recursos",()=>{
  const pd={...stats,determination:true,pd:3};
  expect(resolveHorror(pd,"pd",3,rules,value,dice(1,1),20)).toMatchObject({pd:5,danger:{mad:false}});
  expect(resolveHorror(stats,"san",6,rules,value,dice(9,10))?.danger.mad).toBe(true);
  expect(resolveHorror(stats,"san",6,rules,value,dice(10,10))?.danger.dying).toBe(true);
  const trauma=resolveHorror(stats,"san",6,rules,value,dice(9,9,3,2))!;
  expect(trauma.effects[0]).toMatchObject({fear:"Trauma",rounds:3});
  expect(trauma.horrorLog[0]).toContain("Força");
});
it("só testa dano massivo sobrevivido e só rola o ferimento na falha de Fortitude",()=>{
  for(const hit of [12,25,30]) expect(resolveHorror(stats,"pv",hit,rules,value,dice())).toBeUndefined();
  const success=resolveHorror(stats,"pv",13,rules,value,dice(4,17))!;
  expect(success.horrorLog[0]).toContain("DT 17");
  expect(success.effects).toHaveLength(0);
  const fail=resolveHorror(stats,"pv",20,rules,value,dice(10,18,5))!;
  expect(fail.horrorLog[0]).toContain("DT 19");
  expect(fail.effects).toMatchObject([{wound:"vig"}]);
  expect(fail.danger.dying).toBe(false);
  expect(resolveHorror(stats,"pv",15,rules,value,dice(1,2,6))?.effects).toHaveLength(0);
});
