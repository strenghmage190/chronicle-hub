import { expect, it } from "vitest";
import { eventGuide } from "./assimilacaoEvents";
it("cobre as 52 cartas e distingue as três faixas de ameaças", () => {
  for (const suit of "♥♦♠♣")
    for (const rank of "A 2 3 4 5 6 7 8 9 10 J Q K".split(" ")) expect(eventGuide(rank + suit)).toBeTruthy();
  expect([0, 1, 2, 3, 4].map((n) => eventGuide("J♦", n).match(/\d+/)?.[0])).toEqual([
    "6",
    "6",
    "9",
    "12",
    "12",
  ]);
});
