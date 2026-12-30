import { expect, it } from "vitest";
import { curseOptions, curseTier, curseBlock, cursePrice, bondGear, wornCurses, curseBonuses } from "@/lib/systems/ordemCurses";
import { initialBag } from "./ordemInventory";
import { studyCatalog, resistance } from "./ordemProtection";
import { addCondition, conditionState } from "./ordemStudyConditions";
import { initialDanger } from "./ordemGuard";
import { fieldConditions, thrownWeapon, advanceField, newRound, targetTurn, resolveHazards, toxins, poison, type TurnStats } from "./ordemField";
import { attackPool, damage, modifiedWeapon, arsenal } from "./ordemCombat";
import { improvedCatalog, equipmentChecks } from "./ordemStudyGear";
import {skillDice} from "./ordemBonuses";

const bag = initialBag("arquivo");
const gun = studyCatalog.find(i => i.name === "Revólver")!;
const study = (curses: string[]) => bondGear({ ...bag, Revólver: { ...bag.Revólver, curses } });
const turn = (names: string[]): TurnStats => ({
  pv: 30, pvMax: 30, pe: 8, pd: 12, san: 18, sanMax: 24, determination: false,
  used: [], activePowers: [], danger: initialDanger(false),
  effects: names.reduce<TurnStats["effects"]>((list, name) => addCondition(list, name, "Cena"), []),
});
const play = (state: TurnStats, die = 1) => advanceField(state, () => 1, [], () => 0, () => die);
it("Básico 1.3 PDF 154–157 · categoria, famílias, opressão e vínculo até o fim da missão", () => {
  expect(curseOptions(gun)).not.toContain("Empuxo");
  expect(curseTier(["Predadora", "Lancinante"])).toBe(3);
  const worn = study(["Predadora"]);
  expect(curseBlock(gun, worn.Revólver, "Consumidora")).toBeTruthy();
  expect(curseBlock(gun, worn.Revólver, "Lancinante")).toBe("");
  const both = study(["Predadora", "Lancinante"]);
  expect(improvedCatalog([gun], both)[0].category).toBe("IV");
  const stored = bondGear({ ...both, Revólver: { ...both.Revólver, equipped: false } });
  expect(wornCurses(stored)).toEqual([]);
  expect(cursePrice(stored, "for")).toBe(4);
  expect(cursePrice(stored, "vig")).toBe(4);
  expect(cursePrice(stored, "int")).toBe(0);
  expect(cursePrice(bondGear(stored, true), "for")).toBe(0);
});
it("duplica margem antes de Mira Laser, multiplica Lancinante e evita empilhar itens iguais", () => {
  const bag = study(["Predadora", "Lancinante"]);
  const list = improvedCatalog([gun], bag);
  const effects = equipmentChecks(list, bag, false);
  const weapon = modifiedWeapon(list[0].weapon!, [...effects, {name:"Mira",duration:"",note:"",affinity:"",bonuses:{threat:2}}]);
  expect(weapon).toMatchObject({ threat: 15 });
  expect(damage(weapon, 1, true, [], effects).faces).toEqual([6,6,6,6,6,6,8,8,8]);
  expect(curseBonuses(["Pujança","Pujança"]).for).toBe(1);
  expect(attackPool("arquivo", arsenal.arquivo[0], 2, 0, 0, effects).bonus).toBe(0);
});
it("PDF 320–321 · sangramento estabiliza com 20 e fogo passa por RD e PV temporários", () => {
  const v = turn(["Sangrando","Em chamas"]);
  v.activePowers = [{name:"Barreira",duration:"Cena",note:"",affinity:"",shield:2}];
  const r = advanceField(v, () => 1, [], () => 1, sides => sides);
  expect(r.patch.pv).toBe(27);
  expect(r.patch.effects.map(e=>e.name)).toEqual(["Em chamas"]);
  expect(v.pv).toBe(30);
  expect(play(turn(["Sangrando"])).patch.pv).toBe(29);
});
it("PDF 303 · venenos acumulam e exigem nova resistência a cada rodada, até a última", () => {
  const v = turn([]);
  v.effects = [poison("Arsênico", () => 1), poison("Peçonha potente", () => 2)];
  const r = play(v, 4);
  expect(r.patch.pv).toBe(22);
  expect(r.patch.effects).toHaveLength(1);
  expect(r.patch.effects[0].rounds).toBe(1);
  expect(advanceField({...v,...r.patch}, () => 1, [], () => 0, sides => sides).patch.pv).toBe(16);
});
it("PDF 303 · segura o fôlego, aumenta a DT e perde PV até voltar a respirar", () => {
  const v = turn(["Asfixiado"]);
  const a = play(v);
  expect(a.patch.pv).toBe(30);
  const b = play({...v,...a.patch}, 6);
  expect(b.log.join(" ")).toContain("DT 5");
  const c = play({...v,...b.patch}, 6);
  expect(c.log.join(" ")).toContain("DT 10");
  expect(c.patch.pv).toBe(24);
  expect(c.patch.effects.some(e => e.name === "Inconsciente")).toBe(true);
});


