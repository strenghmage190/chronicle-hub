import { describe, expect, it } from "vitest";
import { parseEditorialBlocks } from "@/components/wiki/MentionText";

describe("Editorial Markdown Parser (parseEditorialBlocks)", () => {
  it("parses headings, read-aloud quotes, lists, and paragraphs cleanly", () => {
    const raw = [
      "## O Pacto de @Marcus Vane",
      "",
      "### Subtítulo da Cena",
      "",
      "> A chuva cai sobre o Elísio enquanto o relógio bate meia-noite.",
      "> Ninguém ousa quebrar o silêncio.",
      "",
      "- Falar com o Xerife",
      "- Investigar o porto",
      "",
      "Texto comum de contexto.",
    ].join("\n");

    const blocks = parseEditorialBlocks(raw);
    expect(blocks).toEqual([
      { kind: "heading", level: 2, text: "O Pacto de @Marcus Vane" },
      { kind: "heading", level: 3, text: "Subtítulo da Cena" },
      {
        kind: "quote",
        lines: [
          "A chuva cai sobre o Elísio enquanto o relógio bate meia-noite.",
          "Ninguém ousa quebrar o silêncio.",
        ],
      },
      { kind: "list", items: ["Falar com o Xerife", "Investigar o porto"] },
      { kind: "paragraph", lines: ["Texto comum de contexto."] },
    ]);
  });

  it("handles empty or whitespace-only input", () => {
    expect(parseEditorialBlocks("")).toEqual([]);
    expect(parseEditorialBlocks("   \n  ")).toEqual([]);
  });
});
