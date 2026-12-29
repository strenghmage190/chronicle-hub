import { expect, it } from "vitest";
import { cluePreview, filterClues, saveClue, type Clue } from "./ordemClues";

const clue: Clue = { id: 1, kind: "recorte", title: "Gravação", scene: "Estação", text: "Três vozes", secret: "A quarta é sua", revealed: true };

it("cria pistas ocultas com identificação estável", () => {
  const next = saveClue([clue], { ...clue, id: 0, title: "  Trem  " });
  expect(next[0]).toMatchObject({ id: 2, title: "Trem", revealed: false });
  expect(next[1]).toEqual(clue);
});

it("isola a anotação do mestre e exige nova revelação ao mudar material público", () => {
  expect(cluePreview(clue)).toEqual({ kind: "recorte", title: "Gravação", text: "Três vozes" });
  expect(saveClue([clue], { ...clue, secret: "Nova" })[0].revealed).toBe(true);
  expect(saveClue([clue], { ...clue, text: "Nova" })[0].revealed).toBe(false);
  expect(clue.revealed).toBe(true);
});

it("combina cena, visibilidade e busca sem acentos", () => {
  const rows = [clue, { ...clue, id: 2, revealed: false }];
  expect(filterClues(rows, "gravacao", "Estação", "reveladas")).toEqual([clue]);
  expect(filterClues(rows, "vozes", "Rua", "ocultas")).toEqual([]);
});

it("busca pelo objeto material sem indexar a nota privada", () => {
  const rows = [{ ...clue, object: "Medalhão" }];
  expect(filterClues(rows, "medalhao", "", "")).toEqual(rows);
  expect(filterClues(rows, "quarta", "", "")).toEqual([]);
});
