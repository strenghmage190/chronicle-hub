import { pool } from "./ordemRoll";
import type { Stress } from "./stress";

export type AttrKey = "agi" | "for" | "int" | "pre" | "vig";
export type Attrs = Record<AttrKey, number>;
export type SanityBand = "estavel" | "perturbado" | "ruptura";
export type InfractionLevel = 0 | 1 | 2 | 3;

export const ATTR_LABELS: Record<AttrKey, { short: string; full: string }> = {
  agi: { short: "AGI", full: "Agilidade" },
  for: { short: "FOR", full: "Força" },
  int: { short: "INT", full: "Intelecto" },
  pre: { short: "PRE", full: "Presença" },
  vig: { short: "VIG", full: "Vigor" },
};

export const ATTR_KEYS: AttrKey[] = ["agi", "for", "int", "pre", "vig"];

export interface LegadoSkillDef {
  id: string;
  name: string;
  attr: AttrKey;
  training: number;
  voices: {
    repouso: string;
    sacrificio: string;
    perturbado: string;
  };
}

export const LEGADO_SKILLS: LegadoSkillDef[] = [
  {
    id: "investigacao",
    name: "Investigação",
    attr: "int",
    training: 5,
    voices: {
      repouso: "O relógio parou às 03h17. O ruído vem de trás do vidro — não de dentro da caixa.",
      sacrificio: "Troque a sorte pela certeza. Cada dado entregue é um palpite a menos no escuro.",
      perturbado: "Você já viu essas letras na parede antes. Elas mudam de lugar quando você pisca.",
    },
  },
  {
    id: "ocultismo",
    name: "Ocultismo",
    attr: "int",
    training: 5,
    voices: {
      repouso: "O giz não está gasto — foi puxado para dentro da madeira por alguma coisa fria.",
      sacrificio: "Um pacto pequeno ainda cobra tinta. Feche o círculo antes de abrir a pergunta.",
      perturbado: "Se a resposta tiver voz de gente, não olhe para o reflexo da porta.",
    },
  },
  {
    id: "percepcao",
    name: "Percepção",
    attr: "pre",
    training: 5,
    voices: {
      repouso: "Alguém limpou só metade da poeira. A outra metade aponta para o corredor.",
      sacrificio: "Estreite o olhar. Ignore o resto da sala para não perder o fio que importa.",
      perturbado: "Os ponteiros ainda batem, só que agora acompanham o seu pulso.",
    },
  },
  {
    id: "tatica",
    name: "Tática",
    attr: "int",
    training: 5,
    voices: {
      repouso: "Duas saídas: a porta destrancada e o duto acima da mesa. Conte os passos.",
      sacrificio: "Elimine variáveis. Um plano mais curto falha menos vezes.",
      perturbado: "Todo canto parece emboscada quando a luz cede pelas bordas.",
    },
  },
  {
    id: "vontade",
    name: "Vontade",
    attr: "pre",
    training: 5,
    voices: {
      repouso: "Respire. Anote a hora. O arquivo só sobrevive se a mão não tremer.",
      sacrificio: "Engula o medo agora e pague depois. Mantenha o dedo firme no carimbo.",
      perturbado: "A voz que pede para parar conhece o seu nome inteiro.",
    },
  },
];

export interface LegadoOriginDef {
  id: string;
  name: string;
  craftName: string;
  craftBonus: number;
  summary: string;
  marks: { nex: string; label: string; detail: string }[];
}

