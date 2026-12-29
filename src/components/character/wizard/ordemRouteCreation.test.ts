import { describe, expect, it } from "vitest";
import { supportsCreationPage } from "../CharacterCreationWizard";

describe("supportsCreationPage", () => {
  it("habilita criação em página inteira para sistemas migrados", () => {
    expect(supportsCreationPage("ordem_paranormal")).toBe(true);
    expect(supportsCreationPage("vtm_v5")).toBe(true);
    expect(supportsCreationPage("vtm_v20")).toBe(true);
    expect(supportsCreationPage("beyonders")).toBe(true);
    expect(supportsCreationPage("assimilacao")).toBe(true);
    expect(supportsCreationPage("etmos")).toBe(true);
    expect(supportsCreationPage("generic")).toBe(false);
  });
});
