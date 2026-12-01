import { describe, expect, it } from "vitest";
import {
  CompendiumItemSchema,
  HomebrewPackageSchema,
  SYSTEM_PRESETS,
  cloneItemAsHomebrew,
  createEmptyHomebrewItem,
} from "./schema";

describe("Unified Compendium & Homebrew Schema", () => {
  it("creates valid empty homebrew items for every supported system", () => {
    const systems = ["vtm_v5", "vtm_v20", "ordem_paranormal", "generic"] as const;
    for (const sys of systems) {
      const item = createEmptyHomebrewItem(sys);
      item.nome = `Teste ${sys}`;
      const parsed = CompendiumItemSchema.safeParse(item);
      expect(parsed.success).toBe(true);
      expect(SYSTEM_PRESETS[sys].categories.length).toBeGreaterThan(0);
    }
  });

  it("clones an official item into an editable homebrew preserving mechanics", () => {
    const official = CompendiumItemSchema.parse({
      id: "espada-amaldicoada",
      nome: "Espada Amaldiçoada",
      sistema: "ordem_paranormal",
      origem: "oficial",
      categoria: "Arma",
      descricao: "Lâmina de Sangue.",
      rolagem: {
        exigeTeste: true,
        modoRolagem: "ordem_d20",
        atributo: "FOR",
        pericia: "Luta",
        bonusFixo: 2,
        formulaDados: "1d20+2",
        margemCritico: 19,
        multiplicadorCritico: 2,
      },
      instanciasDanoCura: [
        {
          id: "d1",
          tipoInstancia: "dano",
          formula: "1d8+FOR",
          tipoDano: "Corte",
          ignoraResistencia: false,
          multiplicaCritico: true,
          escalonamento: "",
        },
      ],
    });

    const cloned = cloneItemAsHomebrew(official);
    expect(cloned.origem).toBe("homebrew");
    expect(cloned.clonedFromId).toBe("espada-amaldicoada");
    expect(cloned.nome).toBe("Espada Amaldiçoada (Homebrew)");
    expect(cloned.instanciasDanoCura).toHaveLength(1);
    expect(cloned.id).not.toBe(official.id);

    const pkg = HomebrewPackageSchema.safeParse({
      format: "chronicle-hub-homebrew",
      version: 1,
      exportedAt: new Date().toISOString(),
      items: [cloned],
    });
    expect(pkg.success).toBe(true);
  });

  it("rejects invalid dice formula inside damage instances", () => {
    const bad = createEmptyHomebrewItem("ordem_paranormal");
    bad.nome = "Ritual Quebrado";
    bad.instanciasDanoCura.push({
      id: "bad1",
      tipoInstancia: "dano",
      formula: "2d8++XYZ",
      tipoDano: "Sangue",
      ignoraResistencia: false,
      multiplicaCritico: true,
      escalonamento: "",
    });
    const parsed = CompendiumItemSchema.safeParse(bad);
    expect(parsed.success).toBe(false);
  });
});
