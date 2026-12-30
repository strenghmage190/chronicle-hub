import {expect,it} from "vitest";
import {fearEffect,woundEffect} from "./ordemHorror";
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
