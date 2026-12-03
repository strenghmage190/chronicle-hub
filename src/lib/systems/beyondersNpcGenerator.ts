import type {
  Enemy,
  CreatureSkill,
  Attributes,
} from "../../../packages/beyonders-sheet/types";
type Archetype =
  | "Combatente"
  | "Curandeiro(a)"
  | "Desbravador(a)"
  | "Estudioso(a)"
  | "Negociador(a)"
  | "Furtivo(a)"
  | "Sobrevivente";
type Threat = 1 | 2 | 3;

interface NpcState {
  name: string;
  archetype: Archetype;
  role: string;
  threat: Threat;
  personality: string;
  objective: string;
  quirk: string;
  inventory: string[];
  attributes: Attributes;
  skills: CreatureSkill[];
  pathway: string;
}

const FIRST_NAMES_MALE = [
  "Lucas",
  "Arthur",
  "Gabriel",
  "Mateus",
  "Vitor",
  "Pedro",
  "Julio",
  "Tomas",
  "Samuel",
  "Daniel",
  "Hugo",
  "Otavio",
  "Renato",
  "Adler",
  "Edward",
  "Leonard",
  "Sherlock",
  "Derrick",
  "Klein",
  "Alger",
  "Danitz",
  "Emlyn",
  "Benson",
  "Colin",
  "Alistair",
  "Reginald",
  "Barnaby",
  "Charles",
  "Edwin",
  "Francis",
  "George",
  "Herbert",
  "Julian",
  "Percival",
  "Randolph",
  "Silas",
  "Victor",
  "Winston",
  "Vincent",
  "Albert",
  "Alfred",
  "Archibald",
  "Cecil",
  "Edgar",
  "Gideon",
  "Horace",
  "Jasper",
  "Lawrence",
  "Oliver",
  "William",
  "Thomas",
  "James",
  "Robert",
  "John",
  "David",
  "Joseph",
  "Henry",
  "George",
  "Richard",
  "Alexander",
  "Benedict",
  "Clement",
  "Dominic",
  "Elias",
  "Felix",
  "Gregory",
  "Hugh",
  "Isaac",
  "Joseph",
  "Kenneth",
  "Lionel",
  "Marcus",
  "Nathaniel",
  "Patrick",
  "Quentin",
  "Raymond",
  "Sebastian",
  "Timothy",
  "Zachariah",
  "Augustus",
  "Barnabas",
  "Cornelius",
  "Ebenezer",
  "Geoffrey",
  "Hamish",
  "Ignatius",
  "Jocelyn",
  "Lysander",
  "Montgomery",
  "Phineas",
  "Roderick",
  "Taddeo",
  "Ulysses",
  "Valerius",
  "Wallace",
  "Xavier",
  "Yorick",
  "Zebedee",
  "Dante",
];
const FIRST_NAMES_FEMALE = [
  "Clara",
  "Melissa",
  "Alice",
  "Beatriz",
  "Julia",
  "Helena",
  "Sofia",
  "Laura",
  "Cecilia",
  "Marina",
  "Diana",
  "Amanda",
  "Livia",
  "Audrey",
  "Bernadette",
  "Cynthia",
  "Edwina",
  "Fors",
  "Xio",
  "Cattleya",
  "Lovia",
  "Elizabeth",
  "Florence",
  "Beatrice",
  "Adelaide",
  "Constance",
  "Eleanor",
  "Evelyn",
  "Genevieve",
  "Harriet",
  "Isabella",
  "Josephine",
  "Lillian",
  "Mabel",
  "Marian",
  "Millicent",
  "Penelope",
  "Rosamond",
  "Victoria",
  "Winifred",
  "Agnes",
  "Charlotte",
  "Dorothy",
  "Edith",
  "Grace",
  "Jane",
  "Margaret",
  "Martha",
  "Ruth",
  "Sarah",
  "Mary",
  "Elizabeth",
  "Sarah",
  "Emma",
  "Annie",
  "Minnie",
  "Ida",
  "Bertha",
  "Ella",
  "Florence",
  "Ada",
  "Amelia",
  "Caroline",
  "Dorothea",
  "Emmeline",
  "Flora",
  "Georgina",
  "Henrietta",
  "Imogen",
  "Julia",
  "Louisa",
  "Matilda",
  "Octavia",
  "Philippa",
  "Rebecca",
  "Selina",
  "Theresa",
  "Ursula",
  "Violet",
  "Wilhelmina",
  "Anastasia",
  "Bridget",
  "Cordelia",
  "Drusilla",
  "Evangeline",
  "Fidelia",
  "Gwendolyn",
  "Honoria",
  "Isolde",
  "Jemima",
  "Lavinia",
  "Mildred",
  "Ophelia",
  "Prudence",
  "Rowena",
  "Sybil",
  "Tabitha",
  "Vivienne",
  "Zenobia",
  "Estella",
];
const LAST_NAMES = [
  "Uchoa",
  "Clark",
  "Pendelton",
  "Silva",
  "Santos",
  "Oliveira",
  "Souza",
  "Lima",
  "Pereira",
  "Almeida",
  "Costa",
  "Carvalho",
  "Rocha",
  "Moretti",
  "Hall",
  "Watson",
  "Gervais",
  "Blackwood",
  "Vance",
  "Sterling",
  "Moriarty",
  "Lestrade",
  "Hudson",
  "Abraham",
  "Eliot",
  "Smith",
  "Jones",
  "Taylor",
  "Brown",
  "Williams",
  "Wilson",
  "Johnson",
  "Davies",
  "Patel",
  "Wright",
  "Robinson",
  "Thompson",
  "Evans",
  "Walker",
  "Green",
  "Thomas",
  "Roberts",
  "Carter",
  "Harrison",
  "Knight",
  "Marshall",
  "Owen",
  "Palmer",
  "Russell",
  "Sutton",
  "Barker",
  "Bennett",
  "Chapman",
  "Cooper",
  "Foster",
  "Gardner",
  "Hart",
  "Hughes",
  "Jackson",
  "King",
  "Lane",
  "Miller",
  "Nichols",
  "Parker",
  "Porter",
  "Shaw",
  "Simpson",
  "Spencer",
  "Turner",
  "Webb",
  "Abercorn",
  "Baskerville",
  "Cromwell",
  "Darcy",
  "Fitzwilliam",
  "Gallowglass",
  "Hargreaves",
  "Ironwood",
  "Jekyll",
  "Kingsley",
  "Lovelace",
  "Montague",
  "Nightingale",
  "Pemberton",
  "Ravenscroft",
  "Shelley",
  "Trelawney",
  "Underwood",
  "Valerius",
  "Windsor",
  "Campbell",
  "MacDonald",
  "Stewart",
  "Hamilton",
  "Graham",
  "Murray",
  "Douglas",
  "Cameron",
  "Fraser",
  "Hunter",
];

