import { expect, it } from "vitest";
import { readOrdemDossier } from "../../ordemDossierData";
import { prepareTravessia } from "./travessia";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";

const agent = {
  name: " Ana ", classe: "Especialista", origem: "Investigador", trilha: "Técnico", patente: "Recruta",
  nex: 0, level: 14, stage: 1, pd: true, ammo: false, affinity: "",
  attributes: [2, 0, 4, 2, 1], skills: { Crime: 15, Tecnologia: 10 }, perito: ["Crime","Tecnologia"],
  limits: { PV: 56, PD: 88 }, powers: [{ nome: "Inventário Organizado", descricao: "Carga" }],
  rituals: ["Terceiro Olho"], items: [{ name:"Corda", spaces:1, quantity:2, prestigeCategory:"I", notes:"" }],
};
const catalog = buildOrdemOfficialItems();
it("reabre o agente com nível separado, poderes, PD, graus, ritual e equipamento", () => {
  const {name,initialSystemData: data} = prepareTravessia(agent,catalog);
  expect(name).toBe("Ana");
  expect(data.attributes.for).toBe(0);
  expect(data.ordemDossiers.arquivo).toMatchObject({experienceLevel:14,perito:agent.perito});
  expect(data.rituals[0]).toMatchObject({name:"Terceiro Olho",element:"Conhecimento"});
  expect(data.ordemInventory[0].quantity).toBe(2);
  expect(data.abilities[0].name).toBe("Inventário Organizado");
  const sheet=readOrdemDossier({name, personalNotes:"",systemData:data},"arquivo");
  expect(sheet.meters).toMatchObject({nex:0,pv:56,pd:88,determination:true});
  expect(sheet.values.Crime).toBe(15);
});
it("preserva reservas zeradas, não inventa nível ou duplica rituais",()=>{
  const data=prepareTravessia({...agent,level:null,nex:70,pd:false,limits:{PV:40,SAN:0,PE:0},rituals:["Terceiro Olho","Terceiro Olho"]},catalog).initialSystemData;
  expect(data.ordemDossiers.arquivo.experienceLevel).toBeUndefined();
  expect(data.rituals).toHaveLength(1);
  expect([data.sanMax,data.peMax]).toEqual([0,0]);
});
it.each([{name:" "},{level:21},{skills:{Crime:12}},{photo:"https://outro.site/imagem"}])("recusa dados inválidos %o",patch=>{
  expect(()=>prepareTravessia({...agent,...patch},catalog)).toThrow();
});
it("não reaplica Casca Grossa, Sangue de Ferro ou Potencial Aprimorado ao abrir a ficha",()=>{
  const data=prepareTravessia({...agent,classe:"Combatente",trilha:"Tropa de Choque",level:null,nex:50,pd:false,
    powers:[{nome:"Casca Grossa"},{nome:"Sangue de Ferro"},{nome:"Potencial Aprimorado"}],
    limits:{PV:100,PE:40,SAN:30}},catalog).initialSystemData;
  const sheet=readOrdemDossier({name:"Ana",personalNotes:"",systemData:data},"arquivo");
  expect([sheet.meters.pv,sheet.meters.pvMax,sheet.peLimit]).toEqual([100,100,40]);
});
it("resolve cada elemento da arma e não envia campos indefinidos ao Firestore",()=>{
  const elements=["Conhecimento","Morte","Energia","Sangue"];
  const data=prepareTravessia({...agent,rituals:elements.map(e=>"Amaldiçoar Arma ("+e+")")},catalog).initialSystemData;
  expect(data.rituals.map(r=>r.element)).toEqual(elements);
  expect(data).toStrictEqual(JSON.parse(JSON.stringify(data)));
});
