import { remainingTemp } from "@/lib/systems/ordemEffort";
import { expect, it } from "vitest";
import { archiveRest, medicine, restGear, type ArchivePlan } from "./ordemArchiveRest";
import { woundEffect } from "@/lib/systems/ordemHorror";

const stats = { pv: 5, pvMax: 32, pe: 1, pd: 8, san: 2, sanMax: 20, determination: false, tempPD: 0,
  effects: [], activePowers: [], identity: {origin:"Universitário",role:"Especialista"}, nex: 35 };
const plan: ArchivePlan = { first:"dormir",second:"relaxar",companions:2,condition:"normal",meal:"nutritivo",
  self:false,kit:true,assisted:false,wound:null };
const context = { int:2, training:10, peLimit:12, pdLimit:10 };

it("calcula pela ficha, com condições, teto, companhia e limite de Universitário",()=>{
  expect(archiveRest(stats,plan,context).patch).toMatchObject({pv:13,pe:9,san:12});
  expect(archiveRest(stats,{...plan,condition:"luxuosa",assisted:true},context).patch).toMatchObject({pv:32,pe:12,san:20});
  expect(archiveRest({...stats,identity:{...stats.identity,origin:"Mateiro"}},{...plan,condition:"precaria"},context).patch.pv).toBe(12);
  expect(archiveRest(stats,{...plan,second:"alimentar",extra:"energetico"},context).patch).toMatchObject({pv:21,pe:12});
});
it("só dobra a vida ao dormir após cuidados de veterano bem-sucedidos",()=>{
  const care = {...plan,first:"cuidados",second:"dormir",self:true} as const;
  expect(archiveRest(stats,care,{...context,training:5}).blocked).toMatch(/eterano/);
  expect(archiveRest(stats,care,{...context,int:0}).blocked).toMatch(/Intelecto/);
  expect(archiveRest(stats,care,context,()=>9).patch).toMatchObject({pv:13,pe:9});
  expect(archiveRest(stats,care,context,()=>10).patch).toMatchObject({pv:21,pe:9});
  expect(archiveRest(stats,{...care,self:false},context,()=>20).patch.pv).toBe(13);
  expect(archiveRest(stats,{...care,first:"dormir",second:"cuidados"},context).blocked).toBeTruthy();
});
it("aplica falta de kit, penalidade de autocuidado e 20 natural",()=>{
  const test=medicine([], {...context,int:1},true,false);
  expect(test).toMatchObject({bonus:5,low:true,faces:[20,20]});
  expect(medicine([],context,false,true)).toMatchObject({bonus:10,low:false,faces:[20,20]});
});
it("cura um só ferimento, restaura o teto de VIG e limpa apenas efeitos de cena",()=>{
  const vig=woundEffect(5);
  expect(vig.wound).toBe("vig");
  const m={...stats,pv:31,effects:[vig,vig,{...vig,wound:undefined,scene:true}]};
  const care={...plan,first:"tratar",second:"dormir",self:true,wound:1,kit:false} as const;
  const novice={...context,training:5,experience:6};
  expect(archiveRest(m,care,novice,()=>19).patch.effects).toEqual([vig,vig]);
  expect(archiveRest(m,care,novice,()=>20).patch).toMatchObject({effects:[vig],pv:38});
  expect(archiveRest(m,{...care,wound:2},novice).blocked).toBeTruthy();
  expect(archiveRest(m,care,{...novice,training:0}).blocked).toBeTruthy();
  expect(archiveRest(m,{...plan,treated:true,wound:0},novice).patch.effects).toEqual([vig]);
});
it("com PD, separa sono, relaxamento, prato temporário e fim da cena",()=>{
  const m={...stats,determination:true,pd:10};
  const food={...plan,first:"alimentar",meal:"favorito"} as const;
  expect(archiveRest(m,food,context).patch).toMatchObject({pd:12,tempPD:2});
  expect(remainingTemp({pd:12,tempPD:2},11)).toBe(1);
  expect(remainingTemp({pd:12,tempPD:2},8)).toBe(0);
  const sleep=archiveRest({...m,pd:11,tempPD:1},{...plan,second:""},context).patch;
  expect(sleep).toMatchObject({pv:13,pd:10,tempPD:0});
  expect(sleep).not.toHaveProperty("pe");
  expect(archiveRest({...m,pd:0},{...plan,companions:0,byRank:true},{...context,rank:"Agente Especial"}).patch).toMatchObject({pv:8,pd:3});
});

it("considera o que está na mochila e limita o sono de quem porta a Coletora",()=>{
  const item={name:"Coletora",kind:"Arma",category:"I",description:"",icon:""} as const;
  const gear=restGear({Coletora:{quantity:1,equipped:false},"Kit de Medicina":{quantity:0,equipped:false}},[item]);
  expect(gear.hasKit).toBe(false);
  expect(archiveRest(stats,{...plan,condition:"luxuosa"},{...context,...gear}).patch.pv).toBe(9);
  expect(archiveRest(stats,plan,{...context,crown:true}).patch.san).toBeUndefined();
});

it("combina multiplicadores de abrigo, cuidados e refeição pela p. 312, antes do teto",()=>{
  const agent={...stats,pvMax:80};
  const rest={...plan,assisted:true,condition:"confortavel"} as const;
  expect(archiveRest(agent,rest,context).patch.pv).toBe(5+3*8);
  expect(archiveRest(agent,{...rest,second:"alimentar"},context).patch.pv).toBe(5+4*8);
  expect(archiveRest(agent,{...rest,condition:"precaria"},context).patch.pv).toBe(5+4+8);
});
