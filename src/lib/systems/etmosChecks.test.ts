import { expect, it } from "vitest";
import { baseBonus, fatigueInfo, specialResult } from "./etmosChecks";
import { effects } from "@/components/character/etmos/effects";
import { initialEtmos, limits } from "@/lib/systems/etmos";
import { vocabulary } from "@/lib/systems/etmosLexicon";
const d = {
  ...initialEtmos(),
  Corpo: 3,
  Mente: 2,
  Alma: 1,
  theory: ["Computação", "Computação", "Dedicado"],
  practice: ["Pronto para ação"],
  classes: 3,
  studyBonus: 2,
};
it("separa o bônus de habilidade do atributo e dos testes especiais", () => {
  expect(
    [
      "Computação",
      "Dedicado",
      "Sem treino",
      "Mente",
      "Conjuração",
      "Iniciativa",
      "Prova",
      "Evento aleatório",
    ].map((k) => baseBonus(d, k)),
  ).toEqual([4, 0, 0, 2, 1, 6, 5, 0]);
});
it("cobre cada efeito do catálogo sem teste próprio", () => {
  for (const k of [...vocabulary.practice, ...vocabulary.theory]) {
    if (["Comunicação de intenção", "Rituais de adivinhação"].includes(k)) continue;
    if (!baseBonus({ ...d, practice: [k], theory: [] }, k)) expect(effects[k], k).toBeTruthy();
  }
});
it("aplica o limite inclusivo de fadiga e distingue duplas de uma dificuldade", () => {
  for (const proezas of [true, false]) {
    const max = limits(d, proezas).stress;
    expect([0, 5, 6, 8, 9].map((n) => fatigueInfo({ ...d, stress: max + n }, proezas).limit)).toEqual([
      null,
      null,
      7,
      7,
      6,
    ]);
  }
  expect(specialResult("Fadiga", [4, 3], 7)).toBe("Passou");
  expect(specialResult("Fadiga", [4, 3], 6)).toBe("Excedeu");
  expect(specialResult("Evento aleatório", [1, 1], 6)).toBe("Dupla");
  expect(specialResult("Evento aleatório", [5, 6], 6)).toBe("Sem dupla");
});
