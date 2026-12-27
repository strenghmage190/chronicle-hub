import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { InitiativeTracker } from "./InitiativeTracker";

vi.mock("@/components/ui/ToastProvider", () => ({useToast: () => ({})}));
vi.mock("./useInitiative", () => ({
  useInitiative: () => ({
    saving: true,
    scene: {
      round: 2, active: true, turnIndex: 1, sceneName: "Arquivo",
      entries: ["Lia", "Rui"].map(name => ({
        id: name, name, initiative: 10, conditions: [], kind: "pc", notes: "",
      })),
    },
  }),
}));

it("mantém o ator no empate, identifica a virada e bloqueia avanço durante a gravação", () => {
  const html = renderToStaticMarkup(createElement(InitiativeTracker, {
    campaignId: "a", characters: [], npcs: [], system: "ordem_paranormal", isStoryteller: true,
  }));
  expect(html).toContain("Abrir turno de Rui");
  expect(html).toContain("Rodada 3 · Lia");
  expect(html).toMatch(/<button[^>]*disabled[^>]*>Próximo turno/);
  expect(html).toContain("Reação livre");
});