export const LEGADO_ORIGINS: LegadoOriginDef[] = [
  {
    id: "investigador",
    name: "Investigador",
    craftName: "Perícia de campo",
    craftBonus: 5,
    summary: "Lê salas silenciosas como relatórios ainda abertos.",
    marks: [
      { nex: "5%", label: "Pista fria", detail: "+5 com Ofício ao examinar cenas e documentos." },
      { nex: "25%", label: "Segunda leitura", detail: "Revisa uma anotação sem perder a ação padrão." },
      { nex: "45%", label: "Olho clínico", detail: "Identifica lacunas e adulterações com mais precisão." },
      { nex: "75%", label: "Cadeia de custódia", detail: "Conecta dois indícios separados na mesma rodada." },
      { nex: "95%", label: "Arquivo vivo", detail: "Sustenta a mente firme diante de revelações de Medo." },
    ],
  },
  {
    id: "politico",
    name: "Político",
    craftName: "Retórica de gabinete",
    craftBonus: 5,
    summary: "Transforma suspeita em concessão antes que a sala esfrie.",
    marks: [
      { nex: "5%", label: "Acordo tácito", detail: "+5 com Ofício em negociação e leitura social." },
      { nex: "25%", label: "Desvio limpo", detail: "Redireciona uma pergunta perigosa em interrogatório." },
      { nex: "45%", label: "Acesso reservado", detail: "Puxa favores internos junto à agência." },
      { nex: "75%", label: "Versão oficial", detail: "Contém boatos e reduz o impacto de infrações leves." },
      { nex: "95%", label: "Imunidade de papel", detail: "Reverte uma ordem de afastamento uma vez por caso." },
    ],
  },
];

export interface LegadoTrailDef {
  id: string;
  name: string;
  prerequisite: string;
  blockedSkillId: string;
  blockedSkillName: string;
  summary: string;
  marks: { nex: string; label: string; detail: string }[];
}

export const LEGADO_TRAILS: LegadoTrailDef[] = [
  {
    id: "aniquilador",
    name: "Aniquilador",
    prerequisite: "Treinado em Tática",
    blockedSkillId: "vontade",
    blockedSkillName: "Vontade",
    summary: "Resolve a anomalia cortando o espaço entre decisão e impacto.",
    marks: [
      { nex: "10%", label: "Abertura de fogo", detail: "Distingue margem rápida em ataques preparados." },
      { nex: "40%", label: "Frio na linha", detail: "Reduz o recuo ao sacrificar dados por +3." },
      { nex: "65%", label: "Ruptura exata", detail: "Amplia a pressão sobre alvos marcados." },
      { nex: "99%", label: "Silêncio final", detail: "Encerra o encontro com precisão cirúrgica." },
    ],
  },
  {
    id: "estrategista",
    name: "Estrategista",
    prerequisite: "Treinado em Investigação",
    blockedSkillId: "ocultismo",
    blockedSkillName: "Ocultismo",
    summary: "Coordena a mesa e transforma o custo dos outros em vantagem.",
    marks: [
      { nex: "10%", label: "Leitura de ritmo", detail: "Antecipa turnos e redistribui cobertura." },
      { nex: "40%", label: "Plano de contingência", detail: "Preserva uma reação para proteger o aliado." },
      { nex: "65%", label: "Ordem seca", detail: "Concede margem tática no primeiro teste do turno." },
      { nex: "99%", label: "Xeque fechado", detail: "Sincroniza toda a equipe contra uma ameaça única." },
    ],
  },
];

export const INFRACTION_LEVELS: { level: InfractionLevel; label: string; note: string }[] = [
  { level: 0, label: "Nenhuma", note: "Registro regular · Família Taurus" },
  { level: 1, label: "Leve", note: "Advertência arquivada no dossiê" },
  { level: 2, label: "Média", note: "Supervisão obrigatória em campo" },
  { level: 3, label: "Grave", note: "AGENTE EXPULSO" },
];

export function actionPointsMax(agi: number): number {
  const safe = Number.isFinite(agi) ? Math.floor(agi) : 0;
  return Math.max(3, safe);
}

export function sanityBand(san: number, sanMax: number): SanityBand {
  if (!Number.isFinite(sanMax) || sanMax <= 0 || san < 5) return "ruptura";
  if (san < sanMax * 0.5) return "perturbado";
  return "estavel";
}

export function madnessBoostAmount(san: number, sanMax: number): 0 | 1 | 2 {
  const band = sanityBand(san, sanMax);
  if (band === "ruptura") return 2;
  if (band === "perturbado") return 1;
  return 0;
}

