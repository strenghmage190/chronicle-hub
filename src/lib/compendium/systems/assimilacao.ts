import { CompendiumItemSchema, type CompendiumItem } from "@/lib/compendium/schema";
import { mapRawEntry, type RawCompendiumJsonEntry } from "@/lib/compendium/officialShared";
import { ASSIMILACAO_MUTATIONS_CATALOG, ASSIMILACAO_TRAITS_CATALOG } from "../assimilacao";
import assimMutacoesJson from "../../../../compendio/json/assimilacao/assimilacoes.json";
import assimRegrasJson from "../../../../compendio/json/assimilacao/regras.json";

export function buildAssimilacaoOfficialItems(): CompendiumItem[] {
  return [
    ...(assimRegrasJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "assimilacao", "Regra Oficial", ["Assimilação RPG"])
    ),
    ...(assimMutacoesJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "assimilacao", "Regra Oficial", ["Assimilação RPG"])
    ),
    ...ASSIMILACAO_TRAITS_CATALOG.map((t) =>
      CompendiumItemSchema.parse({
        id: `of-trait-${t.id}`,
        nome: t.name,
        sistema: "assimilacao",
        origem: "oficial",
        categoria: "Característica",
        nivelOuCirculo: String(t.cost),
        prerequisitos: t.requirement,
        descricao: t.description,
        livro_fonte: "Assimilação RPG — Livro Base",
        pagina: String(t.page ?? ""),
      })
    ),
    ...ASSIMILACAO_MUTATIONS_CATALOG.map((m) =>
      CompendiumItemSchema.parse({
        id: `of-mut-${m.id}`,
        nome: m.name,
        sistema: "assimilacao",
        origem: "oficial",
        categoria: `Assimilação ${m.category[0].toUpperCase()}${m.category.slice(1)}`,
        subcategoria: m.cardCode,
        descricao: m.description,
        efeitoNivelUm: m.levelOne,
        habilidadesAssimilacao: m.levels,
        livro_fonte: "Assimilação RPG — Livro Base",
        pagina: String(m.page),
      })
    ),
  ];
}
