import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { SlashCommandMenu, SLASH_COMMANDS } from "./SlashCommandMenu";
import { filterCommands } from "./wikiEditor";

test("catálogo traz os atalhos com ou sem acentos e nenhum segredo em texto público", () => {
  for (const command of [
    "pista",
    "rumor",
    "evento",
    "personagem",
    "local",
    "facção",
    "citação",
    "galeria",
    "checklist",
    "revelação",
    "sessão",
    "segredo",
  ]) {
    expect(
      filterCommands(SLASH_COMMANDS, "/" + command, "", [])[0]
        ?.command.normalize("NFD")
        .replace(/\p{M}/gu, ""),
    ).toBe("/" + command.normalize("NFD").replace(/\p{M}/gu, ""));
  }
  expect(SLASH_COMMANDS.find((item) => item.id === "segredo")?.snippet()).toBe(
    "",
  );
});
test("menu oferece o cofre somente com destino privado habilitado", () => {
  function menu(secret: boolean) {
    return renderToStaticMarkup(
      createElement(SlashCommandMenu, {
        query: "/segredo",
        onSelect: () => {},
        onClose: () => {},
        recent: [],
        references: [],
        canOpenSecret: secret,
        canOpenGallery: true,
      }),
    );
  }
  expect(menu(false)).not.toContain("Cofre do Mestre");
  expect(menu(true)).toContain("Cofre do Mestre");
});

test("sessões e eventos só resolvem referências do leitor", async () => {
  const { MentionText } = await import("../MentionText");
  const token = "[[sessao:42]]";
  const render = (available: boolean) =>
    renderToStaticMarkup(
      createElement(MentionText, {
        text: token + "\n[[evento:3]]",
        targets: [],
        references: available
          ? [
              {
                type: "sessao",
                token,
                label: "Sessão disponível",
                href: "/c/mesa/diary?selected=42",
              },
            ]
          : [],
      }),
    );
  expect(render(true)).toContain("/c/mesa/diary?selected=42");
  expect(render(false)).not.toContain("42");
  expect(render(false)).not.toContain("evento:3");
  expect(render(false)).toContain("Referência indisponível");
});
