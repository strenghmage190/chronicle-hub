import { buildStaticCompendiumItem } from "../officialShared";
import { labels, vocabulary, origins, complements, cardArt } from "../../systems/etmosLexicon";
import { recipes } from "../../systems/etmosItems";
import { partitions } from "../../systems/etmos";
import { dictionary, enchantments } from "./etmosDescriptions";

import { etmosReference } from "./etmosReference";

function world(name: string) {
  if (origins[0].includes(name)) return "Mundano";
  if (origins[1].includes(name)) return "Fantástico";
  return "Ambos os mundos";
}

export function buildEtmosItems() {
  const items = partitions.map((key) => ({
    category: labels[key],
    terms: key === "origins" ? [...vocabulary.origins, ...origins.flat()] : vocabulary[key],
  }));
  items.push({ category: "Complemento", terms: complements.flat() });
  const base = items.flatMap(({ category, terms }, index) =>
    terms.map((name, n) =>
      buildStaticCompendiumItem({
        sistema: "etmos",
        id: "etmos-" + index + "-" + n,
        nome: name,
        categoria: category,
        subcategoria: category === "Origem" ? world(name) : "",
        imagemUrl: cardArt(name),
        pagina: String(dictionary[name][0]),
        livro_fonte: "Etmos RPG",
        descricao: dictionary[name][1],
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
        nivelOuCirculo: `${pp} PP`,
        pagina: String(page),
        livro_fonte: "Etmos RPG · Módulos (PDF)",
        descricao: `${enchantments[nome]} Preparo de ${pp} PP.`,
      }),
    ),
    etmosReference(),
  );
}