export function effectiveAttr(
  base: number,
  attrKey: AttrKey,
  boostedAttr: AttrKey | null,
  san: number,
  sanMax: number,
): number {
  const safeBase = Math.max(0, Math.floor(Number.isFinite(base) ? base : 0));
  if (boostedAttr !== attrKey) return safeBase;
  return safeBase + madnessBoostAmount(san, sanMax);
}

export function legadoSkillRoll(
  attrValue: number,
  training: number,
  craftBonus: number,
  trades: number,
) {
  return pool("legado", Math.max(0, Math.floor(attrValue)), training + craftBonus, trades);
}

export function isSkillBlocked(skillId: string, trailId: string, multiTrailId: string | null): boolean {
  const main = LEGADO_TRAILS.find(t => t.id === trailId);
  if (main?.blockedSkillId === skillId) return true;
  if (multiTrailId) {
    const secondary = LEGADO_TRAILS.find(t => t.id === multiTrailId);
    if (secondary?.blockedSkillId === skillId) return true;
  }
  return false;
}

export interface LegadoScenarioSeed {
  agentName: string;
  agencyCode: string;
  clueTitle: string;
  attrs: Attrs;
  pv: number;
  pvMax: number;
  pe: number;
  peMax: number;
  san: number;
  sanMax: number;
  difficulty: string;
  infraction: InfractionLevel;
  nex: number;
  trainingScale: 0 | 1;
  phobia: string;
}

export function scenarioSeed(stress: Stress): LegadoScenarioSeed {
  if (stress === "Texto Longo") {
    return {
      agentName: "Helena Beatriz Vasconcelos de Albuquerque e Moura",
      agencyCode: "TAU-0317-EXEMPLAR-NORDESTE",
      clueTitle: "Porta da estação de retransmissão abandonada de Santa Clara do Norte",
      attrs: { agi: 4, for: 1, int: 4, pre: 3, vig: 2 },
      pv: 28,
      pvMax: 32,
      pe: 18,
      peMax: 24,
      san: 30,
      sanMax: 40,
      difficulty: "22",
      infraction: 1,
      nex: 45,
      trainingScale: 1,
      phobia: "Ecos metálicos e relógios parados em ambientes fechados",
    };
  }
  if (stress === "Vazio") {
    return {
      agentName: "Agente sem registro",
      agencyCode: "TAU-0000",
      clueTitle: "Corredor sem identificação",
      attrs: { agi: 0, for: 0, int: 0, pre: 0, vig: 0 },
      pv: 0,
      pvMax: 12,
      pe: 0,
      peMax: 6,
      san: 20,
      sanMax: 20,
      difficulty: "15",
      infraction: 0,
      nex: 5,
      trainingScale: 0,
      phobia: "",
    };
  }
  if (stress === "Alerta Crítico") {
    return {
      agentName: "Helena Vasconcelos",
      agencyCode: "TAU-0317",
      clueTitle: "Porta da estação · alarme ativo",
      attrs: { agi: 3, for: 1, int: 3, pre: 2, vig: 2 },
      pv: 5,
      pvMax: 28,
      pe: 2,
      peMax: 18,
      san: 4,
      sanMax: 40,
      difficulty: "30",
      infraction: 3,
      nex: 50,
      trainingScale: 1,
      phobia: "Relógios parados às 03h17",
    };
  }
  return {
    agentName: "Helena Vasconcelos",
    agencyCode: "TAU-0317",
    clueTitle: "Porta da estação",
    attrs: { agi: 3, for: 1, int: 3, pre: 2, vig: 2 },
    pv: 24,
    pvMax: 28,
    pe: 14,
    peMax: 18,
    san: 26,
    sanMax: 40,
    difficulty: "20",
    infraction: 0,
    nex: 30,
    trainingScale: 1,
    phobia: "Silêncio repentino após ruído mecânico",
  };
}
