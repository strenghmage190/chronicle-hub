import { expect, it } from "vitest";
import { readPressure, changePressure, initialPressure, saveNote, stealthResults, chaseResult } from "./ordemShield";

it("mantém Membrana e urgência independentes nos extremos", () => {
  const start = initialPressure(false);
  const broken = changePressure(start, { membrane: 4 });
  expect(broken).toEqual({ ...start, membrane: 4 });
  const full = changePressure(broken, { current: 15 });
  expect(full.current).toBe(4);
  expect(changePressure(full, { current: -1 })).toEqual({ ...broken, current: 0 });
  expect(start.membrane).toBe(0);
});

it("reduzir o limite não transborda nem avança a cena", () => {
  const start = initialPressure(true);
  const short = changePressure(start, { limit: 1 });
  expect(short).toEqual({ membrane: 4, limit: 2, current: 2 });
  expect(changePressure(short, { limit: 10 })).toEqual({ ...short, limit: 8 });
});

it("guarda o rascunho uma vez e preserva o próximo ao editar uma nota", () => {
  const note = { id: "1", title: "", text: "  Porta aberta  ", pinned: false };
  const stored = saveNote({ scratch: "Porta aberta", pages: [] }, note);
  expect(stored.scratch).toBe("");
  expect(stored.pages[0].text).toBe("Porta aberta");
  const edited = saveNote({ ...stored, scratch: "Novo" }, { ...note, title: "Entrada", pinned: true });
  expect(edited.scratch).toBe("Novo");
  expect(edited.pages).toHaveLength(1);
  expect(edited.pages[0].pinned).toBe(true);
  expect(saveNote(edited, { ...note, text: " " })).toBe(edited);
});

it("lê campanhas antigas e preserva urgência zero no manual", () => {
  expect(readPressure()).toEqual(initialPressure(false));
  expect(readPressure({ value: 2 })).toEqual({ membrane: 2, current: 1, limit: 4 });
  expect(readPressure({ value: 4, current: 0, limit: 8 })).toEqual({ membrane: 4, current: 0, limit: 8 });
});

it("aplica a visibilidade coletiva só a quem tem marcadores no fim da rodada",()=>{
  expect(stealthResults([0,2,3],true)).toEqual(["Oculto","Visto","Visto"]);
  expect(stealthResults([0,2,3],false)).toEqual(["Oculto","Oculto","Visto"]);
  expect(stealthResults([2,2],true)).toEqual(["Oculto","Oculto"]);
});
it("resolve perseguição por agente com a meta da cena",()=>{
  expect([chaseResult(3,2),chaseResult(2,3),chaseResult(2,2)]).toEqual(["Sucesso","Falha","Em curso"]);
  expect([chaseResult(3,1,5),chaseResult(1,2,5),chaseResult(5,1,5)]).toEqual(["Em curso","Em curso","Sucesso"]);
});
