import { z } from "zod";
import type { CampaignSystem } from "@/lib/systems/types";
import { validateDiceFormula } from "@/lib/dice/formula";

export const CompendiumOriginSchema = z.enum(["oficial", "homebrew"]);
export type CompendiumOrigin = z.infer<typeof CompendiumOriginSchema>;

export const RollModeSchema = z.enum(["pool_v5", "pool_v20", "ordem_d20", "formula"]);
export type RollMode = z.infer<typeof RollModeSchema>;

export const ActionTypeSchema = z.enum([
  "padrao",
  "movimento",
  "completa",
  "livre",
  "reacao",
  "passivo",
]);
export type ActionType = z.infer<typeof ActionTypeSchema>;

export const ResistanceConfigSchema = z.object({
  habilitado: z.boolean(),
  atributoOuPericia: z.string().default(""),
  dtModo: z.enum(["fixa", "automatica"]).default("fixa"),
  dtValorOuFormula: z.string().default("15"),
  efeitoSucesso: z.string().default("Anula o efeito"),
  efeitoFalha: z.string().default("Sofre efeito completo"),
});
export type ResistanceConfig = z.infer<typeof ResistanceConfigSchema>;

export const RollConfigSchema = z.object({
  exigeTeste: z.boolean().default(false),
  modoRolagem: RollModeSchema.default("formula"),
  atributo: z.string().default(""),
  pericia: z.string().default(""),
  bonusFixo: z.number().int().default(0),
  formulaDados: z
    .string()
    .default("")
    .refine((val) => !val.trim() || validateDiceFormula(val).valid, {
      message: "Fórmula de rolagem inválida",
    }),
  margemCritico: z.number().int().min(2).max(20).default(20),
  multiplicadorCritico: z.number().int().min(1).max(5).default(2),
  resistencia: ResistanceConfigSchema.optional(),
});
export type RollConfig = z.infer<typeof RollConfigSchema>;

export const DamageHealInstanceSchema = z.object({
  id: z.string().min(1),
  tipoInstancia: z.enum(["dano", "cura"]).default("dano"),
  formula: z
    .string()
    .min(1, "Fórmula obrigatória")
    .refine((val) => validateDiceFormula(val).valid, {
      message: "Fórmula de dano/cura inválida",
    }),
  tipoDano: z.string().min(1).default("Físico"),
  ignoraResistencia: z.boolean().default(false),
  multiplicaCritico: z.boolean().default(true),
  escalonamento: z.string().default(""),
});
export type DamageHealInstance = z.infer<typeof DamageHealInstanceSchema>;

export const ItemCostSchema = z.object({
  id: z.string().min(1),
  recurso: z.string().min(1),
  quantidade: z.number().min(0),
  porUsoOuTurno: z.enum(["uso", "turno", "cena"]).default("uso"),
});
export type ItemCost = z.infer<typeof ItemCostSchema>;

export const ItemModifierSchema = z.object({
  id: z.string().min(1),
  alvoTipo: z.enum(["atributo", "pericia", "defesa", "resistencia_dano", "condicao"]),
  alvo: z.string().min(1),
  valorOuCondicao: z.string().min(1),
  ativoQuando: z.enum(["equipado", "ativo", "sempre"]).default("ativo"),
});
export type ItemModifier = z.infer<typeof ItemModifierSchema>;

