import { buildStaticCompendiumItem } from "../officialShared";
import { labels, vocabulary, origins, complements, cardArt } from "../../systems/etmosLexicon";
import { partitions } from "../../systems/etmos";
export function buildEtmosItems() {
  const items = partitions.map((key, i) => ({
    category: labels[key],
    terms: key === "origins" ? [...vocabulary.origins, ...origins.flat()] : vocabulary[key],
    pages: ["72–75", "75–77", "77–79", "188–191", "192–194", "195–199"][i],
  }));
  items.push({ category: "Complemento", terms: complements.flat(), pages: "200–201" });
  return items.flatMap(({ category, terms, pages }, index) =>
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
}
