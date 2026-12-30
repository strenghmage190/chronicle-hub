export type OrdemRestCondition =
  | "precaria"
  | "normal"
  | "confortavel"
  | "luxuosa";

export type OrdemInterludeActionId =
  | "dormir"
  | "relaxar"
  | "alimentar"
  | "revisar"
  | "ler"
  | "exercitar"
  | "manutencao";

export type OrdemMealType =
  | "nutritivo"
  | "energetico"
  | "favorito"
  | "rapido";

export const ORDEM_REST_CONDITIONS: ReadonlyArray<{
  id: OrdemRestCondition;
  label: string;
  multiplierLabel: string;
  desc: string;
}> = [
  {
    id: "precaria",
    label: "Precária",
    multiplierLabel: "×0,5",
    desc: "Chão frio, abrigo improvisado ou sem privacidade (mín. 1).",
  },
  {
    id: "normal",
    label: "Normal",
    multiplierLabel: "×1",
    desc: "Cama comum ou alojamento padrão da Ordo Realitas.",
  },
  {
    id: "confortavel",
    label: "Confortável",
    multiplierLabel: "×2",
    desc: "Hotel ou refúgio seguro e silencioso.",
  },
  {
    id: "luxuosa",
    label: "Luxuosa",
    multiplierLabel: "×3",
    desc: "Acomodação de alto padrão com suporte completo.",
  },
];

export const ORDEM_INTERLUDE_ACTIONS: ReadonlyArray<{
  id: OrdemInterludeActionId;
  label: string;
  category: "recuperacao" | "preparo";
  summary: string;
}> = [
  {
    id: "dormir",
    label: "Dormir",
    category: "recuperacao",
    summary: "Recupera PV e PE (ou PD) conforme a condição do descanso.",
  },
  {
    id: "relaxar",
    label: "Relaxar",
    category: "recuperacao",
    summary: "Recupera SAN (ou PD) conforme a condição + 1 por companheiro.",
  },
  {
    id: "alimentar",
    label: "Alimentar-se",
    category: "recuperacao",
    summary: "Refeição nutritiva, energética, favorita (+2 SAN/PD) ou rápida.",
  },
  {
    id: "revisar",
    label: "Revisar Caso",
    category: "preparo",
    summary: "+5 no próximo teste de investigação ou pista relacionada.",
  },
  {
    id: "ler",
    label: "Ler",
    category: "preparo",
    summary: "Recebe +1d6 para somar em um teste de INT ou PRE até o fim da missão.",
  },
  {
    id: "exercitar",
    label: "Exercitar-se",
    category: "preparo",
    summary: "Recebe +1d6 para somar em um teste de AGI, FOR ou VIG até o fim da missão.",
  },
  {
    id: "manutencao",
    label: "Manutenção",
    category: "preparo",
    summary: "Repara item danificado ou ajusta equipamento de campo.",
  },
];

