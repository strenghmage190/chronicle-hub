import { expect, it } from "vitest";
import { createDefaultOrdemData } from "./ordem";
import { parseOrdemRitual } from "./ordemRitualParser";
import { defenseReactions, resolveRitual, ritualBudget } from "./ordemCombat";

it("exige treinamento e usa defesa e bônus da ficha sem alterar o agente", () => {
  const o = createDefaultOrdemData();
  o.defense = 12;
  o.skills.Reflexos = 5;
  o.skills.Fortitude = 10;
  o.skills.Luta = 0;
  expect(defenseReactions(o).map(r => [r.label, r.trained])).toEqual([
    ["Esquiva · DEF 17", true], ["Bloqueio · RD 10", true], ["Contra-ataque", false],
  ]);
  expect(o.defense).toBe(12);
});

it("mantém custo zero, distingue ausência, usa PD e não gasta ao simular", () => {
  const o = createDefaultOrdemData();
  o.optionalRules = {determinationPoints:true};
  o.pdCurrent = 0;
  expect(ritualBudget(o,0)).toMatchObject({unit:"PD", remaining:0, allowed:true});
  expect(ritualBudget(o,1).allowed).toBe(false);
  expect(ritualBudget(o,undefined).allowed).toBe(false);
  expect(ritualBudget(o,-1).allowed).toBe(false);
  expect(o.pdCurrent).toBe(0);
});

it("usa a versão escolhida para Ocultismo, DT e dano", () => {
  const o = createDefaultOrdemData();
  o.skills.Ocultismo = 5;
  const ritual = {id:"r", name:"Sinal", element:"Medo" as const, circle:1, costPe:1,
    description:"", execution:"Padrão", range:"Curto", damageFormula:"1d6"};
  const version = parseOrdemRitual(ritual).versions[0];
  const result = resolveRitual(o,version,()=>0);
  expect(result.costInfo.dt).toBe(21);
  expect(result.occultRes.total).toBe(6);
  expect(result.severeFail).toBe(true);
  expect(result.dmgRes?.total).toBe(1);
});
