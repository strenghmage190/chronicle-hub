import type { CompendiumItem } from "@/lib/compendium/schema";
import { mapRawEntry, type RawCompendiumJsonEntry } from "@/lib/compendium/officialShared";
import { V5_DISCIPLINE_POWERS } from "../vtm-v5";
import v5ClasJson from "../../../../compendio/json/vtm_v5/clas.json";
import v5DisciplinasJson from "../../../../compendio/json/vtm_v5/disciplinas.json";
import v5PredadoresJson from "../../../../compendio/json/vtm_v5/predadores.json";
import v5RegrasJson from "../../../../compendio/json/vtm_v5/regras.json";
import v5RituaisJson from "../../../../compendio/json/vtm_v5/rituais.json";
import v5VantagensJson from "../../../../compendio/json/vtm_v5/vantagens.json";

function buildV5DisciplineItems(): CompendiumItem[] {
  const sources = new Map(v5DisciplinasJson.map((entry) => [entry.id, entry]));
  const curatedIds = new Set(V5_DISCIPLINE_POWERS.map((power) => power.id));
  const references = v5DisciplinasJson
    .filter((entry) => !curatedIds.has(entry.id))
    .map((entry) => mapRawEntry(entry, "vtm_v5", "Disciplina"));
  return [
    ...references,
    ...V5_DISCIPLINE_POWERS.map((power): CompendiumItem => {
      const source = sources.get(power.id);
      const requirements = [
        power.amalgam && `Amálgama: ${power.amalgam}`,
        power.prerequisite && `Pré-requisito: ${power.prerequisite}`,
      ]
        .filter(Boolean)
        .join(" · ");
      const level = `Nível ${power.level}`;
      const raw = source ?? {
        id: power.id,
        nome: power.name,
        categoria: `${power.discipline} — ${level}`,
        descricao: [
          power.summary,
          power.cost && `Custo: ${power.cost}.`,
          power.dicePool && `Parada: ${power.dicePool}.`,
        ]
          .filter(Boolean)
          .join(" "),
        sistema: "",
        livro_fonte: "Paradox VTM Wiki",
        pagina: "",
      };
      return {
        ...mapRawEntry(raw, "vtm_v5", "Disciplina", [
          power.discipline,
          ...(power.aliases ?? []),
        ]),
        nome: power.name,
        subcategoria: source?.categoria ?? power.discipline,
        nivelOuCirculo: level,
        prerequisitos: requirements,
      };
    }),
  ];
}

function buildV5RitualItem(raw: RawCompendiumJsonEntry): CompendiumItem {
  const item = mapRawEntry(raw, "vtm_v5", "Ritual / Cerimônia");
  const titleLevel = raw.nome.match(/^Nível ([1-5]) — (.+)$/);
  const level = titleLevel?.[1] ?? raw.categoria.match(/Nível ([1-5])/i)?.[1];
  if (!level) return item;
  return {
    ...item,
    nome: titleLevel?.[2] ?? item.nome,
    nivelOuCirculo: `Nível ${level}`,
    subcategoria: raw.categoria,
  };
}

export function buildV5OfficialItems(): CompendiumItem[] {
  return [
    ...(v5ClasJson as RawCompendiumJsonEntry[]).map((e) => mapRawEntry(e, "vtm_v5", "Clã")),
    ...buildV5DisciplineItems(),
    ...v5RituaisJson
      .filter(
        (entry) =>
          !entry.categoria.startsWith("Alquimia Sangue-Ralo") ||
          !entry.nome.startsWith("Nível ")
      )
      .map(buildV5RitualItem),
    ...(v5VantagensJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "vtm_v5", "Antecedente / Loresheet")
    ),
    ...(v5PredadoresJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "vtm_v5", "Tipo de Predador")
    ),
    ...(v5RegrasJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "vtm_v5", "Regra Oficial", ["Regra"])
    ),
  ];
}