export function calcOrdemInterludeRecovery(input: {
  action: OrdemInterludeActionId;
  condition: OrdemRestCondition;
  pePerTurn: number;
  usePd: boolean;
  mealType?: OrdemMealType;
  companions?: number;
}): {
  pvGain: number;
  peGain: number;
  sanGain: number;
  pdGain: number;
  note: string;
} {
  const base = Math.max(1, Math.trunc(input.pePerTurn || 1));
  const recovered =
    input.condition === "precaria"
      ? Math.max(1, Math.floor(base * 0.5))
      : input.condition === "confortavel"
        ? base * 2
        : input.condition === "luxuosa"
          ? base * 3
          : base;

  if (input.action === "dormir") {
    return {
      pvGain: recovered,
      peGain: input.usePd ? 0 : recovered,
      sanGain: 0,
      pdGain: input.usePd ? recovered : 0,
      note: input.usePd
        ? `Recupera ${recovered} PV e ${recovered} PD.`
        : `Recupera ${recovered} PV e ${recovered} PE.`,
    };
  }

  if (input.action === "relaxar") {
    const bonus = Math.max(0, Math.trunc(input.companions ?? 0));
    const total = recovered + bonus;
    return {
      pvGain: 0,
      peGain: 0,
      sanGain: input.usePd ? 0 : total,
      pdGain: input.usePd ? total : 0,
      note: input.usePd
        ? `Recupera ${total} PD (${recovered} base${bonus > 0 ? ` + ${bonus} por companhia` : ""}).`
        : `Recupera ${total} SAN (${recovered} base${bonus > 0 ? ` + ${bonus} por companhia` : ""}).`,
    };
  }

  if (input.action === "alimentar") {
    const meal = input.mealType ?? "nutritivo";
    if (meal === "favorito") {
      return {
        pvGain: 0,
        peGain: 0,
        sanGain: input.usePd ? 0 : 2,
        pdGain: input.usePd ? 2 : 0,
        note: input.usePd
          ? "Prato favorito: recupera +2 PD."
          : "Prato favorito: recupera +2 SAN.",
      };
    }
    if (meal === "energetico") {
      return {
        pvGain: 0,
        peGain: 0,
        sanGain: 0,
        pdGain: 0,
        note: "Energético: dobra a recuperação de PE/PD ao Dormir neste interlúdio.",
      };
    }
    if (meal === "rapido") {
      return {
        pvGain: 0,
        peGain: 0,
        sanGain: 0,
        pdGain: 0,
        note: "Prato rápido: libera tempo narrativo e foco tático na cena.",
      };
    }
    return {
      pvGain: 0,
      peGain: 0,
      sanGain: 0,
      pdGain: 0,
      note: "Prato nutritivo: dobra a recuperação de PV ao Dormir neste interlúdio.",
    };
  }

  if (input.action === "revisar") {
    return {
      pvGain: 0,
      peGain: 0,
      sanGain: 0,
      pdGain: 0,
      note: "Concede +5 no próximo teste de Investigação ou análise de pista.",
    };
  }

  if (input.action === "ler") {
    return {
      pvGain: 0,
      peGain: 0,
      sanGain: 0,
      pdGain: 0,
      note: "Concede +1d6 em um teste de INT ou PRE até o fim da missão.",
    };
  }

  if (input.action === "exercitar") {
    return {
      pvGain: 0,
      peGain: 0,
      sanGain: 0,
      pdGain: 0,
      note: "Concede +1d6 em um teste de AGI, FOR ou VIG até o fim da missão.",
    };
  }

  return {
    pvGain: 0,
    peGain: 0,
    sanGain: 0,
    pdGain: 0,
    note: "Item reparado ou calibrado para a próxima operação.",
  };
}

