import type {
  AssimilacaoInstinctKey,
  AssimilacaoKnowledgeKey,
  AssimilacaoPracticeKey,
} from "@/lib/systems/assimilacao";
import type { CampaignSystem } from "@/lib/systems/types";
import type { WorldClockWeather } from "@/lib/v5/types";

export type SceneBiome =
  | "refuge"
  | "forest"
  | "ruins"
  | "water"
  | "road"
  | "plains"
  | "swamp"
  | "hills"
  | "desert"
  | "coast"
  | "cave"
  | "tundra"
  | "assimilated";

export const SCENE_BIOMES: Array<{ id: SceneBiome; label: string }> = [
  { id: "refuge", label: "Refúgio" },
  { id: "forest", label: "Mata" },
  { id: "ruins", label: "Ruínas" },
  { id: "water", label: "Rio / Lago" },
  { id: "road", label: "Estrada" },
  { id: "plains", label: "Campo" },
  { id: "swamp", label: "Pântano" },
  { id: "hills", label: "Morro" },
  { id: "desert", label: "Deserto" },
  { id: "coast", label: "Costa" },
  { id: "cave", label: "Caverna" },
  { id: "tundra", label: "Tundra" },
  { id: "assimilated", label: "Assimilada" },
];

export interface GeneratedScene {
  id: string;
  title: string;
  weather: WorldClockWeather;
  situation: string;
  suggestedTestLabel: string;
  assimInstinct?: AssimilacaoInstinctKey;
  assimAptitude?: AssimilacaoKnowledgeKey | AssimilacaoPracticeKey;
  v5Pool?: number;
  effect: string;
  threatHint?: string;
}

const WEATHER_POOL: Record<CampaignSystem, WorldClockWeather[]> = {
  assimilacao: ["nublado", "chuva", "neblina", "tempestade", "frio", "limpo"],
  vtm_v5: ["nublado", "neblina", "chuva", "limpo", "frio"],
  vtm_v20: ["nublado", "neblina", "chuva", "limpo", "frio"],
  ordem_paranormal: ["tempestade", "neblina", "chuva", "nublado"],
  beyonders: ["neblina", "chuva", "nublado", "limpo"],
  etmos: ["limpo","nublado","chuva"],
  generic: ["limpo", "nublado", "chuva", "neblina"],
};

const ASSIM_BIOME_SCENES: Record<
  SceneBiome,
  Array<Omit<GeneratedScene, "id" | "weather">>
