import { expect, it } from "vitest";
import {
  initialEtmos,
  quotas,
  exchange,
  composedRule,
  tradeQuotas,
  advance,
  limits,
  rest,
} from "./etmos";
import { sampleEtmos, expertDamage, skills, skillBonus, trainingErrors } from "./etmosLexicon";
import { pair } from "./etmosScene";
import { receiveHit, nextDay } from "./etmosModules";
import { exam, recordSegment, recoveryDT, reactTo, mark, opposition, originAction } from "./etmosSchool";
const d = { ...initialEtmos(), ...sampleEtmos };
it("Proezas permite trocar uma função e um par, não todas as palavras", () => {
  expect(
    tradeQuotas({ ...d, actions: [], rudiments: ["Vigor", "Técnica", "Improviso", "Instinto"] }, true),
  ).toBe(false);
  expect(
    tradeQuotas(
      {
        ...d,
        actions: d.actions.slice(1),
        traits: d.traits.slice(1),
        objects: d.objects.slice(1),
        rudiments: ["Vigor", "Técnica", "Improviso", "Instinto"],
      },
      true,
    ),
  ).toBe(true);
});
it("separa afinidade elemental e especialidade acadêmica dos bônus de habilidade", () => {
  const a = { ...d, origins: ["Afinidade natural", "Voo"], world: "Fantástico", extras: ["Fogo"] };
  expect(skills(a)).not.toContain("Fogo");
  expect(receiveHit(a, 3, false, true, false, "Fogo").wounds).toBe(2);
  expect(receiveHit(a, 1, false, true, false, "Fogo").wounds).toBe(1);
  expect(receiveHit(a, 3, false, false, false, "Água").wounds).toBe(3);
  expect(
    skillBonus(
      { ...d, origins: ["Aluno modelo"], extras: ["História"], theory: ["História"] },
      "História",
    ),
  ).toBe(4);
  expect(
    trainingErrors({
      ...d,
      origins: ["Piloto", "Atleta"],
      practice: ["Direção e montaria", "Direção e montaria"],
    }),
  ).not.toEqual([]);
});
it("respeita prova, gabarito, limites independentes e recuperação do exemplo da p. 87", () => {
  const a = { ...d, Físico: 25, Mental: 15, Emocional: 20 };
  expect(recoveryDT(a)).toBe(14);
  const b = { ...a, classes: 5, studyBonus: 5 };
  expect(exam(b, 6, false).exam).toBe("Gabarito");
  expect(exam(b, 3, true).recovered).toBe(false);
  const passed = exam({ ...b, bonuses: ["Atributo"] }, 4, true);
  expect(advance(passed).level).toBe(2);
  expect(quotas(advance(passed))).toMatchObject({ practice: 2, objects: 3, points: 7 });
  expect(() => advance(a)).toThrow();
  expect(exam({ ...b, classes: 8, studyBonus: 9 }, 5, false).exam).toBe("Aprovado");
});
it("segmentos e marcos não duplicam", () => {
  const a = recordSegment(recordSegment(d, "Aula"), "Aula");
  expect(a.classes).toBe(1);
  expect(() => recordSegment(a, "Aula")).toThrow();
  expect(recordSegment(nextDay(a), "Aula").classes).toBe(1);
  const b = mark(d, "Mental", "Resolver o enigma");
  expect(() => mark(b, "Mental", " resolver  o enigma ")).toThrow();
});
it("a graduação preserva o nome do totem e concede ranks 4 e 2", () => {
  const a = { ...d, Físico: 25, Mental: 25, Emocional: 25, totem: "Jade" };
  expect(advance({ ...a, level: 3 })).toMatchObject({ totem: "Jade", rank: 4 });
  expect(advance({ ...a, level: 5 }).rank).toBe(2);
});
it("controla a segunda reação, Reflexos Mágicos e diferença de grau", () => {
  const a = reactTo(d, "Magia", 1);
  expect(() => reactTo(a, "Magia", 1)).toThrow();
  expect(reactTo({ ...a, theory: ["Agilidade mental"] }, "Magia", 1).stress).toBe(3);
  expect(() => reactTo(d, "Ataque", 2)).toThrow();
  expect(reactTo({ ...d, practice: ["Reflexos mágicos"] }, "Ataque", 2).reactions).toBe(1);
  expect(opposition(2, 0)).toEqual([2, 0]);
  expect(opposition(1, 4)).toEqual([0, 3]);
});
it("Artista recupera Estresse uma vez por dia por espectador", () => {
  const artist = { ...d, practice: ["Artista"] };
  const b = pair(artist, { ...d, stress: 4 }, "Apresentação").target;
  expect(b.stress).toBe(1);
  expect(() => pair(artist, b, "Apresentação")).toThrow();
  expect(pair(artist, nextDay(b), "Apresentação").target.stress).toBe(0);
});
it("custos de origem e retorno do Meio humano", () => {
  const a = { ...d, origins: ["Meio humano", "Metamorfo"] };
  expect(originAction(a, "Metamorfo").stress).toBe(2);
  expect(originAction(a, "Meio humano")).toMatchObject({
    stress: limits(a).stress,
    wounds: limits(a).wounds,
  });
});
it("o bônus temporário da refeição não antecipa o despertar", () => {
  const a = { ...d, meal: "Ferimentos", wounds: 10 };
  expect(rest(a, true, true, true)).toMatchObject({ wounds: 5, stress: 3 });
});
it("mantém as trocas por rudimentos após o fim do ano", () => {
  const a = {
    ...d,
    Físico: 25,
    Mental: 25,
    Emocional: 25,
    bonuses: ["Habilidades", "Partículas", "Atributo"],
  };
  const b = exchange(exchange(a, "Partículas"), "Habilidades");
  expect(quotas(b)).toMatchObject({ practice: 2, objects: 3, rudiments: 4 });
  expect(quotas(advance(b))).toEqual(quotas(b));
  expect(quotas({ ...d, level: 5 })).toMatchObject({ actions: 4, objects: 6, traits: 7 });
});
it("valida separadamente os graus de uma proeza composta", () => {
  const a = { ...d, Corpo: 4, Mente: 1, practice: ["Proezas práticas"] };
  expect(composedRule(a, 1, false, 3, true)).toMatchObject({ allowed: true, cost: 5 });
  expect(composedRule(a, 3, false, 1, true).allowed).toBe(false);
  expect(composedRule({ ...a, Corpo: 1, Mente: 4 }, 3, true, 1, false).allowed).toBe(true);
});
it("retirar o bônus da refeição ainda deixa o orador inconsciente acima de seis", () => {
  expect(rest({ ...d, meal: "Ferimentos", wounds: 12 }, true, true, true)).toMatchObject({
    wounds: 7,
    stress: 0,
  });
});
it("Expert à distância não tem o limite de corpo a corpo nem altera acerto", () => {
  const a = { ...d, origins: [], practice: Array(3).fill("Expert à distância") };
  expect(trainingErrors(a)).toEqual([]);
  expect(expertDamage(a, "Armas de longo alcance")).toBe(3);
  expect(skillBonus(a, "Armas de longo alcance")).toBe(0);
  expect(trainingErrors({ ...a, practice: Array(3).fill("Expert corpo a corpo") })).not.toEqual([]);
});