export const ORDEM_CONDITIONS: ReadonlyArray<{
  id: string;
  name: string;
  summary: string;
  category: "fisica" | "mental" | "sensorial" | "paralisia";
}> = [
  { id: "asfixiado", name: "Asfixiado", summary: "Prenda o ar por VIG rodadas. Depois, Fortitude DT 5 (+5 por teste anterior). Falha causa inconsciência e perda de 1d6 PV por rodada.", category: "fisica" },
  { id: "confuso", name: "Confuso", summary: "No turno, role 1d6. 1 anda em direção aleatória, 2–3 balbucia, 4–5 ataca o mais próximo ou a si mesmo, 6 se recupera.", category: "mental" },
  { id: "doente", name: "Doente", summary: "Aplique os efeitos da doença contraída.", category: "fisica" },
  { id: "em-chamas", name: "Em chamas", summary: "1d6 de fogo no início do turno. Apague com ação padrão ou imersão em água.", category: "fisica" },
  { id: "enlouquecendo", name: "Enlouquecendo", summary: "Três inícios de turno na cena levam à insanidade. Use Socorro ou recupere SAN.", category: "mental" },
  { id: "enredado", name: "Enredado", summary: "Lento, vulnerável e −1d20 em ataques.", category: "paralisia" },
  { id: "envenenado", name: "Envenenado", summary: "Consulte o veneno para efeito e duração. Os danos recorrentes se acumulam.", category: "fisica" },
  { id: "esmorecido", name: "Esmorecido", summary: "−2d20 em testes de INT e PRE.", category: "mental" },
  { id: "fascinado", name: "Fascinado", summary: "−2d20 em Percepção. Só pode observar o foco até ser sacudido ou sofrer uma ação hostil.", category: "mental" },
  { id: "fatigado", name: "Fatigado", summary: "Fraco e vulnerável. Uma nova aplicação causa exaustão.", category: "fisica" },
  { id: "imovel", name: "Imóvel", summary: "Todo deslocamento cai a zero.", category: "paralisia" },
  { id: "inconsciente", name: "Inconsciente", summary: "Indefeso e sem ações ou reações. Sacudir para acordar exige uma ação padrão.", category: "fisica" },
  { id: "morrendo", name: "Morrendo", summary: "Três inícios de turno na cena levam à morte. Use Medicina em Socorro.", category: "fisica" },
  { id: "ofuscado", name: "Ofuscado", summary: "−1d20 em ataques e em Percepção.", category: "sensorial" },
  { id: "pasmo", name: "Pasmo", summary: "Não pode realizar ações.", category: "mental" },
  { id: "perturbado", name: "Perturbado", summary: "Abaixo da metade da SAN. Sofre um efeito de insanidade na primeira ocorrência da cena.", category: "mental" },
  { id: "petrificado", name: "Petrificado", summary: "Inconsciente e com resistência a dano 10.", category: "paralisia" },
  { id: "surpreendido", name: "Surpreendido", summary: "Desprevenido e sem ações.", category: "fisica" },
  { id: "abalado", name: "Abalado", summary: "−1d20 em testes. Se ficar Abalado novamente, vira Apavorado.", category: "mental" },
  { id: "agarrado", name: "Agarrado", summary: "Desprevenido e imóvel; −1d20 em ataques, só ataca com armas leves.", category: "paralisia" },
  { id: "alquebrado", name: "Alquebrado", summary: "Custo em PE de habilidades e rituais aumenta em +1 PE.", category: "mental" },
  { id: "apavorado", name: "Apavorado", summary: "−2d20 em testes de perícia e deve fugir da fonte do medo.", category: "mental" },
  { id: "atordoado", name: "Atordoado", summary: "Desprevenido e não pode fazer ações.", category: "paralisia" },
  { id: "caido", name: "Caído", summary: "1,5 m de movimento e −2d20 em ataques corpo a corpo. Defesa −5 contra corpo a corpo e +5 contra disparos.", category: "fisica" },
  { id: "cego", name: "Cego", summary: "Desprevenido e lento; falha em Percepção visual; −2d20 em testes de AGI/FOR.", category: "sensorial" },
  { id: "debilitado", name: "Debilitado", summary: "−2d20 em testes de AGI, FOR e VIG.", category: "fisica" },
  { id: "desprevenido", name: "Desprevenido", summary: "−5 na Defesa e −1d20 em Reflexos.", category: "sensorial" },
  { id: "enjoado", name: "Enjoado", summary: "Só pode realizar uma ação padrão ou de movimento por turno.", category: "fisica" },
  { id: "exausto", name: "Exausto", summary: "Debilitado, lento e vulnerável.", category: "fisica" },
  { id: "fraco", name: "Fraco", summary: "−1d20 em testes de AGI, FOR e VIG.", category: "fisica" },
  { id: "frustrado", name: "Frustrado", summary: "−1d20 em testes de INT e PRE.", category: "mental" },
  { id: "indefeso", name: "Indefeso", summary: "Desprevenido, −10 na Defesa e falha em Reflexos.", category: "paralisia" },
  { id: "lento", name: "Lento", summary: "Deslocamento reduzido à metade; não pode correr ou investir.", category: "fisica" },
  { id: "machucado", name: "Machucado", summary: "Metade ou menos dos PV máximos.", category: "fisica" },
  { id: "paralisado", name: "Paralisado", summary: "Imóvel e indefeso; só pode realizar ações mentais.", category: "paralisia" },
  { id: "sangrando", name: "Sangrando", summary: "No início do turno, Vigor DT 20. Sucesso estabiliza. Falha custa 1d6 PV. Medicina DT 20 também estabiliza.", category: "fisica" },
  { id: "surdo", name: "Surdo", summary: "Sem percepção auditiva, −2d20 em Iniciativa e condição ruim para conjurar.", category: "sensorial" },
  { id: "vulneravel", name: "Vulnerável", summary: "−2 na Defesa.", category: "fisica" },
];

export const ORDEM_DIFFICULTY_TABLE: ReadonlyArray<{
  dt: number;
  label: string;
  example: string;
}> = [
  { dt: 15, label: "Fácil", example: "Pista superficial, salto curto" },
  { dt: 20, label: "Médio", example: "Estancar sangramento, acalmar Enlouquecendo, arrombamento padrão, Custo Paranormal base" },
  { dt: 25, label: "Difícil", example: "Decifrar ocultismo antigo, escalar sob chuva, hackear servidor" },
  { dt: 30, label: "Muito Difícil", example: "Feito heroico sob fogo pesado ou anomalia extrema" },
  { dt: 35, label: "Quase Impossível", example: "Proeza extraordinária contra o Outro Lado" },
];

export const ORDEM_MEMBRANE_RULES: ReadonlyArray<{
  state: number;
  label: string;
  summary: string;
}> = [
  { state: 0, label: "Intacta", summary: "Rituais exigem foco total; criaturas não se manifestam livremente." },
  { state: 1, label: "Estável", summary: "Fenômenos sutis surgem; rituais funcionam sem bônus nem penalidades." },
  { state: 2, label: "Danificada", summary: "Rituais podem ser conjurados com facilidade; criaturas ganham força." },
  { state: 3, label: "Arruinada", summary: "Rituais custam menos ou causam efeitos ampliados; ambiente hostil." },
  { state: 4, label: "Rompida", summary: "O Outro Lado invade a Realidade; manifestações sem restrição." },
];
