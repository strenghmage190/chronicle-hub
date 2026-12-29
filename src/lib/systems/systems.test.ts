import { describe, expect, it } from "vitest";
import {
  CAMPAIGN_SYSTEMS,
  CAMPAIGN_THEMES,
  getSystemMeta,
  getThemeMeta,
  normalizeCampaignTheme,
} from "./catalog";
import { applyGenericResourceDelta, createDefaultGenericData } from "./generic";
import {
  applyOrdemResourceDelta,
  calcOrdemMaxLoad,
  changeOrdemAttribute,
  calcOrdemUsedLoad,
  createDefaultOrdemData,
} from "./ordem";
import { isCampaignStoryteller } from "./permissions";
import {
  applyV20HealthDelta,
  applyV20ResourceDelta,
  createDefaultV20Data,
  cycleV20HealthBox,
  getV20GenerationRules,
  getV20WoundPenalty,
} from "./v20";

describe("Campaign System & Theme Catalog", () => {
  it("exposes the supported campaign rule systems", () => {
    expect(CAMPAIGN_SYSTEMS.map((s) => s.id)).toEqual([
      "vtm_v5",
      "vtm_v20",
      "ordem_paranormal",
      "assimilacao",
      "beyonders",
      "etmos",
      "generic",
    ]);
    expect(getSystemMeta("assimilacao").defaultTheme).toBe("assimilacao-overgrown");
    expect(getSystemMeta("vtm_v20").invitePrefix).toBe("V20");
  });

  it("exposes all theme presets independently of rule systems", () => {
    expect(CAMPAIGN_THEMES.map((t) => t.id)).toEqual([
      "obsidian",
      "crimson-gothic",
      "emerald-codex",
      "terminal-ecdise",
      "victorian-occult",
      "dark-fantasy",
      "assimilacao-overgrown",
      "etmos-mural",
      "cyber-noir",
    ]);
  });

  it("resolves legacy V20 campaigns without changing other selections", () => {
    expect(getSystemMeta("vtm_v20").defaultTheme).toBe("emerald-codex");
    expect(normalizeCampaignTheme("emerald-codex")).toBe("emerald-codex");
    for (const theme of [undefined, "crimson-gothic", "gothic_crimson"]) {
      expect(normalizeCampaignTheme(theme, "vtm_v20")).toBe("emerald-codex");
    }
    expect(normalizeCampaignTheme("obsidian", "vtm_v20")).toBe("obsidian");
    expect(normalizeCampaignTheme("crimson-gothic", "vtm_v5")).toBe("crimson-gothic");
  });

  it("normalizes canonical themes, legacy themes, and falls back to obsidian", () => {
    expect(normalizeCampaignTheme("victorian-occult")).toBe("victorian-occult");
    expect(normalizeCampaignTheme("dark-fantasy")).toBe("dark-fantasy");
    expect(normalizeCampaignTheme("cyber-noir")).toBe("cyber-noir");
    expect(normalizeCampaignTheme("obsidian_neutral")).toBe("obsidian");
    expect(normalizeCampaignTheme("gothic_crimson")).toBe("crimson-gothic");
    expect(normalizeCampaignTheme("ecdise_terminal")).toBe("terminal-ecdise");
    expect(normalizeCampaignTheme(undefined)).toBe("obsidian");
    expect(normalizeCampaignTheme("unknown-theme")).toBe("obsidian");
  });

  it("resolves theme metadata for both canonical and legacy IDs", () => {
    expect(getThemeMeta("gothic_crimson").id).toBe("crimson-gothic");
    expect(getThemeMeta("ecdise_terminal").id).toBe("terminal-ecdise");
    expect(getThemeMeta("victorian-occult").name).toBe("Oculto Vitoriano");
  });
});

describe("Storyteller Permissions Helper", () => {
  it("grants storyteller authority from either member role or campaign.storytellerId", () => {
    expect(
      isCampaignStoryteller({ storytellerId: "gm-1" }, { role: "storyteller" }, "gm-1")
    ).toBe(true);
    expect(
      isCampaignStoryteller({ storytellerId: "gm-1" }, { role: "player" }, "gm-1")
    ).toBe(true);
    expect(
      isCampaignStoryteller({ storytellerId: "gm-1" }, { role: "player" }, "player-2")
    ).toBe(false);
  });
});

