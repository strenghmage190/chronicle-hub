import { describe, expect, it } from "vitest";
import { getOfficialCompendiumItems } from "./officialCatalog";
import { filterCompendiumItems, mergeCompendiumItems } from "./merge";
import { ordemElement } from "./ordemElement";
import { cloneItemAsHomebrew } from "./schema";

describe("Unified Official + Homebrew Catalog", () => {
  it("loads official items for vtm_v5, vtm_v20, ordem_paranormal, assimilacao, and generic", () => {
    const v5 = getOfficialCompendiumItems("vtm_v5");
    const v20 = getOfficialCompendiumItems("vtm_v20");
    const ordem = getOfficialCompendiumItems("ordem_paranormal");
    const assim = getOfficialCompendiumItems("assimilacao");
    const gen = getOfficialCompendiumItems("generic");

    expect(v5.length).toBeGreaterThan(200);
    expect(v20.length).toBeGreaterThan(15);
    expect(ordem.length).toBeGreaterThan(50);
    expect(assim.length).toBeGreaterThan(5);
    expect(Array.isArray(gen)).toBe(true);
    expect(v5.every((i) => i.origem === "oficial")).toBe(true);
  });

  it("merges and filters Oficial vs Homebrew without mutating official items", () => {
    const official = getOfficialCompendiumItems("vtm_v5").slice(0, 5);
    const cloned = cloneItemAsHomebrew(official[0]);
    const merged = mergeCompendiumItems(official, [cloned]);

    expect(filterCompendiumItems(merged, { origin: "todos" })).toHaveLength(6);
    expect(filterCompendiumItems(merged, { origin: "oficial" })).toHaveLength(5);
    expect(filterCompendiumItems(merged, { origin: "homebrew" })).toHaveLength(1);
    expect(official[0].origem).toBe("oficial");
  });
});

it("separa regras de cartas e conserva códigos e requisitos no catálogo da ficha", () => {
  const catalog = getOfficialCompendiumItems("assimilacao");
  const cards = catalog.filter(item => item.categoria.startsWith("Assimilação "));
  expect(cards).toHaveLength(52);
  expect(new Set(cards.map(item => item.subcategoria)).size).toBe(52);
  expect(catalog.filter(item => item.categoria === "Característica").length).toBeGreaterThan(30);
  expect(catalog.find(item => item.nome === "Perda Definitiva")?.categoria).toBe("Regra Oficial");
});

it("preserva mecânicas e identifica predadores e antecedentes pelo nome", () => {
  const v5 = getOfficialCompendiumItems("vtm_v5");
  expect(v5.find(item => item.nome.startsWith("Vincular Fâmulo"))?.descricao).toContain("vínculo mental");
  expect(v5.find(item => item.categoria === "Tipo de Predador" && item.nome.includes("Beco"))?.descricao).toContain("Intimidação");
  expect(new Set(v5.map(item => item.id)).size).toBe(v5.length);
  expect(getOfficialCompendiumItems("vtm_v20")).toContainEqual(expect.objectContaining({
    categoria: "Antecedente", nome: "Recursos",
  }));
});

it("leva cada ritual de Ordem à ficha com seu elemento, círculo, custo e fonte", () => {
  const itens = getOfficialCompendiumItems("ordem_paranormal");
  const rituais = itens.filter(item => item.categoria === "Ritual");
  expect(rituais.filter(item => item.nome === "Amaldiçoar Arma")).toHaveLength(4);
  expect(rituais.find(item => item.nome === "Martírio de Sangue")).toMatchObject({
    subcategoria: "Sangue", nivelOuCirculo: "4º Círculo", pagina: "50",
    custos: [expect.objectContaining({ quantidade: 10 })],
  });
  expect(itens.find(item => item.nome === "Concentração")?.categoria).toBe("Regra Oficial");
  expect(new Set(itens.map(item => item.id)).size).toBe(itens.length);
});

it("mantém OTA separado do livro básico e conserva as mecânicas importadas", () => {
  const items = getOfficialCompendiumItems("ordem_paranormal");
  const ota = items.filter(item => item.livro_fonte === "OTA · Ordem x Termina");
  expect(ota.filter(item => item.categoria !== "Trilha")).toHaveLength(91);
  expect(ota.filter(item => item.categoria === "Trilha")).toHaveLength(8);
  expect(ota.find(item => item.categoria === "Trilha" && item.nome === "Devoto")).toMatchObject({
    subcategoria: "Ocultista", descricao: expect.stringContaining("NEX 10%"),
  });
  expect(ota.some(item => item.categoria === "Habilidade de trilha")).toBe(true);
  expect(ota.some(item => item.categoria === "Ritual")).toBe(true);
  expect(items.find(item => item.nome === "Amaldiçoar Arma (Sangue)" && item.livro_fonte === "Livro de Regras")).toMatchObject({
    subcategoria: "Sangue", nivelOuCirculo: "1º Círculo", alcance: "Toque",
    custos: [expect.objectContaining({ quantidade: 1 })],
  });
});