const ROLES: Record<Archetype, string[]> = {
  Combatente: [
    "Guarda",
    "Guerrilheiro",
    "Capanga",
    "Soldado da Fortuna",
    "Mercenário",
    "Protetor",
  ],
  "Curandeiro(a)": [
    "Enfermeiro(a)",
    "Médico(a) de Campo",
    "Boticário(a)",
    "Alquimista",
    "Sacerdote/Sacerdotisa",
  ],
  "Desbravador(a)": [
    "Explorador(a)",
    "Guia Local",
    "Caçador(a) de Recompensas",
    "Cartógrafo(a)",
    "Arqueólogo(a)",
  ],
  "Estudioso(a)": [
    "Pesquisador(a)",
    "Bibliotecário(a)",
    "Escriba",
    "Professor(a)",
    "Historiador(a)",
  ],
  "Negociador(a)": [
    "Diplomata",
    "Comerciante",
    "Taberneiro(a)",
    "Contratante",
    "Informante",
  ],
  "Furtivo(a)": [
    "Ladrão/Ladra",
    "Espião/Espia",
    "Assassino(a)",
    "Contrabandista",
    "Batedor(a)",
  ],
  Sobrevivente: [
    "Eremita",
    "Nômade",
    "Refugiado(a)",
    "Camponês/Camponesa",
    "Mochileiro(a)",
  ],
};

