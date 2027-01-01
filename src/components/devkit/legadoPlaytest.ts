import { TRAINING_NEX } from "@/lib/systems/ordemLegado";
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
      repouso: "O relógio parou às 03h17. Então por que ainda ouço o ponteiro?",
      sacrificio: "Pronto. Uma possibilidade a menos. Viu o que se mexeu na fresta?",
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

// As outras perícias do catálogo também falam, sem entrar na amostra de treinos da bancada.
const fieldVoices: Record<string, LegadoSkillDef["voices"] & { face: string }> = {
  Acrobacia: {
    face: "acrobacia",
    repouso: "O vitral já está quebrado. Passe pelo buraco onde ficava o rosto do santo.",
    sacrificio: "Deixe o casaco no prego. Você passa.",
    perturbado: "Por um instante o chão ficou em cima. Por um instante você soube voar.",
  },
  Adestramento: {
    face: "adestramento",
    repouso: "Ele parou de latir quando você disse o nome da desaparecida.",
    sacrificio: "Solte a guia. Ele sabe o caminho de volta.",
    perturbado: "O cão trouxe outra aliança. Quantas vezes ela se casou?",
  },
  Artes: {
    face: "artes",
    repouso: "Olhe a tinta sob a unha do retratado. Foi ele quem pintou o próprio enterro.",
    sacrificio: "Raspe o verniz. A assinatura está por baixo.",
    perturbado: "Você pintou a porta fechada. Alguém acabou de abrir.",
  },
  Atletismo: {
    face: "atletismo",
    repouso: "A janela da enfermaria fica a um salto da calha. Já fez pior de sapato social.",
    sacrificio: "Largue a mala. Agora corra.",
    perturbado: "Três andares de escada e a mesma mancha de café no patamar.",
  },
  Atualidades: {
    face: "atualidades",
    repouso: "Lembra da foto no jornal de ontem? A ponte caiu antes da ambulância passar.",
    sacrificio: "Esqueça a manchete. Quem pagou o anúncio ao lado?",
    perturbado: "A edição de amanhã traz uma foto sua. Escolheram bem.",
  },
  Ciências: {
    face: "ciencias",
    repouso: "A água no copo está congelada. O café na mesma bandeja ainda ferve.",
    sacrificio: "Gaste a última amostra. Uma gota basta.",
    perturbado: "As células sob a lente se juntaram para formar um olho.",
  },
  Crime: {
    face: "crime",
    repouso: "Duas voltas na fechadura. Quem saiu daqui tinha tempo e uma cópia da chave.",
    sacrificio: "Quebre a gazua lá dentro. Isso compra um minuto.",
    perturbado: "Tem alguém do outro lado ajudando a girar a chave.",
  },
  Diplomacia: {
    face: "diplomacia",
    repouso: "Ofereça café e puxe uma cadeira. Ele ensaiou o depoimento de pé.",
    sacrificio: "Conte uma verdade sua. Espere a dele.",
    perturbado: "Os dois concordaram com você. Só há um homem na sala.",
  },
  Enganação: {
    face: "enganacao",
    repouso: "A recepcionista já chamou você de doutora duas vezes. Assine.",
    sacrificio: "Dê seu nome verdadeiro. O resto ela inventa sozinha.",
    perturbado: "Essa infância que você inventou cheira a pão quente. Que saudade.",
  },
  Fortitude: {
    face: "fortitude",
    repouso: "O gosto de cobre chegou à língua. Ainda dá pra ficar de pé.",
    sacrificio: "Um segundo de dor. Um segundo é seu.",
    perturbado: "Você parou de respirar há cinco minutos. Por que ainda dói?",
  },
  Furtividade: {
    face: "furtividade",
    repouso: "O relógio bate a cada segundo. Pise junto.",
    sacrificio: "Fique no escuro. Deixe a lanterna seguir sozinha pelo corredor.",
    perturbado: "Você prendeu a respiração. A sombra continuou ofegando.",
  },
  Iniciativa: {
    face: "iniciativa",
    repouso: "Olhe o ombro. A mão vai se mexer depois.",
    sacrificio: "Pule a contagem. Vá no dois.",
    perturbado: "Você já viu esse instante. Da última vez esperou demais.",
  },
  Intimidação: {
    face: "intimidacao",
    repouso: "Ponha o gravador quebrado na mesa. Deixe que ele peça pra desligar.",
    sacrificio: "Diga o endereço. Só o número da casa.",
    perturbado: "Ele está olhando por cima do seu ombro. É de lá que vem a sua voz.",
  },
  Intuição: {
    face: "intuicao",
    repouso: "Ele sorriu ao falar da morte dela. Chorou quando você perguntou das chaves.",
    sacrificio: "Guarde a pergunta. Veja o que ele faz com o silêncio.",
    perturbado: "Você sabe o que ele vai dizer. Ele também sabe.",
  },
  Luta: {
    face: "for",
    repouso: "O punho dele está fechado desde que entrou. Abra.",
    sacrificio: "Aceite o primeiro golpe. Fique com o braço.",
    perturbado: "Cada golpe deixa uma marca no seu lado do espelho.",
  },
  Medicina: {
    face: "int",
    repouso: "Dois dedos no pulso. O coração dela falha toda vez que o relógio bate.",
    sacrificio: "Corte a manga. Precisamos ver até onde o preto subiu.",
    perturbado: "O pulso que você está contando vem da mão amputada.",
  },
  "Pilotagem · Aérea": {
    face: "vig",
    repouso: "A pista sumiu na neblina. Conte as luzes da estrada à esquerda.",
    sacrificio: "Desligue o rádio. Escute o motor da direita.",
    perturbado: "A torre pediu licença pra pousar.",
  },
  "Pilotagem · Aquática": {
    face: "aquatica",
    repouso: "A boia de bombordo está seca. Veja até onde o rio recuou.",
    sacrificio: "Corte a amarra. O cais já está afundando.",
    perturbado: "A esteira do barco se estende à sua frente.",
  },
  "Pilotagem · Terrestre": {
    face: "terrestre",
    repouso: "Marcas de pneu na curva. Alguém já tentou fugir por aqui.",
    sacrificio: "Deixe o retrovisor no portão. Cabe.",
    perturbado: "O mesmo carona, pela quarta vez. Agora está no banco de trás.",
  },
  Pontaria: {
    face: "agi",
    repouso: "O vidro da mira embaça a cada suspiro. Espere o intervalo.",
    sacrificio: "Feche um olho. Deixe o mundo do tamanho da moeda.",
    perturbado: "Tem um olho olhando de volta pelo cano.",
  },
  Profissão: {
    face: "profissao",
    repouso: "Você conhece esse carimbo. A repartição fechou há doze anos.",
    sacrificio: "Puxe a via carbonada. O original pode queimar.",
    perturbado: "No livro de ponto, sua assinatura às 03h17. Todos os dias desde 1912.",
  },
  Reflexos: {
    face: "pre",
    repouso: "A lâmpada balançou. Abaixe a cabeça antes que o vidro chegue.",
    sacrificio: "Solte o que está segurando. Use as duas mãos.",
    perturbado: "Sua mão já estava no ar quando você ouviu o disparo.",
  },
  Religião: {
    face: "religiao",
    repouso: "A ladainha está certa até o último verso. Ali trocaram o nome do santo.",
    sacrificio: "Pule a bênção. Leia o nome sob a cera.",
    perturbado: "Você conhece a oração inteira. Só hoje ouviu a resposta.",
  },
  Sobrevivência: {
    face: "sobrevivencia",
    repouso: "Musgo arrancado das pedras. Arrastaram alguma coisa até o poço.",
    sacrificio: "Apague a fogueira. O vento traz o cheiro da trilha.",
    perturbado: "Suas pegadas saem da mata seis horas antes de você entrar.",
  },
  Tecnologia: {
    face: "tecnologia",
    repouso: "A câmera perdeu dez segundos. O áudio gravou os dez.",
    sacrificio: "Corte a transmissão. Salve o último quadro.",
    perturbado: "A câmera está desligada. A imagem ainda acompanha você.",
  },
};