> = {
  refuge: [
    {
      title: "Inspeção de Perímetro",
      situation: "Movimento suspeito próximo à cerca externa durante a troca de turno.",
      suggestedTestLabel: "Percepção + Segurança",
      assimInstinct: "percepcao",
      assimAptitude: "seguranca",
      effect: "Se falhar ou gerar Pressão: uma fenda na defesa atrai atenção na próxima noite.",
      threatHint: "Batedor Assimilado",
    },
    {
      title: "Atrito no Estoque",
      situation: "Rações desaparecidas ou água contaminada em um dos tonéis do acampamento.",
      suggestedTestLabel: "Sagacidade + Sobrevivência",
      assimInstinct: "sagacidade",
      assimAptitude: "sobrevivencia",
      effect: "Risco de perder 1 de Água ou Plantas se o problema não for contido.",
    },
  ],
  forest: [
    {
      title: "Clareira Silenciosa",
      situation: "Os pássaros calam de repente; marcas recentes de garras nos troncos.",
      suggestedTestLabel: "Percepção + Sobrevivência",
      assimInstinct: "percepcao",
      assimAptitude: "sobrevivencia",
      effect: "Sucesso revela trilha segura (+1 Animais ou Madeira); Pressão desperta predador.",
      threatHint: "Fera Mutante",
    },
    {
      title: "Madeira Útil Sob Cipós",
      situation: "Galpão florestal parcialmente soterrado com tábuas secas e ferramentas.",
      suggestedTestLabel: "Potência + Manufaturas",
      assimInstinct: "potencia",
      assimAptitude: "manufaturas",
      effect: "Rende +2 Madeira, mas o barulho ecoa pela mata.",
    },
  ],
  ruins: [
    {
      title: "Laje Instável",
      situation: "O segundo andar range sob os pés enquanto algo se arrasta no corredor ao lado.",
      suggestedTestLabel: "Reação + Atletismo",
      assimInstinct: "reacao",
      assimAptitude: "atletismo",
      effect: "Falha causa ferimento leve; sucesso garante acesso ao cofre/farmácia (+1 Minerais).",
      threatHint: "Errante das Ruínas",
    },
    {
      title: "Rádio com Estática",
      situation: "Um transmissor antigo pisca intermitentemente com voz distorcida.",
      suggestedTestLabel: "Sagacidade + Engenharia",
      assimInstinct: "sagacidade",
      assimAptitude: "engenharia",
      effect: "Decifrar revela um setor no mapa como Confirmado ou aviso de ameaça.",
    },
  ],
  water: [
    {
      title: "Margem Turva",
      situation: "Espuma oleosa desce pela correnteza; é preciso testar antes de encher os cantis.",
      suggestedTestLabel: "Sagacidade + Biologia",
      assimInstinct: "sagacidade",
      assimAptitude: "biologia",
      effect: "Sucesso garante +2 Água limpa; falha contamina 1 reserva de Água.",
    },
  ],
  road: [
    {
      title: "Comboio Abandonado",
      situation: "Veículos bloqueiam a pista; um sinalizador ainda solta fumaça fraca.",
      suggestedTestLabel: "Percepção + Geografia",
      assimInstinct: "percepcao",
      assimAptitude: "geografia",
      effect: "Permite mapear atalho seguro ou recuperar +1 Minerais / +1 Madeira.",
      threatHint: "Saqueadores da Estrada",
    },
  ],
  plains: [
    {
      title: "Céu Aberto, Zero Cobertura",
      situation: "Silhuetas cruzam a linha do horizonte a menos de trezentos metros.",
      suggestedTestLabel: "Reação + Furtividade",
      assimInstinct: "reacao",
      assimAptitude: "furtividade",
      effect: "Sucesso evita confronto; Pressão força fuga ou combate exposto.",
      threatHint: "Bando Errante",
    },
  ],
  swamp: [
    {
      title: "Gás de Pântano & Esporos",
      situation: "Bolhas sobem da lama fétida liberando névoa esverdeada ao redor do grupo.",
      suggestedTestLabel: "Resolução + Sobrevivência",
      assimInstinct: "resolucao",
      assimAptitude: "sobrevivencia",
      effect: "Falha impõe +1 Pressão; sucesso permite coletar +1 Biomassa ou +1 Plantas.",
    },
  ],
  hills: [
    {
      title: "Mirante na Pedreira",
      situation: "Ponto elevado oferece visão limpa de 2 hexágonos ao redor, mas o vento traz uivos.",
      suggestedTestLabel: "Percepção + Geografia",
      assimInstinct: "percepcao",
      assimAptitude: "geografia",
      effect: "Revela 2 setores vizinhos como Rumor ou Confirmado.",
    },
  ],
  assimilated: [
    {
      title: "Pulso da Assimilação",
      situation: "A vegetação pulsa em uníssono; o ar tem gosto metálico e memórias estranhas invadem a mente.",
      suggestedTestLabel: "Resolução + Biologia",
      assimInstinct: "resolucao",
      assimAptitude: "biologia",
      effect: "Teste de Assimilação imediato ou +1 Pressão de Colapso. Sucesso colhe +2 Biomassa.",
      threatHint: "Núcleo Assimilado",
    },
  ],
  desert: [
    {
      title: "Tempestade de Poeira Árida",
      situation: "Uma parede de areia seca e cinzas encobre a visibilidade em minutos.",
      suggestedTestLabel: "Sagacidade + Sobrevivência",
      assimInstinct: "sagacidade",
      assimAptitude: "sobrevivencia",
      effect: "Falha consome 1 Água extra do grupo ou atrasa a travessia.",
    },
  ],
  coast: [
    {
      title: "Maré Contaminada",
      situation: "A maré sobe trazendo destroços enferrujados e algas bioluminescentes.",
      suggestedTestLabel: "Percepção + Biologia",
      assimInstinct: "percepcao",
      assimAptitude: "biologia",
      effect: "Sucesso rende +1 Minerais ou Biomassa; Pressão atrai ameaça costeira.",
    },
  ],
  cave: [
    {
      title: "Galeria Subterrânea",
      situation: "O eco de passos retorna de um túnel lateral sem saída aparente.",
      suggestedTestLabel: "Percepção + Segurança",
      assimInstinct: "percepcao",
      assimAptitude: "seguranca",
      effect: "Sucesso revela passagem segura ou depósito (+1 Minerais).",
      threatHint: "Habitante do Subsolo",
    },
  ],
  tundra: [
    {
      title: "Geada Cortante",
      situation: "O vento congelante ameaça apagar fogueiras e congelar cantis.",
      suggestedTestLabel: "Potência + Sobrevivência",
      assimInstinct: "potencia",
      assimAptitude: "sobrevivencia",
      effect: "Falha causa fadiga (Cansado) até o grupo se aquecer.",
    },
  ],
};

