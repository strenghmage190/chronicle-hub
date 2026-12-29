import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";
import { normalizeV20Data } from "@/lib/systems/v20";
import type { CharacterData } from "@/lib/v5/types";
import { V20MiniSheet } from "./mini-sheets/V20MiniSheet";
import { V20Desk } from "./V20Desk";
import { SystemRulesShield } from "./SystemRulesShield";

const char: CharacterData = {
  ...createDefaultCharacterPayload({ campaignId: "c", userId: "u", name: "Lia", playerName: "Lia" }),
  id: "lia", system: "vtm_v20", generation: 8, systemData: { bloodPoolCurrent: 0 },
};

it("oferece os dois testes de virtude e sete ferimentos sem permitir gastar sangue zerado", () => {
  const html = renderToStaticMarkup(createElement(V20MiniSheet, {
    char, campaignId: "c", v20: normalizeV20Data(char.systemData, char.generation),
    healthKind: "bashing", onSetHealthKind() {}, onAdjustV20() {}, onAdjustV20Health() {},
    onCycleV20Health() {}, onAdjustXp() {}, onWhisper() {}, onSecret() {},
  }));
  expect(html).toContain("Teste de Frenesi");
  expect(html).toContain("Teste de Rötschreck");
  expect(html.match(/aria-label="Alternar dano em/g)).toHaveLength(7);
  expect(html).toMatch(/disabled="" aria-label="Gastar 1 Sangue"/);
});

it("ordena por geração, preserva zero e aceita ficha antiga sem incluir outro sistema", () => {
  const characters: CharacterData[] = [
    { ...char, id: "antiga", name: "Luna", system: undefined, generation: 13, systemData: undefined },
    { ...char, id: "v5", name: "Rui", system: "vtm_v5" },
    char,
  ];
  const html = renderToStaticMarkup(createElement(V20Desk, { characters }));
  expect(html).toMatch(/#v20-lia.*0\/15.*3 por turno.*#v20-antiga.*10\/10.*1 por turno/);
  expect(html).not.toContain("Rui");
  expect(characters[0].id).toBe("antiga");
});

it("consulta todas as gerações, inclusive os extremos, além de dificuldades e penalidades", () => {
  const html = renderToStaticMarkup(createElement(SystemRulesShield, {
    campaignId: "c", system: "vtm_v20", expanded: true,
  }));
  expect(html).toContain("4ª</th><td>50</td><td>10</td>");
  expect(html).toContain("15ª</th><td>10</td><td>1</td>");
  expect(html).toContain("Dificuldades (d10)");
  expect(html).toContain("Incapacitado");
});
