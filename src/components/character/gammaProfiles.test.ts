import { expect, it } from "vitest";
import { advance, initial } from "./gamma";
import { analyze, analysisCost, impulseAfter, readiness, eligibleDie, actionsLeft } from "./gammaProfiles";

it("Análise consome uma ação e respeita a ação extra e o teto de quatro",()=>{
  const first={...initial,...analyze(initial)};
  expect(first.analysis).toBe(2);
  expect(actionsLeft(first)).toBe(0);
  expect(analyze(first)).toBeNull();
  const extra={...first,extraAction:true};
  const next={...extra,...analyze(extra)};
  expect(next.analysis).toBe(4);
  expect(actionsLeft(next)).toBe(0);
  expect(analyze(advance(next,"rodada"))).toBeNull();
  expect(advance(next,"cena")).toMatchObject({actionsUsed:0,extraAction:false,analysis:0});
  expect(analyze({...initial,analysis:3})).toMatchObject({analysis:4});
});
it("cobra cada passo após rolar, sem ultrapassar o dado nem o saldo",()=>{
  expect(analysisCost([3,6],[1,8],[4,8],4)).toBe(4);
  expect(analysisCost([3,6],[1,8],[4,8],3)).toBeNull();
  expect(analysisCost([1,6],[0,7],[4,8],2)).toBeNull();
  expect(analysisCost([3],[5],[4],2)).toBeNull();
  expect(analysisCost([4],[4],[4],0)).toBe(0);
});
it("Ímpeto considera o resultado final, o perfil e a relevância",()=>{
  for(const outcome of ["Falha","Falha crítica"]){
    expect(impulseAfter(2,"Executor",outcome,true)).toBe(3);
    expect(impulseAfter(3,"Executor",outcome,true)).toBe(3);
    expect(impulseAfter(0,"Executor",outcome,false)).toBe(0);
    expect(impulseAfter(1,"Analista",outcome,true)).toBe(1);
  }
  expect(impulseAfter(0,"Executor","Sucesso",true)).toBe(0);
});
it("Prontidão exige face elegível e paga 2 PD uma vez por rodada, primeiro temporários",()=>{
  const g={...initial,tempPD:1};
  expect(eligibleDie([1,1],0)).toBe(-1);
  expect(eligibleDie([1,3],0)).toBe(1);
  expect(readiness(g,1,1)).toBeNull();
  expect(readiness(g,0,3)).toBeNull();
  expect(readiness(g,1,3)).toEqual({pd:0,tempPD:0,readyUsed:true});
  expect(readiness({...g,readyUsed:true},2,3)).toBeNull();
  expect(readiness(advance({...g,readyUsed:true},"rodada"),2,3)?.pd).toBe(1);
});
