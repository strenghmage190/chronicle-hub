import { expect, it } from "vitest";
import { CompendiumItemSchema } from "@/lib/compendium/schema";
import { fromCatalog, sectionOf, toGear } from "./ordemAcervo";

const entry = (categoria: string, fields = {}) => CompendiumItemSchema.parse({
  categoria, nome: "Eco", sistema: "ordem_paranormal", id: "a.b", ...fields,
});

it("separa rituais, poderes e equipamento sem importar regras ou fichas", () => {
  expect(sectionOf(entry("Ritual"))).toBe("grimoire");
  expect(sectionOf(entry("Habilidade de trilha"))).toBe("powers");
  expect(sectionOf(entry("Poder Paranormal"))).toBe("powers");
  expect(sectionOf(entry("Item amaldiçoado"))).toBe("inventory");
  expect(sectionOf(entry("Ameaça"))).toBeNull();
  expect(sectionOf(entry("Ritual", { sistema: "generic" }))).toBeNull();
  expect(sectionOf(entry("Ritual", { isVisibleToPlayers: false }))).toBeNull();
});

it("mantém custo zero, distingue custo ausente e protege os caminhos da mochila", () => {
  expect(fromCatalog(entry("Habilidade")).cost).toBeUndefined();
  expect(fromCatalog(entry("Poder", { custos: [{ id: "x", recurso: "PE", quantidade: 0 }] })).cost).toBe(0);
  const item = toGear(fromCatalog(entry("Arma", { equipamento: { campos: { Espaços: "0" } } })));
  expect(item.spaces).toBe(0);
  expect(item.key).not.toContain(".");
});