const PERSONALITIES = [
  "Agressivo",
  "Pacífico",
  "Calculista",
  "Sádico",
  "Leal",
  "Traiçoeiro",
  "Melancólico",
  "Otimista",
  "Cauteloso",
  "Arrogante",
  "Paranoico",
  "Curioso",
  "Excêntrico",
  "Misterioso",
  "Impaciente",
  "Fleumático",
  "Sanguíneo",
  "Colérico",
  "Sarcástico",
  "Apático",
  "Ansioso",
  "Ganancioso",
  "Covarde",
  "Valente",
  "Fanático",
  "Obsessivo",
  "Generoso",
  "Honesto",
  "Mentiroso",
  "Supersticioso",
  "Cético",
  "Vaidoso",
  "Tímido",
  "Carismático",
  "Estóico",
  "Brincalhão",
  "Severo",
];

const OBJECTIVES = [
  "Tentando curar uma infecção",
  "Buscando vingança por um aliado morto",
  "Procurando informações sobre um artefato selado",
  "Querendo roubar pertences valiosos",
  "Apenas tentando sobreviver à noite",
  "Procurando abrigo contra os monstros",
  "Procurando por um parente desaparecido",
  "Cumprindo ordens de uma organização misteriosa",
  "Buscando ingredientes para uma poção rara",
  "Tentando saldar uma dívida com a máfia local",
  "Planejando fugir de Backlund",
  "Buscando ser contratado por um Beyonder poderoso",
  "Escondendo-se de caçadores de recompensa",
  "Investigando um assassinato sobrenatural",
  "Procurando um comprador para um item suspeito",
  "Tentando infiltrar-se em uma igreja",
  "Buscando purificar sua corrupção espiritual",
];

const QUIRKS = [
  "Manco(a) de uma perna",
  "Cicatriz profunda no rosto",
  "Tosse seca constante",
  "Fala muito baixo, quase sussurrando",
  "Olha nervosamente ao redor",
  "Usa um amuleto que range",
  "Tem uma mania de limpar as mãos constantemente",
  "Pisca um dos olhos mais do que o normal",
  "Usa roupas muito elegantes, porém sujas",
  "Cheiro constante de enxofre",
  "Sempre brinca com uma moeda nos dedos",
  "Evita contato visual a qualquer custo",
  "Riso nervoso em momentos inadequados",
  "Sussurra para si mesmo em transe",
  "Fica limpando seus óculos repetidamente",
  "Usa um chapéu exageradamente grande",
  "Possui uma unha anormalmente longa e afiada",
  "Tem o hábito de estalar os dedos toda hora",
  "Carrega uma boneca de pano assustadora",
  "Sempre mastiga folhas de chá",
  "Dentes da frente banhados a ouro",
];

const INVENTORY_ITEMS: Record<Archetype, string[]> = {
  Combatente: [
    "Espada curta enferrujada",
    "Armadura de couro gasta",
    "Pedra de amolar",
    "Cantil de água quase vazio",
    "Escudo trincado",
    "Facas de arremesso",
  ],
  "Curandeiro(a)": [
    "Bandagens encardidas",
    "Frasco de álcool pela metade",
    "Bisturi enferrujado",
    "Ervas curativas secas",
    "Bolsa médica de couro",
    "Seringa velha",
  ],
  "Desbravador(a)": [
    "Perna de cabra (alimento)",
    "Corda gasta (10m)",
    "Tocha meio queimada",
    "Bússola quebrada",
    "Luneta arranhada",
    "Mapa desgastado",
  ],
  "Estudioso(a)": [
    "Diário com páginas rasgadas",
    "Tinteiro seco",
    "Pena gasta",
    "Óculos com lente trincada",
    "Livro de história local",
    "Monóculo estranho",
  ],
  "Negociador(a)": [
    "Bolsa com moedas de cobre",
    "Contrato em branco amarelado",
    "Anel de selo sem valor",
    "Carta de recomendação falsa",
    "Frasco de perfume barato",
    "Espelho de bolso",
  ],
  "Furtivo(a)": [
    "Punhal cego",
    "Gazuas simples",
    "Pano escuro para cobrir o rosto",
    "Frasco de veneno vazio",
    "Bomba de fumaça caseira",
    "Corda de seda preta",
  ],
  Sobrevivente: [
    "Pedaço de pão mofado",
    "Faca de cozinha cega",
    "Isqueiro que falha",
    "Retalho de cobertor",
    "Armadilha de coelho enferrujada",
    "Cantil de água suja",
  ],
};

