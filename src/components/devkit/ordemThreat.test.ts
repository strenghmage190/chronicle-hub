import { expect, it } from "vitest";
import { fighter } from "./ordemEncounter";
import { profile, suggestion, wound, rollAction } from "./ordemThreat";

it("mantém a ameaça simples e lê presença sem sobrescrever notas ou zeros", () => {
  const old = { ...fighter("test","Ameaça"), hp: 0, agility: 0, presence: "Vontade DT 15 · 1d6 mental", notes: "sal", enigma: false };
  expect(profile(old)).toMatchObject({ dt: "15", mental: "1d6", actions: [] });
  expect(old).not.toHaveProperty("profile");
  expect(wound(17)).toBe(8);
  expect(wound(42)).toBe(21);
  expect(suggestion(100)).toMatchObject({ hp: 180, defense: 22 });
});

it("mantém o melhor d20, soma dano e rejeita expressões inválidas", () => {
  const dice = [0, .5, .1];
  expect(rollAction("3d20 + 10", true, () => dice.shift()!)).toMatchObject({ total: 21, rolls: [1,11,3] });
  expect(rollAction("2d8+6 Energia", false, () => 0)).toMatchObject({ total: 8 });
  expect(rollAction("2d8+6 Energia", true)).toBeNull();
  expect(rollAction("200d8", false)).toBeNull();
  expect(rollAction("2d8+FOR", false)).toBeNull();
});

it("mantém as faces do dano misto e separa o tipo de dano da fórmula", () => {
  expect(rollAction("1d6+2d8+3 Energia", false, () => 0)).toMatchObject({
    formula: "1d6+2d8+3", faces: [6,8,8], rolls:[1,1,1], total:6
  });
});
