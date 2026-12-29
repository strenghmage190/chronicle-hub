import { finish, tier, vocations, progression, vocationEffect, trainingPenalty, mentorEligible } from "./gamma";
import { expect, it } from "vitest";
import { evaluate, step, advance, initial, budget, limits, loss, skillCap, prepare } from "./gamma";

it("conserva RA e RB e exclui somente resultados menores que o Pavor", () => {
  expect(evaluate([7, 2], 4, 0, 7)).toMatchObject({ total: 7, high: 7, low: 2, outcome: "Sucesso" });
  expect(evaluate([4, 2], 4, 0, 7).total).toBe(4);
  expect(evaluate([3, 2], 5, 2, 1)).toMatchObject({ total: 0, outcome: "Falha crítica" });
});
it("separa modificador, descarte e críticos", () => {
  expect(evaluate([1, 1, 1], 0, 2, 1).outcome).toBe("Falha crítica");
  expect(evaluate([6, 2, 6, 4], 0, 1, 30, 1)).toMatchObject({ outcome: "Sucesso crítico", total: 17, high: 6 });
  expect(evaluate([5, 5], 0, 2, 12).outcome).toBe("Sucesso");
});
it("aplica passos, poderes e limites", () => {
  expect(step(4, -3)).toBe(4);
  expect(step(10, 2)).toBe(12);
  expect(skillCap(0, false)).toBe(6);
  expect(skillCap(0, true)).toBe(8);
  expect(prepare(8, 6, [4, 8], 1, 1)).toEqual([10, 8, 4, 8]);
  expect(() => prepare(8, 6, [4, 6, 8], 0, 0)).toThrow();
  expect(() => prepare(8, 6, [], 2, 1)).toThrow();
});
it("distingue rodada, cena, missão e descanso", () => {
  const g = {
    ...initial,
    analysis: 4,
    impulse: 3,
    scene: 3,
    round: 5,
    raised: "fis",
    extraAction: true,
    readyUsed: true,
    fear: 6,
    tempPV: 4,
    bonds: [{ id: "x", name: "A", note: "", degree: 2, used: true }],
  };
  expect(advance(g, "rodada")).toMatchObject({ analysis: 4, impulse: 3, scene: 3, round: 6, readyUsed: false });
  expect(advance(g, "cena")).toMatchObject({
    scene: 4, round: 1, analysis: 0, impulse: 0, raised: "", readyUsed: false,
    extraAction: false, fear: 6, tempPV: 4, bonds: g.bonds,
  });
  expect(advance(g, "missão").tempPV).toBe(0);
  expect(advance(g, "descanso").bonds[0].used).toBe(false);
});
it("calcula orçamento, máximos e dano com temporários", () => {
  expect(budget(8, "Cativante", 2)).toBe(7);
  expect(limits(10, 12, 8, "Física", "Robusto")).toEqual([64, 28]);
  expect(limits(3, 6, 8, "Equilibrada", "")).toEqual([15, 17]);
  expect(loss(10, 2, 13, true)).toEqual({ current: 9, temp: 0 });
});

it("preserva dados de origem e contabiliza o crítico após a intervenção", () => {
  const a = {
    id: "t",
    name: "Luta",
    attr: "fis",
    dt: 7,
    faces: [8, 6],
    raw: [5, 6],
    rolls: [5, 6],
    fear: 0,
    modifier: 0,
    attack: true,
    damage: 4,
    rerolled: false,
    cost: 0,
  };
  expect(finish(a, [6, 6], -1, false)).toMatchObject({
    raw: [5, 6],
    rolls: [6, 6],
    total: 12,
    high: 6,
    low: 6,
    outcome: "Sucesso crítico",
    potential: 16,
  });
  expect(finish(a, [5, 6], -1, false).potential).toBe(10);
});
it("separa os patamares e preserva o limite de cada vocação", () => {
  for (const level of [1, 3, 6, 9])
    for (const vocation of vocations) {
      const rank = tier(level);
      const [pv, pd] = limits(level, 6, 8, "Emocional", vocation);
      expect(pv).toBe(6 + 2 * level + (vocation === "Robusto" ? 3 * (rank + 1) : 0));
      expect(pd).toBe(8 + 4 * level + (vocation === "Resoluto" ? 3 * (rank + 1) : 0));
      expect(budget(8, vocation, rank)).toBe(4 + (vocation === "Cativante" ? rank + 1 : 0));
    }
  expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(tier)).toEqual([0, 0, 1, 1, 1, 2, 2, 2, 3, 3]);
});