export const CompendiumItemSchema = z.object({
  id: z.string().min(1),
  nome: z.string().min(1, "Nome é obrigatório").max(140),
  sistema: z.enum(["vtm_v5", "vtm_v20", "ordem_paranormal", "assimilacao", "beyonders", "etmos", "generic"]),
  origem: CompendiumOriginSchema.default("homebrew"),
  categoria: z.string().min(1, "Categoria é obrigatória"),
  subcategoria: z.string().default(""),
  icone: z.string().default("Sparkles"),
  imagemUrl: z.string().default(""),
  nivelOuCirculo: z.string().default(""),
  raridade: z.string().default("Comum"),
  prerequisitos: z.string().default(""),
  tags: z.array(z.string()).default([]),
  descricao: z.string().default(""),
  livro_fonte: z.string().default("Homebrew da Campanha"),
  pagina: z.string().default("Custom"),
  habilidadesAssimilacao: z.array(z.object({ name: z.string(), minimum: z.number().int().nonnegative(), cost: z.string().regex(/^[ABC]+$/), effect: z.string() })).optional(),
  efeitoNivelUm: z.string().optional(),
  isVisibleToPlayers: z.boolean().optional(),
  clonedFromId: z.string().optional(),
  equipamento: z.object({
    campos: z.record(z.string(), z.string()).default({}),
    modificacoes: z.array(z.string()).default([]),
    maldicoes: z.array(z.string()).default([]),
  }).optional(),
  arma: z.object({
    danoBase: z.number().int().min(0).max(50),
    tipoDano: z.string().min(1),
    somaForca: z.boolean(),
    formula: z.string().refine(value => /^[0-9dD+\s-]+$/.test(value) && validateDiceFormula(value).valid, "Use dados e valores fixos, como 1d6+2."),
  }).optional(),
  // Aba 2: Teste e Rolagem
  rolagem: RollConfigSchema.default({
    exigeTeste: false,
    modoRolagem: "formula",
    atributo: "",
    pericia: "",
    bonusFixo: 0,
    formulaDados: "",
    margemCritico: 20,
    multiplicadorCritico: 2,
  }),
  // Aba 3: Dano e Cura
  instanciasDanoCura: z.array(DamageHealInstanceSchema).default([]),
  // Aba 4: Custos e Execução
  acao: ActionTypeSchema.default("padrao"),
  custos: z.array(ItemCostSchema).default([]),
  alcance: z.string().default(""),
  alvoOuArea: z.string().default(""),
  duracao: z.string().default(""),
  usosPorCenaOuDescanso: z.string().default(""),
  // Aba 5: Efeitos e Modificadores
  modificadores: z.array(ItemModifierSchema).default([]),
  // Metadados Homebrew
  createdBy: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type CompendiumItem = z.infer<typeof CompendiumItemSchema>;

export const HomebrewPackageSchema = z.object({
  format: z.literal("chronicle-hub-homebrew"),
  version: z.literal(1),
  exportedAt: z.string(),
  items: z.array(CompendiumItemSchema).min(1),
});
export type HomebrewPackage = z.infer<typeof HomebrewPackageSchema>;

export interface SystemPreset {
  defaultRollMode: RollMode;
  categories: string[];
  attributes: string[];
  skills: string[];
  damageTypes: string[];
  costResources: string[];
  rarities: string[];
}

export const SYSTEM_PRESETS: Record<CampaignSystem, SystemPreset> = {
  vtm_v5: {
    defaultRollMode: "pool_v5",
    categories: [
      "Clã",
      "Disciplina",
      "Ritual / Cerimônia",
      "Qualidade",
      "Defeito",
      "Antecedente / Loresheet",
      "Tipo de Predador",
      "Arma",
      "Item",
      "Antagonista",
    ],
    attributes: ["Força", "Destreza", "Vigor", "Carisma", "Manipulação", "Autocontrole", "Inteligência", "Raciocínio", "Perseverança"],
    skills: [
      "Atletismo", "Briga", "Condução", "Armas de Fogo", "Armas Brancas", "Furtividade", "Furto", "Sobrevivência",
      "Empatia com Animais", "Etiqueta", "Intimidação", "Liderança", "Performance", "Persuasão", "Manha", "Subterfúgio",
      "Acadêmicos", "Prontidão", "Finanças", "Investigação", "Medicina", "Ocultismo", "Política", "Ciências", "Tecnologia",
    ],
    damageTypes: ["Superficial", "Agravado", "Físico", "Fogo", "Solar", "Mental"],
    costResources: ["Teste de Despertar (Rouse Check)", "Fome", "Força de Vontade", "Vitalidade", "Humanidade", "Máculas", "Munição"],
    rarities: ["Comum", "Incomum", "Raro", "Ancestral / Mítico"],
  },
  vtm_v20: {
    defaultRollMode: "pool_v20",
    categories: [
      "Clã",
      "Disciplina",
      "Ritual Taumatúrgico / Necromântico",
      "Qualidade",
      "Defeito",
      "Antecedente",
      "Arma",
      "Item / Fetiche",
      "Antagonista",
    ],
    attributes: ["Força", "Destreza", "Vigor", "Carisma", "Manipulação", "Aparência", "Percepção", "Inteligência", "Raciocínio"],
    skills: [
      "Prontidão", "Esportes", "Briga", "Esquiva", "Empatia", "Expressão", "Intimidação", "Liderança", "Manha", "Lábia",
      "Empatia com Animais", "Ofícios", "Condução", "Etiqueta", "Armas de Fogo", "Armas Brancas", "Performance", "Segurança", "Furtividade", "Sobrevivência",
      "Acadêmicos", "Computador", "Finanças", "Investigação", "Direito", "Medicina", "Ocultismo", "Política", "Ciências",
    ],
    damageTypes: ["Contundente", "Letal", "Agravado", "Fogo", "Solar", "Mental"],
    costResources: ["Pontos de Sangue", "Força de Vontade", "Vitalidade", "Humanidade / Trilha"],
    rarities: ["Comum", "Incomum", "Raro", "Relíquia"],
  },
  ordem_paranormal: {
    defaultRollMode: "ordem_d20",
    categories: [
      "Classe / Trilha",
      "Origem",
      "Poder de Classe",
      "Poder Geral",
      "Poder Paranormal",
      "Ritual",
      "Arma",
      "Proteção",
      "Item Operacional",
      "Item Paranormal",
      "Item Amaldiçoado",
      "Ameaça / Criatura",
    ],
    attributes: ["AGI", "FOR", "INT", "PRE", "VIG"],
    skills: [
      "Acrobacia", "Adestramento", "Artes", "Atletismo", "Atualidades", "Ciências", "Crime", "Diplomacia",
      "Enganação", "Fortitude", "Furtividade", "Iniciativa", "Intimidação", "Intuição", "Investigação",
      "Luta", "Medicina", "Ocultismo", "Percepção", "Pilotagem", "Pontaria", "Profissão", "Reflexos",
      "Religião", "Sobrevivência", "Tática", "Tecnologia", "Vontade",
    ],
    damageTypes: [
      "Balístico", "Corte", "Impacto", "Perfuração", "Fogo", "Frio", "Eletricidade", "Químico",
      "Mental", "Sangue", "Morte", "Conhecimento", "Energia", "Medo",
    ],
    costResources: ["PE (Pontos de Esforço)", "PV (Pontos de Vida)", "SAN (Sanidade)", "Munição", "Cargas / Usos"],
    rarities: ["Cat. 0", "Cat. I", "Cat. II", "Cat. III", "Cat. IV", "Especial"],
  },
  assimilacao: {
    defaultRollMode: "formula",
    categories: [
      "Assimilação Evolutiva",
      "Assimilação Adaptativa",
      "Assimilação Inoportuna",
      "Assimilação Singular",
      "Característica",
      "Equipamento / Artefato",
      "Arma",
      "Ameaça / Conflito",
    ],
    attributes: ["Influência", "Percepção", "Potência", "Reação", "Resolução", "Sagacidade"],
    skills: [
      "Biologia", "Erudição", "Engenharia", "Geografia", "Medicina", "Segurança",
      "Armas", "Atletismo", "Expressão", "Furtividade", "Manufaturas", "Sobrevivência",
    ],
    damageTypes: ["Físico", "Biológico / Mutação", "Psíquico / Determinação", "Ambiental"],
    costResources: ["Pontos de Determinação", "Pontos de Assimilação", "Pontos de Saúde", "Recursos / Suprimentos"],
    rarities: ["Comum", "Escasso", "Raro", "Artefato"],
  },
  beyonders: {
    defaultRollMode: "formula",
    categories: ["Poder", "Ritual", "Artefato", "Equipamento"],
    attributes: ["Força", "Destreza", "Vigor", "Carisma", "Manipulação", "Autocontrole", "Percepção", "Inteligência", "Raciocínio"],
    skills: [],
    damageTypes: ["Físico", "Espiritual"],
    costResources: ["Espiritualidade", "Sanidade", "PE"],
    rarities: ["Comum", "Raro"],
  },
  etmos: {
    defaultRollMode: "formula", categories: ["Função","Objeto","Característica","Complemento","Origem","Prática","Teórica","Atributo","Magia","Manuscrito","Encantamento","Familiar","Rudimento","Proeza","Criatura","Aptidão","Ataque","Orador","Equipamento"],
    attributes: ["Corpo","Mente","Alma"], skills: [], damageTypes: ["Ferimentos"],
    costResources: ["Estresse","Dados de Empenho"], rarities: ["Comum"],
  },
  generic: {
    defaultRollMode: "formula",
    categories: ["Poder", "Habilidade", "Magia / Ritual", "Vantagem", "Desvantagem", "Arma", "Armadura", "Equipamento", "Consumível", "Criatura"],
    attributes: ["FOR", "AGI", "VIG", "INT", "PRE", "SAB", "CAR"],
    skills: ["Luta", "Pontaria", "Furtividade", "Percepção", "Ocultismo", "Medicina", "Persuasão", "Atletismo"],
    damageTypes: ["Físico", "Cortante", "Contundente", "Perfurante", "Fogo", "Gelo", "Elétrico", "Psíquico", "Mágico", "Verdadeiro"],
    costResources: ["Energia / Mana", "Vida", "Sanidade", "Munição", "Cargas", "Usos / Descanso"],
    rarities: ["Comum", "Incomum", "Raro", "Épico", "Lendário"],
  },
};

export function formatCatalogSource(item: Pick<CompendiumItem, "livro_fonte" | "pagina">) {
  const value = (text: string) => /^(?:N\/A|Custom)$/i.test(text.trim()) ? "" : text.trim();
  const page = value(item.pagina);
  return [value(item.livro_fonte), page.match(/^\d/) ? `p. ${page}` : page].filter(Boolean).join(" · ");
}

export function slugifyCompendiumId(text: string): string {
  const ascii = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || "homebrew-item";
}

export function createEmptyHomebrewItem(system: CampaignSystem): CompendiumItem {
  const preset = SYSTEM_PRESETS[system];
  return {
    id: `hb-${Date.now().toString(36)}`,
    nome: "",
    sistema: system,
    origem: "homebrew",
    categoria: preset.categories[0] ?? "Item",
    subcategoria: "",
    icone: "Sparkles",
    imagemUrl: "",
    nivelOuCirculo: "",
    raridade: preset.rarities[0] ?? "Comum",
    prerequisitos: "",
    tags: [],
    descricao: "",
    livro_fonte: "Homebrew da Campanha",
    pagina: "Custom",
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
    acao: "padrao",
    custos: [],
    alcance: "",
    alvoOuArea: "",
    duracao: "",
    usosPorCenaOuDescanso: "",
    modificadores: [],
  };
}

export function cloneItemAsHomebrew(source: CompendiumItem): CompendiumItem {
  const suffix = Math.random().toString(36).slice(2, 6);
  return {
    ...structuredClone(source),
    id: `hb-${slugifyCompendiumId(source.nome)}-${suffix}`,
    nome: `${source.nome} (Homebrew)`,
    origem: "homebrew",
    clonedFromId: source.id,
    livro_fonte: "Homebrew (Clonado)",
    pagina: "Custom",
  };
}
