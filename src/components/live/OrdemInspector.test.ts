import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { createDefaultOrdemData } from "@/lib/systems/ordem";
import { OrdemInspector, skillRequest } from "./OrdemInspector";

vi.mock("@/components/providers/CampaignProvider", () => ({
  useCampaign: () => ({ campaign: {id:"a"}, member: {uid:"gm"} }),
}));
const char = {id:"a1", name:"Lia"};
const data = createDefaultOrdemData();
function panel(tab:string) {
  return renderToStaticMarkup(createElement(OrdemInspector, {char, data, tab}));
}
it("usa o agente selecionado, atributos e perícias, inclusive zero", () => {
  data.attributes.pre = 0;
  data.skills.Vontade = 10;
  expect(skillRequest(char,data,"Vontade")).toMatchObject({
    characterId:"a1", characterName:"Lia", attributeKey:"pre", ordemAttr:0, ordemBonus:10, skillKey:"Vontade",
  });
  expect(panel("Perícias")).toContain("Pontaria");
  expect(panel("Combate")).toContain("Ocultismo");
});
it("distingue habilidades de rituais e usa PD para um sobrevivente sem saldo", () => {
  data.optionalRules = { determinationPoints:true };
  data.pdCurrent = 0;
  data.classe = "Sobrevivente";
  data.rituals = [{id:"a",name:"Eco",description:"Som",element:"Morte",circle:1,costPe:1,execution:"Padrão",range:"Curto"}];
  data.abilities = [{id:"b",name:"Pesquisa",description:"Ler um documento",costPe:"0"}];
  expect(panel("Rituais")).toContain("Saldo insuficiente");
  expect(panel("Rituais")).toContain("1 PD");
  expect(panel("Poderes")).toContain("Ler um documento");
  expect(panel("Poderes")).not.toContain("Eco");
});
