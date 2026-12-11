import { equipmentCatalog, ordemEquipment } from "./arsenalCatalog";
import { ASSIMILACAO_MUTATIONS_CATALOG, ASSIMILACAO_TRAITS_CATALOG } from "./assimilacao";
import type { CampaignSystem } from "@/lib/systems/types";
import { V20_CLANS } from "@/lib/systems/v20";
import {
  V20_BACKGROUND_CATALOG,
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
import { V5_DISCIPLINE_POWERS } from "./vtm-v5";
import v5DisciplinasJson from "../../../compendio/json/vtm_v5/disciplinas.json";
import v5RituaisJson from "../../../compendio/json/vtm_v5/rituais.json";
import v5VantagensJson from "../../../compendio/json/vtm_v5/vantagens.json";
import v5RegrasJson from "../../../compendio/json/vtm_v5/regras.json";
import v5PredadoresJson from "../../../compendio/json/vtm_v5/predadores.json";

import ordemFoundry from "../../../compendio/json/ordem_paranormal/foundry.json";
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

function buildStaticCompendiumItem(
  partial: Partial<CompendiumItem> & Pick<CompendiumItem, "id" | "nome" | "sistema" | "categoria">
): CompendiumItem {
  return {
    origem: "oficial",
    subcategoria: "",
    icone: "Sparkles",
    imagemUrl: "",
    nivelOuCirculo: "",
    raridade: "Comum",
    prerequisitos: "",
    tags: [],
    descricao: "",
    livro_fonte: "Homebrew da Campanha",
    pagina: "Custom",
    rolagem: {
      exigeTeste: false,
      modoRolagem: "formula",
      atributo: "",
      pericia: "",
      bonusFixo: 0,
      formulaDados: "",
      margemCritico: 20,
      multiplicadorCritico: 2,
    },
    instanciasDanoCura: [],
    acao: "padrao",
    custos: [],
    alcance: "",
    alvoOuArea: "",
    duracao: "",
    usosPorCenaOuDescanso: "",
    modificadores: [],
    ...partial,
  };
}

function mapRawEntry(
  raw: RawCompendiumJsonEntry,
  sistema: CampaignSystem,
  categoryOverride?: string,
  extraTags: string[] = []
): CompendiumItem {
  const preset = SYSTEM_PRESETS[sistema];
  const categoria = categoryOverride ?? raw.categoria;
  return buildStaticCompendiumItem({
    id: `of-${sistema}-${raw.id}`,
    nome: raw.nome,
    sistema,
    origem: "oficial",
    categoria,
    subcategoria: raw.categoria !== categoria ? raw.categoria : "",
    icone: "BookOpen",
    raridade: preset.rarities[0] ?? "Comum",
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
    acao: "passivo",
  });
}

function buildV5DisciplineItems(): CompendiumItem[] {
  const sources = new Map(v5DisciplinasJson.map((entry) => [entry.id, entry]));
  const curatedIds = new Set(V5_DISCIPLINE_POWERS.map(power => power.id));
  const references = v5DisciplinasJson
    .filter(entry => !curatedIds.has(entry.id))
    .map((entry) => mapRawEntry(entry, "vtm_v5", "Disciplina"));
  return [
    ...references,
    ...V5_DISCIPLINE_POWERS.map((power): CompendiumItem => {
      const source = sources.get(power.id);
      const requirements = [
        power.amalgam && `Amálgama: ${power.amalgam}`,
        power.prerequisite && `Pré-requisito: ${power.prerequisite}`,
      ].filter(Boolean).join(" · ");
      const level = `Nível ${power.level}`;
      const raw = source ?? {
        id: power.id,
        nome: power.name,
        categoria: `${power.discipline} — ${level}`,
        descricao: [power.summary, power.cost && `Custo: ${power.cost}.`, power.dicePool && `Parada: ${power.dicePool}.`].filter(Boolean).join(" "),
        sistema: "",
        livro_fonte: "Paradox VTM Wiki",
        pagina: "",
      };
      return {
        ...mapRawEntry(raw, "vtm_v5", "Disciplina", [power.discipline, ...(power.aliases ?? [])]),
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
  for (const background of V20_BACKGROUND_CATALOG) {
    items.push(CompendiumItemSchema.parse({
      id: `of-vtm_v20-antecedente-${slugifyCompendiumId(background.name)}`,
      nome: background.name, sistema: "vtm_v20", origem: "oficial", categoria: "Antecedente",
      descricao: background.summary, livro_fonte: "V20 Core Rulebook", pagina: "V20",
    }));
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

function ritualKey(source: string, element: string, name: string) {
  const baseName = name.replace(/ \((Conhecimento|Sangue|Energia|Morte)\)$/, "");
  return [source, element, baseName.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "")].join("|");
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
      ...buildV5DisciplineItems(),
      ...v5RituaisJson
        .filter((entry) => !entry.categoria.startsWith("Alquimia Sangue-Ralo") || !entry.nome.startsWith("Nível "))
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
  } else if (system === "ordem_paranormal") {
    const ritualFoundryMap = new Map(
      ordemFoundry
        .filter((entry) => entry.categoria === "Ritual")
        .map((entry) => [ritualKey(entry.livro_fonte, entry.subcategoria ?? "", entry.nome), entry])
    );
    result = [
      ...(ordemClassesJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "ordem_paranormal", "Classe / Trilha")
      ),
      ...(ordemPoderesJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(
          e,
          "ordem_paranormal",
          /origem|origens/i.test(e.categoria) ? "Origem" : "Poder Paranormal"
        )
      ),
      ...ordemRituaisJson.map((entry) => {
        const item = mapRawEntry(entry, "ordem_paranormal");
        if (!entry.circulo) return item;
        const source = entry.livro_fonte.includes("Sobrevivendo ao Horror") ? "Sobrevivendo ao Horror" : "Livro de Regras";
        const foundryRitual = ritualFoundryMap.get(ritualKey(source, entry.elemento, entry.nome));
        const foundryAction = foundryRitual && "acao" in foundryRitual ? (foundryRitual.acao as CompendiumItem["acao"]) : undefined;
        const foundryAlvo = foundryRitual && "alvoOuArea" in foundryRitual ? String((foundryRitual as Record<string, unknown>).alvoOuArea ?? "") : "";
        return {
          ...item,
          descricao: foundryRitual?.descricao || item.descricao,
          subcategoria: entry.elemento,
          nivelOuCirculo: `${entry.circulo}º Círculo`,
          prerequisitos: entry.prerequisitos,
          acao: foundryAction ?? ("padrao" as const),
          alcance: foundryRitual?.alcance || item.alcance,
          alvoOuArea: foundryAlvo || item.alvoOuArea,
          duracao: foundryRitual?.duracao || item.duracao,
          custos: [{ id: "pe", recurso: "PE", quantidade: entry.circulo * (entry.circulo + 1) / 2, porUsoOuTurno: "uso" as const }],
        };
      }),
      ...(ordemRegrasJson as RawCompendiumJsonEntry[]).map((e) =>
        mapRawEntry(e, "ordem_paranormal", "Regra Oficial", ["Regra"])
      ),
      ...ordemFoundry.map((entry) =>
        ordemEquipment(
          buildStaticCompendiumItem({
            acao: "passivo",
            ...(entry as unknown as Partial<CompendiumItem> & Pick<CompendiumItem, "nome" | "categoria">),
            id: `of-ordem_paranormal-${entry.id}`,
            sistema: "ordem_paranormal",
            origem: "oficial",
            pagina: "",
          })
        )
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
        mapRawEntry(e, "assimilacao", "Regra Oficial", ["Assimilação RPG"])
      ),
      ...ASSIMILACAO_TRAITS_CATALOG.map(t => CompendiumItemSchema.parse({
        id: `of-trait-${t.id}`, nome: t.name, sistema: "assimilacao", origem: "oficial",
        categoria: "Característica", nivelOuCirculo: String(t.cost), prerequisitos: t.requirement,
        descricao: t.description, livro_fonte: "Assimilação RPG — Livro Base", pagina: "N/A",
      })),
      ...ASSIMILACAO_MUTATIONS_CATALOG.map(m => CompendiumItemSchema.parse({
        id: `of-mut-${m.id}`, nome: m.name, sistema: "assimilacao", origem: "oficial",
        categoria: `Assimilação ${m.category[0].toUpperCase()}${m.category.slice(1)}`,
        subcategoria: m.cardCode, descricao: m.description, efeitoNivelUm: m.levelOne, habilidadesAssimilacao: m.levels,
        livro_fonte: "Assimilação RPG — Livro Base", pagina: "N/A",
      })),
    ];
  } else {
    result = [];
  }

  result.push(...equipmentCatalog(system));
  CACHE[system] = result;
  return result;
}
