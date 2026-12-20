import { describe, expect, it } from "vitest";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";
import { CompendiumItemSchema, cloneItemAsHomebrew } from "./schema";
import { getOfficialCompendiumItems } from "./officialCatalog";
import {
  convertArmoredDamage,
  forgeItem,
  gearKind,
  gearStats,
  gearTemplates,
} from "./arsenal";
import {
  fromArtifactRow,
  fromGearRow,
  inventoryRows,
  toArtifactRow,
  toGearRow,
} from "./sheetGear";
import { resolveWeaponDamage } from "./weapons";

describe("arsenal", () => {
  it.each(["vtm_v5", "vtm_v20", "assimilacao"] as const)(
    "mantém descrições legíveis em todo o catálogo oficial de %s",
    (system) => {
      const items = getOfficialCompendiumItems(system);
      expect(items.length).toBeGreaterThan(0);
      const missing = items.filter(({ descricao }) => !descricao?.trim() || /undefined|sem descrição/i.test(descricao));
      expect(missing.map(item => item.nome)).toEqual([]);
    },
  );

  it("usa o perfil da própria edição e preserva a procedência da maleta", () => {
    const v5 = getOfficialCompendiumItems("vtm_v5");
    const v20 = getOfficialCompendiumItems("vtm_v20");
    const assim = getOfficialCompendiumItems("assimilacao");
    expect(v5.find(i => i.nome === "Arma improvisada")?.descricao).toContain("+0");
    expect(v5.find(i => i.nome === "Adaga de prata")).toMatchObject({
      livro_fonte: "Chronicle Hub · Maleta de equipamento", pagina: "",
    });
    expect(v20.find(i => i.nome === "Machado" && i.arma)?.descricao).toContain("Força + 3");
    expect(v20.find(i => i.nome === "Roupa reforçada" && i.equipamento)?.descricao).toContain("sem penalidade");
    expect(assim.find(i => i.nome === "Machado" && i.arma)?.descricao).toContain("Escassez 2");
    expect(assim.find(i => i.nome === "Arco" && i.arma)?.descricao).not.toContain("Escassez");
  });

  it.each(CAMPAIGN_SYSTEMS)("reabre os equipamentos de $id", ({ id }) => {
    const official = getOfficialCompendiumItems(id).filter(gearKind);
    expect(new Set(official.map((i) => i.id)).size).toBe(official.length);
    for (const source of [...official, ...gearTemplates(id)]) {
      const copy = cloneItemAsHomebrew(CompendiumItemSchema.parse(source));
      const row = toGearRow(copy, id === "beyonders" ? 7 : "u");
      const reopened = fromGearRow(id, row);
      expect(reopened.arma).toEqual(copy.arma);
      expect(gearStats(reopened)).toEqual(gearStats(copy));
    }
  });
  it("separa os machados de cada livro e a característica exclusiva do artefato", () => {
    const assim = getOfficialCompendiumItems("assimilacao");
    expect(assim.find(i => i.nome === "Machado")).toMatchObject({
      categoria: "Arma", icone: "Axe", pagina: "90", tags: ["Pacote Combatente", "Pacote Sobrevivente"],
    });
    expect(assim.find(i => i.nome === "Machado de Guerra")).toMatchObject({
      categoria: "Arma", pagina: "96", equipamento: { campos: { Escassez: "1", Características: "Letal" } },
    });
    const axe = getOfficialCompendiumItems("vtm_v5").find(i => i.nome === "Machado de bombeiro")!;
    expect(axe.rolagem).toMatchObject({ atributo: "Força", pericia: "Armas Brancas" });
    expect(resolveWeaponDamage(axe, 2, 0, false).total).toBe(5);
  });
  it("conta os símbolos nos dados de dano de Assimilação", () => {
    const grenade = getOfficialCompendiumItems("assimilacao").find(i => i.nome === "Granada")!;
    const result = resolveWeaponDamage(grenade, 0, 0, false, () => 0.45);
    expect(result.summary).toContain("4d10");
    expect(result.total).toBe(8);
  });
  it("cobre as tabelas de armas do V20 e conserva o alcance em metros", () => {
    const weapons = getOfficialCompendiumItems("vtm_v20").filter(i => i.arma && i.livro_fonte === "V20 · Livro Básico");
    expect(weapons.filter(i => i.pagina === "280")).toHaveLength(6);
    expect(weapons.filter(i => i.pagina === "281")).toHaveLength(11);
    expect(weapons.find(i => i.nome === "Cassetete de couro")).toMatchObject({
      arma: { danoBase: 1, somaForca: true, tipoDano: "Contundente" },
      equipamento: { campos: { Ocultabilidade: "B" } },
    });
    expect(weapons.find(i => i.nome === "Rifle")).toMatchObject({ alcance: "200 m" });
  });
  it("preserva os perfis publicados de Beyonders e aplica as perícias de combate", () => {
    const weapons = getOfficialCompendiumItems("beyonders").filter(i => i.arma && i.livro_fonte === "Beyonders 0.982S · Arsenal");
    expect(weapons).toHaveLength(68);
    expect(weapons.every(i => i.pagina && i.equipamento?.campos.Crítico)).toBe(true);
    expect(weapons.find(i => i.nome === "Lança Longa")).toMatchObject({
      arma: { formula: "1d10" }, rolagem: { atributo: "Força", pericia: "Armas Brancas" },
    });
    expect(weapons.find(i => i.nome === "Katana (Tachi)")?.rolagem.atributo).toBe("Destreza");
    expect(weapons.find(i => i.nome === "Sinalizador")?.rolagem.multiplicadorCritico).toBe(1);
  });
  it("aplica modificações e maldições sobre a base uma única vez", () => {
    const item = forgeItem("ordem_paranormal", "Arma");
    item.nome = "Teste";
    item.arma!.formula = "2d6";
    item.equipamento = {
      campos: { Categoria: "0", Espaços: "2" },
      modificacoes: ["Cruel", "Perigosa"],
      maldicoes: ["Morte"],
    };
    expect(gearStats(item)).toMatchObject({
      tier: 4,
      formula: "2d6+2",
      threshold: 18,
      spaces: 2,
    });
    expect(resolveWeaponDamage(item, 0, 0, true, () => 0).total).toBe(6);
    const row = toGearRow(item, "a");
    expect(row.prestigeCategory).toBe("IV");
    expect(gearStats(fromGearRow("ordem_paranormal", row))).toEqual(
      gearStats(item),
    );
  });
  it("usa o perfil do importador para a pistola do livro básico", () => {
    const item = getOfficialCompendiumItems("ordem_paranormal").find((i) =>
      i.id.endsWith("zglxWj3eblCZ8Oxy"),
    );
    expect(item).toMatchObject({
      arma: { formula: "1d12", tipoDano: "Balístico" },
      rolagem: { margemCritico: 18, atributo: "AGI", pericia: "Pontaria" },
      equipamento: { campos: { Categoria: "I", Espaços: "1" } },
    });
  });
  it("aplica o custo da primeira maldição e dobra a ameaça antes das modificações", () => {
    const item = forgeItem("ordem_paranormal", "Arma");
    item.rolagem.margemCritico = 19;
    item.equipamento = {
      campos: { "Munição equipada": "Dum dum" },
      modificacoes: ["Perigosa"],
      maldicoes: ["Predadora", "Lancinante"],
    };
    expect(gearStats(item)).toMatchObject({
      tier: 4,
      threshold: 15,
      multiplier: 3,
      formula: "1d6+1d8",
    });
    expect(resolveWeaponDamage(item, 0, 0, true, () => 0).total).toBe(6);
  });
  it("limita a conversão V5 ao dano recebido e ao valor da proteção", () => {
    expect(convertArmoredDamage(3, 4)).toEqual({
      superficial: 3,
      aggravated: 0,
    });
    expect(convertArmoredDamage(5, 2)).toEqual({
      superficial: 2,
      aggravated: 3,
    });
  });
  it("preserva itens legados e campos de terceiros ao editar", () => {
    const legacy = {
      id: "instrumento",
      name: "Instrumento",
      notes: "Notas antigas",
      quantity: 2,
      custom: true,
    };
    const [row] = inventoryRows("ordem_paranormal", (path) =>
      path === "inventory" ? [legacy] : [],
    );
    const edited = fromGearRow("ordem_paranormal", row);
    edited.nome = "Instrumento reparado";
    expect(toGearRow(edited, row.id, row)).toMatchObject({
      ...legacy,
      name: edited.nome,
      prestigeCategory: "0",
      spaces: 1,
    });
    expect(
      inventoryRows("beyonders", (path) =>
        path === "agent.inventory" ? [legacy] : undefined,
      ),
    ).toEqual([legacy]);
  });
  it("reabre um artefato antigo com grau zero e preserva o selo", () => {
    const old = {
      id: 12,
      name: "Espelho",
      grau: 0,
      maldicao: "Um reflexo",
      ritualSelamento: "Veludo",
      selado: false,
    };
    const item = fromArtifactRow(old);
    expect(item.equipamento?.campos).toMatchObject({
      Grau: "0",
      "Preço vivo": old.maldicao,
    });
    expect(toArtifactRow(item, 12, old)).toMatchObject(old);
  });
});
