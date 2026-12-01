import type { CampaignSystem } from "@/lib/systems/types";
import { V20_CLANS } from "@/lib/systems/v20";
import {
  V20_DISCIPLINE_POWERS,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
} from "@/lib/compendium/vtm-v20";
import {
  CompendiumItemSchema,
  SYSTEM_PRESETS,
  slugifyCompendiumId,
  type CompendiumItem,
} from "@/lib/compendium/schema";

import v5ClasJson from "../../../compendio/json/vtm_v5/clas.json";
import v5DisciplinasJson from "../../../compendio/json/vtm_v5/disciplinas.json";
import v5RituaisJson from "../../../compendio/json/vtm_v5/rituais.json";
import v5VantagensJson from "../../../compendio/json/vtm_v5/vantagens.json";
import v5RegrasJson from "../../../compendio/json/vtm_v5/regras.json";
import v5PredadoresJson from "../../../compendio/json/vtm_v5/predadores.json";

import ordemClassesJson from "../../../compendio/json/ordem_paranormal/classes.json";
import ordemPoderesJson from "../../../compendio/json/ordem_paranormal/poderes_e_origens.json";
import ordemRituaisJson from "../../../compendio/json/ordem_paranormal/rituais.json";
import ordemRegrasJson from "../../../compendio/json/ordem_paranormal/regras.json";

import assimRegrasJson from "../../../compendio/json/assimilacao/regras.json";
import assimMutacoesJson from "../../../compendio/json/assimilacao/assimilacoes.json";

interface RawCompendiumJsonEntry {
  id: string;
  nome: string;
  categoria: string;
  descricao: string;
  sistema: string;
  livro_fonte: string;
  pagina: string;
}

function mapRawEntry(
  raw: RawCompendiumJsonEntry,
  sistema: CampaignSystem,
  categoryOverride?: string,
  extraTags: string[] = []
): CompendiumItem {
  const preset = SYSTEM_PRESETS[sistema];
  const categoria = categoryOverride ?? raw.categoria;
  return CompendiumItemSchema.parse({
    id: `of-${sistema}-${raw.id}`,
    nome: raw.nome,
    sistema,
    origem: "oficial",
    categoria,
    subcategoria: raw.categoria !== categoria ? raw.categoria : "",
    icone: "BookOpen",
    imagemUrl: "",
    nivelOuCirculo: "",
    raridade: preset.rarities[0] ?? "Comum",
    prerequisitos: "",
    tags: extraTags,
    descricao: raw.descricao,
    livro_fonte: raw.livro_fonte,
    pagina: raw.pagina,
    rolagem: {
      exigeTeste: false,
      modoRolagem: preset.defaultRollMode,
      atributo: preset.attributes[0] ?? "",
      pericia: "",
      bonusFixo: 0,
      formulaDados: "",
      margemCritico: 20,
      multiplicadorCritico: 2,
    },
    instanciasDanoCura: [],
    acao: "passivo",
    custos: [],
    alcance: "",
    alvoOuArea: "",
    duracao: "",
    usosPorCenaOuDescanso: "",
    modificadores: [],
  });
}

function buildV20OfficialItems(): CompendiumItem[] {
  const items: CompendiumItem[] = [];
  for (const clan of V20_CLANS) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-cla-${slugifyCompendiumId(clan.name)}`,
        nome: clan.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Clã",
        subcategoria: clan.nickname ?? "",
        icone: "Shield",
        tags: ["Clã", ...(clan.disciplines ?? [])],
        descricao: `Alcunha: ${clan.nickname}. Disciplinas: ${clan.disciplines.join(", ")}. Fraqueza: ${clan.weakness}`,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  for (const power of V20_DISCIPLINE_POWERS) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-disc-${power.id}`,
        nome: `${power.discipline} ${power.level}: ${power.name}`,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Disciplina",
        subcategoria: power.discipline,
        nivelOuCirculo: `Nível ${power.level}`,
        icone: "Flame",
        tags: ["Disciplina", power.discipline],
        descricao: power.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  for (const merit of V20_MERITS_CATALOG) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-qual-${slugifyCompendiumId(merit.name)}`,
        nome: merit.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Qualidade",
        nivelOuCirculo: `${merit.cost} pt(s)`,
        icone: "Sparkles",
        tags: ["Qualidade"],
        descricao: merit.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  for (const flaw of V20_FLAWS_CATALOG) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-def-${slugifyCompendiumId(flaw.name)}`,
        nome: flaw.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Defeito",
        nivelOuCirculo: `${flaw.cost} pt(s)`,
        icone: "AlertTriangle",
        tags: ["Defeito"],
        descricao: flaw.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  return items;
}

const CACHE: Partial<Record<CampaignSystem, CompendiumItem[]>> = {};

/**
 * Returns official read-only Compendium items for the requested system.
 * Generated from static JSON/TS sources and never mixed with Homebrew storage.
 */
export function getOfficialCompendiumItems(system: CampaignSystem): CompendiumItem[] {
  const cached = CACHE[system];
  if (cached) return cached;

  let result: CompendiumItem[] = [];

  if (system === "vtm_v5") {
    result = [
      ...(v5ClasJson as RawCompendiumJsonEntry[]).map((e) => mapRawEntry(e, "vtm_v5", "Clã")),
      ...(v5DisciplinasJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "vtm_v5", "Disciplina")
      ),
      ...(v5RituaisJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "vtm_v5", "Ritual / Cerimônia")
      ),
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
  } else if (system === "ordem_paranormal") {
    result = [
      ...(ordemClassesJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "ordem_paranormal", "Classe / Trilha")
      ),
      ...(ordemPoderesJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(
          e,
          "ordem_paranormal",
          e.categoria.includes("Origem") ? "Origem" : "Poder Paranormal"
        )
      ),
      ...(ordemRituaisJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "ordem_paranormal", "Ritual")
      ),
      ...(ordemRegrasJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "ordem_paranormal", "Regra Oficial", ["Regra"])
      ),
    ];
  } else if (system === "vtm_v20") {
    result = buildV20OfficialItems();
  } else if (system === "assimilacao") {
    result = [
      ...(assimRegrasJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "assimilacao", "Regra Oficial", ["Assimilação RPG"])
      ),
      ...(assimMutacoesJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "assimilacao", "Assimilação Evolutiva", ["Assimilação RPG"])
      ),
    ];
  } else {
    result = [];
  }

  CACHE[system] = result;
  return result;
}
