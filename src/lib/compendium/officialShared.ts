import { SYSTEM_PRESETS, type CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignSystem } from "@/lib/systems/types";

export interface RawCompendiumJsonEntry {
  id: string;
  nome: string;
  categoria: string;
  descricao: string;
  prerequisitos?: string;
  sistema: string;
  livro_fonte: string;
  pagina: string;
}

export function buildStaticCompendiumItem(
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

export function mapRawEntry(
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
    prerequisitos: raw.prerequisitos ?? "",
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
