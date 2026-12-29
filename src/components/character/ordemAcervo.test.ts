import { expect, it } from "vitest";
import type { OrdemSystemData } from "@/lib/systems/ordem";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { CompendiumItemSchema } from "@/lib/compendium/schema";
import { reachedTrailPowers, recordAllowed, pathReference, classicRecords, fromCatalog, sectionOf, simpleDamage, toArt, toGear } from "./ordemAcervo";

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

it("deixa Base, Discente e Verdadeiro legíveis em um ritual publicado", () => {
  const ritual = fromCatalog(entry("Ritual", {
    nivelOuCirculo: "1º Círculo", alcance: "Toque", alvoOuArea: "1 pessoa", duracao: "Cena",
    custos: [{ id: "pe", recurso: "PE", quantidade: 1 }],
    descricao: "Efeito base.\n\nDiscente (+2 PE): muda a duração para “1 dia”.\n\nVerdadeiro (+5 PE): muda o alcance para curto. Requer afinidade.",
  }));
  const [base, discente, verdadeiro] = toArt(ritual, false).forms;
  expect(base).toMatchObject({ label: "Base", cost: 1, facts: { range: "Toque", target: "1 pessoa" } });
  expect(discente).toMatchObject({ label: "Discente", cost: 3, reference: true, facts: { range: "Toque", duration: "1 dia" } });
  expect(verdadeiro).toMatchObject({ label: "Verdadeiro", cost: 6, reference: true, facts: { range: "curto" } });
  expect(verdadeiro.text).toContain("Requer afinidade.");
});

it("mantém o texto livre de um ritual antigo e só lista campos identificados", () => {
  const art = toArt({ id: "antigo", name: "Rito", section: "grimoire", kind: "Ritual", book: "Manual",
    text: "Alcance: Toque\nTexto completo do ritual antigo.", cost: 0,
  }, false);
  expect(art.forms[0]).toMatchObject({ facts: { range: "Toque" }, cost: 0 });
  expect(art.forms[0].facts?.duration).toBeUndefined();
  expect(art.forms[0].text).toContain("Texto completo do ritual antigo.");
});

it("completa a ficha clássica antiga com as variantes do mesmo ritual oficial", () => {
  const source = buildOrdemOfficialItems().find(item => item.nome === "Corpo Adaptado" && item.livro_fonte === "Livro de Regras");
  if (!source) throw new Error("Corpo Adaptado ausente do catálogo");
  const legacy = {
    id: "ritual:antigo", name: "Corpo Adaptado", section: "grimoire", kind: "Ritual", book: "Ficha clássica",
    element: "Sangue", circle: 1, cost: 1, text: "Descrição base da mesa.\n\nDiscente (+2 PE): Ajuste da mesa.",
  } as const;
  const [base, discente, verdadeiro] = toArt(legacy, false, [source]).forms;
  expect(base.text).toBe("Descrição base da mesa.");
  expect(discente.text).toBe("Ajuste da mesa.");
  expect(verdadeiro).toMatchObject({ label: "Verdadeiro", cost: 6, reference: true });
  expect(verdadeiro.text).toContain("pessoas ou animais escolhidos");

  expect(toArt({ ...legacy, id: "manual:antigo", book: "Manual" }, false, [source]).forms).toHaveLength(2);
  expect(toArt({ ...legacy, element: "Morte" }, false, [source]).forms).toHaveLength(2);
});

it("restaura variantes de uma entrada oficial curta pelo ID salvo", () => {
  const source = entry("Ritual", {
    id: "original", nome: "Ritual da fonte", origem: "oficial", livro_fonte: "Fonte exata",
    custos: [{ id: "pe", recurso: "PE", quantidade: 1 }],
    descricao: "Efeito base.\n\nVerdadeiro (+5 PE): Variante da fonte exata.",
  });
  const record = { ...fromCatalog(source), text: "Resumo anteriormente salvo." };
  expect(toArt(record, false, [source]).forms.map(form => form.label)).toEqual(["Base", "Verdadeiro"]);
  expect(toArt(record, false, [{ ...source, id: "outro" }]).forms).toHaveLength(1);
});

