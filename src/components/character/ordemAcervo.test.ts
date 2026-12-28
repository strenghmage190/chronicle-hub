import { expect, it } from "vitest";
import type { OrdemSystemData } from "@/lib/systems/ordem";
import { CompendiumItemSchema } from "@/lib/compendium/schema";
import { classicRecords, fromCatalog, sectionOf, simpleDamage, toGear } from "./ordemAcervo";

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

it("guarda a trilha da habilidade sem oferecer uma trilha inteira como poder", () => {
  const power = fromCatalog(entry("Habilidade de trilha", { subcategoria: "Agente Secreto" }));
  expect(power.branch).toBe("Agente Secreto");
  expect(sectionOf(entry("Trilha"))).toBeNull();
});

it("só automatiza o dano simples que o painel de combate consegue representar", () => {
  expect(simpleDamage("2d6")).toEqual({ count: 2, sides: 6 });
  expect(simpleDamage("2d6+1d4")).toBeUndefined();
  expect(simpleDamage("999999d20")).toBeUndefined();
});

it("conserva os campos e as versões de um ritual levado ao grimório", () => {
  const description = "Efeito base.\n\nDiscente (+2 PE): muda a duração para 1 dia.\n\nVerdadeiro (+5 PE): muda o alcance para curto.";
  const ritual = fromCatalog(entry("Ritual", {
    origem: "oficial", acao: "padrao", alcance: "Toque", alvoOuArea: "1 pessoa", duracao: "Cena",
    prerequisitos: "2º círculo", custos: [{ id: "pe", recurso: "PE", quantidade: 0 }],
    descricao: description,
  }));
  for (const field of ["Execução: Padrão", "Alcance: Toque", "Alvo / Área: 1 pessoa",
    "Duração: Cena", "Custo: 0 PE por uso", "Pré-requisitos: 2º círculo", description]) {
    expect(ritual.text).toContain(field);
  }
});

it("preserva alvo, resistência e fórmula de rituais clássicos no resumo", () => {
  const data = {
    rituals: [{
      id: "cicatrizacao", name: "Cicatrização", circle: 1, element: "Morte", costPe: 1,
      execution: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea",
      resistance: "Fortitude anula", damageFormula: "3d8+3", damageType: "Cura (PV)", description: "Efeito.",
      versions: { Discente: { costPe: 0, range: "Curto" } },
    }],
    abilities: [],
    ordemInventory: [],
  } satisfies Pick<OrdemSystemData, "rituals" | "abilities" | "ordemInventory">;
  const [ritual] = classicRecords(data);
  expect(ritual.text).toContain("Alvo / Área: 1 ser");
  expect(ritual.text).toContain("Resistência: Fortitude anula");
  expect(ritual.text).toContain("Cura (PV): 3d8+3");
  expect(ritual.text).toContain("Discente:\nCusto: 0 PE\nAlcance: Curto");
});