const REAL_SKILLS: Record<Archetype, { name: string; attr: string }[]> = {
  Combatente: [
    { name: "Armas Brancas", attr: "Força/Destreza" },
    { name: "Atletismo", attr: "Força/Vigor" },
    { name: "Briga", attr: "Força" },
    { name: "Intimidação", attr: "Autocontrole" },
  ],
  "Curandeiro(a)": [
    { name: "Medicina", attr: "Inteligência" },
    { name: "Ciências", attr: "Inteligência" },
    { name: "Psicologia", attr: "Percepção" },
    { name: "Prontidão", attr: "Raciocínio" },
  ],
  "Desbravador(a)": [
    { name: "Sobrevivência", attr: "Raciocínio" },
    { name: "Investigação (Dedução)", attr: "Percepção" },
    { name: "Atletismo", attr: "Força/Vigor" },
    { name: "Navegação e Astronomia", attr: "Raciocínio" },
  ],
  "Estudioso(a)": [
    { name: "Acadêmicos", attr: "Inteligência" },
    { name: "Investigação (Dedução)", attr: "Percepção" },
    { name: "Ocultismo", attr: "Inteligência" },
    { name: "Religião", attr: "Inteligência" },
  ],
  "Negociador(a)": [
    { name: "Enganação (Lábia)", attr: "Manipulação" },
    { name: "Empatia com Animais", attr: "Manipulação" },
    { name: "Diplomacia", attr: "Carisma" },
    { name: "Etiqueta", attr: "Carisma" },
  ],
  "Furtivo(a)": [
    { name: "Furtividade", attr: "Destreza" },
    { name: "Ladinagem (Mãos Leves)", attr: "Destreza" },
    { name: "Arrombamento", attr: "Destreza" },
    { name: "Disfarce", attr: "Manipulação" },
  ],
  Sobrevivente: [
    { name: "Sobrevivência", attr: "Raciocínio" },
    { name: "Furtividade", attr: "Destreza" },
    { name: "Prontidão", attr: "Raciocínio" },
    { name: "Atletismo", attr: "Força/Vigor" },
  ],
};

const PATHWAYS = [
  "Tolo",
  "Visionário",
  "Porta",
  "Erro",
  "Sol",
  "Tirano",
  "Enforcado",
  "Torre Branca",
  "Trevas",
  "Morte",
  "Gigante",
  "Demônio",
  "Padre Vermelho",
  "Eremita",
  "Paragon",
  "Lua",
  "Mãe",
  "Abismo",
  "Acorrentado",
  "Imperador Negro",
  "Justiceiro",
  "Roda da Fortuna",
  "Patriarca",
  "Devorador",
  "Véu",
  "Éon Eterno",
];

const PATHWAY_ABILITIES: Record<
  string,
  {
    name: string;
    actionType: "Ação Principal" | "Ação Livre" | "Reação" | "Passivo";
    description: string;
  }
