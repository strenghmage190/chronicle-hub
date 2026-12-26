import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { MentionText } from "../MentionText";
import { parseEditorialBlocks } from "@/lib/wiki/wikiBlocks";
import { mentionDraft } from "@/lib/wiki/mentions";
import {
  readGrid,
  writeGrid,
  readingStats,
  searchText,
  wrapText,
  paragraphChanges,
} from "@/lib/wiki/narrative";

test("lê carta, documento, diário e revelação sem tratar HTML como marcação", () => {
  const text = ["carta", "documento", "diario", "abrir"]
    .map((id) => ":::" + id + " Rua\n<script>alert(1)</script>\n:::")
    .join("\n");
  const html = renderToStaticMarkup(
    createElement(MentionText, {
      text: "## Pistas\n" + text + "\n- [x] Ler",
      targets: [],
      readingTools: true,
    }),
  );
  for (const label of [
    "Carta",
    "Documento",
    "Diário",
    "<details",
    "Sumário",
    "Modo livro",
    'type="checkbox"',
  ])
    expect(html).toContain(label);
  expect(html).not.toContain("<script>");
});
test("edita tabela preservando barras e separadores dentro da célula", () => {
  const rows = [
    ["Nome", "Pista"],
    ["A | B", "C\\D"],
  ];
  const raw = writeGrid(rows);
  expect(readGrid(raw.split("\n"), 0)?.rows).toEqual(rows);
  expect(
    parseEditorialBlocks("antes\n" + raw + "\ndepois").map((b) => b.kind),
  ).toEqual(["paragraph", "grid", "paragraph"]);
  expect(readGrid(["| a | b |", "sem divisória"], 0)).toBeNull();
});
test("busca literal e formatação respeitam os vínculos persistentes", () => {
  const raw = "a. @{npc:42} a.";
  const draft = mentionDraft(raw, [
    { type: "npc", id: "42", name: "Ana", href: "/ana" },
  ]);
  expect(searchText(draft, "a.")).toEqual([0, 8]);
  expect(searchText(draft, "Ana")).toEqual([]);
  expect(wrapText(raw, draft, 0, 7, "**")).toBe("**a. @{npc:42}** a.");
  expect(wrapText(raw, draft, 4, 7, "*")).toBeNull();
});
test("conta palavras e preserva parágrafos não alterados", () => {
  expect(readingStats("# Olá, mundo!\n- [x] **Feito**")).toEqual({
    words: 3,
    minutes: 1,
  });
  expect(readingStats("")).toEqual({ words: 0, minutes: 0 });
  expect(paragraphChanges("um\n\ndois", "um\n\ntrês")).toEqual([
    { index: 1, before: "dois", after: "três" },
  ]);
});

test("a marcação em volta de um vínculo preserva a prévia sem mostrar IDs", () => {
  const html = renderToStaticMarkup(
    createElement(MentionText, {
      text: "**Olá @{npc:42}**",
      targets: [{ id: "42", name: "Ana", type: "npc", href: "/ana" }],
    }),
  );
  expect(html).toContain("<strong");
  expect(html).toContain("tooltip");
  expect(html).not.toContain("**");
  expect(html).not.toContain("npc:42");
});
