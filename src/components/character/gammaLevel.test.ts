import { expect, it } from "vitest";
import { initial } from "./gamma";
import { promote, trainSkill, rewards } from "./gammaLevel";
import { talentsFor } from "./gammaVocations";

it("aplica os marcos da página 110 sem restaurar recursos nem duplicar treino antigo",()=>{
 const g={...initial,nature:"Física",vocation:"Robusto"};
 const m={level:2,pv:0,pd:1};
 expect(promote(g,m,{fis:8,emo:6})?.fields).toEqual({"meters.level":3,"meters.rank":1,"meters.pvMax":26,pdLimit:12});
 expect(promote(g,m,{})?.patch.trainingPoints).toBe(6);
 expect(promote(g,{...m,level:6},{})?.patch.trainingPoints).toBe(0);
 expect(promote(g,{...m,level:10},{})).toBeNull();
 expect(rewards(10)).toEqual({powers:3,specializations:3});
 expect(rewards(5)).toEqual({powers:2,specializations:1});
});
it("limita treino ao patamar e protege a especialidade do Perito",()=>{
 const g={...initial,trainingPoints:1};
 expect(trainSkill(g,3,"Luta",6)).toEqual({trainingPoints:0,die:8});
 expect(trainSkill(g,3,"Luta",8)).toBeNull();
 expect(trainSkill(initial,9,"Luta",6)).toBeNull();
 expect(trainSkill({...g,vocation:"Perito",specialty:"Luta"},6,"Luta",6)).toBeNull();
});
it("reconhece bônus explícitos, respeita desativação e ignora texto condicional",()=>{
 const g={...initial,vocation:"Talentoso",talent1:"A",talent2:"B",levelPowers:["C","A"]};
 const powers=["+d6 em testes","Se atacar, +2","+1 passo no treino"].map((text,i)=>({name:"ABC"[i],text,kind:"Poder geral"}));
 expect(talentsFor(g,6,powers).map(t=>t.effect)).toEqual(["d6","","Treino"]);
 expect(talentsFor({...g,talentEffects:{A:""}},1,powers)[0].effect).toBe("");
});

it("não duplica o treino ao corrigir nível e voltar ao mesmo patamar",()=>{
 const g={...initial,trainingPoints:3,trainingTier:2};
 expect(promote(g,{level:5,pv:1,pd:2},{})?.patch.trainingPoints).toBe(3);
 expect(promote(initial,{level:1,pv:1,pd:2},{},9)?.patch.trainingPoints).toBe(18);
});
