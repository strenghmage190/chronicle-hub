import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { InitiativeBadge } from "./InitiativeBadge";

function badge(systemData: Record<string, unknown>) {
  const character = { name: "Ana", systemData } as CharacterData;
  return renderToStaticMarkup(createElement(InitiativeBadge, {
    character, campaignId: "test", system: "ordem_paranormal", className: "fixture",
  }));
}

it("preserva zeros e usa os medidores da edição da ficha", () => {
  expect(badge({pvCurrent: 0, sanCurrent: 0, peCurrent: 0})).toMatch(/PV 0\/\d+ · SAN 0\/\d+ · PE 0/);
  const ordemDossiers = {
    vigilia: { meters: { pv: 0, pvMax: 14, pd: 0 }, pdLimit: 7 },
    legado: { meters: { pv: 10, pvMax: 16, pe: 0, san: 2, sanMax: 9, determination: false } },
  };
  expect(badge({ ordemEdition: "vigilia", ordemDossiers })).toContain("PV 0/14 · PD 0/7");
  expect(badge({ ordemEdition: "legado", ordemDossiers })).toContain("PV 10/16 · SAN 2/9 · PE 0");
  expect(badge({ optionalRules: { determinationPoints: true }, pdCurrent: 0, pdMax: 10 })).toContain("PD 0/10");
});
