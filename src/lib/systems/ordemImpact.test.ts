import {expect,it} from "vitest";
import {applyImpact, impactRequest, targetOf, nextVictim} from "./ordemImpact";
import {readOrdemDossier} from "@/components/character/ordemDossierData";
import type {CharacterData,InitiativeEntry} from "../v5/types";
import {fighter} from "@/components/devkit/ordemEncounter";
const entry: InitiativeEntry = {kind:"pc",characterId:"ana",name:"Ana",id:"row",initiative:2,notes:"",conditions:[]};
const attack={target:targetOf(entry),amount:9,condition:"Sangrando",rounds:2,type:"Corte",reduction:1};
const agent={name:"Ana",id:"ana",system:"ordem_paranormal",systemData:{pvCurrent:12,pvMax:20,other:false,ordemDossiers:{
  legado:{keep:0},arquivo:{meters:{activePowers:[{name:"Escudo",shield:3,bonuses:{rd:2}}]}}
}}} as unknown as CharacterData;
it("confere alvo e origem, rejeita valor forjado e não usa nomes como chave",()=>{
  const event={system:"ordem_paranormal" as const,rollType:"ordem_damage", details:{edition:"arquivo",total:9,impact:attack,characterId:"x"}};
  expect(impactRequest(event,[entry])?.amount).toBe(9);
  expect(impactRequest(event,[{...entry,characterId:"outra"}])).toBeUndefined();
  expect(impactRequest({...event,details:{...event.details,total:8}},[entry])).toBeUndefined();
  expect(impactRequest({...event,details:{...event.details,total:-1,impact:{...attack,amount:-1}}},[entry])).toBeUndefined();
});
it("recalcula RD, PV temporários e condições a partir da ficha atual",()=>{
  const result=applyImpact(agent,attack);
  const {meters}=readOrdemDossier({...agent,systemData:result.data},"arquivo");
  expect(meters.pv).toBe(9);
  expect(meters.effects[0]).toMatchObject({name:"Sangrando",rounds:2});
  expect(result.data).toMatchObject({other:false,ordemDossiers:{legado:{keep:0}}});
  expect(agent.systemData?.pvCurrent).toBe(12);
  expect(()=>applyImpact({...agent,isPrivate:true},attack)).toThrow();
});
it("processa a última rodada da ameaça e não toca na Forja",()=>{
  const victim={...fighter("n","Ameaça"),effects:[{name:"Em chamas",kind:"condition" as const,note:"",rounds:1}]};
  expect(nextVictim(victim,()=>4)).toMatchObject({hp:16,effects:[]});
  expect(victim.hp).toBe(20);
});
it("aplica venenos independentes e mantém a duração entre rodadas",()=>{
  const p={...attack,amount:0,condition:"Envenenado",poison:"Arsênico"};
  const first=applyImpact(agent,p);
  const next=applyImpact({...agent,systemData:first.data},p);
  expect(next.effects).toMatchObject([{poison:"Arsênico",rounds:2},{poison:"Arsênico",rounds:2}]);
  expect(()=>applyImpact(agent,{...p,poison:"inválido"})).toThrow();
});
it("separa cura de dano ritual e rejeita uma soma de cura como dano",()=>{
  const event={system:"ordem_paranormal" as const,rollType:"ordem_ritual",details:{
    edition:"arquivo",impact:attack,effects:[{total:9},{total:6,resource:"PV"}]}};
  expect(impactRequest(event,[entry])).toEqual(attack);
  expect(impactRequest({...event,details:{...event.details,impact:{...attack,amount:15}}},[entry])).toBeUndefined();
});
it("apura dano líquido do ataque, evita rolar na prévia e registra o teste uma só vez",()=>{
  const p={...attack,amount:16,condition:""};
  const stats={...agent,systemData:{...agent.systemData,pvCurrent:20}};
  const roll=()=>1;
  expect(applyImpact(stats,p).report).toBeUndefined();
  expect(applyImpact(stats,{...p,amount:15},{ordemWounds:true},roll).report).toBeUndefined();
  const result=applyImpact(stats,p,{ordemWounds:true},roll);
  expect(result.report).toContain("DT 17");
  expect(result.next).toBe(10);
  expect(readOrdemDossier({...agent,systemData:result.data},"arquivo").meters.effects).toMatchObject([{wound:"agi"}]);
});
it("registra novo Medo a zero mesmo sem mudança no recurso e não acumula Enlouquecendo",()=>{
  const stats={...agent,systemData:{pvCurrent:10,sanCurrent:2,sanMax:12}};
  const p={...attack,amount:2,type:"Mental",condition:"",reduction:0};
  const rules={ordemFear:true};
  const first=applyImpact(stats,p,rules,()=>4);
  const second=applyImpact({...stats,systemData:first.data},p,rules,()=>4);
  expect(readOrdemDossier({...stats,systemData:second.data},"arquivo").meters).toMatchObject({
    san:0,fearCount:2,danger:{mad:false},effects:[{fear:"Desorientação"},{fear:"Desespero"}]
  });
});

it("dano mental consome primeiro os PD temporários da refeição",()=>{
  const sheet={...agent,systemData:{pdCurrent:6,pdMax:10,optionalRules:{determinationPoints:true},ordemDossiers:{arquivo:{meters:{tempPD:2}}}}};
  expect(applyImpact(sheet,{...attack,amount:1,reduction:0,type:"Mental"}).data).toMatchObject({pdCurrent:5,ordemDossiers:{arquivo:{meters:{tempPD:1}}}});
});