it("preserva o aceite até aplicar uma ajuda já paga",()=>{
 const receipt={id:"v",source:"b",index:0,status:"aceita" as const};
 for(const phase of ["rodada","cena","missão"] as const)
 expect(advance({...initial,receipt},phase).receipt).toEqual(receipt);
});
it("limita o dado do Perito antes da redução de passo",()=>{
 expect(step(14,-1)).toBe(10);
});

it("aplica duas reduções ao ataque não letal, sem mudar os demais dados", () => {
  expect(prepare(10, 8, [6], 0, 0, 2)).toEqual([6, 8, 6]);
  expect(prepare(6, 8, [], 0, 0, 2)).toEqual([4, 8]);
  expect(prepare(10, 8, [], 0, 0, 1)).toEqual([8, 6]);
  expect(prepare(10, 8, [], 0, 0, 0)).toEqual([10, 4]);
  expect(prepare(10, 8, [], 0, 0)).toEqual([10, 8]);
});

it("recalcula máximos sem curar, preserva zeros e fichas sem natureza", () => {
  const m = { level: 3, pv: 0, pd: 24 };
  const g = { ...initial, nature:"Equilibrada", vocation:"Robusto" };
  expect(progression(initial,m,{fis:6})).toEqual({});
  expect(progression(g,m,{fis:6,emo:8})).toEqual({"meters.pvMax":21,pdLimit:17,"meters.pd":17});
  expect(progression({...g,vocation:"Resoluto"}, {...m,pv:21,pd:0},{fis:6,emo:8})).toEqual({"meters.pvMax":15,pdLimit:23,"meters.pv":15});
});
it("distingue contexto, custo e patamar das dez vocações", () => {
  for(const level of [1,2,3,5,6,8,9,10]){
    const rank = level < 3 ? 0 : level < 6 ? 1 : level < 9 ? 2 : 3;
    for(const vocation of vocations){
      const g = {...initial,vocation,specialty:"fis"};
      const v = vocationEffect(g,level);
      expect(v.heal).toBe(vocation==="Curandeiro"?2+rank:0);
      expect(v.slots).toBe(vocation==="Talentoso"?(rank>=2?2:1):0);
      expect(v.expert).toBe(vocation==="Perito"?Math.min(12,8+2*rank):0);
      expect(v.mentor).toBe(vocation==="Mentor"?rank:0);
      expect(v.die).toBe(0);
      expect(vocationEffect(g,level,"fis","ataque").die).toBe(vocation==="Marcial"?6+rank*2:vocation==="Focado"?4+rank*2:0);
      expect(vocationEffect(g,level,"emo","examinar").die).toBe(vocation==="Observador"?4+rank*2:0);
      expect(vocationEffect(g,level,"fis","ataque").cost).toBe(["Marcial","Focado"].includes(vocation)?2+rank:0);
    }
  }
});
it("respeita proficiência externa e exige ajuda bem-sucedida para Mentor",()=>{
  expect(trainingPenalty("Históricas","Táticas",false)).toBe(true);
  expect(trainingPenalty("Históricas","Históricas",false)).toBe(false);
  expect(trainingPenalty("Táticas","",true)).toBe(false);
  expect(trainingPenalty("Simples","",false)).toBe(false);
  expect(mentorEligible({name:"Defender-se · Luta",dt:7,outcome:"Sucesso"})).toBe(false);
  expect(mentorEligible({name:"Ajudar · Luta",dt:7,outcome:"Sucesso crítico"})).toBe(true);
});

it("distribui a penalidade de arma e acumula com dano não letal",()=>{
  expect(prepare(10,8,[],0,0,undefined,1)).toEqual([8,6]);
  expect(prepare(10,8,[],0,0,undefined,0)).toEqual([10,4]);
  expect(prepare(10,8,[],0,0,undefined,2)).toEqual([6,8]);
  expect(prepare(10,8,[],0,0,1,1)).toEqual([6,4]);
});
