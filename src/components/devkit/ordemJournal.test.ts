import { expect, it } from "vitest";
import { journalPreview, sampleJournal } from "./ordemJournal";

it("mostra só o destaque escolhido e nunca outro texto por acidente", () => {
  const journal = sampleJournal("arquivo");
  expect(journalPreview(journal)).toBe("Não atender às 03h17");
  expect(journalPreview({ ...journal, pin: null })).toBe("");
  expect(journalPreview({ ...journal, pages: journal.pages.slice(0, 3) })).toBe("");
});

it("preserva as três páginas pessoais no exemplo vazio e separa as edições", () => {
  const empty = sampleJournal("vigilia", true);
  expect(empty.pages.map(p => p.kind)).toEqual(["História", "Aparência", "Personalidade"]);
  expect(journalPreview(empty)).toBe("");
  expect(sampleJournal("vigilia").pages[0].text).not.toBe(sampleJournal("legado").pages[0].text);
});
