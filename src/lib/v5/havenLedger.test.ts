import { expect,it } from "vitest";
import { setHavenPurchase } from "./domainPurchases";
import { havenBenefits, havenPeople, havenResidentPlaces,readResidents } from "./havenLedger";
import { setHavenPlacement } from "./havenRooms";

it("separa vigilância, defesa e efetivo dos guardas e aplica os bônus fixos uma vez",()=>{
  let rows=setHavenPurchase([],"Refúgio",2);
  for(const [key,dots] of [["Guardas",2],["Sistema de segurança",1],["Luxo",1],["Posto médico",2]] as const)
    rows=setHavenPurchase(rows,key,dots);
  const effects=Object.fromEntries(havenBenefits(2,rows));
  expect(effects.Vigilância).toContain("+2");
  expect(effects["Defesa de invasão"]).toContain("+1");
  expect(effects.Guarnição).toContain("8 guardas");
  expect(effects["Recepção social"]).toContain("+2");
  expect(effects["Posto médico"]).toContain("+2");
  expect(havenPeople(rows).map(r=>r.name)).toEqual(["Refúgio · Guardas"]);
});
it("oferece a cela construída como posto e aceita fichas antigas sem ocupação",()=>{
  let rows=setHavenPurchase(setHavenPurchase([],"Refúgio",2),"Cela",1);
  rows=setHavenPlacement(rows,"galpao","Cela","Anexo norte",true);
  expect(havenResidentPlaces("galpao",rows)).toContain("haven:Cela");
  expect(havenResidentPlaces("sobrado",rows)).not.toContain("haven:Cela");
  expect(readResidents(undefined)).toEqual({});
  expect(readResidents({galpao:{a:"haven:Cela",b:7}})).toEqual({galpao:{a:"haven:Cela"}});
});
