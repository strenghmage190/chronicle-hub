import { describe, expect, it } from "vitest";
import {
  normalizeMarkdownSource,
  parseInlineMarkdown,
  parseMarkdownBlocks,
  stripMarkdown,
} from "./markdown";

describe("markdown parser", () => {
  it("normaliza itens de lista colapsados em uma linha nos JSONs do compêndio", () => {
    const raw =
      "- **Parada de Dados:** Junta-se **1 Instinto** (em `d6`). *(p. 29)* - **d10:** 5 Pressão";
    const normalized = normalizeMarkdownSource(raw);
    expect(normalized).toBe(
      "- **Parada de Dados:** Junta-se **1 Instinto** (em `d6`). *(p. 29)*\n- **d10:** 5 Pressão"
    );
  });

  it("interpreta negrito, itálico, código inline e links", () => {
    const nodes = parseInlineMarkdown(
      "**Negrito**, *itálico*, `d10` e [livro](https://example.com)"
    );
    expect(nodes).toEqual([
      { type: "strong", children: [{ type: "text", content: "Negrito" }] },
      { type: "text", content: ", " },
      { type: "em", children: [{ type: "text", content: "itálico" }] },
      { type: "text", content: ", " },
      { type: "code", content: "d10" },
      { type: "text", content: " e " },
      { type: "link", label: "livro", href: "https://example.com" },
    ]);
  });

  it("agrupa listas não ordenadas, ordenadas, títulos e parágrafos", () => {
    const blocks = parseMarkdownBlocks(
      "# Título\n\nTexto normal.\n\n- Item A\n- Item B\n\n1. Primeiro\n2. Segundo"
    );
    expect(blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "ul", "ol"]);
    expect(blocks[2]).toMatchObject({ type: "ul", items: [[{ type: "text", content: "Item A" }], [{ type: "text", content: "Item B" }]] });
  });

  it("remove sintaxe markdown para prévias curtas", () => {
    const raw =
      "- **Instintos (`d6`):** Influência. - **Conhecimentos (`d10`):** Biologia *(p. 30)*";
    expect(stripMarkdown(raw)).toBe(
      "Instintos (d6): Influência. · Conhecimentos (d10): Biologia (p. 30)"
    );
  });
});