const SYSTEM_SCENES: Record<
  Exclude<CampaignSystem, "assimilacao">,
  Array<Omit<GeneratedScene, "id" | "weather">>
> = {
  vtm_v5: [
    {
      title: "Ressonância Colérica no Beco",
      situation: "Um mortal em fúria discute ao telefone sob um poste piscando — sangue quente e fácil.",
      suggestedTestLabel: "Autocontrole / Fome (4 dados)",
      v5Pool: 4,
      effect: "Se ceder: alivia Fome, mas deixa testemunha ou câmera de segurança.",
      threatHint: "Agente da Segunda Inquisição",
    },
    {
      title: "Olhar do Xerife",
      situation: "Um carro preto estaciona devagar na esquina com os faróis apagados.",
      suggestedTestLabel: "Raciocínio + Furtividade (5 dados)",
      v5Pool: 5,
      effect: "Falha aumenta +1 Tensão da Máscara ou gera dívida com o Xerife.",
    },
  ],
  vtm_v20: [
    {
      title: "Quebra de Silêncio",
      situation: "Sirenes se aproximam do território após um grito abafado no prédio vizinho.",
      suggestedTestLabel: "Manipulação + Lábia",
      effect: "Contenção imediata ou +1 Tensão do Domínio.",
      threatHint: "Patrulha Policial",
    },
  ],
  ordem_paranormal: [
    {
      title: "Fissura na Membrana",
      situation: "Relógios param às 03:17 e sombras se alongam na direção oposta à luz.",
      suggestedTestLabel: "Vontade / Ocultismo",
      effect: "Aumenta a instabilidade da Membrana se não for investigado.",
      threatHint: "Criatura de Sangue/Morte",
    },
    {
      title: "Eco no Gravador",
      situation: "Um aparelho desligado começa a reproduzir frases da última vítima.",
      suggestedTestLabel: "Investigação / Percepção",
      effect: "Entrega pista-chave para o Quadro de Investigação.",
    },
  ],
  beyonders: [
    {
      title: "Sussurro na Névoa Espessa",
      situation: "Um lampião a gás muda para chama azulada e revela pegadas que não pertencem a ninguém ali.",
      suggestedTestLabel: "Espiritualidade / Percepção",
      effect: "Risco de +1 Corrupção/Caos em falha crítica.",
      threatHint: "Sequência Descontrolada",
    },
  ],
  etmos: [{title:"O muro que respira",situation:"Uma lamparina revela um portal na calçada da escola.",
    suggestedTestLabel:"Mente ou Conjuração",effect:"A passagem abre para o Fantástico."}],
  generic: [
    {
      title: "Imprevisto no Caminho",
      situation: "Um obstáculo inesperado bloqueia a rota principal e exige decisão rápida.",
      suggestedTestLabel: "Percepção / Sobrevivência",
      effect: "Atraso de 1 turno ou oportunidade de vantagem tática.",
    },
  ],
};

export const classicOrdemScenes = SYSTEM_SCENES.ordem_paranormal;

export function generatePlayableScene(
  system: CampaignSystem,
  options?: {
    biome?: SceneBiome;
    customEvents?: Array<Omit<GeneratedScene, "id" | "weather">>;
    rng?: () => number;
  }
): GeneratedScene {
  const rand = options?.rng ?? Math.random;
  const weathers = WEATHER_POOL[system] ?? WEATHER_POOL.generic;
  const weather = weathers[Math.floor(rand() * weathers.length)] ?? "nublado";

  const basePool =
    system === "assimilacao"
      ? ASSIM_BIOME_SCENES[options?.biome ?? "forest"] ?? ASSIM_BIOME_SCENES.forest
      : SYSTEM_SCENES[system] ?? SYSTEM_SCENES.generic;

  const combined = [...basePool, ...(options?.customEvents ?? [])];
  const picked = combined[Math.floor(rand() * combined.length)] ?? combined[0];

  return {
    ...picked,
    id: `scene_${Math.floor(rand() * 100000)}`,
    weather,
  };
}
