import { grades } from "@/lib/systems/etmos";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CompendiumItem } from "./schema";
import { ordemElement } from "./ordemElement";

export type Refinements = Record<string, string>;
type Field = {
  label: string;
  read: (item: CompendiumItem) => string | string[];
  order?: string[];
};

const subcategory = (label: string): Field => ({ label, read: (item) => item.subcategoria });
const level = (label: string): Field => ({ label, read: (item) => item.nivelOuCirculo });
const gear = (label: string, key = label): Field => ({
  label,
  read: (item) => item.equipamento?.campos[key] ?? "",
});
const tags: Field = { label: "Tag", read: (item) => item.tags };
const book: Field = {
  label: "Publicação",
  read: (item) =>
    item.livro_fonte === "V5 Core Rulebook" || item.livro_fonte === "V5 · Livro Básico"
      ? "V5 · Livro Básico"
      : item.livro_fonte,
};

function v5Group(item: CompendiumItem) {
  const section = item.subcategoria;
  if (item.origem !== "oficial") return section;
  if (item.categoria === "Disciplina") {
    // As fichas gerais e a errata não trazem a tag dos poderes.
    return item.tags[0] ?? section.replace(/^Poderes Adicionais .*? — /, "").split(" (*")[0];
  }
  if (section.startsWith("Folhas de Conhecimento")) return "Folhas de Conhecimento";
  if (section.startsWith("Méritos e Defeitos")) return section.split(" — ").at(-1)!.split(" (*")[0];
  if (section.startsWith("Rituais Adicionais")) return "Banu Haqim";
  if (section.includes("Ritual de Feitiçaria de Sangue")) return "Feitiçaria de Sangue";
  return section
    .split(" — ")[0]
    .split(" (*")[0]
    .replace(/^Rituais de /, "");
}

function fieldsFor(system: CampaignSystem, category: string): Field[] {
  if (category === "Todas") return [];
  const type = subcategory("Tipo");
  const rank = level("Nível");
  switch (system) {
    case "etmos":
      return [
        category === "Magia"
          ? { ...subcategory("Complexidade"), order: grades }
          : subcategory(category === "Origem" ? "Mundo" : "Subcategoria"),
        level(category === "Encantamento" ? "Preparo" : "Nível"),
      ];
    case "vtm_v5":
      if (["Disciplina", "Ritual / Cerimônia", "Antecedente / Loresheet"].includes(category))
        return [{ label: category === "Disciplina" ? "Disciplina" : "Grupo", read: v5Group }, rank, book];
      return [type, rank, book];
    case "vtm_v20":
      if (category === "Clã")
        return [
          { label: "Disciplina do clã", read: (item) => item.tags.filter((tag) => tag !== "Clã") },
          subcategory("Alcunha"),
        ];
      if (category === "Arma") return [gear("Classe"), gear("Ocultabilidade"), type, rank];
      if (category === "Proteção") return [gear("Absorção"), type, rank];
      return [
        subcategory(category === "Disciplina" ? "Disciplina" : "Tipo"),
        level(["Qualidade", "Defeito"].includes(category) ? "Pontos" : "Nível"),
      ];
    case "ordem_paranormal": {
      const element: Field = {
        label: "Elemento",
        read: (item) => {
          const value = ordemElement(item);
          return value === "Nenhum" ? "" : value;
        },
      };
      if (category === "Ritual") return [element, level("Círculo")];
      if (category === "Arma" || category === "Equipamento" || category === "Proteção")
        return [type, gear("Categoria do item", "Categoria"), element, rank];
      const label =
        category === "Trilha"
          ? "Classe"
          : category === "Habilidade de trilha"
            ? "Trilha"
            : category === "Poder de origem"
              ? "Origem"
              : "Tipo";
      return [element, subcategory(label), rank];
    }
    case "assimilacao":
      if (category.startsWith("Assimilação ")) return [subcategory("Carta"), rank];
      if (category === "Item" || category === "Arma")
        return [
          {
            label: "Pacote",
            read: (item) => item.tags.filter((tag) => tag.startsWith("Pacote ")).map((tag) => tag.slice(7)),
          },
          gear("Classe"),
          gear("Escassez"),
          type,
          rank,
        ];
      return [type, level("Custo")];
    case "beyonders":
      return [type, gear("Acesso", "Nível de acesso"), { ...tags, label: "Propriedade" }, rank];
    case "generic":
      return [subcategory("Subcategoria"), rank, { label: "Raridade", read: (item) => item.raridade }, tags];
  }
}

export function refineCatalog(
  system: CampaignSystem,
  category: string,
  items: CompendiumItem[],
  selected: Refinements,
) {
  const fields = fieldsFor(system, category);
  if (!fields.length) return { results: items, facets: [] };
  const options = fields.map(() => new Set<string>());
  const results = items.filter((item) => {
    const values = fields.map((field) => {
      const value = field.read(item);
      return Array.isArray(value) ? value : [value];
    });
    // Cada seletor considera os demais filtros, mas permite trocar o próprio valor.
    const failures = fields.map(({ label }, i) => !!selected[label] && !values[i].includes(selected[label]));
    const misses = failures.filter(Boolean).length;
    if (misses <= 1)
      values.forEach((list, i) => {
        if (!misses || failures[i]) for (const value of list) if (value) options[i].add(value);
      });
    return !misses;
  });
  const facets = fields.flatMap(({ label, order }, i) => {
    const value = selected[label] ?? "";
    if (value) options[i].add(value);
    if (!options[i].size) return [];
    const choices = [...options[i]];
    // As cartas já chegam na ordem do baralho, de ás a rei.
    if (label !== "Carta")
      choices.sort((a, b) =>
        order ? order.indexOf(a) - order.indexOf(b) : a.localeCompare(b, "pt-BR", { numeric: true }),
      );
    return [{ label, choices, value }];
  });
  return { results, facets };
}