export function skillVoice(name: string) {
  return LEGADO_SKILLS.find(skill => skill.name === name)?.voices ?? fieldVoices[name];
}

export function skillFace(name: string, attr: string) {
  return LEGADO_SKILLS.find(skill => skill.name === name)?.id ?? fieldVoices[name]?.face ?? attr;
}

interface Mark {
  nex: number;
  label: string;
  detail: string;
  primaryOnly?: boolean;
}

export const LEGADO_ORIGINS = [
  {
    id: "investigador",
    name: "Investigador",
    summary: "Lê salas silenciosas como relatórios ainda abertos.",
    marks: [
      { nex: 5, label: "Faro para Pistas", detail: "Uma vez por cena, 1 PE dá +5 ao procurar pistas." },
      { nex: 25, label: "Olhar de Águia", detail: "Ao usar Faro para Pistas, pode pagar 2 PE por +10." },
      { nex: 45, label: "Intelecto Superior", detail: "+1 em Intelecto, até 6." },
      { nex: 75, label: "Recomeçar o Raciocínio", detail: "Revisar o Caso no interlúdio concede Olhar de Águia sem custo." },
      { nex: 95, label: "Elementar, Meu Caro", detail: "Recebe Gatuno. Se já o tiver, os bônus de Atletismo e Crime passam a +10." },
    ],
  },
  {
    id: "politico",
    name: "Político",
    summary: "Transforma suspeita em concessão antes que a sala esfrie.",
    marks: [
      { nex: 5, label: "Uma Mão Lava a Outra", detail: "+5 em Diplomacia ou Enganação contra autoridade pública." },
      { nex: 25, label: "Propina", detail: "Contra quem aceita dinheiro, 2 PE dão +5, +8, +12 ou +16 em Diplomacia ou Enganação, conforme o crédito." },
      { nex: 45, label: "Vigor Superior", detail: "+1 em Vigor, até 6." },
      { nex: 75, label: "Jeitinho Brasileiro", detail: "Após falhar, cada +2 custa 1d12 de dano mental irredutível, recuperável só ao fim da missão." },
      { nex: 95, label: "Reeleição", detail: "Uma ação completa e toda a SAN restante recuperam metade dos PV e PE máximos." },
    ],
  },
];

