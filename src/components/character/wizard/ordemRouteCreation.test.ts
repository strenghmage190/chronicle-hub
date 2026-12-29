import { expect, it } from "vitest";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";
import { supportsCreationPage } from "../CharacterCreationWizard";

it.each(CAMPAIGN_SYSTEMS)("abre $name na página de criação", ({ id }) => {
  expect(supportsCreationPage(id)).toBe(true);
});
