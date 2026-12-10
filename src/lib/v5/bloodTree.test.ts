import { expect, it } from "vitest";
import { acquireBloodNode, bloodPurchase } from "./bloodTree";
import { createDefaultCharacterPayload } from "./rules";

const character = {
  ...createDefaultCharacterPayload({ campaignId:"c", userId:"u", name:"Eva", playerName:"Ana" }),
  id:"eva", xpCurrent:40, clan:"Ventrue",
  disciplines:[{ id:"d", name:"Dominação", level:3, powers:[] }],
};
const directive = { id:"directive", name:"Diretiva Submersa", discipline:"Dominação", level:3,
  description:"", ritual:false, prerequisite:"Hipnotismo" };

it("confere o pré-requisito também na aquisição", () => {
  expect(() => acquireBloodNode(character,directive)).toThrow(/Hipnotismo/);
  const hypnotism = {id:"hyp",name:"Hipnotismo",level:2,cost:"",dicePool:"",description:""};
  const trained = {...character, disciplines:[{...character.disciplines[0],powers:[hypnotism]}]};
  const updated = acquireBloodNode(trained,directive);
  expect(updated.disciplines[0].powers.at(-1)?.name).toBe(directive.name);
  expect(bloodPurchase({...trained,...updated},directive).reason).toBe("Já aprendido");
});

it("reconhece um poder de ficha antiga pelo nome alternativo", () => {
  const discipline = {...character.disciplines[0],powers:[{id:"legacy",name:"Nome anterior",level:1,cost:"",dicePool:"",description:""}]};
  expect(bloodPurchase({...character,disciplines:[discipline]},{...directive,aliases:["Nome anterior"]}).reason).toBe("Já aprendido");
});
