import { it, expect } from "vitest";
import { initialEtmos, normalizeEtmos, rest, limits } from "./etmos";
import {
  earn,
  divine,
  receiveHit,
  nextDay,
  study,
  stages,
  soothe,
  petLimit,
  petAttribute,
  pact,
  contextual,
  defaults,
} from "./etmosModules";
import {
  receivedItem,
  consumeParticles,
  recipes,
  draftItem,
  session,
  preparation,
  complete,
  activateItem,
} from "./etmosItems";
const d = { ...initialEtmos(), practice: ["Artesão", "Artesão"], specialty: "Alquimista" };
const item = draftItem(d, "a", "Folha", "Cura Menor", "Anivi", 2, true, 10, [2, 2, 2]);
it("PP substitui a faixa anterior, até o exemplo da p. 176", () => {
  expect(item.base).toBe(8);
  expect([1, 2, 5, 7, 8, 9, 30].map((sessions) => preparation({ ...item, sessions }))).toEqual([
    -7, -4, 8, 10, 10, 11, 14,
  ]);
  expect(complete({ ...item, sessions: 0, target: 1 })).toBe(false);
  expect(() => draftItem(d, "b", "x", "y", "z", 3, false, 15, [1, 1, 1])).toThrow();
  expect(recipes).toHaveLength(49);
});
it("24 h preservam o trabalho, 25 reiniciam e sessão extra custa 2", () => {
  const n = { ...item, sessions: 4 };
  expect(session(d, n, 24, false).items[0].sessions).toBe(5);
  expect(session(d, n, 25, false).items[0].sessions).toBe(1);
  expect(session(d, n, 3, true).stress).toBe(2);
});
it("cura limitada por alvo, recarga só após descanso completo", () => {
  const x = { ...item, sessions: 7 };
  const a = activateItem({ ...d, wounds: 4, items: [x] }, x, 0);
  const b = activateItem(a, a.items[0], 0);
  expect(b.items[0].charges).toBe(8);
  expect(() => activateItem(b, b.items[0], 0)).toThrow();
  expect(rest(b, false, false, true).healing).toBe(2);
  expect(rest(b, true, false, true).healing).toBe(0);
  expect(normalizeEtmos({ ...b, items: [null, {}, ...b.items] })).toEqual(b);
});
it("estudo exige evidências diferentes e inscreve a palavra", () => {
  let a = { ...d, studying: "Ig Fogo" };
  expect(() => study(a, stages[2][0])).toThrow();
  for (const [i, n] of [1, 3, 2].entries()) for (const step of stages[i].slice(0, n)) a = study(a, step);
  expect(a.traits).toEqual(["Ig Fogo"]);
  expect(a.studying).toBe("");
});
const pet = pact({ ...d, stress: 4 }, "Pena", 3, [
  "Robustez",
  "Familiar totêmico",
  "Presença calmante",
  "Treinado · Corpo",
  "Treinado · Corpo",
]);
it("aptidões, recuperação e morte do familiar", () => {
  expect(petLimit(pet)).toBe(4);
  expect(petAttribute(pet, "Corpo")).toBe(5);
  expect(soothe(pet).stress).toBe(1);
  expect(() => soothe(soothe(pet))).toThrow();
  expect(soothe(nextDay(soothe(pet))).stress).toBe(0);
  expect(() => soothe({ ...pet, petDamage: 4 })).toThrow();
});
it("trivial dispensa rank, passagem pelo pacto não, estudo triplica", () => {
  const rule = (grade: number, learning = false) =>
    contextual(
      pet,
      grade,
      { ...defaults, place: "Familiar", channel: true },
      learning,
      false,
      false,
      false,
    );
  expect(rule(0).cost).toBe(1);
  expect(rule(1, true).cost).toBe(12);
  expect(
    contextual(d, 1, { ...defaults, place: "Totem", rank: 4 }, false, false, false, false).cost,
  ).toBe(5);
  expect(
    contextual(d, 1, { ...defaults, place: "Sem proteção" }, false, false, false, false).allowed,
  ).toBe(false);
});
it("exames, Dedicado e refeição incidem uma vez", () => {
  const a = { ...d, theory: ["Dedicado"], exam: "Gabarito", meal: "Ferimentos", wounds: 4 };
  expect(earn(earn(a)).effort).toBe(4);
  expect(earn({ ...a, exam: "Reprovado" }).effort).toBe(0);
  expect(limits(a).wounds).toBe(6);
  expect(rest(a, true, false, true)).toMatchObject({ wounds: 1, meal: "" });
});
it("proteção e redução respeitam a origem do dano e o descanso", () => {
  const mantle = receivedItem("m", "Manto", "Proteção Ígnea", false, "");
  const a = activateItem({ ...d, practice: ["Aperfeiçoamento corporal"], items: [mantle] }, mantle, 0);
  expect(receiveHit(a, 2, false, true, true)).toEqual(a);
  const b = receiveHit(a, 4, false, true, true);
  expect(b).toMatchObject({ braced: 1, wounds: 1 });
  expect(() => receiveHit(b, 2, false, false, true)).toThrow();
  expect(rest(b, true, false, true).braced).toBe(0);
});
it("adivinhação é por sessão e não por dia", () => {
  const a = divine({ ...d, practice: ["Rituais de adivinhação"] });
  expect(a.stress).toBe(4);
  expect(() => divine(nextDay(a))).toThrow();
});
it("uma partícula temporária é consumida uma única vez", () => {
  const card = receivedItem("c", "Selo", "Partícula Acrescida", true, "Ig Fogo");
  const a = consumeParticles({ ...d, items: [card] }, ["Ig Fogo", "Ig Fogo"]);
  expect(a.items[0].charges).toBe(0);
  expect(() => consumeParticles(a, ["Ig Fogo"])).toThrow();
});
it("refluxo e apoio não tornam o custo negativo", () => {
  const ring = receivedItem("r", "Aro", "Refluxo Arcano", false, "");
  const a = activateItem({ ...d, theory: ["Técnicas de apoio"], items: [ring] }, ring, 0);
  const magic = (grade: number) =>
    contextual(a, grade, { ...defaults, support: true }, false, false, false, false);
  expect([magic(0).cost, magic(1).cost, magic(2).cost]).toEqual([0, 0, 0]);
});
