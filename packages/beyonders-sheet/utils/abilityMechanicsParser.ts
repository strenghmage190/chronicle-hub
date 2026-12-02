import { findGlossaryItem, DAMAGE_TYPES_GLOSSARY, CONDITIONS_GLOSSARY, GlossaryItem } from '../data/glossaryData';

export interface ParsedAbilityMechanics {
  tipoDano?: string;
  dadoDano?: string;
  condicao?: string;
  matchedDamageInfo?: GlossaryItem;
  matchedConditionInfo?: GlossaryItem;
  matchedDamageInfos: GlossaryItem[];
  matchedConditionInfos: GlossaryItem[];
}

const DAMAGE_ALIASES: Record<string, string[]> = {
  contusao: ['contusão', 'contusao', 'dano de contusão', 'não-letal', 'nao-letal'],
  letal: ['dano letal', 'cortante', 'perfurante'],
  fogo: ['fogo', 'chamas', 'incendiário', 'dano de fogo'],
  frio: ['frio', 'gelo', 'gélido', 'dano de frio'],
  espiritual: ['espiritual', 'intangível', 'corpo etérico', 'dano espiritual'],
  eletrico: ['elétrico', 'eletrico', 'eletricidade', 'relâmpago', 'raio', 'dano elétrico'],
  corrosao: ['corrosão', 'corrosao', 'ácido', 'acido', 'corrosivo', 'dano de corrosão'],
  psiquico: ['psíquico', 'psiquico', 'sanidade', 'dano psíquico', 'dano de sanidade'],
  sagrado: ['sagrado', 'luz', 'dano sagrado'],
  necrotico: ['necrótico', 'necrotico', 'decadência', 'apodrecimento', 'dano necrótico'],
  profano: ['profano', 'corrupção', 'abissal', 'dano profano'],
  conceptivo: ['conceptivo', 'ontológico', 'erro da realidade', 'dano conceptivo'],
  verdadeiro: ['verdadeiro', 'irredutível', 'irreduível', 'dano verdadeiro'],
  gravitacional: ['gravitacional', 'gravidade', 'dano gravitacional'],
  agravado: ['agravado', 'dano agravado'],
  psicossomatico: ['psicossomático', 'psicossomatico', 'ilusão real'],
  degenerativo: ['degenerativo'],
  desintegracao: ['desintegração', 'desintegracao', 'fissão'],
  magico: ['mágico', 'magico', 'arcano', 'dano mágico'],
  morte_simpatica: ['morte simpática', 'morte simpatica'],
  concussao_cinetica: ['concussão cinética', 'concussao cinetica', 'cinético', 'cinetico'],
  sanidade_permanente: ['sanidade permanente'],
  misto: ['misto', 'dupla essência'],
  psiquico_agravado: ['psíquico agravado', 'psiquico agravado'],
  entropico: ['entrópico', 'entropico', 'entropia', 'dano entrópico'],
  radiante: ['radiante', 'solar', 'dano radiante'],
  sonico: ['sônico', 'sonico', 'acústico', 'acustico', 'dano sônico'],
  espacial: ['espacial', 'cósmico', 'cosmico', 'dano espacial'],
  karmico: ['kármico', 'karmico', 'retribuição', 'dano kármico'],
  biografico: ['biográfico', 'biografico', 'dano biográfico'],
  trevas: ['trevas', 'sombra', 'dano de trevas'],
  paradoxo: ['paradoxo', 'dano de paradoxo'],
  forca: ['força', 'forca', 'dano de força', 'dano de forca'],
};