describe("Vampire V20 System Rules", () => {
  it("computes blood pool caps and per-turn limits by generation (V20 p.270)", () => {
    expect(getV20GenerationRules(13)).toEqual({
      generation: 13,
      maxTrait: 5,
      bloodPoolMax: 10,
      bloodPerTurn: 1,
    });
    expect(getV20GenerationRules(8)).toEqual({
      generation: 8,
      maxTrait: 5,
      bloodPoolMax: 15,
      bloodPerTurn: 3,
    });
    expect(getV20GenerationRules(5)).toEqual({
      generation: 5,
      maxTrait: 8,
      bloodPoolMax: 40,
      bloodPerTurn: 8,
    });
  });

  it("cycles 7-level health boxes and calculates wound penalties accurately", () => {
    let boxes = createDefaultV20Data(10).healthBoxes;
    expect(getV20WoundPenalty(boxes)).toBe(0);

    boxes = cycleV20HealthBox(boxes, 3); // Ferido Gravemente -> bashing (-2)
    expect(boxes[3]).toBe("bashing");
    expect(getV20WoundPenalty(boxes)).toBe(-2);

    boxes = cycleV20HealthBox(boxes, 3); // lethal
    expect(boxes[3]).toBe("lethal");
    boxes = cycleV20HealthBox(boxes, 3); // aggravated
    expect(boxes[3]).toBe("aggravated");
    boxes = cycleV20HealthBox(boxes, 3); // none
    expect(boxes[3]).toBe("none");

    boxes = cycleV20HealthBox(boxes, 6); // Incapacitado -> null
    expect(getV20WoundPenalty(boxes)).toBeNull();
  });

  it("clamps V20 blood pool and willpower correctly", () => {
    const base = createDefaultV20Data(9); // max blood 14, wp 5/5
    expect(applyV20ResourceDelta(base, "blood", 10).bloodPoolCurrent).toBe(14);
    expect(applyV20ResourceDelta(base, "blood", -20).bloodPoolCurrent).toBe(0);
    const reducedPerm = applyV20ResourceDelta(base, "willpowerPerm", -2);
    expect(reducedPerm.willpowerPerm).toBe(3);
    expect(reducedPerm.willpowerTemp).toBe(3);
  });
});

describe("Ordem Paranormal System Rules", () => {
  it("adjusts only the derived resource and preserves manual bonuses and spent points", () => {
    const sheet = { ...createDefaultOrdemData(), nex: 15, pvMax: 42, pvCurrent: 30,
      peMax: 20, peCurrent: 19, defense: 14 };
    const attr = sheet.attributes;
    expect(changeOrdemAttribute(sheet, "vig", attr.vig + 1)).toEqual({
      attributes: { ...attr, vig: attr.vig + 1 }, pvMax: 45,
    });
    expect(changeOrdemAttribute(sheet, "pre", attr.pre - 1)).toEqual({
      attributes: { ...attr, pre: attr.pre - 1 }, peMax: 17, peCurrent: 17, pdMax: 7, pdCurrent: 7,
    });
    expect(changeOrdemAttribute(sheet, "agi", attr.agi + 1)).toEqual({
      attributes: { ...attr, agi: attr.agi + 1 }, defense: 15,
    });
    expect(changeOrdemAttribute(sheet, "int", attr.int + 1)).toEqual({
      attributes: { ...attr, int: attr.int + 1 },
    });
    expect(changeOrdemAttribute(sheet, "vig", attr.vig)).toEqual({});
  });

  it("clamps PV, SAN, PE and NEX within valid bounds", () => {
    const base = createDefaultOrdemData(); // pvMax 16, sanMax 16, peMax 4, nex 5
    expect(applyOrdemResourceDelta(base, "pv", -20).pvCurrent).toBe(0);
    expect(applyOrdemResourceDelta(base, "pv", 10).pvCurrent).toBe(16);
    expect(applyOrdemResourceDelta(base, "san", -5).sanCurrent).toBe(11);
    expect(applyOrdemResourceDelta(base, "pe", -2).peCurrent).toBe(2);
    expect(applyOrdemResourceDelta(base, "nex", 200).nex).toBe(99);
    expect(applyOrdemResourceDelta(base, "nex", -50).nex).toBe(0);
  });

  it("computes inventory load capacity (FOR*5, min 2) and used spaces", () => {
    expect(calcOrdemMaxLoad(0)).toBe(2);
    expect(calcOrdemMaxLoad(3)).toBe(15);
    expect(calcOrdemMaxLoad(2, 18)).toBe(18);
    expect(
      calcOrdemUsedLoad([
        { id: "1", name: "Pistola", prestigeCategory: "I", spaces: 1, quantity: 1, notes: "" },
        { id: "2", name: "Munição", prestigeCategory: "0", spaces: 1, quantity: 2, notes: "" },
      ])
    ).toBe(3);
  });
});

describe("Generic Free System Rules", () => {
  it("updates only the targeted custom resource and clamps to [0, max]", () => {
    const base = createDefaultGenericData();
    const afterDamage = applyGenericResourceDelta(base, "hp", -7);
    expect(afterDamage.resources.find((r) => r.id === "hp")?.current).toBe(13);
    expect(afterDamage.resources.find((r) => r.id === "energy")?.current).toBe(15);

    const overhealed = applyGenericResourceDelta(afterDamage, "hp", 99);
    expect(overhealed.resources.find((r) => r.id === "hp")?.current).toBe(20);
  });

  it("applies and heals V20 health boxes in severity order", () => {
    let data = createDefaultV20Data(13);
    data = applyV20HealthDelta(data, "bashing", 1);
    data = applyV20HealthDelta(data, "aggravated", 1);
    expect(data.healthBoxes.slice(0, 3)).toEqual(["aggravated", "bashing", "none"]);

    data = applyV20HealthDelta(data, "bashing", -1);
    expect(data.healthBoxes.slice(0, 2)).toEqual(["aggravated", "none"]);
  });
});
