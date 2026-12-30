import { expect, it } from "vitest";
import { readLayout, panelWidth } from "./ordemLayout";

it("lê layouts antigos, ignora dados estranhos e preserva o painel fechado", () => {
  expect(readLayout("null")).toEqual(readLayout("quebrado"));
  expect(readLayout('{"panel":false,"dark":"false","compact":true,"notes":"privado"}'))
    .toEqual({panel:false,dark:false,compact:true,focus:false,left:false,width:340,order:["Equipe","Pistas","Manual"]});
});

it("limita a largura e conserva preferências válidas", () => {
  expect([0,330,500,NaN].map(panelWidth)).toEqual([300,330,480,340]);
  expect(readLayout('{"width":410,"left":true}')).toMatchObject({width:410,left:true,panel:true});
});

it("só restaura ordens completas sem repetir uma ferramenta", () => {
  const initial = readLayout(null).order;
  expect(readLayout('{"order":["Pistas","Pistas","Equipe"]}').order).toEqual(initial);
  expect(readLayout('{"order":["Pistas","Manual","Equipe"]}').order).toEqual(["Pistas","Manual","Equipe"]);
});

it("abre o Arquivo em Medo sem trocar o papel escolhido nem as outras edições",()=>{
  expect(readLayout(null,true).dark).toBe(true);
  expect(readLayout('{"dark":false}',true).dark).toBe(false);
  expect(readLayout(null).dark).toBe(false);
});