it("não debita dano de alvo no agente e encerra os pulsos no segundo turno", () => {
  const first = targetTurn({...newRound(), bleed:2, erosion:2, taken:25, once:["Vibrante"], scene:["Voltaica"]},true,1,()=>2);
  expect(first).toMatchObject({n:2, bleed:2, erosion:1, taken:0, sadistic:25, once:[], scene:["Voltaica"]});
  expect(first.log.join(" ")).toContain("−4 PV");
  const second = targetTurn(first,false,1,sides=>sides);
  expect(second).toMatchObject({bleed:0, erosion:0, sadistic:0});
  expect(second.log.join(" ")).toContain("8 de Morte");
  expect(targetTurn(second,false,1).log).toEqual([]);
});

it("aplica a tabela de venenos sem antecipar outras condições e preserva o último turno de cura", () => {
  const v = turn(["Em chamas"]);
  expect(Object.keys(toxins)).toHaveLength(11);
  const expose = (name:string,n:number) => resolveHazards(v,[poison(name)],()=>1,[],()=>0,()=>n).patch;
  expect(expose("Peçonha mortal",1).pv).toBe(0);
  expect(expose("Clorofórmio",20).effects.at(-1)).toMatchObject({name:"Enjoado",rounds:1});
  expect(expose("Curare",4).effects.at(-1)).toMatchObject({name:"Imóvel",rounds:4});
  expect(expose("Beladona",3).pv).toBe(30);
  v.activePowers=[{name:"Recuperação",duration:"Turno",note:"",affinity:"",bonuses:{fastHealing:2}}];
  expect(play(v,5).patch).toMatchObject({pv:27,activePowers:[]});
});

it("cobra Sangue por teste falho e mantém RD fora de perdas diretas de PV", () => {
  const v=turn(["Sangrando","Em chamas"]);
  const bag=study(["Predadora"]);
  const r=advanceField(v,()=>1,[],()=>10,()=>4,k=>cursePrice(bag,k));
  expect(r.patch).toMatchObject({pv:26,san:16});
  const boosts=curseBonuses(["Cinética","Voltaica","Proteção Elemental · Energia","Escudo Mental","Sádica"],true,29);
  expect(boosts).toMatchObject({rd:5,mental:10,Energia:10,attack:2,damage:2});
  expect(resistance("Energia",[],[{name:"Itens",duration:"",note:"",affinity:"",bonuses:boosts}],{}).total).toBe(15);
});

it("Atributo simples preserva o conjunto de dados sem penalidade de perícia de Cego", () => {
  const v=turn(["Cego"]);
  const active=conditionState(v.effects).penalty;
  expect(skillDice([active],3,"agi",false)).toBe(3);
  expect(skillDice([active],3,"agi",true,"Reflexos")).toBe(1);
});

it("zero PV implica inconsciência, e a cura deixa a estabilização para Medicina", () => {
  const v = turn([]);
  v.pv = 0;
  v.danger.dying = true;
  expect(fieldConditions(v).map(e=>e.name)).toContain("Inconsciente");
  expect(conditionState(fieldConditions(v)).defense).toBe(-10);
  v.pv = 1;
  expect(fieldConditions(v)).toEqual([]);
  expect(v.danger.dying).toBe(true);
});

it("Empuxo ataca por Pontaria e preserva Força no dano sem alterar a arma da ficha", () => {
  const blade = arsenal.arquivo.find(w=>w.name==="Machete")!;
  const thrown = thrownWeapon(blade);
  expect(thrown.skill).toBe("Pontaria");
  expect(damage(thrown,3,false).fixed).toBe(3);
  expect(blade.skill).toBe("Luta");
});

it("separa cada dano recorrente após RD sem somar fontes ou confundir perda direta de PV",()=>{
  const hits:number[][]=[];
  const v=turn(["Em chamas","Sangrando"]);
  const next=advanceField(v,()=>1,[],()=>1,()=>4,undefined,(before,damage)=>hits.push([before.pv,damage]));
  expect(hits).toEqual([[30,3]]);
  expect(next.patch.pv).toBe(23);
});
