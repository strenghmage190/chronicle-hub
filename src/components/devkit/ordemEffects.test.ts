import { expect, it } from "vitest";
import { checkEffect, drawEffect, nextScene } from "./ordemEffects";

it("separa a dificuldade de lesão e trauma e trata os extremos da Vigília", () => {
  expect(checkEffect("vigilia", "injuries", 2, [6, 5]).dt).toBe(13);
  expect(checkEffect("vigilia", "traumas", 0, [4, 3]).draw).toBe(false);
  expect(checkEffect("vigilia", "injuries", 4, [6, 6]).recover).toBe(true);
  expect(checkEffect("vigilia", "injuries", 0, [1, 1]).effect?.name).toBe("Morte súbita");
  expect(checkEffect("vigilia", "injuries", 0, [4, 3]).effect?.name).toMatch(/Moribundo/);
});

it("aplica patamar à tabela, preserva lacerações e não duplica traumas", () => {
  const cut = drawEffect("vigilia", "injuries", 9, 1, [])!;
  expect(drawEffect("vigilia", "injuries", 10, 0, [cut])).toEqual(cut);
  const fear = drawEffect("vigilia", "traumas", 8, 0, [])!;
  expect(drawEffect("vigilia", "traumas", 7, 0, [fear])).toBeNull();
  expect(drawEffect("vigilia", "traumas", 19, 3, [])?.pd).toBe(1);
  const bruise = drawEffect("vigilia", "injuries", 19, 0, [])!;
  expect(nextScene([bruise, cut, fear])).toEqual([cut, fear]);
});

it("usa Vigor DT 10 no livro básico e separa o d6 do d20 mental", () => {
  expect(checkEffect("arquivo", "injuries", 2, [3, 10]).draw).toBe(false);
  expect(checkEffect("legado", "injuries", 0, [3, 12], true).draw).toBe(true);
  expect(drawEffect("arquivo", "injuries", 6, 0, [])?.instant).toBe(true);
  expect(drawEffect("legado", "traumas", 20, 0, [])?.name).toBeTruthy();
});
