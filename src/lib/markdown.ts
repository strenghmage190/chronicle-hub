export type MarkdownInlineNode =
  | { type: "text"; content: string }
  | { type: "strong"; children: MarkdownInlineNode[] }
  | { type: "em"; children: MarkdownInlineNode[] }
  | { type: "code"; content: string }
  | { type: "link"; label: string; href: string };

export type MarkdownBlockNode =
  | { type: "heading"; level: 1 | 2 | 3; children: MarkdownInlineNode[] }
  | { type: "paragraph"; children: MarkdownInlineNode[] }
  | { type: "ul"; items: MarkdownInlineNode[][] }
  | { type: "ol"; items: MarkdownInlineNode[][] }
  | { type: "blockquote"; children: MarkdownInlineNode[] };

/**
 * Normaliza quebras de linha e separa itens de lista `- **...` que foram
 * colapsados em uma única linha nos arquivos JSON do compêndio.
 */
export function normalizeMarkdownSource(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+-[ \t]+(?=\*\*)/g, "\n- ")
    .trim();
}

const INLINE_TOKEN_RE =
  /(`[^`\n]+`|\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|__[^_\n]+__|\*(?!\s)[^*\n]+?(?<!\s)\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;

export function parseInlineMarkdown(text: string): MarkdownInlineNode[] {
  if (!text) return [];
  const nodes: MarkdownInlineNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      nodes.push({ type: "text", content: text.slice(lastIndex, index) });
    }

    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push({ type: "code", content: token.slice(1, -1) });
    } else if (token.startsWith("***") && token.endsWith("***")) {
      nodes.push({
        type: "strong",
        children: [{ type: "em", children: parseInlineMarkdown(token.slice(3, -3)) }],
      });
    } else if (
      (token.startsWith("**") && token.endsWith("**")) ||
      (token.startsWith("__") && token.endsWith("__"))
    ) {
      nodes.push({
        type: "strong",
        children: parseInlineMarkdown(token.slice(2, -2)),
      });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push({
        type: "em",
        children: parseInlineMarkdown(token.slice(1, -1)),
      });
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push({ type: "link", label: linkMatch[1], href: linkMatch[2] });
      } else {
        nodes.push({ type: "text", content: token });
      }
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: "text", content: text.slice(lastIndex) });
  }

  return nodes;
}

export function parseMarkdownBlocks(raw: string): MarkdownBlockNode[] {
  const normalized = normalizeMarkdownSource(raw);
  if (!normalized) return [];

  const lines = normalized.split("\n");
  const blocks: MarkdownBlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3,
        children: parseInlineMarkdown(headingMatch[2]),
      });
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({
        type: "blockquote",
        children: parseInlineMarkdown(quoteLines.join(" ")),
      });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, "")));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (
        !current ||
        /^(#{1,3})\s+/.test(current) ||
        current.startsWith("> ") ||
        /^[-*]\s+/.test(current) ||
        /^\d+\.\s+/.test(current)
      ) {
        break;
      }
      paraLines.push(current);
      i += 1;
    }
    blocks.push({
      type: "paragraph",
      children: parseInlineMarkdown(paraLines.join(" ")),
    });
  }

  return blocks;
}

/**
 * Remove sintaxe Markdown para prévias curtas em cards (ex: line-clamp-2).
 */
export function stripMarkdown(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\r\n?/g, " ")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+-\s+(?=\*\*)/g, " · ")
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, "$1")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/__([^_\n]+)__/g, "$1")
    .replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
