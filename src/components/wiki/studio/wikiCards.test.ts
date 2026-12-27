import { expect, it } from "vitest";
import { cardDetails, countSecrets, countReferences } from "./wikiCards";

const ada = { type: "npc", id: "1", name: "Ada", href: "/" } as const;
it("omite tags e capa restritas do NPC parcial e preserva o retrato", () => {
  const row = { id:"1", name:"Ada", visibilityState:"partial" as const, tags:["Clã"], coverUrl:"privada" };
  expect(cardDetails({...ada, image:"rosto"}, row, false)).toMatchObject({ image:"rosto", tags:[] });
  expect(cardDetails(ada, row, true).tags).toEqual(["Clã"]);
  expect(cardDetails(ada, {...row,visibilityState:undefined,isVisible:false}, true).state).toBe("hidden");
});
it("conta uma vez por origem, excluindo o próprio registro", () => {
  const sources = [{kind:"npc",id:"1",text:"@Ada"}, {kind:"session",id:"1",text:"@Ada e @Ada"}];
  expect(countReferences(sources,[ada]).get("npc:1")).toBe(1);
});
it("separa tipos, ignora segredos excluídos e soma o cofre", () => {
  const counts = countSecrets([{links:["npc:1","location:1"]},{links:["npc:1"],deleted:true}],["npc:1"]);
  expect([...counts]).toEqual([["npc:1",2],["location:1",1]]);
});

it("soma a nota antiga e cada bloco do mesmo verbete", () => {
  expect(countSecrets([], ["npc:1","npc:1","npc:1"]).get("npc:1")).toBe(3);
});