> = {
  Tolo: {
    name: "Origami Substitutivo",
    actionType: "Reação",
    description:
      "Troca de lugar com um clone de papel ao sofrer um ataque (Custo: 2 PE).",
  },
  Visionário: {
    name: "Fantasma Cognitivo",
    actionType: "Ação Livre",
    description:
      "Gasta 3 PE para ficar invisível aos olhos de um oponente até atacá-lo.",
  },
  Porta: {
    name: "Exílio Espacial",
    actionType: "Ação Livre",
    description: "Gasta 2 PE para teleportar-se a até 9 metros de distância.",
  },
  Erro: {
    name: "Roubo de Conceito",
    actionType: "Ação Principal",
    description:
      "Gasta 3 PE para roubar um buff ativo de um alvo adjacente por 1 rodada.",
  },
  Sol: {
    name: "Luz de Purificação",
    actionType: "Ação Principal",
    description:
      "Emana luz sagrada. Causa +2d6 de dano solar extra contra fantasmas, mortos-vivos e demônios (Custo: 3 PE).",
  },
  Tirano: {
    name: "Canto da Tempestade",
    actionType: "Ação Principal",
    description:
      "Gasta 4 PE para disparar um cone de vento e relâmpagos de 5 metros causandos 1d10 de dano.",
  },
  Enforcado: {
    name: "Dreno de Carne",
    actionType: "Passivo",
    description:
      "Recupera 1d8 PV sempre que infligir dano a um inimigo com a condição Sangramento.",
  },
  "Torre Branca": {
    name: "Análise Lógica",
    actionType: "Ação Livre",
    description:
      "Analisa o oponente. Concede +2 dados no próximo teste de um aliado próximo (Custo: 1 PE).",
  },
  Trevas: {
    name: "Manto da Noite",
    actionType: "Passivo",
    description:
      "Enquanto estiver na penumbra, todos os ataques direcionados a você sofrem desvantagem.",
  },
  Morte: {
    name: "Toque Gélido",
    actionType: "Ação Principal",
    description:
      "Gasta 2 PE para imbuir ataque com frio. Causa +1d6 dano de frio e reduz movimento do alvo à metade.",
  },
  Gigante: {
    name: "Carapaça de Basalto",
    actionType: "Passivo",
    description:
      "Torna-se imune a efeitos de empurrão ou derrubada. Concede +1 ponto de Absorção de dano física.",
  },
  Demônio: {
    name: "Fogo Sulfúrico",
    actionType: "Ação Livre",
    description:
      "Imbui arma com fogo. Próximo ataque causa +1d6 dano de fogo e aplica Queimadura (Custo: 2 PE).",
  },
  "Padre Vermelho": {
    name: "Provocação Provocativa",
    actionType: "Ação Livre",
    description:
      "Provoca um oponente. O alvo sofre desvantagem em qualquer ação que não seja atacar você.",
  },
  Eremita: {
    name: "Sussurros do Oculto",
    actionType: "Ação Principal",
    description:
      "Gasta 2 PE para invocar sussurros mentais, reduzindo a iniciativa de oponentes em área em -2.",
  },
  Paragon: {
    name: "Engenharia Reversa",
    actionType: "Ação Principal",
    description:
      "Desativa temporariamente um construto, arma a vapor ou mecanismo inimigo por 1 rodada (Custo: 3 PE).",
  },
  Lua: {
    name: "Bênção Prateada",
    actionType: "Reação",
    description:
      "Gasta 2 PE para regenerar 1d10 PV se estiver sob luz lunar ou na penumbra.",
  },
  Mãe: {
    name: "Crescimento Alquímico",
    actionType: "Ação Principal",
    description:
      "Cria raízes no chão. Gasta 3 PE para deixar um alvo Imobilizado por 1 rodada.",
  },
  Abismo: {
    name: "Semente da Ira",
    actionType: "Ação Principal",
    description:
      "Força um teste de Vontade (DT 3) no alvo. Se falhar, ataca o próprio aliado mais próximo (Custo: 5 PE).",
  },
  Acorrentado: {
    name: "Passos Contidos",
    actionType: "Ação Livre",
    description:
      "Suprime batimentos e respiração. Ganha +3 dados em testes de Furtividade na cena (Custo: 1 PE).",
  },
  "Imperador Negro": {
    name: "Distorção de Regras",
    actionType: "Ação Livre",
    description:
      "Distorce a geometria do combate. Gasta 4 PE para mover uma área de efeito inimiga em até 3 metros.",
  },
  Justiceiro: {
    name: "Golpe de Autoridade",
    actionType: "Passivo",
    description:
      "Seus ataques causam +2 de dano fixo contra alvos que cometeram ações hostis contra seus aliados.",
  },
  "Roda da Fortuna": {
    name: "Toque de Sorte",
    actionType: "Reação",
    description:
      "Gasta 1 PE para rolar novamente um dado que tenha falhado em um teste próprio.",
  },
  Patriarca: {
    name: "Presença Ancestral",
    actionType: "Passivo",
    description:
      "Sua presença majestosa reduz passivamente a Defesa de oponentes a até 5 metros em -1.",
  },
  Devorador: {
    name: "Gula Espiritual",
    actionType: "Passivo",
    description:
      "Ao acertar um ataque físico ou mágico, rouba 1 PE do alvo para si.",
  },
  Véu: {
    name: "Alquimia de Sangue",
    actionType: "Ação Livre",
    description:
      "Sacrifica 2 PV para que seu próximo feitiço seja executado com +50% de potência.",
  },
  "Éon Eterno": {
    name: "Ritmo da Causalidade",
    actionType: "Passivo",
    description:
      "Você lê as linhas do tempo. Recebe +2 de iniciativa e +1 de Defesa permanentemente.",
  },
};

