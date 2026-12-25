import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CampaignInitiativeState, InitiativeEntry } from "@/lib/v5/types";
import { InitiativeBanner } from "./InitiativeBanner";
import { useInitiative } from "./useInitiative";

vi.mock("./useInitiative", () => ({ useInitiative: vi.fn() }));

const entries: InitiativeEntry[] = [
  { id: "guard", name: "Guarda", kind: "npc", initiative: 0, conditions: [], notes: "" },
  { id: "scout", name: "Batedora", kind: "pc", initiative: 12, conditions: ["Caída"], notes: "" },
];

const scene: CampaignInitiativeState = {
  active: true,
  sceneName: "No cais",
  round: 1,
  turnIndex: 0,
  entries,
};

function renderBanner(nextScene?: CampaignInitiativeState) {
  vi.mocked(useInitiative).mockReturnValue({
    scene: nextScene,
    saving: false,
    save: vi.fn(),
  });
  return renderToStaticMarkup(createElement(InitiativeBanner, { campaignId: "campanha-local" }));
}

describe("Faixa de iniciativa do jogador", () => {
  it("omite cenas ainda não publicadas ou vazias", () => {
    expect(renderBanner()).toBe("");
    expect(renderBanner({ ...scene, active: false })).toBe("");
    expect(renderBanner({ ...scene, entries: [] })).toBe("");
  });

  it("exibe o turno atual e a próxima rodada com os dados da cena publicada", () => {
    const html = renderBanner(scene);

    expect(html).toContain("No cais");
    expect(html).toContain("Em turno · <strong");
    expect(html).toContain("Rodada 2 · Batedora");
    expect(html).toContain('aria-current="step"');
    expect(html).toContain(">0</span>");
    expect(html).toContain("(Caída)");
    expect(html).not.toContain("Preparar cena");
    expect(useInitiative).toHaveBeenCalledWith("campanha-local");
  });
});