export interface LegadoTrailDef {
  id: string;
  name: string;
  blockedSkillId: string;
  blockedSkillName: string;
  summary: string;
  marks: Mark[];
}

// Estas duas trilhas compartilham os marcos de 30 e 50% (pp. 87–91).
const grade = { nex: 30, label: "Grau de Treinamento", detail: "Eleve em um grau cada uma das 2 + 2 × INT perícias escolhidas, até Expert.", primaryOnly: true };
const affinity = { nex: 50, label: "Aumento de Atributo", detail: "+1 em um atributo à escolha, até 6. Escolha também a afinidade paranormal.", primaryOnly: true };

export const LEGADO_TRAILS: LegadoTrailDef[] = [
  {
    id: "aniquilador",
    name: "Aniquilador",
    blockedSkillId: "vontade",
    blockedSkillName: "Vontade",
    summary: "Resolve a anomalia cortando o espaço entre decisão e impacto.",
    marks: [
      { nex: 10, label: "As Favoritas", detail: "Escolha uma arma favorita. Sua categoria diminui em I." },
      { nex: 20, label: "Tática de Combate", detail: "Saque livre da favorita. Quando um ser fica desprevenido, uma reação e 1 PE permitem atacá-lo corpo a corpo." },
      grade,
      { nex: 40, label: "Técnica Secreta", detail: "Redução de categoria II. Ao atacar com a favorita, pague 2 PE por efeito para atingir outro alvo adjacente ao primeiro e ao alcance ou somar 1 ao multiplicador crítico." },
      affinity,
      { nex: 60, label: "Técnica Sublime", detail: "Novas opções da técnica. Letal amplia a margem em 2 ou em 5 se usado duas vezes. Perfurante ignora até 5 de RD." },
      { nex: 70, label: "Técnica Superior", detail: "Por 5 PE por efeito, aumente o alcance em um passo ou conjure um ritual de 1º círculo ao acertar, pagando também o ritual." },
      { nex: 80, label: "Sempre Equipado", detail: "Um bolso dimensional mantém a favorita sempre acessível." },
      { nex: 90, label: "Finalizar o Serviço", detail: "Um crítico com a favorita permite outro ataque como ação livre." },
      { nex: 99, label: "Máquina de Matar", detail: "Redução de categoria III, +2 de margem e mais um dado de dano. Por 5 PE, converta todo o dano no elemento de afinidade." },
    ],
  },
  {
    id: "comandante",
    name: "Comandante de Campo",
    blockedSkillId: "fortitude",
    blockedSkillName: "Fortitude",
    summary: "Ouve os passos da equipe através da parede. Falta um par.",
    marks: [
      { nex: 10, label: "Inspirar Confiança", detail: "Uma reação e 2 PE permitem a um aliado em alcance curto repetir o teste que acabou de fazer." },
      { nex: 20, label: "Inspirar Potencial", detail: "Ao inspirar, pague mais 2 PE para acrescentar 2d20 à nova rolagem." },
      grade,
      { nex: 40, label: "Estrategista", detail: "Uma ação padrão e 1 PE por aliado em alcance curto, até INT aliados. Cada um ganha um movimento no próximo turno." },
      affinity,
      { nex: 60, label: "Brecha na Guarda", detail: "Uma vez por rodada, após dano de aliado em inimigo próximo, uma reação e 2 PE permitem um ataque extra seu ou de aliado próximo. Inspirar Confiança e Estrategista passam a alcance médio." },
      { nex: 70, label: "Pulmões Potentes", detail: "As duas habilidades chegam a alcance longo. Por 1 PE ignore a penalidade de terreno difícil e escalada até o fim do turno." },
      { nex: 80, label: "Liderar em Combate", detail: "Uma ação padrão e 2 PE concedem a cada aliado em alcance longo uma padrão extra no próximo turno." },
      { nex: 90, label: "Indicar Fraquezas", detail: "Aliados sob suas habilidades de trilha recebem +1 na margem de ameaça e +2 para acertar ataques." },
      { nex: 99, label: "Oficial Comandante", detail: "Uma ação completa e 5 PE dão aos aliados em alcance longo uma padrão extra no próximo turno e imunidade a terreno difícil." },
    ],
  },
];

