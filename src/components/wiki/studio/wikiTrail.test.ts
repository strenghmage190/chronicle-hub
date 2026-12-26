import { expect, it } from "vitest";
import { visit, readTrail, shiftTool } from "./wikiTrail";
it("preserva o caminho ao voltar e troca a sequência ao mudar de ramo", () => {
  const trail = visit(
    visit(visit(readTrail(null), "npc:a"), "npc:b"),
    "location:c",
  );
  const back = { ...trail, index: 1 };
  expect(visit(back, "npc:b")).toEqual(back);
  expect(visit(back, "npc:d")).toEqual({
    ids: ["npc:a", "npc:b", "npc:d"],
    index: 2,
  });
  expect(readTrail({ index: 100, ids: ["npc:a"] })).toEqual({
    index: -1,
    ids: [],
  });
});
it("reordena sem duplicar botões e respeita os limites", () => {
  expect(shiftTool(["a", "b"], 1, -1)).toEqual(["b", "a"]);
  expect(shiftTool(["a", "b"], 0, -1)).toEqual(["a", "b"]);
});
