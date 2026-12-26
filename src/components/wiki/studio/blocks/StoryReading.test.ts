import { DialogueBlock } from "./DialogueBlock";
import { expect, test } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MentionText } from "../../MentionText";
import { brokenMentions, publicGallery } from "@/lib/wiki/narrative";
import {
  extractVariantsFromText,
  parseDialogueBlock,
} from "@/lib/wiki/wikiBlocks";
import { narrativeCopy } from "./NarrativePrint";

const targets = [
  { type: "npc" as const, id: "1", name: "Ana", published: true, href: "/ana" },
  {
    type: "npc" as const,
    id: "2",
    name: "Luz",
    published: false,
    href: "/luz",
  },
];
const text = `@{npc:1}
:::nota
Uma pista
:::
:::nota
Outra pista
:::
:::documento
Censura: não imprimir
:::
:::spoiler sessao=9
@{npc:2}
:::`;

test("numera notas e não indexa personagens sob spoiler", () => {
  const html = renderToStaticMarkup(
    createElement(MentionText, { text, targets, readingTools: true }),
  );
  for (const part of [
    "Personagens",
    "Notas de rodapé",
    "Uma pista",
    "Outra pista",
    "[2]",
    "Revelar trecho",
  ])
    expect(html).toContain(part);
  expect(html).not.toContain("Luz");
});
test("identifica o falante sem cortar o ID no separador", () => {
  expect(
    parseDialogueBlock("", ["[00:01] @{npc:1}: Olá"]).lines[0].speaker,
  ).toBe("@{npc:1}");
});
test("aponta vínculos quebrados na posição exibida, ignorando e-mails", () => {
  expect(brokenMentions("@{npc:1} @{npc:3} a@b.cc @Zé", targets)).toEqual([
    { start: 5, label: "[indisponível]" },
    { start: 27, label: "@Zé" },
  ]);
});
test("imprime apenas texto autorizado, mesmo se o modo privado for solicitado", () => {
  const options = {
    text: text + "\n@{npc:2}",
    targets,
    published: true,
    gm: false,
    privateCopy: false,
  };
  const copy = narrativeCopy(options);
  expect(copy).toContain("Ana");
  expect(copy).not.toMatch(/Luz|npc:|não imprimir/);
  expect(narrativeCopy({ ...options, privateCopy: true })).toBeNull();
  expect(narrativeCopy({ ...options, published: false })).toBeNull();
  expect(narrativeCopy({ ...options, gm: true, privateCopy: true })).toContain(
    "Luz",
  );
});
test("incorpora somente fotos públicas e remove metadados privados", () => {
  const image = { id: "1", caption: "Porto", url: "/porto.webp" };
  expect(
    publicGallery([
      { ...image, privateCaption: "segredo" },
      { ...image, id: "2", recipients: ["uid"] },
    ]),
  ).toEqual([image]);
});

test("mantém notas e documentos no relato alternativo durante a comparação", () => {
  const { baseText, variants } = extractVariantsFromText(
    "Principal\n:::variante Ana\n:::nota\nNota de Ana\n:::\nFinal de Ana\n:::",
  );
  expect(baseText).toBe("Principal");
  expect(variants[0].content).toContain("Final de Ana");
});
test("mostra a assinatura, o selo, a galeria e a cronologia no ponto de inserção", () => {
  const html = renderToStaticMarkup(
    createElement(MentionText, {
      text: ":::carta\nAssinatura: Eva\nSelo: E\n:::\n:::galeria\n:::\n:::cronologia\n:::",
      targets,
      gallery: "Porto",
      timeline: "Travessia",
    }),
  );
  expect(html).toContain("vvd-fx-handwritten");
  expect(html).toContain("border-double");
  expect(html).toMatch(/Eva.*Porto.*Travessia/);
});
test("mostra retrato somente quando o falante está disponível", () => {
  const html = renderToStaticMarkup(
    createElement(DialogueBlock, {
      ...parseDialogueBlock("", ["@{npc:1}: Olá", "@{npc:x}: Mais tarde"]),
      targets: [{ ...targets[0], image: "/ana.webp" }],
    }),
  );
  expect(html).toContain("/ana.webp");
  expect(html).toContain("[indisponível]");
  expect(html).not.toContain("npc:x");
});