export function secondaryPowers(trail: LegadoTrailDef, nex: number, choices: number[]) {
  const count = TRAINING_NEX.filter(n => n <= nex && choices.includes(n)).length;
  return trail.marks.filter(mark => !mark.primaryOnly).slice(0, count);
}

export const INFRACTION_LEVELS: { level: InfractionLevel; label: string; note: string }[] = [
  { level: 0, label: "Nenhuma", note: "Registro regular" },
  { level: 1, label: "Leve", note: "Advertência arquivada no dossiê" },
  { level: 2, label: "Média", note: "Supervisão obrigatória em campo" },
  { level: 3, label: "Grave", note: "AGENTE EXPULSO" },
];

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
  return Math.min(6, safeBase + madnessBoostAmount(san, sanMax));
}

export function legadoSkillRoll(
  attrValue: number,
  training: number,
  craftBonus: number,
  trades: number,
  fixedBonus = 0,
) {
  return pool("legado", Math.max(0, Math.floor(attrValue)), training + fixedBonus + craftBonus, trades);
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
  pe: number;
  san: number;
  difficulty: string;
  infraction: InfractionLevel;
  nex: number;
  phobia: string;
}

export function scenarioSeed(stress: Stress): LegadoScenarioSeed {
  if (stress === "Texto Longo") {
    return {
      agentName: "Helena Beatriz Vasconcelos de Albuquerque e Moura",
      agencyCode: "TAU-0317-EXEMPLAR-NORDESTE",
      clueTitle: "Porta da estação de retransmissão abandonada de Santa Clara do Norte",
      attrs: { agi: 3, for: 1, int: 4, pre: 1, vig: 1 },
      pv: 28,
      pe: 18,
      san: 30,
      difficulty: "22",
      infraction: 1,
      nex: 45,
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
      pe: 0,
      san: 15,
      difficulty: "15",
      infraction: 0,
      nex: 5,
      phobia: "",
    };
  }
  if (stress === "Alerta Crítico") {
    return {
      agentName: "Helena Vasconcelos",
      agencyCode: "TAU-0317",
      clueTitle: "Porta da estação · alarme ativo",
      attrs: { agi: 3, for: 1, int: 4, pre: 1, vig: 2 },
      pv: 5,
      pe: 2,
      san: 4,
      difficulty: "30",
      infraction: 3,
      nex: 50,
      phobia: "Relógios parados às 03h17",
    };
  }
  return {
    agentName: "Helena Vasconcelos",
    agencyCode: "TAU-0317",
    clueTitle: "Porta da estação",
    attrs: { agi: 3, for: 1, int: 3, pre: 1, vig: 1 },
    pv: 24,
    pe: 14,
    san: 24,
    difficulty: "20",
    infraction: 0,
    nex: 30,
    phobia: "Silêncio repentino após ruído mecânico",
  };
}
