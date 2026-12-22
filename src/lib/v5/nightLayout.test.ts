import { expect, it } from "vitest";
import { readLayout, moveBlock } from "./nightLayout";
it("restaura o mural e recupera blocos ausentes sem repetir", () => {
  const layout = readLayout('{"tabs":false,"order":[3,3,1,10],"folded":[0,8]}');
  expect(layout).toEqual({ order: [3, 1, 0, 2, 4, 5], folded: [0], tabs: false });
  expect(readLayout(JSON.stringify(layout))).toEqual(layout);
  expect(readLayout("!").order).toEqual([0, 1, 2, 3, 4, 5]);
  expect(moveBlock(layout.order, 0, -1)).toEqual(layout.order);
  expect(moveBlock(layout.order, 0, 1)[0]).toBe(1);
});