const CONDITION_ALIASES: Record<string, string[]> = {
  atordoado: ['atordoado', 'atordoada', 'atordoamento'],
  agonia: ['agonia', 'relógio da morte'],
  congelado: ['congelado', 'congelada'],
  em_chamas: ['em chamas', 'incendiado'],
  envenenado: ['envenenado', 'envenenada', 'tóxico', 'toxico'],
  sangrando: ['sangrando', 'sangramento'],
  caido: ['caído', 'caido', 'derrubado'],
  cego: ['cego', 'cegueira', 'ofuscado'],
  desarmado: ['desarmado'],
  exausto: ['exausto', 'exaustão'],
  imobilizado: ['imobilizado', 'enredado', 'acorrentado'],
  inconsciente: ['inconsciente', 'nocauteado'],
  lento: ['lento', 'lentidão', 'lentidao'],
  sufocado: ['sufocado', 'asfixia'],
  vulneravel: ['vulnerável', 'vulneravel', 'vulnerabilidade'],
  estrangulado: ['estrangulado'],
  pes_de_chumbo: ['pés de chumbo', 'pes de chumbo'],
  petrificado: ['petrificado', 'cristalizado', 'metalizado'],
  enraizado: ['enraizado'],
  enfraquecido: ['enfraquecido', 'enfraquecimento'],
  carbonizado: ['carbonizado', 'queimadura'],
  enjoado: ['enjoado', 'náusea', 'nausea'],
  amaldicoado: ['amaldiçoado', 'amaldicoado', 'azarado'],
  invisivel: ['invisível', 'invisivel', 'oculto'],
  fios_controlados: ['fios controlados', 'marionete'],
  confuso: ['confuso', 'confusão'],
  encantado: ['encantado', 'fascinado'],
  frenesi: ['frenesi'],
  medo: ['medo', 'aterrorizado', 'pavor'],
  silenciado: ['silenciado', 'silêncio'],
  proibido: ['proibido', 'édito', 'edito', 'selo'],
  corrompido: ['corrompido', 'mácula'],
  possuido: ['possuído', 'possuido', 'possessão'],
  paralisado_terror: ['paralisado de terror', 'horrorizado'],
  perda_de_controle: ['perda de controle', 'besta beyonder'],
  anomalia: ['anomalia', 'compulsão'],
  luto: ['luto'],
  ressaca_espiritual: ['ressaca espiritual'],
  torpor_espiritual: ['torpor espiritual'],
  parasitado: ['parasitado', 'parasitismo'],
  vinculo_simpatico: ['vínculo simpático', 'vinculo simpatico'],
  desorientado: ['desorientado', 'vertigem'],
  pacificado: ['pacificado'],
  ancorado: ['ancorado', 'peso abissal'],
  surdo: ['surdo', 'surdez'],
  cegueira_divina: ['cegueira divina'],
  irracional: ['irracional', 'loucura'],
  eclipsado: ['eclipsado'],
  hipnotizado: ['hipnotizado', 'transe'],
  catatonia_fetal: ['catatonia fetal'],
  fogo_amigo: ['fogo amigo', 'fogo amigo compulsivo'],
  terror_contagioso: ['terror contagioso'],
  surpreso: ['surpreso'],
  indefeso: ['indefeso'],
  provocado: ['provocado', 'taunt'],
  empurrado: ['empurrão', 'empurrao', 'empurrado', 'repulsão', 'repulsao'],
};

export function parseAbilityMechanics(
  desc: string,
  explicit?: Partial<ParsedAbilityMechanics>
): ParsedAbilityMechanics {
  const matchedDamageMap = new Map<string, GlossaryItem>();
  const matchedConditionMap = new Map<string, GlossaryItem>();

  // Se explicit passados
  if (explicit?.tipoDano) {
    const item = findGlossaryItem(explicit.tipoDano);
    if (item) matchedDamageMap.set(item.id, item);
  }
  if (explicit?.condicao) {
    const item = findGlossaryItem(explicit.condicao);
    if (item) matchedConditionMap.set(item.id, item);
  }

  let dadoDano = explicit?.dadoDano;

  if (desc) {
    const descLower = desc.toLowerCase();

    // 1. Extrair Dado de Dano se não explicitado
    if (!dadoDano) {
      const diceMatch = desc.match(/\b(\d+d\d+(?:\s*[\+\-]\s*[\wÀ-ú0-9]+)?)\b/i) ||
                        desc.match(/\b(Fixo\s+\d+)\b/i);
      if (diceMatch) {
        dadoDano = diceMatch[1].trim();
      }
    }

    // 2. Procurar TODOS os Tipos de Dano coincidentes
    for (const [id, aliases] of Object.entries(DAMAGE_ALIASES)) {
      const item = DAMAGE_TYPES_GLOSSARY[id];
      if (!item) continue;
      for (const alias of aliases) {
        const regex = new RegExp(`\\b${alias}\\b`, 'i');
        if (regex.test(descLower)) {
          matchedDamageMap.set(item.id, item);
          break;
        }
      }
    }

    // 3. Procurar TODAS as Condições coincidentes
    for (const [id, aliases] of Object.entries(CONDITION_ALIASES)) {
      const item = CONDITIONS_GLOSSARY[id];
      if (!item) continue;
      for (const alias of aliases) {
        const regex = new RegExp(`\\b${alias}\\b`, 'i');
        if (regex.test(descLower)) {
          matchedConditionMap.set(item.id, item);
          break;
        }
      }
    }
  }

  const matchedDamageInfos = Array.from(matchedDamageMap.values());
  const matchedConditionInfos = Array.from(matchedConditionMap.values());

  const firstDamage = matchedDamageInfos[0];
  const firstCondition = matchedConditionInfos[0];

  return {
    dadoDano,
    tipoDano: explicit?.tipoDano || (firstDamage ? firstDamage.name.replace(/\s*\(.*?\)/g, '').trim() : undefined),
    condicao: explicit?.condicao || (firstCondition ? firstCondition.name.replace(/\s*\(.*?\)/g, '').trim() : undefined),
    matchedDamageInfo: firstDamage,
    matchedConditionInfo: firstCondition,
    matchedDamageInfos,
    matchedConditionInfos,
  };
}
