import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { OrdemAcervo } from "./OrdemAcervoPanel";

it.each(["arquivo", "vigilia", "legado"] as const)("mantém a lista e oferece a Forja só a quem edita o inventário de %s", edition => {
  const render = (canEdit: boolean, section: "inventory" | "grimoire") =>
    renderToStaticMarkup(createElement(OrdemAcervo, {
      edition, section, canEdit, unit: "PE", owned: ["Eco"], remaining: 0,
      campaignId: "local", add() {}, children: "Eco",
    }));
  const bag = render(true, "inventory");
  expect(bag).toMatch(/Compêndio.*Homebrew.*Forja.*Criar.*Eco/);
  expect(bag.match(/aria-haspopup="dialog"/g)).toHaveLength(4);
  expect(bag).not.toContain("<dialog");
  expect(render(true, "grimoire")).not.toContain("Forja");
  const viewer = render(false, "inventory");
  expect(viewer).toContain("Compêndio");
  expect(viewer).not.toMatch(/Criar|Forja/);
});
