import { expect, it } from "vitest";
import { filterClues } from "./investigationClues";

const clues = [
  { title: "Gravação", isVisible: false, era: "Investigação · Galpão" },
  { title: "Gravação 2", isVisible: true, era: "Investigação · Estação" },
];
it("combina busca sem acentos, cena e visibilidade sem modificar as pistas", () => {
  expect(filterClues(clues, "", "ocultas", " gravacao ")).toEqual([clues[0]]);
  expect(filterClues(clues, "Galpão", "reveladas", "")).toEqual([]);
  expect(filterClues(clues, "", "reveladas", "2")).toEqual([clues[1]]);
  expect(filterClues(clues, "", "todas", "")).toHaveLength(2);
});
