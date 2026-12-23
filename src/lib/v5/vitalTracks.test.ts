import { expect, it } from "vitest";
import { damageTrack, humanityTrack } from "./vitalTracks";

it("ordena cruz, risco e espaço livre sem descontar dano duas vezes", () => {
  expect(damageTrack(4, 2, 1)).toEqual({
    boxes: ["aggravated", "superficial", "superficial", "empty"],
    safeMax: 4, remaining: 1, impaired: false, aggravated: 1, superficial: 2,
  });
  expect(damageTrack(5, 3, 2)).toMatchObject({ remaining: 0, impaired: true });
});

it("preserva as dez posições e a sobreposição em fichas antigas", () => {
  const { boxes, degenerating } = humanityTrack(7, 4, false);
  expect(boxes).toHaveLength(10);
  expect(boxes.filter(box => box.isCollision).map(box => box.position)).toEqual([7]);
  expect(degenerating).toBe(true);
  expect(humanityTrack(7, 3, true).degenerating).toBe(true);
  expect(humanityTrack(0, 0, false).degenerating).toBe(false);
});
