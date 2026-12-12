import { buildStaticCompendiumItem } from "../officialShared";
import { labels, vocabulary, origins, complements, cardArt } from "../../systems/etmosLexicon";
import { recipes } from "../../systems/etmosItems";
import { partitions } from "../../systems/etmos";
export function buildEtmosItems() {
  const items = partitions.map((key, i) => ({
    category: labels[key],
    terms: key === "origins" ? [...vocabulary.origins, ...origins.flat()] : vocabulary[key],
    pages: ["72–75", "75–77", "77–79", "188–191", "192–194", "195–199"][i],
  }));
  items.push({ category: "Complemento", terms: complements.flat(), pages: "200–201" });
  const base = items.flatMap(({ category, terms, pages }, index) =>
    terms.map((name, n) =>
      buildStaticCompendiumItem({
        sistema: "etmos",
        id: "etmos-" + index + "-" + n,
        nome: name,
        categoria: category,
        imagemUrl: cardArt(name),
        pagina: pages,
        livro_fonte: "Etmos RPG",
        descricao: category + " · Consulte o livro-base, páginas " + pages + ".",
      }),
    ),
  );
  return base.concat(
    recipes.map(([nome, pp, page], i) =>
      buildStaticCompendiumItem({
        sistema: "etmos",
        id: "etmos-enchantment-" + i,
        nome,
        categoria: "Encantamento",
        pagina: String(page),
        livro_fonte: "Etmos RPG · Módulos",
        descricao: pp + " PP · Módulos, PDF p. " + page + ".",
      }),
    ),
  );
}
