import { expect, it } from "vitest";
import { getOfficialCompendiumItems } from "./officialCatalog";
import { refineCatalog } from "./catalogFilters";
import { createEmptyHomebrewItem } from "./schema";
import type { CampaignSystem } from "@/lib/systems/types";

function items(system: CampaignSystem, category: string) {
  return getOfficialCompendiumItems(system).filter((i) => i.categoria === category);
}

it("reúne os níveis e os suplementos de uma disciplina de V5", () => {
  const powers = items("vtm_v5", "Disciplina");
  const { results, facets } = refineCatalog("vtm_v5", "Disciplina", powers, { Disciplina: "Presença" });
  expect(results.some((i) => i.subcategoria.includes("Errata"))).toBe(true);
  expect(facets.find((f) => f.label === "Nível")?.choices).toHaveLength(5);
  expect(facets.find((f) => f.label === "Disciplina")?.choices).toContain("Animalismo");
  const subset = refineCatalog("vtm_v5", "Disciplina", powers, {
    Disciplina: "Presença",
    Nível: "Nível 1",
    Publicação: "V5 · Livro Básico",
  });
  expect(subset.results.length).toBeGreaterThan(0);
  expect(subset.results.every((i) => i.nivelOuCirculo === "Nível 1" && i.tags.includes("Presença"))).toBe(
    true,
  );
});

it("encontra clãs por disciplina e cruza classe e ocultabilidade de V20", () => {
  const clans = refineCatalog("vtm_v20", "Clã", items("vtm_v20", "Clã"), { "Disciplina do clã": "Potência" });
  expect(clans.results.map((i) => i.nome)).toContain("Brujah");
  const weapons = refineCatalog("vtm_v20", "Arma", items("vtm_v20", "Arma"), {
    Classe: "Branca",
    Ocultabilidade: "J",
  });
  expect(weapons.results.map((i) => i.nome)).toEqual(["Faca"]);
});

it("filtra rituais por elemento e círculo e mantém a escolha removível sem resultados", () => {
  const selected = { Elemento: "Sangue", Círculo: "2º Círculo" };
  const { results } = refineCatalog(
    "ordem_paranormal",
    "Ritual",
    items("ordem_paranormal", "Ritual"),
    selected,
  );
  expect(results.length).toBeGreaterThan(0);
  expect(results.every((i) => i.subcategoria === "Sangue" && i.nivelOuCirculo === "2º Círculo")).toBe(true);
  const empty = refineCatalog("ordem_paranormal", "Ritual", [], selected);
  expect(empty.facets.map((f) => f.value)).toEqual(Object.values(selected));
});

it("aceita pacotes sobrepostos e mantém a ordem do baralho em Assimilação", () => {
  for (const Pacote of ["Infiltrador", "Combatente"]) {
    const { results } = refineCatalog("assimilacao", "Arma", items("assimilacao", "Arma"), { Pacote });
    expect(results.map((i) => i.nome)).toContain("Faca");
  }
  const category = "Assimilação Singular";
  expect(
    refineCatalog("assimilacao", category, items("assimilacao", category), {}).facets[0].choices,
  ).toEqual(["A♣", "2♣", "3♣", "4♣", "5♣", "6♣", "7♣", "8♣", "9♣", "10♣", "J♣", "Q♣", "K♣"]);
});

it("preserva acesso zero e propriedades de equipamento em Beyonders", () => {
  const weapons = items("beyonders", "Arma");
  const { results, facets } = refineCatalog("beyonders", "Arma", weapons, { Acesso: "0" });
  expect(results.length).toBeGreaterThan(0);
  expect(results.every((i) => i.equipamento?.campos["Nível de acesso"] === "0")).toBe(true);
  expect(facets.find((f) => f.label === "Propriedade")?.choices.length).toBeGreaterThan(0);
});

it("usa as categorias e tags do Sistema Livre sem exigir campos opcionais", () => {
  const base = createEmptyHomebrewItem("generic");
  const custom = {
    ...base,
    categoria: "Relíquia",
    tags: ["Gelo", "Norte"],
    nivelOuCirculo: "0",
    raridade: "Raro",
  };
  const { results } = refineCatalog("generic", "Relíquia", [{ ...base, categoria: "Relíquia" }, custom], {
    Tag: "Norte",
    Nível: "0",
    Raridade: "Raro",
  });
  expect(results).toEqual([custom]);
});

it("preserva mundos e custos do acervo Etmos", () => {
  expect(
    refineCatalog("etmos", "Origem", items("etmos", "Origem"), { Mundo: "Fantástico" }).results,
  ).toHaveLength(12);
  expect(
    refineCatalog("etmos", "Encantamento", items("etmos", "Encantamento"), { Preparo: "25 PP" }).results,
  ).toHaveLength(2);
});