it("mostra os aprimoramentos nos rituais do acervo anterior e dos suplementos", () => {
  const items = getOfficialCompendiumItems("ordem_paranormal");
  const arma = items.find(item => item.nome === "Amaldiçoar Arma" && item.subcategoria === "Sangue");
  expect(arma?.descricao).toContain("Discente (+2 PE)");
  expect(arma?.descricao).toContain("Requer 3º círculo e afinidade");
  const longinus = items.find(item => item.nome === "Longinus" && item.livro_fonte === "OTA · Ordem x Termina");
  expect(longinus?.descricao).toContain("Discente: 14 PE no total, rolagem 20d8+20");
  expect(longinus?.descricao).toContain("Verdadeiro: 18 PE no total, rolagem 25d8+25");
});

it("distingue origens, poderes de origem e o elemento declarado do poder", () => {
  const items = getOfficialCompendiumItems("ordem_paranormal");
  expect(items.find(item => item.id === "of-ordem_paranormal-academico")?.categoria).toBe("Origem");
  expect(items.some(item => item.nome === "110%" && item.categoria === "Poder de origem")).toBe(true);
  const energy = items.filter(item => item.categoria === "Poder Paranormal" && ordemElement(item) === "Energia");
  expect(energy.some(item => item.id === "of-ordem_paranormal-afortunado")).toBe(true);
  expect(ordemElement({ ...energy[0], subcategoria: "", tags: [], descricao: "Perde sangue e sente medo." })).toBe("Nenhum");
});

it("calcula o custo dos aprimoramentos com acréscimo ou total explícito", async () => {
  const { ritualPeOptions } = await import("../systems/ordem");
  expect(ritualPeOptions(3, "Discente (+2 PE): efeito. Verdadeiro: 10 PE no total.")).toEqual([
    { name: "Normal", cost: 3 }, { name: "Discente", cost: 5 }, { name: "Verdadeira", cost: 10 },
  ]);
  expect(ritualPeOptions(1, "Sem aprimoramentos")).toHaveLength(1);
});

describe("referências dos livros nos compêndios", () => {
  it("não aceita uma página ou o próprio título como descrição", () => {
    for (const system of ["vtm_v5", "vtm_v20", "ordem_paranormal", "assimilacao", "etmos", "beyonders"] as const) {
      const incomplete = getOfficialCompendiumItems(system).filter(item => {
        // Esta coleção externa ainda não tem o suplemento disponível no projeto.
        if (item.livro_fonte === "Arquivos Secretos") return false;
        const text = item.descricao.replace(/\*\(pp?\. [\d–-]+\)\*/g, "").trim();
        return !text || text === item.nome || /Your text here|Você pode encontrar esse conteúdo/i.test(text);
      });
      expect(incomplete.map(item => item.nome), system).toEqual([]);
    }
  });

  it("distingue os valores do Espectro dos do Marcado e não usa Fortitude como Defesa", () => {
    const ordem = getOfficialCompendiumItems("ordem_paranormal");
    expect(ordem.find(x => x.nome === "Espectro Inesquecido")).toMatchObject({
      pagina: "133", descricao: expect.stringContaining("PV 340 · Defesa 27"),
    });
    expect(ordem.find(x => x.nome === "Anomalia" && x.categoria === "Ameaça")?.descricao).toContain("Defesa —");
    expect(ordem.find(x => x.nome === "Utensílio" && x.livro_fonte === "Livro de Regras")).toMatchObject({
      pagina: "63", descricao: expect.stringContaining("exceto Luta e Pontaria"),
    });
  });

  it("expõe condições dos livros sem misturar edições", () => {
    expect(getOfficialCompendiumItems("vtm_v20").find(x => x.nome === "Presa Exclusiva")).toMatchObject({
      pagina: "485", nivelOuCirculo: "1 pt(s)", descricao: expect.stringContaining("se recusa a caçar"),
    });
    expect(getOfficialCompendiumItems("vtm_v5").find(x => x.nome === "London Under London")?.descricao).toContain("Nosferatu");
    expect(getOfficialCompendiumItems("assimilacao").find(x => x.nome === "Compra de Cartas no Próximo Repouso")?.descricao).toContain("Inoportuna por Pressão");
    expect(getOfficialCompendiumItems("beyonders").find(x => x.nome === "Broquel (Buckler)")?.descricao).toContain("Esquiva ou Aparo");
    expect(getOfficialCompendiumItems("etmos").find(x => x.nome.startsWith("Anivi Phys Min ·"))?.descricao).toContain("Restaurar + Pessoa");
  });
});
