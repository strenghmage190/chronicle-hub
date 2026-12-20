import { expect, it } from "vitest";
import { filterCompendiumItems } from "../merge";
import { loadOfficialCompendiumItems } from "../officialCatalogAsync";
import { buildEtmosItems } from "./etmos";

it("descreve cada entrada oficial de Etmos e mantém referências distintas para nomes iguais", () => {
  const items = buildEtmosItems();
  expect(items).toHaveLength(346);
  expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  expect(new Set(items.map((item) => item.descricao)).size).toBe(items.length);
  for (const item of items) {
    expect(item.descricao, item.nome).not.toMatch(/consulte o livro|undefined/i);
    expect(item.descricao.length, item.nome).toBeGreaterThan(35);
    expect(item.pagina).toMatch(/^\d+$/);
  }
  expect(items.find((item) => item.id === "etmos-3-12")).toMatchObject({
    nome: "Am Proteger",
    pagina: "190",
    descricao: expect.stringContaining("Amivi Ocul"),
  });
  expect(items.filter((item) => item.nome === "Voo").map((item) => item.pagina)).toEqual([
    "74",
    "25",
    "10",
    "165",
  ]);
});

it("busca efeitos no catálogo carregado sem misturar sistemas", async () => {
  const [first, other, last] = await Promise.all([
    loadOfficialCompendiumItems("etmos"),
    loadOfficialCompendiumItems("generic"),
    loadOfficialCompendiumItems("etmos"),
  ]);
  expect(last).toEqual(first);
  expect(other.some((item) => item.sistema === "etmos")).toBe(false);
  const results = filterCompendiumItems(last, { search: "10 cargas" });
  expect(results.map((item) => item.nome)).toEqual(["Cura Menor"]);
  expect(results[0].descricao).toContain("10 PP");
  expect(results[0].descricao).toContain("2 Ferimentos por esse encantamento");
}, 15000);

it("distingue os mundos das origens, custos e grupos do bestiário", () => {
  const items = buildEtmosItems();
  const group = (category: string) => filterCompendiumItems(items, { category });
  const origins = group("Origem");
  expect(origins).toHaveLength(22);
  expect(
    ["Mundano", "Fantástico", "Ambos os mundos"].map(
      (world) => origins.filter((item) => item.subcategoria === world).length,
    ),
  ).toEqual([7, 12, 3]);
  expect(group("Encantamento").filter((item) => item.nivelOuCirculo === "25 PP")).toHaveLength(2);
  expect(group("Criatura")).toHaveLength(17);
  expect(group("Rudimento")).toHaveLength(10);
  expect(group("Ataque")).toHaveLength(18);
});

it("encontra origens e magias mesmo sem acentos", () => {
  const items = buildEtmosItems();
  expect(
    filterCompendiumItems(items, { category: "Origem", search: "memoria fotografica" }).map((item) => item.nome),
  ).toEqual(["Memória fotográfica"]);
  expect(
    filterCompendiumItems(items, { category: "Magia", search: "aluna mul" }).map((item) => item.subcategoria),
  ).toEqual(["Trivial", "Regular"]);
});
