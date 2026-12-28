import { createDefaultCharacterPayload } from "@/lib/v5/rules";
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

vi.mock("@/components/providers/CampaignProvider", () => ({
  useCampaign: () => ({ campaign: { id: "a" }, member: { uid: "gm" } }),
}));

it("abre a minificha antiga do agente no turno e restringe o inspetor ao mestre", () => {
  const agent = {
    ...createDefaultCharacterPayload({ campaignId: "a", userId: "u", name: "Rui", playerName: "Rui" }),
    id: "rui", system: "ordem_paranormal" as const,
    systemData: { peCurrent: 0, defense: 12, skills: { Reflexos: 5 } },
  };
  const render = (isStoryteller: boolean) => renderToStaticMarkup(createElement(InitiativeTracker, {
    campaignId: "a", characters: [agent], system: "ordem_paranormal", isStoryteller,
  }));
  const html = render(true);
  for (const label of ["Ficha de combate", "Perícias", "Rituais", "Poderes", "Armas da ficha",
    "Esquiva · DEF 17", "Exige treino em Fortitude", "PE 0"]) expect(html).toContain(label);
  expect(html).toMatch(/<button[^>]*title="Ordenar por iniciativa"[^>]*><svg/);
  expect(html).toMatch(/<button[^>]*aria-label="Ocultar faixa de turno"[^>]*><svg/);
  expect(render(false)).toBe("");
});
