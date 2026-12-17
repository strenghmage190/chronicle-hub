import { describe, expect, it } from "vitest";
import { HUB_SYSTEM_SKIN_META, resolveHubSystemSkin } from "./hubSkin";

describe("resolveHubSystemSkin", () => {
  it("mapeia todos os sistemas oficiais e aliases conhecidos", () => {
    expect(resolveHubSystemSkin("vtm_v5")).toBe("vampiro");
    expect(resolveHubSystemSkin("vtm_v20")).toBe("vampiro-v20");
    expect(resolveHubSystemSkin("ordem_paranormal")).toBe("ordem");
    expect(resolveHubSystemSkin("assimilacao")).toBe("assimilacao");
    expect(resolveHubSystemSkin("beyonders")).toBe("beyonders");
    expect(resolveHubSystemSkin("etmos")).toBe("etmos");
    expect(resolveHubSystemSkin("tokyo_ghoul")).toBe("tokyo-ghoul");
    expect(resolveHubSystemSkin("tokyo-ghoul")).toBe("tokyo-ghoul");
    expect(resolveHubSystemSkin("generic")).toBe("livre");
  });

  it("retorna 'livre' para valores nulos, vazios ou desconhecidos", () => {
    expect(resolveHubSystemSkin(null)).toBe("livre");
    expect(resolveHubSystemSkin(undefined)).toBe("livre");
    expect(resolveHubSystemSkin("")).toBe("livre");
    expect(resolveHubSystemSkin("sistema_inexistente")).toBe("livre");
  });

  it("possui metadados definidos para todas as peles", () => {
    for (const key of Object.keys(HUB_SYSTEM_SKIN_META) as Array<keyof typeof HUB_SYSTEM_SKIN_META>) {
      expect(HUB_SYSTEM_SKIN_META[key].label.length).toBeGreaterThan(0);
      expect(HUB_SYSTEM_SKIN_META[key].tagline.length).toBeGreaterThan(0);
    }
  });
});