it("mantém Verdadeiro selecionável em todo ritual do catálogo cuja fonte tem essa forma", () => {
  const rituals = buildOrdemOfficialItems().filter(item => sectionOf(item) === "grimoire" &&
    /(?:^|\n)\s*Verdadeir[oa]\b[^:\n]{0,45}:/i.test(item.descricao));
  expect(rituals.length).toBeGreaterThan(400);
  const missing = rituals.filter(item => !toArt(fromCatalog(item), false).forms.some(form => form.label === "Verdadeiro"));
  expect(missing.map(item => item.nome)).toEqual([]);
});

it("recupera dano, resistência e cura dos textos do livro básico", () => {
  const catalog = buildOrdemOfficialItems();
  const lookup = (name: string) => toArt(fromCatalog(catalog.find(item => item.nome === name && item.livro_fonte === "Livro de Regras")!), false);
  expect(lookup("Eletrocussão").forms[0].facts?.damage).toContain("3d6");
  expect(lookup("Eletrocussão").forms[0].facts?.resistance).toMatch(/metade/i);
  expect(lookup("Cicatrização").forms[0].facts?.healing).toContain("3d8");
  expect(lookup("Hemofagia").forms[0].facts?.damage).toContain("6d6");
});

it("inclui trilhas completas sem misturar a ficha de classe nem liberar ativação", () => {
  expect(sectionOf(entry("Classe / Trilha"))).toBeNull();
  expect(pathReference(entry("Trilha", { isVisibleToPlayers: false }))).toBeUndefined();
  const trail = pathReference(entry("Trilha", { custos: [{ id: "pe", recurso: "PE", quantidade: 0 }] }));
  expect(trail?.kind).toBe("Trilha");
  expect(trail?.cost).toBeUndefined();
});

it("liga a referência de Aniquilador às habilidades do mesmo livro", () => {
  const items = buildOrdemOfficialItems().filter(item => item.livro_fonte === "Livro de Regras");
  const path = items.map(pathReference).find(row => row?.name === "Aniquilador");
  expect(path?.text).toContain("NEX 99%");
  expect(items.filter(item => item.categoria === "Habilidade de trilha" && item.subcategoria === path?.name).length).toBeGreaterThanOrEqual(4);
});

it("recupera só custos fixos de poderes verificados do livro", () => {
  const items = buildOrdemOfficialItems().filter(item => item.livro_fonte === "Livro de Regras" && item.categoria === "Poder Paranormal");
  const lookup = (name: string) => toArt(fromCatalog(items.find(item => item.nome === name)!), false);
  expect(lookup("Surto Temporal").forms[0].cost).toBe(3);
  expect(lookup("Campo Protetor").forms[0].cost).toBe(1);
  expect(lookup("Manipular Entropia").forms[0].cost).toBe(2);
  expect(lookup("Arma de Sangue").reference).toBe(true);
});

it("separa os poderes de trilha do Livro Básico e do Legado e respeita o NEX", () => {
  const catalog = buildOrdemOfficialItems();
  const original = reachedTrailPowers("arquivo", "Infiltrador", 40, catalog);
  const legacy = reachedTrailPowers("legado", "Infiltrador", 40, catalog);
  expect(original.find(a => a.name.endsWith("Gatuno"))?.book).toBe("Livro de Regras");
  expect(legacy.find(a => a.name.endsWith("Gatuno"))?.book).toBe("Renascimento");
  expect(legacy.some(a => /Grau de Treinamento/.test(a.name))).toBe(false);
  expect(reachedTrailPowers("legado", "Infiltrador", 35, catalog).some(a => a.name.endsWith("Gatuno"))).toBe(false);
  expect(reachedTrailPowers("vigilia", "Infiltrador", 99, catalog)).toEqual([]);
  expect(recordAllowed("legado", fromCatalog(entry("Ritual", { livro_fonte: "Livro de Regras" })))).toBe(true);
});