export const npcArchetypes = Object.keys(ROLES) as Archetype[];
export function generateBeyondersNpc(
  archetype: Archetype | "Aleatório",
  threat: Threat,
  pathway = "Aleatório",
  selectedPersonality = "Aleatório",
): Enemy {
  // 1. Determine Archetype
  const chosenArchetype: Archetype =
    archetype === "Aleatório"
      ? ([
          "Combatente",
          "Curandeiro(a)",
          "Desbravador(a)",
          "Estudioso(a)",
          "Negociador(a)",
          "Furtivo(a)",
          "Sobrevivente",
        ][Math.floor(Math.random() * 7)] as Archetype)
      : archetype;

  // 2. Select Role
  const rolesList = ROLES[chosenArchetype];
  const chosenRole = rolesList[Math.floor(Math.random() * rolesList.length)];

  // 3. Name Generation
  const isFemale = Math.random() > 0.5;
  const firstName = isFemale
    ? FIRST_NAMES_FEMALE[Math.floor(Math.random() * FIRST_NAMES_FEMALE.length)]
    : FIRST_NAMES_MALE[Math.floor(Math.random() * FIRST_NAMES_MALE.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const fullName = `${firstName} ${lastName}`;

  // 4. Roleplay Traits
  const personality =
    selectedPersonality === "Aleatório"
      ? PERSONALITIES[Math.floor(Math.random() * PERSONALITIES.length)]
      : selectedPersonality;
  const objective = OBJECTIVES[Math.floor(Math.random() * OBJECTIVES.length)];
  const quirk = QUIRKS[Math.floor(Math.random() * QUIRKS.length)];

  // 5. Inventory Items
  const itemsPool = INVENTORY_ITEMS[chosenArchetype];
  const inventory: string[] = [];
  const tempPool = [...itemsPool];
  for (let i = 0; i < 3; i++) {
    if (tempPool.length > 0) {
      const idx = Math.floor(Math.random() * tempPool.length);
      inventory.push(tempPool.splice(idx, 1)[0]);
    }
  }

  // 6. Pathway Selection
  let chosenPathway = "Nenhum";
  if (pathway === "Aleatório") {
    // 80% chance of getting a pathway, 20% mundano
    if (Math.random() > 0.2) {
      chosenPathway = PATHWAYS[Math.floor(Math.random() * PATHWAYS.length)];
    }
  } else {
    chosenPathway = pathway;
  }

  // 7. Real Attributes Scaling
  const attributes: Attributes = {
    forca: 1,
    destreza: 1,
    vigor: 1,
    carisma: 1,
    manipulacao: 1,
    autocontrole: 1,
    percepcao: 1,
    inteligencia: 1,
    raciocinio: 1,
    espiritualidade: chosenPathway === "Nenhum" ? 0 : threat,
  };

  // Distribute remaining points based on Threat
  const totalPoints = threat === 1 ? 14 : threat === 2 ? 18 : 22;
  let pointsToDistribute = totalPoints - 10;

  // Define priority attributes by archetype
  const primaryAttrs: (keyof Attributes)[] = [];
  if (chosenArchetype === "Combatente")
    primaryAttrs.push("forca", "destreza", "vigor", "autocontrole");
  else if (chosenArchetype === "Curandeiro(a)")
    primaryAttrs.push(
      "inteligencia",
      "percepcao",
      "raciocinio",
      "autocontrole",
    );
  else if (chosenArchetype === "Desbravador(a)")
    primaryAttrs.push("percepcao", "destreza", "forca", "vigor");
  else if (chosenArchetype === "Estudioso(a)")
    primaryAttrs.push(
      "inteligencia",
      "raciocinio",
      "percepcao",
      "autocontrole",
    );
  else if (chosenArchetype === "Negociador(a)")
    primaryAttrs.push("carisma", "manipulacao", "raciocinio", "autocontrole");
  else if (chosenArchetype === "Furtivo(a)")
    primaryAttrs.push("destreza", "percepcao", "manipulacao", "raciocinio");
  else primaryAttrs.push("vigor", "autocontrole", "destreza", "percepcao"); // Sobrevivente

  // Distribute to primary attributes first
  primaryAttrs.forEach((attr) => {
    if (pointsToDistribute > 0) {
      const val = threat === 1 ? 1 : threat === 2 ? 2 : 3;
      const add = Math.min(pointsToDistribute, val);
      attributes[attr] += add;
      pointsToDistribute -= add;
    }
  });

  // Distribute remaining points randomly
  const keys = (Object.keys(attributes) as (keyof Attributes)[]).filter(
    (k) => k !== "espiritualidade",
  );
  while (pointsToDistribute > 0) {
    const randomAttr = keys[Math.floor(Math.random() * keys.length)];
    if (attributes[randomAttr] < 10) {
      attributes[randomAttr]++;
      pointsToDistribute--;
    }
  }

  // 8. Skills Generation
  const skillList = REAL_SKILLS[chosenArchetype];
  const generatedSkills: CreatureSkill[] = skillList.map((sk, index) => {
    let points = 1;
    if (index === 0) {
      points = threat === 1 ? 3 : threat === 2 ? 5 : 6;
    } else if (index === 1) {
      points = threat === 1 ? 2 : threat === 2 ? 4 : 5;
    } else {
      points = threat === 1 ? 1 : threat === 2 ? 2 : 3;
    }
    return {
      name: sk.name,
      attr: sk.attr,
      points,
    };
  });

  // Add core skills for LotM
  const coreSkills = [
    { name: "Vontade", attr: "Autocontrole" },
    { name: "Vigor", attr: "Vigor" },
    { name: "Percepção", attr: "Percepção" },
    { name: "Inteligência", attr: "Inteligência" },
    { name: "Raciocínio", attr: "Inteligência" },
  ];

  coreSkills.forEach((core) => {
    const exists = generatedSkills.some((s) => s.name === core.name);
    if (!exists) {
      const val = threat === 1 ? 2 : threat === 2 ? 3 : 4;
      generatedSkills.push({
        name: core.name,
        attr: core.attr,
        points: val,
      });
    }
  });

  const npc: NpcState = {
    name: fullName,
    archetype: chosenArchetype,
    role: chosenRole,
    threat,
    personality,
    objective,
    quirk,
    inventory,
    attributes,
    skills: generatedSkills,
    pathway: chosenPathway,
  };
  const threatLabel =
    npc.threat === 1 ? "Baixa" : npc.threat === 2 ? "Média" : "Alta";

  const hp = npc.threat === 1 ? 30 : npc.threat === 2 ? 48 : 70;
  const def = npc.threat === 1 ? 4 : npc.threat === 2 ? 5 : 7;
  const abs = npc.threat === 1 ? 3 : npc.threat === 2 ? 4 : 6;
  const initiative =
    npc.attributes.destreza + (npc.threat === 1 ? 2 : npc.threat === 2 ? 3 : 4);

  // description in markdown
  const description = `**Arquétipo:** ${npc.archetype}\n**Função:** ${npc.role}\n\n### Perfil Psicológico\n- **Comportamento:** ${npc.personality}\n- **Objetivo:** ${npc.objective}\n- **Peculiaridade:** ${npc.quirk}\n\n### Inventário Rápido\n${npc.inventory.map((i) => `- ${i}`).join("\n")}`;

  // Attack
  const attackDmg =
    npc.threat === 1 ? "1d6" : npc.threat === 2 ? "1d8" : "1d10";
  const atkPool = npc.threat === 1 ? 6 : npc.threat === 2 ? 8 : 10;
  const attacks = [
    {
      name:
        npc.archetype === "Combatente"
          ? "Espada Curta"
          : npc.archetype === "Furtivo(a)"
            ? "Punhal Cego"
            : npc.archetype === "Curandeiro(a)"
              ? "Bisturi Enferrujado"
              : "Ataque Improvisado",
      dicePool: atkPool,
      damage: attackDmg,
      qualities: npc.archetype === "Furtivo(a)" ? "Furtivo" : "",
      notes: "Ataque gerado automaticamente.",
    },
  ];

  // Abilities list
  const abilities = [];

  // Archetype ability
  if (npc.archetype === "Combatente") {
    abilities.push({
      name: "Fúria de Combate",
      actionType: "Ação Livre" as const,
      description: "Gasta 2 PE para ganhar +2 dados no próximo ataque físico.",
    });
  } else if (npc.archetype === "Curandeiro(a)") {
    abilities.push({
      name: "Curativo Rápido",
      actionType: "Ação Principal" as const,
      description: "Gasta 3 PE para curar 2d6 PV de um aliado adjacente.",
    });
  } else if (npc.archetype === "Furtivo(a)") {
    abilities.push({
      name: "Ataque Sorrateiro",
      actionType: "Passivo" as const,
      description:
        "Causa +1d6 de dano caso o alvo esteja flanqueado ou surpreso.",
    });
  } else if (npc.archetype === "Sobrevivente") {
    abilities.push({
      name: "Instinto de Fuga",
      actionType: "Reação" as const,
      description:
        "Gasta 1 PE para mover-se metade do deslocamento ao sofrer dano.",
    });
  }

  // Pathway ability
  if (npc.pathway !== "Nenhum") {
    const pathAb = PATHWAY_ABILITIES[npc.pathway];
    if (pathAb) {
      abilities.push({
        name: pathAb.name,
        actionType: pathAb.actionType,
        description: pathAb.description,
      });
    }
  }

  // Pathway notes structure
  const notes =
    npc.pathway !== "Nenhum"
      ? `Caminho: CAMINHO DO ${npc.pathway.toUpperCase()} (Seq. ${10 - npc.threat * 2})`
      : "Mundano";

  const builtCreature: Enemy = {
    id: "",
    name: npc.name,
    description,
    threatLevel: threatLabel,
    recommendedSequence: `Nível ${npc.threat}`,
    attributes: npc.attributes,
    espiritualidade: npc.attributes.espiritualidade,
    skills: {
      vontade: npc.skills.find((s) => s.name === "Vontade")?.points ?? 2,
      vigor: npc.skills.find((s) => s.name === "Vigor")?.points ?? 2,
      percepcao: npc.skills.find((s) => s.name === "Percepção")?.points ?? 2,
      inteligencia:
        npc.skills.find((s) => s.name === "Inteligência")?.points ?? 2,
      raciocinio: npc.skills.find((s) => s.name === "Raciocínio")?.points ?? 2,
    },
    creatureSkills: npc.skills,
    healthPoints: hp,
    initiative,
    defense: def,
    absorption: abs,
    movement: 6,
    attacks,
    abilities,
    notes,
    isNpc: true,
  };

  return builtCreature;
}
