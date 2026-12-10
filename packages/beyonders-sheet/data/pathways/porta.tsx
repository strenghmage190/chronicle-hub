import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const portaData: PathwayData = {
  category: "Lord of Mysteries",
  pathway: "CAMINHO DA PORTA",
  keyAttributes: "Inteligência e Destreza",
  pvBase: 5,
  pvPorAvanço: 3,
  peBase: 20,
  pePorAvanço: 6,
  vontadeBonus: 1,
  sanidade: 7,
  description: "O universo é uma casa cheia de portas trancadas, e o seguidor do Caminho da Porta possui a chave-mestra. Este Caminho é para os aventureiros, exploradores e curiosos que desejam desbravar os segredos do cosmos.",
  mecanicaUnica: {
    titulo: "A Arquitetura do Espaço",
    recurso: {
      nome: "Dobras Espaciais",
      descricao: "O Beyonder do Caminho da Porta enxerga a realidade como uma folha de papel que pode ser dobrada. Reserva Máxima: Inteligência + Destreza. Começa combates com 2 Dobras.",
      calculoMaximo: "Inteligência + Destreza"
    },
    habilidades: [
      {
        titulo: "A Dança Intocável (Como Acumular)",
        items: [
          { nome: "Mobilidade Flutuante", desc: "Ganhe 1 Dobra ao mover todo deslocamento sem sofrer Ataques de Oportunidade ou sucesso em Esquiva." },
          { nome: "Análise Geométrica (Ação Livre)", desc: "Ganhe 1 Dobra no fim do turno se focar apenas em suporte/movimento sem realizar ataques diretos." }
        ]
      },
      {
        titulo: "Catálogo de Edição (Gastar Dobras)",
        items: [
          { nome: "Custo 1: Fenda de Assalto / Passo Trocado", desc: "Ataques ignoram cobertura e ganham surpresa; OU troca de posição com aliado voluntário (15m)." },
          { nome: "Custo 2: Redirecionamento Cósmico / Fosso Gravitacional", desc: "Reação: Abre portal na frente de projétil p/ acertar outro alvo; OU abre portal sob inimigo (10m altura)." },
          { nome: "Custo 3: Exílio de Bolso", desc: "Ação Padrão. Deleta inimigo do campo de batalha jogando-o numa escuridão atemporal por 1 rodada." }
        ]
      }
    ]
  },
  poderesInatos: [
    { seq: "9", nome: "Aprendiz", bonus: "Chave Universal. Abre fechaduras mundanas, algemas ou portas não-mágicas apenas com o toque.", burden: "Claustrofobia Espiritual. Se trancado ou amarrado, deve passar em Vontade ou entrará em pânico biológico." },
    { seq: "8", nome: "Mestre de Truques", bonus: "Deslizamento. Nunca falha em testes para escapar de amarras, agarrões ou superfícies escorregadias.", burden: "Toque Insustentável. Presença 'irreal'; penalidade em testes Sociais de confiança profunda." },
    { seq: "7", nome: "Astrólogo", bonus: "GPS Cósmico. Sabe direção e trajetória absoluta de qualquer lugar visitado, ignorando paredes.", burden: "Desassociação Terrena. Tropeça com frequência em degraus/raízes por focar em coordenadas estelares." },
    { seq: "6", nome: "Escriba", bonus: "Cópia Biológica. Replica uma ação mundana perfeita observada com perfeição sem rolar dados.", burden: "Erosão do Hábito. Começa a esquecer hábitos originais (caligrafia, tom de voz) mimetizando outros." },
    { seq: "5", nome: "Viajante", bonus: "Sanfona Espacial. Ignora obstáculos/terreno para distâncias de até 10m; espaço te 'puxa' para a posição.", burden: "Rastro do Viajante. Deixa o espaço 'frouxo' onde passa, atraindo predadores do Mundo Espiritual (Cães de Tindalos)." },
    { seq: "4", nome: "Feiticeiro dos Segredos", bonus: "Corpo Transdimensional. Imunidade passiva a perigos de área mundanos (explosões, desmoronamentos).", burden: "Ocultação Compulsiva. Pode esconder itens ou a si mesmo involuntariamente no vazio em momentos de tédio." },
    { seq: "3", nome: "Andarilho", bonus: "Visão de Costuras. Enxerga portas secretas, barreiras invisíveis e ilusões espaciais como brilho neon.", burden: "Doença do Cosmos. Crises de agorafobia cósmica; pode perder turno paralisado pela imensidão do universo." },
    { seq: "2", nome: "Andarilho dos Planos", bonus: "Imunidade Atmosférica. Não precisa respirar e ignora vácuo, pressão, radiação ou zero absoluto.", burden: "Desintegração do Lar. Espaço te rejeita se ficar no mesmo local por mais de 1 mês, gerando tempestades." },
    { seq: "1", nome: "Chave das Estrelas", bonus: "Morte da Distância. Uma vez por crônica, pode transformar seu local atual em qualquer lugar do cosmos.", burden: "Canto dos Deuses Exteriores. Farol cósmico; deuses exteriores sabem sua posição exata o tempo todo." },
    { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
  ],
  formaMitica: {
    nome: "Vazio de Incontáveis Portões",
    disponivel: "(Sequência 4)",
    ativacao: "Requer uma ação completa.",
    descricao: "Seu corpo físico se desfaz, não em carne ou energia, mas no próprio espaço. Você se torna um vazio humanoide preenchido com a visão de um cosmos estrelado.",
    bonus: "Sua Inteligência e sua Destreza aumentam em +2.",
    poderes: [
      { tipo: "Passivo", nome: "Corpo Dimensional (Seq. 4)", desc: "Ataques físicos mundanos que te atravessam são teleportados. Imune a efeitos de agarrar." },
      { tipo: "Ação", nome: "Abismo na Palma da Mão (Seq. 4 Requisito)", desc: "Gaste 8 PE. Você abre um pequeno portal na sua mão que suga um ataque." },
      { tipo: "Ação", nome: "Exílio Momentâneo (Seq. 3)", desc: "Toque um alvo. Gaste 10 PE. Você o bane para uma dimensão aleatória por 1d4 turnos." },
      { tipo: "Reação", nome: "Salto entre Planos (Seq. 2)", desc: "Ao ser alvo de um ataque que você não pode negar, gaste 5 PE para 'piscar' para fora da realidade." }
    ]
  },
  mythicalForm: { incomplete: { tempHpBonus: 25, attributeBoosts: { inteligencia: 2, destreza: 1 }, abilities: [] }, complete: { tempHpBonus: 50, attributeBoosts: { inteligencia: 4, destreza: 2 }, abilities: [] } },
  domain: {
    description: "A magia do Espaço, da Viagem e da Chave Universal.",
    particulas: [
      { name: "Pylē", translation: "Porta", type: "Objeto/Característica", conceito: "A essência das passagens, portais, limiares e fronteiras, físicas ou dimensionais.", exemplo: "It Ivi Pylē (Transportar Pessoa via Porta) — Base para teleporte e viagens espaciais.", uso: "Ar Locus Pylē (Aprisionar Lugar com Porta) — Cria um selo que apaga entradas e saídas da realidade." },
      { name: "Graphō", translation: "Registro", type: "Função", conceito: "O poder de copiar e colar a realidade, armazenando estrutura de feitiços, objetos ou pessoas para replicação posterior.", exemplo: "Graphō [Fórmula Mágica] — Permite copiar um feitiço recém-testemunhado para uso único.", uso: "Ev Graphō Ivi (Invocar Registro de Pessoa) — Cria uma cópia espacial temporária de um aliado." },
      { name: "Aster", translation: "Estrela", type: "Objeto/Característica", conceito: "Canaliza o poder dos corpos celestes e a matemática do cosmos.", exemplo: "Im Eli Aster (Atacar com Elemento Estelar) — Invoca meteoro menor ou raio de luz estelar.", uso: "Il Fatum Aster (Revelar Destino com Estrela) — Realiza astrologia para mapear futuros prováveis." }
    ]
  },
  sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Porta) ─────────────────────────────────────────────────────────

export const doorSequences: Sequence[] = [
  // ── SEQ 9: O APRENDIZ ────────────────────────────────────────────────────────────────
  {
    id: "door_9", seqNum: 9,
    label: "O Aprendiz",
    focus: "Abertura · Fuga · Espaço",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      {
        id: "door_9_core", label: "A Chave e a Porta", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Pode abrir ou fechar qualquer fechadura não-mágica com um toque. A realidade é apenas um rascunho esperando para ser aberto.", dx: 0, dy: 0, branchId: "core"
      },

      // Ramo 1: O Assassino Espacial
      {
        id: "door_9_b1", label: "Ruptura Anatômica", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Principal (2 PE). 'Abre' ferida profunda no alvo. 1d8+DEX Letal (Agravado), ignora Armadura.", dx: -220, dy: -150, branchId: "assassino"
      },
      {
        id: "door_9_s1", label: "Fenda Sanguinolenta", tier: "support", cost: 10, requires: ["door_9_b1"],
        description: "Alvo adquire Sangramento Severo (1d4 Letal por 2 turnos, sem cura mundana).", dx: -85, dy: -55, branchId: "assassino"
      },
      {
        id: "door_9_s2", label: "Ponto de Agonia", tier: "support", cost: 10, requires: ["door_9_b1"],
        description: "Custo 3 PE. Alvo fica Atordoado pela dor excruciante de ter a biologia exposta.", dx: 0, dy: -95, branchId: "assassino"
      },

      {
        id: "door_9_b2", label: "Abertura de Sacrifício", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Reação (3 PE + 1 Dobra). Abre o próprio corpo para ataque passar. Evita 100% dano, mas sofre 1d10 Letal.", dx: -130, dy: -230, branchId: "assassino"
      },
      {
        id: "door_9_s3", label: "Sutura Espacial", tier: "support", cost: 10, requires: ["door_9_b2"],
        description: "Dano autoinfligido da Abertura de Sacrifício é reduzido à metade e remove Enfraquecido.", dx: -85, dy: -55, branchId: "assassino"
      },
      {
        id: "door_9_s4", label: "Pavor do Vazio", tier: "support", cost: 10, requires: ["door_9_b2"],
        description: "Inimigo que testemunhou abertura corporal deve testar Vontade ou fica Amedrontado/Enjoado.", dx: 0, dy: -95, branchId: "assassino"
      },

      // Ramo 2: O Mestre da Fuga
      {
        id: "door_9_b3", label: "Porta do Vazio", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Reação (2 PE). Abre porta no ar e dá passo rápido ao Mundo Espiritual. +4 Dados na Defesa.", dx: -10, dy: -225, branchId: "fuga"
      },
      {
        id: "door_9_s5", label: "Passo Trocado", tier: "support", cost: 10, requires: ["door_9_b3"],
        description: "Custo 3 PE. Ao esquivar com sucesso, ressurge em ponto seguro a até 5 metros.", dx: -85, dy: -55, branchId: "fuga"
      },
      {
        id: "door_9_s6", label: "Puxão do Vazio", tier: "support", cost: 10, requires: ["door_9_b3"],
        description: "Gasta 1 Dobra na esquiva. Inimigo tropeça na fresta, perde movimento e fica Caído.", dx: 0, dy: -95, branchId: "fuga"
      },

      {
        id: "door_9_b4", label: "Deslize de Fricção", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Movimento (1 PE). Pelo resto do turno, ignora Lentidão, amarras e Terreno Difícil.", dx: 120, dy: -210, branchId: "fuga"
      },
      {
        id: "door_9_s7", label: "Fuga Lisa", tier: "support", cost: 10, requires: ["door_9_b4"],
        description: "Enquanto ativo, não provoca Ataques de Oportunidade; inimigos não conseguem te agarrar.", dx: -85, dy: -55, branchId: "fuga"
      },
      {
        id: "door_9_s8", label: "Impulso Espacial", tier: "support", cost: 10, requires: ["door_9_b4"],
        description: "Movimento em linha reta concede +2 Dados na rolagem de acerto pelo embalo da ausência de fricção.", dx: 0, dy: -95, branchId: "fuga"
      },

      // Ramo 3: O Sabotador Místico
      {
        id: "door_9_b5", label: "Destrancar o Éter", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Principal (3 PE + 1 Dobra). Abre magia/barrreira (Seq 8-9) ou Artefato G3 por 1d3 rodadas.", dx: 220, dy: -145, branchId: "sabotador"
      },
      {
        id: "door_9_s9", label: "Feedback Aberto", tier: "support", cost: 10, requires: ["door_9_b5"],
        description: "Magia 'quebra' e causa 1d6 Dano de Força num raio de 2 metros ao dissipar.", dx: -85, dy: -55, branchId: "sabotador"
      },
      {
        id: "door_9_s10", label: "Absorver Tranca", tier: "support", cost: 10, requires: ["door_9_b5"],
        description: "Recarrega instantaneamente 2 Dobras Espaciais ao destrancar feitiço inimigo.", dx: 0, dy: -95, branchId: "sabotador"
      },

      {
        id: "door_9_b6", label: "Fenda Falsa", tier: "base", cost: 15, requires: ["door_9_core"],
        description: "Principal (2 PE). Cria buraco invisível de 1m. Inimigo fica Imobilizado até se içar.", dx: 230, dy: 20, branchId: "sabotador"
      },
      {
        id: "door_9_s11", label: "Fechar a Fenda", tier: "support", cost: 10, requires: ["door_9_b6"],
        description: "Reação. Fecha buraco nas pernas do alvo. 2d8 Dano Crítico e redução permanente de movimento.", dx: -85, dy: -55, branchId: "sabotador"
      },
      {
        id: "door_9_s12", label: "Fenda Gravitacional", tier: "support", cost: 10, requires: ["door_9_b6"],
        description: "Gasta 1 Dobra. Abre fenda no teto derrubando detritos dimensionais; alvo sofre dano e fica Caído.", dx: 0, dy: -95, branchId: "sabotador"
      }
    ],
  },
  // ── SEQ 8: O MESTRE DE TRUQUES ────────────────────────────────────────────────────────────────
  {
    id: "door_8", seqNum: 8,
    label: "Mestre de Truques",
    focus: "Exploração de Bugs · Negação de Área · Truque Sujo",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      {
        id: "door_8_core", label: "O Baralho do Caos", tier: "core", cost: 0, requires: [],
        description: "Inato. O trabalho é encontrar brechas e transformar batalhas sérias em piadas de mau gosto.", dx: 0, dy: 0, branchId: "core"
      },

      // Ramo 1: O Ilusionista do Espaço
      {
        id: "door_8_b1", label: "Truque de Fuga", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Reação (2 PE). Ataque erra automaticamente; você se teleporta até 5m.", dx: -220, dy: -150, branchId: "ilusionista"
      },
      {
        id: "door_8_s1", label: "Cortina Negra", tier: "support", cost: 10, requires: ["door_8_b1"],
        description: "Abandona cortina de trevas 2x2m que bloqueia Linha de Visão por 1 rodada.", dx: -85, dy: -55, branchId: "ilusionista"
      },
      {
        id: "door_8_s2", label: "Ruído Estrondoso", tier: "support", cost: 10, requires: ["door_8_b1"],
        description: "Gera falso estrondo; inimigos em 3m ficam Surdos e sofrem -1 Dado de penalidade em ataques.", dx: 0, dy: -95, branchId: "ilusionista"
      },

      {
        id: "door_8_b2", label: "Clarão Cativante", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Principal (2 PE). Cone 5m de luz ofuscante; alvo deve testar Vigor ou fica Cego por 1 rodada.", dx: -130, dy: -230, branchId: "ilusionista"
      },
      {
        id: "door_8_s3", label: "Estampido Surdo", tier: "support", cost: 10, requires: ["door_8_b2"],
        description: "Combina clarão com detonação sônica. Alvos que falham ficam Atordoados além de Cegos.", dx: -85, dy: -55, branchId: "ilusionista"
      },
      {
        id: "door_8_s4", label: "Reflexo do Vazio", tier: "support", cost: 10, requires: ["door_8_b2"],
        description: "Gasta 1 Dobra. Teletransporta o alvo cego em 3 metros para qualquer direção.", dx: 0, dy: -95, branchId: "ilusionista"
      },

      // Ramo 2: O Engenheiro de Trollagem
      {
        id: "door_8_b3", label: "Queda Cômica", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Bônus (2 PE). Reveste 5m com 'graxa' mística. Alvo deve testar DEX ou fica Caído e perde movimento.", dx: -10, dy: -225, branchId: "engenheiro"
      },
      {
        id: "door_8_s5", label: "Atrito Zero", tier: "support", cost: 10, requires: ["door_8_b3"],
        description: "Terreno permanece escorregadio por 3 rodadas; dobro do movimento para andar com cautela.", dx: -85, dy: -55, branchId: "engenheiro"
      },
      {
        id: "door_8_s6", label: "Empurrão Gravitacional", tier: "support", cost: 10, requires: ["door_8_b3"],
        description: "Inimigo caído desliza 5m em linha reta; sofre 1d6 Dano de Contusão se colidir com parede.", dx: 0, dy: -95, branchId: "engenheiro"
      },

      {
        id: "door_8_b4", label: "Transferência de Gás", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Principal (3 PE + 1 Dobra). Suga gases tóxicos/neblina e 'vomita' em ponto a até 15m.", dx: 120, dy: -210, branchId: "engenheiro"
      },
      {
        id: "door_8_s7", label: "Gerar Névoa", tier: "support", cost: 10, requires: ["door_8_b4"],
        description: "Gera neblina mágica em raio de 15m que obscurece visão de todos (exceto a sua).", dx: -85, dy: -55, branchId: "engenheiro"
      },
      {
        id: "door_8_s8", label: "Vendaval", tier: "support", cost: 10, requires: ["door_8_b4"],
        description: "Cria rajada de vento (Seq 7-8). Dissipa gás, apaga fogos e empurra alvos 3 metros.", dx: 0, dy: -95, branchId: "engenheiro"
      },

      // Ramo 3: O Charlatão Elemental
      {
        id: "door_8_b5", label: "Choque Estático", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Reação/Bônus (1 PE). Choque via toque/metal. Alvo solta arma ou sofre -2 Dados no ataque.", dx: 220, dy: -145, branchId: "charlatao"
      },
      {
        id: "door_8_s9", label: "Poltergeist de Bolso", tier: "support", cost: 10, requires: ["door_8_b5"],
        description: "Magnetiza o objeto largado, fazendo-o quicar 5m longe do alcance do inimigo.", dx: -85, dy: -55, branchId: "charlatao"
      },
      {
        id: "door_8_s10", label: "Espasmo Nervoso", tier: "support", cost: 10, requires: ["door_8_b5"],
        description: "Atinge músculos da perna; inimigo perde Ação de Movimento no próximo turno.", dx: 0, dy: -95, branchId: "charlatao"
      },

      {
        id: "door_8_b6", label: "Raio de Congelamento Rápido", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Principal (2 PE). Raio de frio (10m). 1d6 Dano de Frio e condição Lento por 1 rodada.", dx: 230, dy: 20, branchId: "charlatao"
      },
      {
        id: "door_8_s11", label: "Combustão Espontânea", tier: "support", cost: 10, requires: ["door_8_b6"],
        description: "Pode conjurar Fogo em vez de Gelo. Inflama roupas/itens causando 1d6 Fogo por rodada.", dx: -85, dy: -55, branchId: "charlatao"
      },
      {
        id: "door_8_s12", label: "Piso de Geada", tier: "support", cost: 10, requires: ["door_8_b6"],
        description: "Gasta 1 Dobra. Se errar o raio, atinge o chão aplicando Queda Cômica na área.", dx: 0, dy: -95, branchId: "charlatao"
      },

      // Ramo 4: O Diretor do Caos
      {
        id: "door_8_b7", label: "Ocultação Teatral", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Principal (2 PE). Escolha entre Cortina Negra (bloqueia 100% visão) ou Gerar Névoa (15m).", dx: 170, dy: 145, branchId: "diretor"
      },
      {
        id: "door_8_s13", label: "Cortina Enganosa", tier: "support", cost: 10, requires: ["door_8_b7"],
        description: "Arma que atacar a cortina fica 'presa' no vácuo por 1 rodada, desarmando o inimigo.", dx: -85, dy: -55, branchId: "diretor"
      },
      {
        id: "door_8_s14", label: "Névoa Densa", tier: "support", cost: 10, requires: ["door_8_b7"],
        description: "Névoa torna área Terreno Difícil e impõe -1 Dado em Percepção contra furtividade.", dx: 0, dy: -95, branchId: "diretor"
      },

      {
        id: "door_8_b8", label: "Poltergeist de Palco", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Bônus (1 PE). Move/faz quicar objetos de até 10kg num raio de 5 metros.", dx: 45, dy: 220, branchId: "diretor"
      },
      {
        id: "door_8_s15", label: "Projétil Quicante", tier: "support", cost: 10, requires: ["door_8_b8"],
        description: "Arremessa objetos (1d6 Impacto). Objeto quica atingindo segundo inimigo em 3m (Distraído).", dx: -85, dy: -55, branchId: "diretor"
      },
      {
        id: "door_8_s16", label: "Puxão do Mágico", tier: "support", cost: 10, requires: ["door_8_b8"],
        description: "Gasta 1 Dobra. Levita objeto e troca de lugar com ele instantaneamente.", dx: 0, dy: -95, branchId: "diretor"
      },

      {
        id: "door_8_b9", label: "Sobrecarga Sensorial", tier: "base", cost: 15, requires: ["door_8_core"],
        description: "Principal (3 PE). Escolha: Estrondo Falso (Surdez e -2 Dados) ou Rajada de Vento (Empurrão 3m).", dx: -80, dy: 200, branchId: "diretor"
      },
      {
        id: "door_8_s17", label: "Ruptura de Concentração", tier: "support", cost: 10, requires: ["door_8_b9"],
        description: "Estrondo Falso interrompe instantaneamente preparações de magias ou ações de atiradores.", dx: -85, dy: -55, branchId: "diretor"
      },
      {
        id: "door_8_s18", label: "Túnel de Vento", tier: "support", cost: 10, requires: ["door_8_b9"],
        description: "Aliados movendo-se na direção do vento ganham +4 metros de deslocamento livre.", dx: 0, dy: -95, branchId: "diretor"
      }
    ],
  },
  // ── SEQ 7: O ASTRÓLOGO ────────────────────────────────────────────────────────────────
  {
    id: "door_7", seqNum: 7,
    label: "Astrólogo",
    focus: "Navegação Astral · Contramedida Mística · Mapa do Destino",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      {
        id: "door_7_core", label: "O Mapa Estelar", tier: "core", cost: 0, requires: [],
        description: "Inato. A ignorância é uma porta trancada, e o universo me deu a chave mestra.", dx: 0, dy: 0, branchId: "core"
      },

      // Ramo 1: O Vidente de Cristal
      {
        id: "door_7_b1", label: "Adivinhação Estelar", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Padrão (2 PE). Acessa registro akásico para ver perigos, itens ocultos ou reviver memórias.", dx: -220, dy: -150, branchId: "vidente"
      },
      {
        id: "door_7_s1", label: "Projeção de Memória", tier: "support", cost: 10, requires: ["door_7_b1"],
        description: "Projeta visão da bola de cristal como holograma para aliados verem.", dx: -85, dy: -55, branchId: "vidente"
      },
      {
        id: "door_7_s2", label: "Premonição de Combate", tier: "support", cost: 10, requires: ["door_7_b1"],
        description: "Gasta +1 PE. Concede +2 Dados na Iniciativa de todos os aliados na próxima rodada.", dx: 0, dy: -95, branchId: "vidente"
      },

      {
        id: "door_7_b2", label: "Sobreposição de Silhuetas", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Bônus (3 PE). Compara silhueta espiritual para confirmar identidade absoluta de alvos.", dx: -130, dy: -230, branchId: "vidente"
      },
      {
        id: "door_7_s3", label: "Expor a Farsa", tier: "support", cost: 10, requires: ["door_7_b2"],
        description: "Disfarce ou invisibilidade do alvo é cancelado imediatamente para todos no local.", dx: -85, dy: -55, branchId: "vidente"
      },
      {
        id: "door_7_s4", label: "Mira Travada", tier: "support", cost: 10, requires: ["door_7_b2"],
        description: "Gasta 1 Dobra. 'Trava' alvo; teleportes/invisibilidade dele falham contra você por 3 turnos.", dx: 0, dy: -95, branchId: "vidente"
      },

      // Ramo 2: O Censor do Éter
      {
        id: "door_7_b3", label: "Interferência Astrológica", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Padrão (3 PE). Campo de 20m que bloqueia Visão Espiritual, Telepatia e Adivinhação inimiga.", dx: -10, dy: -225, branchId: "censor"
      },
      {
        id: "door_7_s5", label: "Falsa Constelação", tier: "support", cost: 10, requires: ["door_7_b3"],
        description: "Engana adivinhação inimiga enviando dados falsos de sua posição/intenção.", dx: -85, dy: -55, branchId: "censor"
      },
      {
        id: "door_7_s6", label: "Ruído Esmagador", tier: "support", cost: 10, requires: ["door_7_b3"],
        description: "Inimigos usando sentidos mágicos na área sofrem 1d8 Dano de Sanidade.", dx: 0, dy: -95, branchId: "censor"
      },

      {
        id: "door_7_b4", label: "Cegar a Intuição", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Padrão (2 PE). Alvo não pode usar reações defensivas e perde bônus de Iniciativa por 1 rodada.", dx: 120, dy: -210, branchId: "censor"
      },
      {
        id: "door_7_s7", label: "Ponto Cego Tático", tier: "support", cost: 10, requires: ["door_7_b4"],
        description: "Próximo ataque aliado contra o alvo é Ataque Surpresa (+2 Dados e Vantagem).", dx: -85, dy: -55, branchId: "censor"
      },
      {
        id: "door_7_s8", label: "Corte Dimensional", tier: "support", cost: 10, requires: ["door_7_b4"],
        description: "Gasta 1 Dobra. 'Corta' som ao redor do alvo, silenciando-o completamente.", dx: 0, dy: -95, branchId: "censor"
      },

      // Ramo 3: O Engenheiro de Limiares
      {
        id: "door_7_b5", label: "Passagem Compartilhada", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Padrão (3 PE + 1 Dobra). Leva até 2 aliados através de obstáculos de até 1.5m.", dx: 220, dy: -145, branchId: "limiares"
      },
      {
        id: "door_7_s9", label: "Phasing de Extração", tier: "support", cost: 10, requires: ["door_7_b5"],
        description: "Reação. Puxa aliado adjacente para dentro da parede para anular 100% dano de área.", dx: -85, dy: -55, branchId: "limiares"
      },
      {
        id: "door_7_s10", label: "Infiltração Flanqueadora", tier: "support", cost: 10, requires: ["door_7_b5"],
        description: "Atravessar parede para sala inimiga concede Iniciativa com Vantagem e +1 Dano Fixo.", dx: 0, dy: -95, branchId: "limiares"
      },

      {
        id: "door_7_b6", label: "Fenda de Espionagem", tier: "base", cost: 15, requires: ["door_7_core"],
        description: "Livre (1 PE). Abre buraco microscópico em barreira para ver/ouvir perfeitamente o outro lado.", dx: 230, dy: 20, branchId: "limiares"
      },
      {
        id: "door_7_s11", label: "Atirar pela Fechadura", tier: "support", cost: 10, requires: ["door_7_b6"],
        description: "Aumenta fenda por milissegundo para disparar arma/feitiço sem se expor.", dx: -85, dy: -55, branchId: "limiares"
      },
      {
        id: "door_7_s12", label: "Vácuo Sugador", tier: "support", cost: 10, requires: ["door_7_b6"],
        description: "Puxa um objeto pequeno através da parede através da fenda microscópica.", dx: 0, dy: -95, branchId: "limiares"
      }
    ],
  },
  // ── SEQ 6: O ESCRIBA ─────────────────────────────────────────────────────────────────
  {
    id: "door_6", seqNum: 6,
    label: "O Escriba",
    focus: "Gravação · Edição Dimensional · Revisão Contramágica",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      {
        id: "door_6_core", label: "Escriba", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Cópia Biológica. Replica uma ação mundana perfeita observada com perfeição sem rolar dados. Fardo: Erosão do Hábito. Começa a esquecer hábitos originais mimetizando outros.", dx: 0, dy: 0, branchId: "core"
      },

      // Ramo 1: O Bibliotecário do Éter (NW)
      {
        id: "door_6_b1", label: "A Caneta de Alma", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Reação/Principal (2 PE). Copia feitiço presenciado (até 30m) para seu Corpo Espiritual. Descartado após uso.", dx: -240, dy: -60, branchId: "bibliotecario"
      },
      {
        id: "door_6_s1", label: "Backup Aliado", tier: "support", cost: 10, requires: ["door_6_b1"],
        description: "Fora de combate, durante descanso, aliados conjuram magias para você gravar automaticamente.", dx: -85, dy: -55, branchId: "bibliotecario"
      },
      {
        id: "door_6_s2", label: "Memória Cache", tier: "support", cost: 10, requires: ["door_6_b1"],
        description: "Feitiços de Seq 8 ou 9 gravados ganham uso duplo em turnos distintos antes de sumirem.", dx: 0, dy: -95, branchId: "bibliotecario"
      },

      {
        id: "door_6_b2", label: "O Plágio da Divindade", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Completa (5 PE). Grava magia de Semideus (Seq 4 ou 3) com Desvantagem Absoluta vs DT 3. Causa 50% de dano.", dx: -220, dy: -160, branchId: "bibliotecario"
      },
      {
        id: "door_6_s3", label: "Otimização de Código", tier: "support", cost: 10, requires: ["door_6_b2"],
        description: "A cópia da magia de Semideus retém 75% da Potência original, minimizando perda.", dx: -85, dy: -55, branchId: "bibliotecario"
      },
      {
        id: "door_6_s4", label: "Autocomplete", tier: "support", cost: 10, requires: ["door_6_b2"],
        description: "Se falhar em gravar, ganha Vantagem automática no teste na próxima rodada se o alvo repetir o feitiço.", dx: 0, dy: -95, branchId: "bibliotecario"
      },

      {
        id: "door_6_b3", label: "Arquivo Morto", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Principal (3 PE). Cola feitiço gravado em objeto/ambiente como armadilha invisível acionada por toque.", dx: -150, dy: -240, branchId: "bibliotecario"
      },
      {
        id: "door_6_s5", label: "A Senha de Acesso", tier: "support", cost: 10, requires: ["door_6_b3"],
        description: "A armadilha mística torna-se seletiva e é acionada unicamente por alvos hostis.", dx: -85, dy: -55, branchId: "bibliotecario"
      },
      {
        id: "door_6_s6", label: "Macro de Defesa", tier: "support", cost: 10, requires: ["door_6_b3"],
        description: "Reação Livre. Feitiço defensivo/cura gravado em si ativa de forma dormente quando PV cai abaixo de 30%.", dx: 0, dy: -95, branchId: "bibliotecario"
      },

      {
        id: "door_6_b4", label: "Limpeza de Cache", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Bônus (1 PE). Apaga feitiço gravado recuperando 1d8 PV ou 2 PE instantaneamente.", dx: -60, dy: -260, branchId: "bibliotecario"
      },
      {
        id: "door_6_s7", label: "Lixeira Espacial", tier: "support", cost: 10, requires: ["door_6_b4"],
        description: "Deletar feitiço alimenta o Caminho; concede imediatamente 1 Dobra Espacial.", dx: -85, dy: -55, branchId: "bibliotecario"
      },
      {
        id: "door_6_s8", label: "Sobrecarga de Tinta", tier: "support", cost: 10, requires: ["door_6_b4"],
        description: "Queima o feitiço deletado; seu próximo ataque ou magia ganha Vantagem Absoluta.", dx: 0, dy: -95, branchId: "bibliotecario"
      },

      // Ramo 2: O Editor Dimensional (N)
      {
        id: "door_6_b5", label: "CTRL+C Espacial", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Livre (1 Dobra). Conjura feitiço gravado a até 20m de distância, surgindo por fenda.", dx: 30, dy: -260, branchId: "editor"
      },
      {
        id: "door_6_s9", label: "Fogo Cruzado Invisível", tier: "support", cost: 10, requires: ["door_6_b5"],
        description: "Alvo considerado Absolutamente Surpreendido, ignorando Defesa Passiva e escudos direcionais.", dx: -85, dy: -55, branchId: "editor"
      },
      {
        id: "door_6_s10", label: "Inversão de Vetor", tier: "support", cost: 10, requires: ["door_6_b5"],
        description: "Fratura magia no espaço atacando por 3 ângulos simultâneos; alvo defende com Desvantagem.", dx: 0, dy: -95, branchId: "editor"
      },

      {
        id: "door_6_b6", label: "Duplicação de Janela", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Principal (2 PE + 1 Dobra). Clona feitiço gravado (Seq <=7) contra dois alvos distintos.", dx: 120, dy: -240, branchId: "editor"
      },
      {
        id: "door_6_s11", label: "Foco Estreito", tier: "support", cost: 10, requires: ["door_6_b6"],
        description: "Direciona ambas as cópias para o mesmo alvo, duplicando o dano/efeito com uma ação.", dx: -85, dy: -55, branchId: "editor"
      },
      {
        id: "door_6_s12", label: "Colagem Diluída", tier: "support", cost: 10, requires: ["door_6_b6"],
        description: "Estica a magia atingindo até 4 alvos diferentes, mas potência cai pela metade em todos.", dx: 0, dy: -95, branchId: "editor"
      },

      {
        id: "door_6_b7", label: "Gravação de Vetor", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Reação Especial (3 PE). Absorve coordenadas de movimentação mágica alheia para colar em si.", dx: 200, dy: -180, branchId: "editor"
      },
      {
        id: "door_6_s13", label: "Roubo da Rota de Fuga", tier: "support", cost: 10, requires: ["door_6_b7"],
        description: "Ao invadir frequência do portal inimigo, surge no mesmo destino, ignorando barreiras.", dx: -85, dy: -55, branchId: "editor"
      },
      {
        id: "door_6_s14", label: "Espelho de Posição", tier: "support", cost: 10, requires: ["door_6_b7"],
        description: "Gasta 1 Dobra. Inverte o vetor de movimento do inimigo puxando-o para a origem do turno.", dx: 0, dy: -95, branchId: "editor"
      },

      {
        id: "door_6_b8", label: "Plágio de Cenário", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Principal (4 PE). Grava perigo de bloco de terreno (3x3m) e o cola sob o inimigo.", dx: 250, dy: -100, branchId: "editor"
      },
      {
        id: "door_6_s15", label: "Cenário Hospedeiro", tier: "support", cost: 10, requires: ["door_6_b8"],
        description: "Terreno colado afeta apenas inimigos; aliados andam normalmente sobre o bloco.", dx: -85, dy: -55, branchId: "editor"
      },
      {
        id: "door_6_s16", label: "Colisão de Domínios", tier: "support", cost: 10, requires: ["door_6_b8"],
        description: "Cola cenário gravado sobrepondo e desativando aura/clima hostil em área de oponente.", dx: 0, dy: -95, branchId: "editor"
      },

      // Ramo 3: O Crítico e Revisor (NE)
      {
        id: "door_6_b9", label: "Direitos Autorais", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Passiva (0 PE). Gravar feitiço ativo inimigo aumenta a DT dele em +1 ou dobra custo de PE.", dx: 260, dy: 0, branchId: "revisor"
      },
      {
        id: "door_6_s17", label: "Bloqueio de Escritor", tier: "support", cost: 10, requires: ["door_6_b9"],
        description: "Se o inimigo falhar ao tentar reconjurar a magia usurpada, sofre 1d6 Dano Psíquico.", dx: -85, dy: -55, branchId: "revisor"
      },
      {
        id: "door_6_s18", label: "Propriedade Adquirida", tier: "support", cost: 10, requires: ["door_6_b9"],
        description: "Gasta 1 Dobra. Dispara magia copiada contra o próprio criador com dano inescapável.", dx: 0, dy: -95, branchId: "revisor"
      },

      {
        id: "door_6_b10", label: "Escalonamento do Escriba", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Passiva (0 PE). Feitiços gravados de Seq 9 a 7 são executados com potência de Seq 6.", dx: 240, dy: 100, branchId: "revisor"
      },
      {
        id: "door_6_s19", label: "Compressão de Arquivo", tier: "support", cost: 10, requires: ["door_6_b10"],
        description: "Feitiços e rituais que exigem Ação Completa passam a exigir apenas Ação Padrão.", dx: -85, dy: -55, branchId: "revisor"
      },
      {
        id: "door_6_s20", label: "Compartilhar Nível", tier: "support", cost: 10, requires: ["door_6_b10"],
        description: "Curas e fortalecimentos de aliados de nível inferior são elevados ao patamar de Seq 6.", dx: 0, dy: -95, branchId: "revisor"
      },

      {
        id: "door_6_b11", label: "Revisão Antecipada", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Reação Especial (4 PE). Tenta gravar magia diretamente da mente oponente, cancelando-a.", dx: 180, dy: 180, branchId: "revisor"
      },
      {
        id: "door_6_s21", label: "Error de Compilação", tier: "support", cost: 10, requires: ["door_6_b11"],
        description: "Cancelamento causa feedback místico; inimigo sofre dano de contusão da potência base.", dx: -85, dy: -55, branchId: "revisor"
      },
      {
        id: "door_6_s22", label: "O Bug do Eco", tier: "support", cost: 10, requires: ["door_6_b11"],
        description: "A magia inimiga redireciona atingindo aliado do próprio conjurador enquanto você ganha a cópia.", dx: 0, dy: -95, branchId: "revisor"
      },

      {
        id: "door_6_b12", label: "O Fichário Dimensional", tier: "base", cost: 15, requires: ["door_6_core"],
        description: "Ação Livre (1 PE). Funde arquivos: deleta 3 magias baixas para abrir 1 slot extra de nível médio.", dx: 100, dy: 240, branchId: "revisor"
      },
      {
        id: "door_6_s23", label: "Pasta de Divinação", tier: "support", cost: 10, requires: ["door_6_b12"],
        description: "Permite gravar rituais de rastreamento localizando esconderijos dos inimigos.", dx: -85, dy: -55, branchId: "revisor"
      },
      {
        id: "door_6_s24", label: "O Pen-Drive Espacial", tier: "support", cost: 10, requires: ["door_6_b12"],
        description: "Gasta 2 Dobras. Grava feitiço em objeto entregando-o a aliado; ele ativa com Ação Principal.", dx: 0, dy: -95, branchId: "revisor"
      }
    ]
  },
  // ── SEQ 5: O VIAJANTE ─────────────────────────────────────────────────────────────────
  {
    id: "door_5", seqNum: 5,
    label: "O Viajante",
    focus: "Cintilação · Espaço Distorcido · Compêndio de Semideuses",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      {
        id: "door_5_core", label: "Distorção do Espaço", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Bônus: Sanfona Espacial (Ignora obstáculos/terreno para distâncias de até 10m; o espaço te 'puxa' para a posição). Fardo: Rastro do Viajante (Deixa o espaço 'frouxo' onde passa, atraindo predadores do Mundo Espiritual como Cães de Tindalos).", dx: 0, dy: 0, branchId: "core"
      },

      // Ramo 1: O Fantasma da Inércia (NW)
      {
        id: "door_5_b1", label: "Cintilação Paradoxal", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Bônus (3 PE). Você 'pisca' para qualquer ponto a até 20 metros, deixando uma Imagem Residual idêntica a você com 'Massa'. Dura 1 rodada. Se for atacado, a imagem absorve a inércia e estilhaça, causando 1d8 Dano Espacial a quem a atingiu.", dx: -220, dy: -150, branchId: "fantasma"
      },
      {
        id: "door_5_s1", label: "O Exército de Um Falso Homem", tier: "support", cost: 20, requires: ["door_5_b1"],
        description: "Se usar Cintilação duas vezes no mesmo turno (+1 Dobra Espacial), cria 3 Imagens Residuais ao redor do inimigo. O Chefe ganha Desvantagem Absoluta nos ataques direcionados a você.", dx: -85, dy: -55, branchId: "fantasma"
      },
      {
        id: "door_5_s2", label: "O Assalto do Fantasma", tier: "support", cost: 20, requires: ["door_5_b1"],
        description: "Reação. No seu próximo turno, pode trocar de lugar com qualquer Imagem Residual que deixou no mapa, retornando para o flanco do inimigo e atacando com Vantagem.", dx: 0, dy: -95, branchId: "fantasma"
      },

      {
        id: "door_5_b2", label: "Ocultação de Frequência", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Passiva/Reação (4 PE). Imune a magias de 'Mira Travada' (Lock-on) e Balas Teleguiadas. Como Reação, se tentarem aplicar Charme (ou maldição visual), entra em Cintilação Rápida e anula o efeito.", dx: -130, dy: -230, branchId: "fantasma"
      },
      {
        id: "door_5_s3", label: "Dança Fora de Fase", tier: "support", cost: 20, requires: ["door_5_b2"],
        description: "A vibração espacial te descola do chão. Terrenos amaldiçoados, espinhos de gelo ou chão de lava não causam dano a você enquanto estiver se movendo.", dx: -85, dy: -55, branchId: "fantasma"
      },
      {
        id: "door_5_s4", label: "Emboscada do Ponto Cego", tier: "support", cost: 20, requires: ["door_5_b2"],
        description: "Após anular Charme/Maldição vibrando fora de fase, surge instantaneamente atrás do conjurador inimigo com ataque engatilhado, sem gastar Ação de Movimento.", dx: 0, dy: -95, branchId: "fantasma"
      },

      {
        id: "door_5_b3", label: "O Ataque Fora de Fase", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Principal (4 PE). Blink no meio do movimento de ataque. O ataque surge nas costas do inimigo, ganha Acerto Perfeito e ignora Escudo Direcional, Aparo ou Cobertura, causando Dano Crítico.", dx: -10, dy: -225, branchId: "fantasma"
      },
      {
        id: "door_5_s5", label: "Finta Residual", tier: "support", cost: 20, requires: ["door_5_b3"],
        description: "A Imagem Residual na frente do alvo continua o movimento falso de ataque, forçando o inimigo a gastar sua Reação defensiva bloqueando o vento.", dx: -85, dy: -55, branchId: "fantasma"
      },
      {
        id: "door_5_s6", label: "O Pulo da Bala", tier: "support", cost: 20, requires: ["door_5_b3"],
        description: "Aplicável a projéteis/magias à distância. Teletransporta a bala milissegundos antes de acertar um aliado, saindo do outro lado do aliado para atingir o Chefe de surpresa.", dx: 0, dy: -95, branchId: "fantasma"
      },

      {
        id: "door_5_b4", label: "A Dança dos Espelhos", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Bônus (5 PE + 1 Dobra). Velocidade frenética cria 1d4+1 Imagens Residuais. Ataques direcionados a você têm alta chance de atingir imagem residual que estilhaça.", dx: 120, dy: -210, branchId: "fantasma"
      },
      {
        id: "door_5_s7", label: "Troca Evasiva", tier: "support", cost: 20, requires: ["door_5_b4"],
        description: "Reação. Ao sofrer Dano Letal, se o inimigo adivinhar a verdadeira imagem, você troca de lugar com uma das imagens restantes, sacrificando-a para anular 100% do dano.", dx: -85, dy: -55, branchId: "fantasma"
      },
      {
        id: "door_5_s8", label: "Explosão Espacial Compartilhada", tier: "support", cost: 20, requires: ["door_5_b4"],
        description: "Gastando +2 Dobras Espaciais, se um inimigo passar fisicamente por dentro de uma Imagem Residual, ela detona causando 1d8 de Dano de Força.", dx: 0, dy: -95, branchId: "fantasma"
      },

      // Ramo 2: O Cirurgião de Dimensões (N)
      {
        id: "door_5_b5", label: "A Porta do Viajante", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Principal (6 PE + 2 Dobras). Abre porta por 3 rodadas. Atua como buraco negro tático. Aliados atiram através dela; inimigos perto devem rolar Força+Esportes ou são sugados ao Mundo Espiritual.", dx: 220, dy: -145, branchId: "cirurgiao"
      },
      {
        id: "door_5_s9", label: "Ocultação do Cordão Cortado", tier: "support", cost: 20, requires: ["door_5_b5"],
        description: "Se o espaço for selado impedindo teleporte, a porta te 'enrola' no Mundo Espiritual, tornando-o Invisível e Intangível (Observador 2D) imune a dano.", dx: -85, dy: -55, branchId: "cirurgiao"
      },
      {
        id: "door_5_s10", label: "A Guilhotina Dimensional", tier: "support", cost: 20, requires: ["door_5_b5"],
        description: "Se um inimigo for parcialmente sugado ou tentar passar pela Porta, você a fecha. Causa amputação imediata ou 10d10 Dano Agravado (Ruptura).", dx: 0, dy: -95, branchId: "cirurgiao"
      },

      {
        id: "door_5_b6", label: "A Mão Extradimensional", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Bônus (3 PE). Mão viaja por trás do tecido da realidade a até 30 metros. Puxa itens de cofres trancados, bolsos ou por trás de campos de força de nível Anjo, ignorando barreiras.", dx: 230, dy: 20, branchId: "cirurgiao"
      },
      {
        id: "door_5_s11", label: "Roubo de Órgão Simbólico", tier: "support", cost: 20, requires: ["door_5_b6"],
        description: "Enfia a mão no peito do inimigo e aperta o coração. Causa Dano Verdadeiro Massivo e Atordoado, sem cortar a pele. Indefensável por armaduras.", dx: -85, dy: -55, branchId: "cirurgiao"
      },
      {
        id: "door_5_s12", label: "Desarmar a Engrenagem", tier: "support", cost: 20, requires: ["door_5_b6"],
        description: "Arranca componente essencial de uma Armadilha Mágica, arma a laser ou golem, anulando sua funcionalidade instantaneamente.", dx: 0, dy: -95, branchId: "cirurgiao"
      },

      {
        id: "door_5_b7", label: "Posicionamento Absoluto", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Passiva/Livre (0 PE). Imune a Cegueira Espacial, Labirintos de Espelhos ou Desorientação. Sabe a coordenada exata de todos os objetos e seres ocultos/invisíveis em 100 metros.", dx: 170, dy: 145, branchId: "cirurgiao"
      },
      {
        id: "door_5_s13", label: "Coordenada Compartilhada", tier: "support", cost: 20, requires: ["door_5_b7"],
        description: "Ação Livre. Transmite coordenadas de inimigo invisível para aliado, que passa a ignorar penalidades de Cobertura e Ocultação contra ele.", dx: -85, dy: -55, branchId: "cirurgiao"
      },
      {
        id: "door_5_s14", label: "Ignorar Supressão Dimensional", tier: "support", cost: 20, requires: ["door_5_b7"],
        description: "Acha rachaduras em gaiolas dimensionais. Mesmo sob selo divino contra teleportes, acha pixel solto para usar a Porta do Viajante e escapar.", dx: 0, dy: -95, branchId: "cirurgiao"
      },

      {
        id: "door_5_b8", label: "A Porta de Invocação Física", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Completa (8 PE + 3 Dobras). Conecta o portal no teto a um Ambiente Extremo (vulcão, oceano, montanha) para inundar a área com lava, água colossal ou avalanche.", dx: 45, dy: 220, branchId: "cirurgiao"
      },
      {
        id: "door_5_s15", label: "Ralo Dimensional", tier: "support", cost: 20, requires: ["door_5_b8"],
        description: "Abre portal no chão conectado ao vácuo/oceano. Suga todo o ácido, gás ou magias contínuas que o Chefe lançou, limpando o terreno.", dx: -85, dy: -55, branchId: "cirurgiao"
      },
      {
        id: "door_5_s16", label: "Sequestro Controlado", tier: "support", cost: 20, requires: ["door_5_b8"],
        description: "Teleporta objeto colossal (carroça em chamas ou estátua de 3 toneladas) direto na cabeça do inimigo, causando 4d10 Dano de Contusão inesquivável.", dx: 0, dy: -95, branchId: "cirurgiao"
      },

      // Ramo 3: O Ladrão de Apocalipses (NE)
      {
        id: "door_5_b9", label: "O Compêndio de Semideuses", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Reação (8 PE + 2 Dobras). Possui 4 slots de Semideus. Grava Magia Ultimate de Chefe (Seq 4/3). Feitiço sai de sua mão com potência de Semideus Quase Perfeita.", dx: -80, dy: 200, branchId: "ladrao"
      },
      {
        id: "door_5_s17", label: "O Buffer de Estase", tier: "support", cost: 20, requires: ["door_5_b9"],
        description: "Pode pausar a conjuração da magia roubada no meio. Ela fica congelada e detona instantaneamente (Ação Livre) quando o inimigo se aproximar.", dx: -85, dy: -55, branchId: "ladrao"
      },
      {
        id: "door_5_s18", label: "Gravação Parasita", tier: "support", cost: 20, requires: ["door_5_b9"],
        description: "Ao gravar feitiço, descobre a assinatura da magia. Chefe sofre Exposto: aliados ganham Vantagem nos testes vs magias daquele Chefe.", dx: 0, dy: -95, branchId: "ladrao"
      },

      {
        id: "door_5_b10", label: "A Gravação Reativa", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Reação (5 PE + 1 Dobra). Ao ser alvo de feitiço de alvo único, tenta gravar em sua alma. Recebe apenas Metade do Dano (Resistência) e guarda a magia.", dx: -240, dy: 60, branchId: "ladrao"
      },
      {
        id: "door_5_s19", label: "Reflexo Imediato", tier: "support", cost: 20, requires: ["door_5_b10"],
        description: "Ao gravar feitiço absorvendo-o, ganha opção de 'Colar' de volta no conjurador no mesmo milissegundo como parte da Reação, pagando PE normal.", dx: -85, dy: -55, branchId: "ladrao"
      },
      {
        id: "door_5_s20", label: "Blindagem Assinada", tier: "support", cost: 20, requires: ["door_5_b10"],
        description: "Uma vez gravada a magia tomando o dano, seu corpo entende a fórmula. Fica imune a qualquer outra tentativa do inimigo de usar aquele mesmo feitiço.", dx: 0, dy: -95, branchId: "ladrao"
      },

      {
        id: "door_5_b11", label: "Colagem Persistente", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Principal (4 PE). Altera código de magia gravada de 'Explosivo' para 'Aura'. Vira Domínio estático no mapa (Parede de Fogo, Campo Minado) por 3 rodadas.", dx: -200, dy: 180, branchId: "ladrao"
      },
      {
        id: "door_5_s21", label: "Parede Hospedeira", tier: "support", cost: 20, requires: ["door_5_b11"],
        description: "Se colar um Buff (Cura, Aura Sagrada) no campo, vira Estação de Cura. Aliados lá ganham o Buff sem gastar turno do Healer original.", dx: -85, dy: -55, branchId: "ladrao"
      },
      {
        id: "door_5_s22", label: "Prisão Dimensional Colada", tier: "support", cost: 20, requires: ["door_5_b11"],
        description: "Gaste +1 Dobra Espacial. Cola magia prejudicial em círculo ao redor do Chefe. Se ele cruzar, detona com Dano Crítico e o prende no lugar.", dx: 0, dy: -95, branchId: "ladrao"
      },

      {
        id: "door_5_b12", label: "Empréstimo Cósmico", tier: "base", cost: 30, requires: ["door_5_core"],
        description: "Ritual/Bônus (4 PE). Transforma Magia Roubada num Pergaminho Espacial translúcido e entrega a aliado. Ele usa sua Ação Principal para ativar a magia.", dx: -100, dy: 240, branchId: "ladrao"
      },
      {
        id: "door_5_s24", label: "Gravação Sincronizada", tier: "support", cost: 20, requires: ["door_5_b12"],
        description: "Se você e o aliado ativarem a mesma magia ao mesmo tempo, gera ressonância. Causa Falha de Defesa Automática (Acerto Crítico para ambos).", dx: 0, dy: -95, branchId: "ladrao"
      }
    ]
  },
  // ── SEQ 4: FEITICEIRO DOS SEGREDOS ───────────────────────────────────────────────────
  {
    id: "door_4", seqNum: 4,
    label: "Feiticeiro de Segredos",
    focus: "Ocultação de Espaço · Grimório de Anjo · Forma Mítica (Vermes)",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"door_4_core", label: "Corpo Transdimensional", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Bônus: Corpo Transdimensional (Imunidade passiva a perigos de área mundanos como explosões e desmoronamentos). Fardo: Ocultação Compulsiva (Pode esconder itens ou a si mesmo involuntariamente no vazio em momentos de tédio).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Arquiteto do Vazio (NW)
      { id:"door_4_b1", label: "Ocultação de Espaço", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Completa (8 PE + 2 Dobras). Recorta área da realidade em um Espaço Oculto. Alvos dentro e fora não podem se alvejar; acesso via Porta Ilusória posicionada.", dx: -220, dy: -150, branchId: "arquiteto" },
      { id:"door_4_s1", label: "Oclusão Instantânea", tier: "support", cost: 20, requires: ["door_4_b1"],
        description: "Padrão (0 PE). Oculta espaço de alvo inimigo no combate, fazendo-o sumir do mapa até que alguém encontre e abra a Porta correspondente.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"door_4_s2", label: "Compartimento de Carga Infinito", tier: "support", cost: 20, requires: ["door_4_b1"],
        description: "Ritual Curto (0 PE). Oculta espaço em item místico criando dimensão de bolso (tamanho de apartamento) que suprime debuffs de itens amaldiçoados.", dx: 0, dy: -95, branchId: "arquiteto" },

      { id:"door_4_b2", label: "O Exílio Atemporal", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Principal (10 PE + 3 Dobras). Joga alvo na turbulência espaço-temporal por 3 rodadas se vencer Ocultismo vs Vontade. Alvo deixa de existir na cena.", dx: -130, dy: -230, branchId: "arquiteto" },
      { id:"door_4_s3", label: "Moedor de Carne Dimensional", tier: "support", cost: 20, requires: ["door_4_b2"],
        description: "Modificador (0 PE). Pressão espaço-temporal esmaga alvo exilado não-indestrutível, causando 4d10 de Dano de Força Divina no retorno.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"door_4_s4", label: "Exílio de Projéteis", tier: "support", cost: 20, requires: ["door_4_b2"],
        description: "Reação (0 PE). Invoca porta na frente de ataque ou magia apocalíptica inimiga, exilando-a para explodir sem perigos no vácuo espacial.", dx: 0, dy: -95, branchId: "arquiteto" },
      { id:"door_4_s5", label: "A Recepção Preparada", tier: "support", cost: 20, requires: ["door_4_b2"],
        description: "Modificador (0 PE). Alvo retorna adjacente a você após as 3 rodadas. Permite encher o local de armadilhas/arquivos e usar Blink antes do retorno.", dx: 85, dy: -55, branchId: "arquiteto" },

      { id:"door_4_b3", label: "A Manutenção de Segredos", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Reação/Ritual Curto (5 PE). Oculta segredo de seus movimentos (anulando intuição inimiga) ou conversas/planos contra espionagem astral e telepatia.", dx: -10, dy: -225, branchId: "arquiteto" },
      { id:"door_4_s6", label: "Tornar-se o Segredo", tier: "support", cost: 20, requires: ["door_4_b3"],
        description: "Livre (0 PE). Ao sofrer rastreio global, destrói espelho/cristal para ocultar a própria existência no destino por 1 hora.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"door_4_s7", label: "Censura Letal", tier: "support", cost: 20, requires: ["door_4_b3"],
        description: "Modificador (0 PE). Inimigo que tentar quebrar a ocultação de área com adivinhação sofre feedback violento com Dano Psíquico severo.", dx: 0, dy: -95, branchId: "arquiteto" },
      { id:"door_4_s8", label: "Censura de Atributo", tier: "support", cost: 20, requires: ["door_4_b3"],
        description: "Ritual Curto (0 PE). Oculta fato sobre aliado (como estar com 1 PV ou sua classe exata) para impedir exploração de fraquezas pelo inimigo.", dx: 85, dy: -55, branchId: "arquiteto" },

      { id:"door_4_b4", label: "Destrancar o Abstrato", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Principal (8 PE + 1 Dobra). Enxerga leis conceituais limitadoras (como proibições de magia) como portas no ar; abre-as por 3 rodadas com Inteligência+Ocultismo.", dx: 120, dy: -210, branchId: "arquiteto" },
      { id:"door_4_s9", label: "Hackear Tranca Dimensional", tier: "support", cost: 20, requires: ["door_4_b4"],
        description: "Modificador (0 PE). Abre ao meio escudos de gelo, muralhas de fogo ou barreiras rígidas inimigas para passagem de combatentes aliados.", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"door_4_s10", label: "Extração de Segredo Inerente", tier: "support", cost: 20, requires: ["door_4_b4"],
        description: "Passiva (0 PE). Destrancar regras conceituais concede feedback revelador, forçando o Mestre a revelar a fraqueza da fonte da restrição.", dx: 0, dy: -95, branchId: "arquiteto" },

      // Ramo 2: A Biblioteca do Caos (N)
      { id:"door_4_b5", label: "Arquivos Proibidos", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Reação (10 PE + 4 Dobras). Grava magias de Anjos/Reis de Anjos (Seq 2/1) com Inteligência Mítica. Executa versão mais fraca em slots restritos.", dx: 220, dy: -145, branchId: "biblioteca" },
      { id:"door_4_s11", label: "Extração Perfeita", tier: "support", cost: 20, requires: ["door_4_b5"],
        description: "Passiva (0 PE). A versão fraca retém tags e regras absolutas do feitiço original (ex: ignorar imunidades/imortalidade).", dx: -85, dy: -55, branchId: "biblioteca" },
      { id:"door_4_s12", label: "Ciclo de Recarga Mística", tier: "support", cost: 20, requires: ["door_4_b5"],
        description: "Livre (0 PE). Deletar magia gravada de nível Anjo de sua alma concede +1 Cura de Sanidade permanente ou restaura 100% de PE instantaneamente.", dx: 0, dy: -95, branchId: "biblioteca" },

      { id:"door_4_b6", label: "Gravação de Estados de Existência", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Principal (8 PE). Grava estado biológico/espiritual de aberrações/dragões e cola em seu corpo por 1 cena (ex: garras de abominação ou escamas).", dx: 230, dy: 20, branchId: "biblioteca" },
      { id:"door_4_s13", label: "Estado de Imunidade", tier: "support", cost: 20, requires: ["door_4_b6"],
        description: "Modificador (0 PE). Copia estado intangível de aparições de nível Anjo, ficando imune a danos físicos mundanos ou elementais por 1 rodada.", dx: -85, dy: -55, branchId: "biblioteca" },
      { id:"door_4_s14", label: "O Vetor da Loucura", tier: "support", cost: 20, requires: ["door_4_b6"],
        description: "Passiva (0 PE). Ao portar braço de abominação, satura a área (5m) de corrupção; inimigos na área testam Vontade Mítica ou sofrem debuff de Sanidade.", dx: 0, dy: -95, branchId: "biblioteca" },

      { id:"door_4_b7", label: "Olhos de Cascalho Estelar", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Livre (4 PE). Se cair em ilusão de Semideus, pausa mente por 1 rodada (sem mover/atacar) para depois estilhaçar a ilusão de si e aliados adjacentes.", dx: 170, dy: 145, branchId: "biblioteca" },
      { id:"door_4_s15", label: "Reflexo de Vidro Estelar", tier: "support", cost: 20, requires: ["door_4_b7"],
        description: "Passiva (0 PE). Ao quebrar a ilusão com o olhar, reflete energia da farsa cegando o conjurador hostil por 1 rodada.", dx: -85, dy: -55, branchId: "biblioteca" },
      { id:"door_4_s16", label: "O Sexto Sentido Absoluto", tier: "support", cost: 20, requires: ["door_4_b7"],
        description: "Passiva (0 PE). Intuição ativa: Mestre deve avisar previamente se um local possui ilusões de Semideus ou armadilhas espaciais invisíveis.", dx: 0, dy: -95, branchId: "biblioteca" },
      { id:"door_4_s17", label: "Mapa Astrológico Rápido", tier: "support", cost: 20, requires: ["door_4_b7"],
        description: "Ação Exploratória (0 PE). Inteligência+Ocultismo fora de combate revela se rumo é Auspicioso ou Catastrófico. Se Catastrófico, ganha +2 Dobras no combate.", dx: 85, dy: -55, branchId: "biblioteca" },

      { id:"door_4_b8", label: "Forja de Dimensão de Bolso", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Ritual Longo (15 PE + 3 Dobras). Converte área espiritual em bolso oculto no item. Espaço de um grande apartamento para carregar party ou itens.", dx: 45, dy: 220, branchId: "biblioteca" },
      { id:"door_4_s18", label: "Contrabando Tático", tier: "support", cost: 20, requires: ["door_4_b8"],
        description: "Bônus (0 PE). Abre dimensão no combate para sacar itens instantaneamente, ou esconde-se no item por 1 turno para desviar de explosões.", dx: -85, dy: -55, branchId: "biblioteca" },
      { id:"door_4_s19", label: "Expulsão Abissal", tier: "support", cost: 20, requires: ["door_4_b8"],
        description: "Modificador (0 PE). Permite cancelar/colapsar a dimensão ativamente dentro de um inimigo para causar dano de contusão espacial devastador.", dx: 0, dy: -95, branchId: "biblioteca" },

      // Ramo 3: A Anatomia Estelar (NE)
      { id:"door_4_b9", label: "Transfiguração Inalvejável", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Reação (8 PE + 3 Dobras). Transfigura corpo em infinitas portas ilusórias contra acertos garantidos ou danos inescapáveis. Ataque morre de exaustão.", dx: -80, dy: 200, branchId: "anatomia" },
      { id:"door_4_s20", label: "Espelhos de Retaliação", tier: "support", cost: 20, requires: ["door_4_b9"],
        description: "Passiva (0 PE). A fricção do ataque inimigo cruzando as portas ilusórias gera Dano de Choque Retaliativo espacial no conjurador hostil.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"door_4_s21", label: "Edição Interna", tier: "support", cost: 20, requires: ["door_4_b9"],
        description: "Modificador (0 PE). Enquanto no fundo das portas inalvejáveis, ganha 1 Turno Extra interno para usar suportes, curar-se ou organizar Dobras.", dx: 0, dy: -95, branchId: "anatomia" },

      { id:"door_4_b10", label: "Casting de Frequência Estelar", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Bônus (5 PE + 2 Dobras). Blink Rápido Contínuo por 1 rodada. Evita ataques em área e permite colar 2 feitiços gravados como Ação Livre.", dx: -240, dy: 60, branchId: "anatomia" },
      { id:"door_4_s22", label: "A Evasão da Mente Cativante", tier: "support", cost: 20, requires: ["door_4_b10"],
        description: "Passiva (0 PE). Blink rápido fragmenta percepção, concedendo imunidade total a hipnose, persona virtual ou manipulações da via dos Espectadores.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"door_4_s23", label: "O Gatilho do Cadáver Estelar", tier: "support", cost: 20, requires: ["door_4_b10"],
        description: "Modificador (Perda de % de Vida Máxima). Em caso de estresse excessivo, condensa e explode um verme causando dano massivo em área.", dx: 0, dy: -95, branchId: "anatomia" },
      { id:"door_4_s24", label: "Escape da Persona Virtual", tier: "support", cost: 20, requires: ["door_4_b10"],
        description: "Modificador (0 PE). Se arrastado a prisões psíquicas, usa o teleporte físico do Blink para puxar o corpo astral da mente para fora.", dx: 85, dy: -55, branchId: "anatomia" },

      { id:"door_4_b11", label: "Munição de Estrelas Mortas", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Ritual Curto (1d8 Dano Verdadeiro + Sanidade). Sacrifica vermes estelares para criar balas/amuletos de exílio/amputação rápida.", dx: -200, dy: 180, branchId: "anatomia" },
      { id:"door_4_s25", label: "O Canibalismo do Éter", tier: "support", cost: 20, requires: ["door_4_b11"],
        description: "Passiva (0 PE). Devorar o corpo de magos ou criaturas mortas da via da Porta recupera instantaneamente os vermes estelares e a sanidade.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"door_4_s26", label: "Talismã da Fuga", tier: "support", cost: 20, requires: ["door_4_b11"],
        description: "Ritual (0 PE). Forja amuleto estelar para aliado. Ao quebrar, o aliado recebe o efeito da Transfiguração Inalvejável por 1 rodada.", dx: 0, dy: -95, branchId: "anatomia" },
      { id:"door_4_s27", label: "Receptáculo de Alto Nível", tier: "support", cost: 20, requires: ["door_4_b11"],
        description: "Ritual (0 PE). Carcaça de verme estelar serve como receptáculo para buff/cura de aliado Anjo, selando o feitiço para uso posterior.", dx: 85, dy: -55, branchId: "anatomia" },

      { id:"door_4_b12", label: "Distribuição de Carga Mental", tier: "base", cost: 30, requires: ["door_4_core"],
        description: "Reação/Passiva (5 PE). Divide carga de ataques psíquicos ou pânico entre vermes estelares, reduzindo danos de Sanidade em 80% passivamente.", dx: -100, dy: 240, branchId: "anatomia" },
      { id:"door_4_s28", label: "Automação Hipnótica", tier: "support", cost: 20, requires: ["door_4_b12"],
        description: "Modificador (0 PE). Sugestão/hipnose automatiza vermes estelares, tornando-o imune a danos mentais e de controle pela cena inteira.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"door_4_s29", label: "Colmeia Defletora", tier: "support", cost: 20, requires: ["door_4_b12"],
        description: "Passiva (0 PE). Vermes que absorveram a carga mental geram estática cósmica, devolvendo 1d6 de Dano Psíquico ao atacante.", dx: 0, dy: -95, branchId: "anatomia" }
    ]
  },
  // ── SEQ 3: O ANDARILHO ───────────────────────────────────────────────────────────────
  {
    id: "door_3", seqNum: 3,
    label: "O Andarilho",
    focus: "Viagem Astral · Rasgar o Espaço · Caixas Dimensionais",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"door_3_core", label: "Visão de Costuras", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Bônus: Visão de Costuras (Enxerga portas secretas, barreiras invisíveis e ilusões espaciais como brilho neon). Fardo: Doença do Cosmos (Crises de agorafobia cósmica; risco de perder o turno paralisado pela imensidão do universo).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Astronauta do Éter
      { id:"door_3_b1", label: "Caminhada Astral", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (8 PE + 2 Dobras). Acessa o Mundo Astral se dimensões forem trancadas por entidades/artefatos G0, escapando de qualquer barreira/prisão e surgindo em outro continente/planeta.", dx: -220, dy: -150, branchId: "astronauta" },
      { id:"door_3_s1", label: "Órbita de Observação", tier: "support", cost: 20, requires: ["door_3_b1"],
        description: "Modificador (+2 PE). Suspende-se na órbita Astral por 1d3 rodadas, ficando Intocável no vácuo para observar táticas inimigas e descer em seu ponto cego.", dx: -85, dy: -55, branchId: "astronauta" },
      { id:"door_3_s2", label: "O Puxão do Vácuo", tier: "support", cost: 20, requires: ["door_3_b1"],
        description: "Modificador (+1 Dobra). Ao iniciar a Caminhada, a fissura estelar gera descompressão que suga e apaga do perímetro projéteis, névoas e lacaios fracos.", dx: 0, dy: -95, branchId: "astronauta" },

      { id:"door_3_b2", label: "Integração Espacial", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Passiva/Bônus (4 PE). Passivamente sobrevive no Vácuo, abismos ou calor extremo. Como Bônus, converte carne em tecido espacial obtendo Furtividade Perfeita e Intangibilidade Absoluta.", dx: -130, dy: -230, branchId: "astronauta" },
      { id:"door_3_s3", label: "Poltergeist Espacial", tier: "support", cost: 20, requires: ["door_3_b2"],
        description: "Modificador (+3 PE). Permite disparar suas Magias Gravadas (Record) sem quebrar a intangibilidade, alvejando inimigos a partir de um corpo imaterial.", dx: -85, dy: -55, branchId: "astronauta" },
      { id:"door_3_s4", label: "Imunidade a Dano em Área", tier: "support", cost: 20, requires: ["door_3_b2"],
        description: "Reação (+1 Dobra). Ao ser alvo de explosão apocalíptica de área na sala, a força viaja através do seu corpo de espaço sem causar dano.", dx: 0, dy: -95, branchId: "astronauta" },

      { id:"door_3_b3", label: "O Abridor de Realidades", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (6 PE). Destranca e desfaz instantaneamente Escudos de Invulnerabilidade Sagrada, Muralhas de Gelo Eterno ou Selamentos Angelicais inimigos (exceto de Deuses).", dx: -10, dy: -225, branchId: "astronauta" },
      { id:"door_3_s5", label: "Destrancar a Biologia", tier: "support", cost: 20, requires: ["door_3_b3"],
        description: "Modificador (+4 PE). Toca monstro/inimigo e desliga suas passivas defensivas (como Pele de Aço, escamas ou imunidade a cortes) por 3 rodadas.", dx: -85, dy: -55, branchId: "astronauta" },
      { id:"door_3_s6", label: "Feedback de Arrombamento", tier: "support", cost: 20, requires: ["door_3_b3"],
        description: "Modificador (+1 Dobra). Ao desfazer escudo inimigo, força a energia a colapsar, causando 2d8 Dano de Ruptura e Condição Desequilibrado/Caído ao conjurador.", dx: 0, dy: -95, branchId: "astronauta" },

      { id:"door_3_b4", label: "Aclimatação Cósmica", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Livre/Reação (4 PE). Fisiologia se adapta a domínios assassinos (Zero Absoluto, magma, gravidade extrema), anulando danos e penalidades ambientais de terreno.", dx: 120, dy: -210, branchId: "astronauta" },
      { id:"door_3_s7", label: "Adaptação de Bolha", tier: "support", cost: 20, requires: ["door_3_b4"],
        description: "Modificador (+4 PE + 1 Dobra). Projeta sua aclimatação em área de 10 metros, concedendo aos aliados imunidade passiva contra letalidades e perigos ambientais da sala.", dx: -85, dy: -55, branchId: "astronauta" },
      { id:"door_3_s8", label: "Memória Atmosférica", tier: "support", cost: 20, requires: ["door_3_b4"],
        description: "Modificador (+2 PE). Absorve o conceito extremo do ambiente ao se adaptar, imbuindo o próximo ataque com o exato tipo de Dano Elemental/Veneno do cenário.", dx: 0, dy: -95, branchId: "astronauta" },

      // Ramo 2: O Estilhaçador de Mundos
      { id:"door_3_b5", label: "Rasgar o Espaço", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal/Corpo-a-Corpo (8 PE + 1 Dobra). Rompe o tecido tridimensional do alvo ignorando 100% de Absorção e RD; inflige 4d10 de Dano Agravado de aniquilação.", dx: 220, dy: -145, branchId: "estilhador" },
      { id:"door_3_s9", label: "Amputação Causal", tier: "support", cost: 20, requires: ["door_3_b5"],
        description: "Modificador (+3 PE). Foca o rasgo em extremidade (asa, braço) deletando o membro física e causalmente para anular ataques que dele dependam.", dx: -85, dy: -55, branchId: "estilhador" },
      { id:"door_3_s10", label: "Cascata de Vidro", tier: "support", cost: 20, requires: ["door_3_b5"],
        description: "Modificador (+2 PE). A fratura espacial colapsa área a 3m do alvo, causando Dano de Laceração Espacial colateral a oponentes adjacentes.", dx: 0, dy: -95, branchId: "estilhador" },

      { id:"door_3_b6", label: "Tempestade do Espaço-Tempo", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (10 PE + 3 Dobras). Alarga fenda criando tempestade de vácuo (raio 10m). Inimigos testam Vigor (DT 3) ou sofrem Dano Contínuo Massivo por 3 rodadas, Atordoado e Sangrando.", dx: 230, dy: 20, branchId: "estilhador" },
      { id:"door_3_s11", label: "Singularidade Puxadora", tier: "support", cost: 20, requires: ["door_3_b6"],
        description: "Modificador (+2 PE). O vácuo vira miniburaco negro. Inimigos que tentarem sair da área devem vencer teste de Força ou são arrastados de volta ao epicentro.", dx: -85, dy: -55, branchId: "estilhador" },
      { id:"door_3_s12", label: "Colisão de Magias", tier: "support", cost: 20, requires: ["door_3_b6"],
        description: "Modificador (+1 Dobra). Ao disparar Feitiço Gravado no ciclone, a tempestade o fragmenta, fazendo a magia de alvo único causar Dano em Área a todos no perímetro.", dx: 0, dy: -95, branchId: "estilhador" },

      { id:"door_3_b7", label: "Devoração Vetorial", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Reação Especial (6 PE). Rasga fenda que engole e apaga da existência feitiço ou projétil de extermínio inimigo em linha reta, anulando o dano.", dx: 170, dy: 145, branchId: "estilhador" },
      { id:"door_3_s13", label: "Redirecionamento Estilhaçado", tier: "support", cost: 20, requires: ["door_3_b7"],
        description: "Modificador (+3 PE). Abre fenda de saída atrás do atacante, cuspindo o ataque original de volta nas suas costas com 100% de Dano inesquivável.", dx: -85, dy: -55, branchId: "estilhador" },
      { id:"door_3_s14", label: "O Vácuo Faminto", tier: "support", cost: 20, requires: ["door_3_b7"],
        description: "Modificador (+2 PE). Absorve energia residual do feitiço devorado, restaurando sua reserva de PE igual ao custo que o oponente gastou na conjuração.", dx: 0, dy: -95, branchId: "estilhador" },

      { id:"door_3_b8", label: "O Colapso Gradual", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (6 PE + 2 Dobras). Implanta fenda estática no alvo ou objeto por 3 turnos, causando Dano Espacial Crescente (1d6 no primeiro turno, 2d6 no segundo, 3d6 no terceiro); destrói armas no fim.", dx: 45, dy: 220, branchId: "estilhador" },
      { id:"door_3_s15", label: "Fissura Kármica", tier: "support", cost: 20, requires: ["door_3_b8"],
        description: "Modificador (+3 PE). Cura recebida pelo alvo é sugada pela fenda e falha; o curador aliado sofre Dano Espacial de rebote.", dx: -85, dy: -55, branchId: "estilhador" },
      { id:"door_3_s16", label: "Aceleração de Quebra", tier: "support", cost: 20, requires: ["door_3_b8"],
        description: "Reação (+1 Dobra). Ao ver ataque iminente do alvo infectado, condensa e detona a fenda de imediato, cancelando o ataque dele e causando explosão sangrenta.", dx: 0, dy: -95, branchId: "estilhador" },

      // Ramo 3: O Arquiteto de Gaiolas
      { id:"door_3_b9", label: "A Gaiola Espacial", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (8 PE + 2 Dobras). Tranca coordenadas do alvo em 5 direções com Vazio impenetrável, criando cubo com apenas um lado livre de escape.", dx: -80, dy: 200, branchId: "gaiolas" },
      { id:"door_3_s17", label: "O Corredor Polonês", tier: "support", cost: 20, requires: ["door_3_b9"],
        description: "Modificador (+1 Dobra). Transforma a rota livre em corredor de 10m. Aliados que dispararem ali ganham Vantagem Absoluta (Killzone).", dx: -85, dy: -55, branchId: "gaiolas" },
      { id:"door_3_s18", label: "Fechando a Caixa", tier: "support", cost: 20, requires: ["door_3_b9"],
        description: "Modificador (+4 PE). Se o alvo hesitar e não sair do cubo em seu turno, fecha a sexta parede selando-o por 1d3 rodadas.", dx: 0, dy: -95, branchId: "gaiolas" },

      { id:"door_3_b10", label: "Ocultação Seletiva", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Bônus (4 PE). Oculta conceitos específicos: retira oxigênio da face do alvo (Asfixia/Silenciado) ou apaga peso sob ele (Flutuar sem gravidade).", dx: -240, dy: 60, branchId: "gaiolas" },
      { id:"door_3_s19", label: "Ocultação da Visão", tier: "support", cost: 20, requires: ["door_3_b10"],
        description: "Modificador (+2 PE). Oclui fótons cegando o alvo (Cegueira Dimensional) imune a curas/purificações oculares normais.", dx: -85, dy: -55, branchId: "gaiolas" },
      { id:"door_3_s20", label: "Arsenal Oculto", tier: "support", cost: 20, requires: ["door_3_b10"],
        description: "Modificador (+2 Dobras). Oculta armadilhas/minas no espaço; elas se revelam e detonam simultaneamente sob os pés de quem pisar na área.", dx: 0, dy: -95, branchId: "gaiolas" },

      { id:"door_3_b11", label: "Isolamento de Artefato", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Principal (6 PE + 1 Dobra). Bane arma/artefato místico do alvo para gaiola do tamanho de um punho, deixando o alvo desarmado.", dx: -200, dy: 180, branchId: "gaiolas" },
      { id:"door_3_s21", label: "Supressão Passiva", tier: "support", cost: 20, requires: ["door_3_b11"],
        description: "Modificador (+2 PE). Aplica quarentena em artefato aliado cortando vínculo de maldição, permitindo carregá-lo sem efeitos negativos.", dx: -85, dy: -55, branchId: "gaiolas" },
      { id:"door_3_s22", label: "O Efeito Rebote", tier: "support", cost: 20, requires: ["door_3_b11"],
        description: "Modificador (+2 PE). Se alvo forçar canalização na arma isolada, a gaiola descarrega contra ele, causando Dano Mítico Retaliativo e perdendo PE.", dx: 0, dy: -95, branchId: "gaiolas" },

      { id:"door_3_b12", label: "A Porta do Devoto", tier: "base", cost: 30, requires: ["door_3_core"],
        description: "Ritual Rápido/Completa (8 PE). Ouve orações de devoto a distâncias cósmicas, abrindo portal para interpor-se e salvá-lo.", dx: -100, dy: 240, branchId: "gaiolas" },
      { id:"door_3_s23", label: "O Castigo Cósmico", tier: "support", cost: 20, requires: ["door_3_b12"],
        description: "Modificador (+4 PE). Descarrega o ataque Rasgar o Espaço por dentro da oração do devoto sem precisar atravessar fisicamente o portal.", dx: -85, dy: -55, branchId: "gaiolas" },
      { id:"door_3_s24", label: "Oração Gravada", tier: "support", cost: 20, requires: ["door_3_b12"],
        description: "Modificador (+2 PE). Ao receber oração de aliado, cria laço que permite Gravar feitiços dele com Vantagem Absoluta para sua bateria arcana.", dx: 0, dy: -95, branchId: "gaiolas" }
    ]
  },
  // ── SEQ 2: ANDARILHO DOS PLANOS ───────────────────────────────────────────────────────
  {
    id: "door_2", seqNum: 2,
    label: "Andarilho dos Planos",
    focus: "Cidade de Brinquedo · Replicação da Autoridade · Selo Estelar",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"door_2_core", label: "Imunidade Atmosférica", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Bônus: Imunidade Atmosférica (Não precisa respirar e ignora vácuo, pressão, radiação ou zero absoluto). Fardo: O Bloqueio do Vazio Histórico (Fisicamente repelido da Névoa Histórica; necessita replicar feitiçaria do Erudito de Outrora para transpor a barreira do ontem).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Diretor da Matéria
      { id:"door_2_b1", label: "A Cidade de Brinquedo", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Completa (15 PE + 4 Dobras). Comprime o espaço-tempo de uma área (até metrópole) em uma Caixa de Brinquedos. Seres de Seq. 5 ou inferior viram estatuetas e sofrem Brinquedo de Corda (deslocamento de 1m, Desvantagem Absoluta e agilidade zera). Cristaliza e almas morrem após 24h.", dx: -220, dy: -150, branchId: "diretor" },
      { id:"door_2_s1", label: "Sacudir a Caixa", tier: "support", cost: 20, requires: ["door_2_b1"],
        description: "Bônus (+5 PE). Chacoalha a caixa dimensional, esmagando os encarcerados contra as paredes e causando 4d10 de Dano de Força e terremoto cataclísmico.", dx: -85, dy: -55, branchId: "diretor" },
      { id:"door_2_s2", label: "O Colosso Aliado", tier: "support", cost: 20, requires: ["door_2_b1"],
        description: "Modificador (+2 Dobras). Mantém um aliado na área em tamanho real. Para os inimigos miniaturizados, ele vira um Titã de 100 metros, triplicando seus danos físicos em área.", dx: 0, dy: -95, branchId: "diretor" },
      { id:"door_2_s3", label: "O Globo de Neve", tier: "support", cost: 20, requires: ["door_2_b1"],
        description: "Modificador (+2 Dobras). Carrega apenas uma localidade no inventário por vez. Permite arremessar a Cidade de Brinquedo ao solo para restaurar seu tamanho real enquanto comprime a masmorra e o soberano atual no seu bolso.", dx: 85, dy: -55, branchId: "diretor" },

      { id:"door_2_b2", label: "O Portão dos Reinos", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (8 PE). Rasga portas instantâneas para planos divinos absolutos: Submundo (frio pergelado e travessia de almas), Mundo dos Espelhos (transição via reflexo da luz) ou Mundo dos Sonhos (fenda atrelada ao subconsciente).", dx: -130, dy: -230, branchId: "diretor" },
      { id:"door_2_s4", label: "Invasão Psíquica Física", tier: "support", cost: 20, requires: ["door_2_b2"],
        description: "Modificador (+6 PE). Arromba o repouso de uma entidade e empurra o grupo fisicamente para dentro do sonho. Golpes desferidos causam ferimentos irreversíveis no cérebro antes do despertar.", dx: -85, dy: -55, branchId: "diretor" },
      { id:"door_2_s5", label: "A Eclusa do Submundo", tier: "support", cost: 20, requires: ["door_2_b2"],
        description: "Modificador (+2 Dobras). Ergue os portões dos mortos na trajetória de uma investida hostil. Quem cruzar sofre Purificação profana, causando Dano Letal Instantâneo (ou curando lacaios mortos-vivos).", dx: 0, dy: -95, branchId: "diretor" },
      { id:"door_2_s6", label: "A Fresta do Subconsciente", tier: "support", cost: 20, requires: ["door_2_b2"],
        description: "Modificador (0 PE). Estabiliza o portal onírico em apenas uma fresta. Evita o vazamento de corrupção mental e permite ao grupo sussurrar loucuras e remodelar a vontade da entidade adormecida.", dx: 85, dy: -55, branchId: "diretor" },

      { id:"door_2_b3", label: "Simbolização Cósmica", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Reação Especial (10 PE). Converte a própria carne em um Símbolo 2D Abstrato (sem massa/volume) por 1 rodada. Fica imune a ataques que aniquilam matéria, execuções e julgamentos absolutos.", dx: -10, dy: -225, branchId: "diretor" },
      { id:"door_2_s7", label: "Sobrescrita Simbólica", tier: "support", cost: 20, requires: ["door_2_b3"],
        description: "Modificador (+4 PE). Ao deslizar por um oponente no estado bidimensional, marca a alma dele com estigma cármico irremovível, aplicando Vulnerabilidade Mágica implacável.", dx: -85, dy: -55, branchId: "diretor" },
      { id:"door_2_s8", label: "Compartilhar o Significado", tier: "support", cost: 20, requires: ["door_2_b3"],
        description: "Modificador (+2 Dobras por Aliado). Propaga a imunidade simbólica para os eleitos. Converte todo o grupo em um hieróglifo coletivo indecifrável para esquivar da obliteração total.", dx: 0, dy: -95, branchId: "diretor" },

      { id:"door_2_b4", label: "Poeira Estelar Condutora", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (6 PE + 2 Dobras). Convoca tormenta de areia estelar (raio 20m). Todos os flagrados sofrem Caminhada Forçada para um destino escolhido no mapa múndi (fortalezas, masmorras ou início da exploração).", dx: 120, dy: -210, branchId: "diretor" },
      { id:"door_2_s9", label: "Dispersão Estelar", tier: "support", cost: 20, requires: ["door_2_b4"],
        description: "Modificador (+5 PE). Fragmenta o destino do transporte, exilando as vítimas em locais isolados e distantes entre si no mundo para forçar embates favoráveis.", dx: -85, dy: -55, branchId: "diretor" },
      { id:"door_2_s10", label: "Puxão Estelar Reverso", tier: "support", cost: 20, requires: ["door_2_b4"],
        description: "Modificador (0 PE). Pinça um aliado de nível Anjo de sua morada e o materializa à força no olho da tormenta para virar a maré do combate instantaneamente.", dx: 0, dy: -95, branchId: "diretor" },

      // Ramo 2: A Engenharia da Replicação
      { id:"door_2_b5", label: "Replicação da Autoridade", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (12 PE + 3 Dobras). Graças ao entendimento teórico das leis cósmicas, replica perfeitamente a Autoridade de um Caminho rival (ex: piromancia ou dominação onírica) sem precisar vê-la em combate.", dx: 220, dy: -145, branchId: "replicacao" },
      { id:"door_2_s11", label: "Ignorar as Leis Básicas", tier: "support", cost: 20, requires: ["door_2_b5"],
        description: "Modificador (+4 PE). A Replicação emula milagres que contrariam seu próprio Caminho. Ao replicar artes da via da Mãe, cura perfeitamente o esquadrão sem perder a pureza mística.", dx: -85, dy: -55, branchId: "replicacao" },
      { id:"door_2_s12", label: "O Duplo Impacto", tier: "support", cost: 20, requires: ["door_2_b5"],
        description: "Modificador (+2 Dobras). Materializa um fantasma do usuário original da habilidade replicada. A miragem conjura o efeito in uníssono, aplicando o impacto e o dano em duplicata.", dx: 0, dy: -95, branchId: "replicacao" },

      { id:"door_2_b6", label: "Replicação do Cenário", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Ritual Rápido (10 PE + 4 Dobras). Projeta reprodução 3D de cenários visitados (como o mar abissal ou sala do trono). Sobrepõe a gravidade, temperatura e física insana na arena, esmagando inimigos.", dx: 230, dy: 20, branchId: "replicacao" },
      { id:"door_2_s13", label: "Descida Fotográfica", tier: "support", cost: 20, requires: ["door_2_b6"],
        description: "Modificador (0 PE). Fora de combate, funde a cópia do cenário ao terreno físico original no mundo real, transportando instantaneamente todo o grupo por oceanos e continentes.", dx: -85, dy: -55, branchId: "replicacao" },
      { id:"door_2_s14", label: "Abdução por Cenário", tier: "support", cost: 20, requires: ["door_2_b6"],
        description: "Modificador (+6 PE). Sobrepõe o cenário de um refúgio celestial para abrigar aliados e civis na planície de guerra. Quando a projeção fecha, transloca todos para o refúgio seguro.", dx: 0, dy: -95, branchId: "replicacao" },
      { id:"door_2_s15", label: "Cenário Hostil Falsificado", tier: "support", cost: 20, requires: ["door_2_b6"],
        description: "Modificador (+1 Dobra). A cópia do cenário hostil (magma, ácido) não fere o corpo físico, mas pune a mente inimiga com Dano Psíquico (Mítico) absoluto que ignora defesas/absorções.", dx: 85, dy: -55, branchId: "replicacao" },

      { id:"door_2_b7", label: "Fragmentação do Vácuo", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (8 PE). Estilhaça o Vácuo em todas as direções (raio 20m) em fragmentos de trevas. Causa 6d10 Dano Agravado (Trituração) e anula o solo; alvos flutuam e perdem Ações de Movimento.", dx: 170, dy: 145, branchId: "replicacao" },
      { id:"door_2_s16", label: "Aniquilação Sustentada", tier: "support", cost: 20, requires: ["door_2_b7"],
        description: "Modificador (+3 PE). O perímetro despedaçado persiste por 3 rodadas, devorando qualquer invasor com Dano Contínuo (Perfurante Cósmico).", dx: -85, dy: -55, branchId: "replicacao" },
      { id:"door_2_s17", label: "Proteção por Estilhaçamento", tier: "support", cost: 20, requires: ["door_2_b7"],
        description: "Reação (+2 Dobras). Diante de um golpe fatal, rasga o espaço ao redor do corpo fragmentando-se em reflexos vítreos. O ataque falha e você ressurge ileso a 10 metros.", dx: 0, dy: -95, branchId: "replicacao" },

      { id:"door_2_b8", label: "Replicação de Instância", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (10 PE + 2 Dobras). Evoca miragem tangível de combatentes históricos (aliados ou tiranos). A cópia executa sua Habilidade Suprema (Seq. 2 ou 5) e dispersa no mesmo turno.", dx: 45, dy: 220, branchId: "replicacao" },
      { id:"door_2_s18", label: "Esquadrão Fantasma", tier: "support", cost: 20, requires: ["door_2_b8"],
        description: "Modificador (+5 PE). Clona três instâncias distintas e simultâneas de heróis. O destacamento ergue barreiras e aplica ataques em área sem onerar ações dos aliados.", dx: -85, dy: -55, branchId: "replicacao" },
      { id:"door_2_s19", label: "Réplica Interceptora", tier: "support", cost: 20, requires: ["door_2_b8"],
        description: "Reação (0 PE). Evoca a cópia de um aliado Colosso (Tank) na trajetória de um golpe inimigo violento. O clone absorve 100% do ataque e desintegra-se.", dx: 0, dy: -95, branchId: "replicacao" },

      { id:"door_2_b9", label: "O Véu Circular", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Livre/Ritual Curto (3 PE). Tece no ar lente cósmica invisível que exibe imagens e áudio em tempo real de qualquer fortaleza ou local na Terra, revelando conspirações.", dx: -80, dy: 200, branchId: "replicacao" },
      { id:"door_2_s20", label: "Hackear Comunicações", tier: "support", cost: 20, requires: ["door_2_b9"],
        description: "Modificador (0 PE). Intercepta conexões interplanares ou orações de inimigos a seus deuses, revelando sua estratégia e concedendo +2 de Iniciativa a toda a party.", dx: -85, dy: -55, branchId: "replicacao" },
      { id:"door_2_s21", label: "O Véu de Fogo", tier: "support", cost: 20, requires: ["door_2_b9"],
        description: "Modificador (+2 Dobras). Permite disparar seus relâmpagos ou cataclismos arcanos através da lente cósmica, atingindo inimigos inalcançáveis em masmorras distantes.", dx: 0, dy: -95, branchId: "replicacao" },

      // Ramo 3: O Guardião dos Limites
      { id:"door_2_b10", label: "Selo Estelar Cósmico", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Principal (10 PE + 2 Dobras). Amarra alvos/itens no vazio do cosmo. Pode selar conceitos abstratos, como selar o 'Ouvir' da party, concedendo imunidade total a vozes de Deuses Exteriores e loucura cósmica.", dx: -240, dy: 60, branchId: "guardiao" },
      { id:"door_2_s22", label: "Selo de Magia Suprema", tier: "support", cost: 20, requires: ["door_2_b10"],
        description: "Modificador (+6 PE). Sela o conceito de um elemento (ex: Fogo, Relâmpago) da alma inimiga. O alvo fica incapaz de conjurar magias daquela tipagem até o fim da cena.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"door_2_s23", label: "O Casulo Estelar", tier: "support", cost: 20, requires: ["door_2_b10"],
        description: "Modificador (0 PE). Usa feixes estelares para envolver o grupo fora do mundo material, criando abrigo atemporal e invisível imune a auras hostis e rastreamentos.", dx: 0, dy: -95, branchId: "guardiao" },
      { id:"door_2_s24", label: "O Vácuo no Olhar", tier: "support", cost: 20, requires: ["door_2_b10"],
        description: "Reação Especial (+2 Dobras). Dispara feixes estelares dos olhos para projetar duas portas no ar. A primeira suga o projétil/arma hostil e a segunda o expulsa no abismo.", dx: 85, dy: -55, branchId: "guardiao" },

      { id:"door_2_b11", label: "Cintilação da Onipresença", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Passiva/Bônus (5 PE + 3 Dobras). Bifurca-se criando Imagens Residuais palpáveis e conscientes em locais distintos. Concede 2 Ações Principais por rodada (1 no mapa principal, 1 no mapa distante).", dx: -200, dy: 180, branchId: "guardiao" },
      { id:"door_2_s25", label: "Dano Negado", tier: "support", cost: 20, requires: ["door_2_b11"],
        description: "Reação (+2 PE). Corta a conexão telepática com a imagem secundária atacada, fazendo o inimigo golpear o nada e deixando seu corpo principal perfeitamente indene.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"door_2_s26", label: "Troca de Ameaça", tier: "support", cost: 20, requires: ["door_2_b11"],
        description: "Livre (+1 Dobra). Permuta as ameaças das frentes de batalha: puxa o chefe distante para perto do seu grupo e envia a fera local para longe, quebrando a tática inimiga.", dx: 0, dy: -95, branchId: "guardiao" },

      { id:"door_2_b12", label: "A Abóbada Astrológica", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Livre (2 PE). Transforma o cenário em uma abóbada de constelações. Decifra os fios do destino para prever a letalidade do próximo golpe do inimigo, permitindo preparar defesas antecipadamente.", dx: -100, dy: 240, branchId: "guardiao" },
      { id:"door_2_s27", label: "Distorcer a Constelação", tier: "support", cost: 20, requires: ["door_2_b12"],
        description: "Reação (+3 Dobras). Ao sofrer um Acerto Crítico, altera o alinhamento das estrelas ilusórias, forçando a jogada hostil a ser refeita sob Desvantagem Absoluta.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"door_2_s28", label: "O Alinhamento da Sorte", tier: "support", cost: 20, requires: ["door_2_b12"],
        description: "Modificador (0 PE). Se as estrelas revelarem uma brecha na defesa do soberano inimigo, o seu próximo ataque (ou de seu aliado) converte-se em um Acerto Crítico Garantido.", dx: 0, dy: -95, branchId: "guardiao" },

      { id:"door_2_b13", label: "Hostel de Vidro Escuro", tier: "base", cost: 30, requires: ["door_2_core"],
        description: "Completa (12 PE + 3 Dobras). Cristaliza a escuridão criando uma fortaleza de Vidro Negro. Protege a party contra clarividência, perigos de área divinos, radiação cósmica e loucura da Lua Carmesim.", dx: -10, dy: 225, branchId: "guardiao" },
      { id:"door_2_s29", label: "Portões do Cosmos", tier: "support", cost: 20, requires: ["door_2_b13"],
        description: "Modificador (+2 Dobras). Desenha nos cristais negros portais de puro éter. Qualquer artilharia, ataque mágico ou lacaio que colidir é exilado no buraco negro.", dx: -85, dy: -55, branchId: "guardiao" },
      { id:"door_2_s30", label: "Quarentena Sônica", tier: "support", cost: 20, requires: ["door_2_b13"],
        description: "Passiva (0 PE). A redoma impede a passagem de ondas acústicas. Lamentos de banshees, profecias de envelhecimento e ataques sônicos hostis morrem silenciosamente fora da parede.", dx: 0, dy: -95, branchId: "guardiao" }
    ]
  },
  // ── SEQ 1: CHAVE DAS ESTRELAS ────────────────────────────────────────────────────────
  {
    id: "door_1", seqNum: 1,
    label: "Chave das Estrelas",
    focus: "Dança dos Planos · Labirintos Cósmicos · Selos Conceituais",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"door_1_core", label: "Morte da Distância", tier: "core", cost: 0, requires: [],
        description: "Poder Inato. Bônus: Morte da Distância (Uma vez por crônica, transforma o local atual em qualquer lugar do cosmos). Fardo: Canto dos Deuses Exteriores (Farol cósmico permanente; deuses exteriores sabem sua posição exata o tempo todo).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Gravidade do Vácuo
      { id:"door_1_b1", label: "A Dança dos Nove Planetas", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (15 PE + 4 Dobras). Bifurca-se em nove cópias circulares com projeções planetárias colossais, estilhaçando o espaço-tempo. Causa 6d10 Dano Cósmico Irredutível, Cegueira Absoluta e remove metade das ações dos sobreviventes.", dx: -220, dy: -150, branchId: "gravidade" },
      { id:"door_1_s1", label: "Dilatação Temporal Lenta", tier: "support", cost: 35, requires: ["door_1_b1"],
        description: "Modificador (+5 PE). A gravidade estrangula o tempo dos sobreviventes por 2 turnos. Ataques aliados contra o alvo ganham Vantagem Absoluta e ignoram defesas reativas/aparo.", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"door_1_s2", label: "O Esmagamento Singular", tier: "support", cost: 35, requires: ["door_1_b1"],
        description: "Modificador (+2 Dobras). Os planetas convergem a gravidade para um único átomo no inimigo, causando amputação imediata ou destruição total de Construtos ou Armaduras Divinas.", dx: 0, dy: -95, branchId: "gravidade" },

      { id:"door_1_b2", label: "Portas de Alta Dimensão", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Completa (12 PE + 3 Dobras). Escancara fenda quadridimensional que age como âncora gravitacional, arrastando entes imateriais/intangíveis ou em dimensões paralelas para a realidade 3D, removendo suas imunidades dimensionais.", dx: -130, dy: -230, branchId: "gravidade" },
      { id:"door_1_s3", label: "Amarração Estelar", tier: "support", cost: 35, requires: ["door_1_b2"],
        description: "Modificador (+4 PE). Brotam portas estelares como correntes ao redor do alvo, aplicando a condição Imobilizado de forma absoluta (Dimensionalmente Acorrentada).", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"door_1_s4", label: "Invocação Abissal", tier: "support", cost: 35, requires: ["door_1_b2"],
        description: "Modificador (0 PE). Abre a fenda no céu expondo aberrações indescritíveis. A mera visão dessa luz extraterrena causa Dano Psíquico Severo de Sanidade aos inimigos.", dx: 0, dy: -95, branchId: "gravidade" },

      { id:"door_1_b3", label: "Cegueira de Coordenadas", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (10 PE). Desconecta o alvo da geografia universal. Ele perde a noção de métrica espacial; todo ataque/magia exige teste DT 5 para achar a direção correta ou erra no éter.", dx: -10, dy: -225, branchId: "gravidade" },
      { id:"door_1_s5", label: "Desintegração de GPS", tier: "support", cost: 35, requires: ["door_1_b3"],
        description: "Modificador (+5 PE). Alvo não consegue mirar aliados. Magias de cura, buffs e purificações falham em rastrear seus companheiros e curam o chão, desperdiçando PE.", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"door_1_s6", label: "Imutabilidade Pessoal", tier: "support", cost: 35, requires: ["door_1_b3"],
        description: "Passiva (0 PE). Apaga seu registro no mapa astral. Armas místicas, profecias e magias de Acerto Garantido (Sure-Hit) desviam de você, pois sua Posição está em branco.", dx: 0, dy: -95, branchId: "gravidade" },
      { id:"door_1_s7", label: "A Tranca de Coordenadas", tier: "support", cost: 35, requires: ["door_1_b3"],
        description: "Modificador (+4 PE). Solda a posição do inimigo no éter. Fica Imobilizado, imune a empurrões e deslocamentos forçados, e qualquer teleporte de fuga usado falha.", dx: 85, dy: -55, branchId: "gravidade" },

      { id:"door_1_b4", label: "Projeção Ocular Plena", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Livre (0 PE passiva sustentada). Enxerga através do plano físico, espiritual e ilusões matemáticas. Revela assassinos furtivos, alvos em estase/Mundo dos Sonhos e segredos arcanos.", dx: 120, dy: -210, branchId: "gravidade" },
      { id:"door_1_s8", label: "O Radar de Combate", tier: "support", cost: 35, requires: ["door_1_b4"],
        description: "Passiva (0 PE). Retransmite a onisciência visual para a mente dos aliados. Toda a equipe ignora penalidades de Cobertura, Furtividade ou Ilusão nos ataques.", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"door_1_s9", label: "O Gatilho do Vidente", tier: "support", cost: 35, requires: ["door_1_b4"],
        description: "Reação Mítica (8 PE). Ao detectar movimentação de ataque inimigo em outra dimensão, dispara um feitiço Replicado (Record) através do véu, fulminando-o de antemão.", dx: 0, dy: -95, branchId: "gravidade" },

      // Ramo 2: O Carcereiro do Cosmos
      { id:"door_1_b5", label: "Labirinto de Espaço-Tempo", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (15 PE + 4 Dobras). Transforma a distância linear em labirinto infinito de estrelas espiraladas. Oponente gasta todo movimento e ações sem avançar um centímetro no mapa físico.", dx: 220, dy: -145, branchId: "carcereiro" },
      { id:"door_1_s10", label: "Desordem Temporal", tier: "support", cost: 35, requires: ["door_1_b5"],
        description: "Modificador (+5 PE). 1 rodada gasta pelo inimigo no labirinto concede 3 turnos inteiros de ação livre para seus aliados curarem e atacarem sob câmera lenta.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"door_1_s11", label: "O Passo em Falso", tier: "support", cost: 35, requires: ["door_1_b5"],
        description: "Modificador (0 PE). Ao forçar corrida no labirinto, alvo deve vencer Raciocínio+Ocultismo ou escorrega na fenda, sumindo da cena por 1d3 rodadas adicionais.", dx: 0, dy: -95, branchId: "carcereiro" },

      { id:"door_1_b6", label: "Selo de Luz Estelar", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Completa (12 PE + 3 Dobras). Revoada de portas funde-se ao alvo (ser ou relíquia). Cria selo autorregenerativo; tentativas de quebra recarregam a tranca. Alvo sofre Paralisia e Restrição Arcana Absoluta.", dx: 230, dy: 20, branchId: "carcereiro" },
      { id:"door_1_s12", label: "Selamento de Zona Esmagadora", tier: "support", cost: 35, requires: ["door_1_b6"],
        description: "Modificador (0 PE). Cria cúpula inexpugnável sobre o local. Ataques e magias divinas externas dissipam inofensivos; concede bônus de Armadura Cósmica à party.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"door_1_s13", label: "Dreno do Confinado", tier: "support", cost: 35, requires: ["door_1_b6"],
        description: "Modificador (+2 Dobras). A fresta mística parasita a energia do inimigo enjaulado, drenando seus PE e reduzindo seus atributos básicos no início de cada rodada.", dx: 0, dy: -95, branchId: "carcereiro" },
      { id:"door_1_s14", label: "Abóbada do Céu Onírico", tier: "support", cost: 35, requires: ["door_1_b6"],
        description: "Modificador (+8 PE + 1 Dobra). Sobrescreve a realidade, cancelando sumariamente Domínios Divinos ou áreas protegidas dos caminhos do Louco/Visionário no combate.", dx: 85, dy: -55, branchId: "carcereiro" },

      { id:"door_1_b7", label: "O Selo Conceitual", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (15 PE + 5 Dobras). Vence Inteligência Mítica vs Vontade para aprisionar uma ideia: sela a autoridade elemental inimiga, remove regras do cenário ou suprime o instinto de convergência de itens.", dx: 170, dy: 145, branchId: "carcereiro" },
      { id:"door_1_s15", label: "O Reforço de Vínculos", tier: "support", cost: 35, requires: ["door_1_b7"],
        description: "Modificador (0 PE). Protege o elo curativo/buff entre aliados. O vínculo torna-se absoluto e imune a dissipation, enxertos (Grafting) ou roubos arcanos.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"door_1_s16", label: "A Cláusula de Retorno", tier: "support", cost: 35, requires: ["door_1_b7"],
        description: "Modificador (+5 PE). Se o inimigo tentar forçar a quebra do conceito selado, a fechadura espiritual detona na sua mente causando 5d10 Dano Psíquico à Sanidade e Alma.", dx: 0, dy: -95, branchId: "carcereiro" },

      { id:"door_1_b8", label: "Posicionamento Absoluto Intervencional", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Livre (2 PE). Envia feitiço Replicado diretamente para a coordenada exata da presa. O ataque nasce acoplado ao alvo, resultando em acerto perfeito inescapável.", dx: 45, dy: 220, branchId: "carcereiro" },
      { id:"door_1_s17", label: "A Invasão Furtiva", tier: "support", cost: 35, requires: ["door_1_b8"],
        description: "Modificador (+2 Dobras). Sequestra o golpe de um aliado Assassino e o funde instantaneamente no corpo do inimigo distante, transferindo toda a força cinética.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"door_1_s18", label: "Confisco de Coordenadas", tier: "support", cost: 35, requires: ["door_1_b8"],
        description: "Modificador (0 PE). Reescreve a métrica cósmica de um artefato/arma empunhada pelo chefe inimigo. O item é teleportado diretamente para suas mãos, desarmando-o.", dx: 0, dy: -95, branchId: "carcereiro" },

      // Ramo 3: O Soberano das Conexões e Vínculos
      { id:"door_1_b9", label: "A Chave Onírica", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (10 PE + 2 Dobras). Abre fenda em escudos de Ocultação Absoluta ou Mundo dos Sonhos. Enxerga a coordenada exata e desativa os buffs de abstenção da vítima.", dx: -80, dy: 200, branchId: "conexoes" },
      { id:"door_1_s19", label: "Invasão pela Fresta", tier: "support", cost: 35, requires: ["door_1_b9"],
        description: "Modificador (+4 PE). Canaliza magia Replicada que atravessa a fechadura do segredo, atacando o inimigo no cerne de seu abrigo considerado inviolável.", dx: -85, dy: -55, branchId: "conexoes" },
      { id:"door_1_s20", label: "Roubo de Conexão", tier: "support", cost: 35, requires: ["door_1_b9"],
        description: "Modificador (0 PE). Sela o cordão umbilical protetor ou de comunicação do inimigo ocultado, impedindo-o de canalizar auxílio divino ou invocar lacaios.", dx: 0, dy: -95, branchId: "conexoes" },
      { id:"door_1_s21", label: "A Chave de Vidro", tier: "support", cost: 35, requires: ["door_1_b9"],
        description: "Modificador (+5 PE). Anexa o Mundo dos Espelhos como território. Transmuta magias frontais inimigas em meros reflexos, aprisionando-as em poças d'água sob seus pés.", dx: 85, dy: -55, branchId: "conexoes" },

      { id:"door_1_b10", label: "Ancoragem de Realidade", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Reação Especial (12 PE). Conjura portas de luz nas espáduas de entidade sublime que tentar fugir para estratos dimensionais superiores. Força-a de volta à fisicalidade tridimensional.", dx: -240, dy: 60, branchId: "conexoes" },
      { id:"door_1_s22", label: "Correntes Estelares", tier: "support", cost: 35, requires: ["door_1_b10"],
        description: "Modificador (0 PE). Aplica a condição Sobrecarregado pela Física no deus acorrentado, reduzindo seu deslocamento a zero devido ao peso esmagador da gravidade cósmica.", dx: -85, dy: -55, branchId: "conexoes" },
      { id:"door_1_s23", label: "Esmagamento Dimensional", tier: "support", cost: 35, requires: ["door_1_b10"],
        description: "Modificador (+3 Dobras). Se o alvo forçar fuga, as portas de luz cerram suas bordas cortantes, causando amputação imediata e Dano Agravado de aniquilação.", dx: 0, dy: -95, branchId: "conexoes" },

      { id:"door_1_b11", label: "Selo de Convergência", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Ritual Rápido (15 PE). Enclausura a mente em bunker psicológico que anula a Convergência. Permite portar múltiplos itens amaldiçoados ou pactuar com seres hostis.", dx: -200, dy: 180, branchId: "conexoes" },
      { id:"door_1_s24", label: "Aliança Forçada", tier: "support", cost: 35, requires: ["door_1_b11"],
        description: "Modificador (0 PE). Concede oásis de lucidez temporária para chefes enlouquecidos ou feras, permitindo firmar pactos curtos ou interrogar sobre segredos vitais.", dx: -85, dy: -55, branchId: "conexoes" },
      { id:"door_1_s25", label: "Desfazer o Selo", tier: "support", cost: 35, requires: ["door_1_b11"],
        description: "Livre (0 PE). Rompe a contenção na mente inimiga. A loucura e instintos acumulados explodem de forma quadruplicada, causando mutação e Perda de Controle.", dx: 0, dy: -95, branchId: "conexoes" },

      { id:"door_1_b12", label: "Selo de Reforço Kármico", tier: "base", cost: 50, requires: ["door_1_core"],
        description: "Principal (10 PE + 2 Dobras). Cristaliza um elo místico positivo, tornando-o indissipável por contramágicas, imune a Enxertar de Tolos ou distorções de Erros.", dx: -100, dy: 240, branchId: "conexoes" },
      { id:"door_1_s26", label: "Vínculo Punitivo", tier: "support", cost: 35, requires: ["door_1_b12"],
        description: "Passiva (0 PE). Qualquer inimigo que tentar rasgar o elo blindado recebe 2d10 Dano Psíquico de alma devido ao feedback estelar hostil.", dx: -85, dy: -55, branchId: "conexoes" },
      { id:"door_1_s27", label: "Selo Contínuo de Sangue", tier: "support", cost: 35, requires: ["door_1_b12"],
        description: "Modificador (0 PE). Solidifica o vínculo do chefe a uma arma defeituosa ou poção. O item funde-se aos ossos, impedindo-o de trocar de item ou desarmar.", dx: 0, dy: -95, branchId: "conexoes" }
    ]
  }
];

// ── KEYSTONES PORTA ────────────────────
export const doorKeystones: Keystone[] = [
  // SEQ 9
  {
    id: "door_key1", label: "A Chave da Realidade", cost: 20,
    requires: ["door_9_b2", "door_9_b3"],
    description: "Sempre que usar uma Reação de defesa espacial, a próxima habilidade no turno custa 0 PE e 0 Dobras."
  },
  {
    id: "door_key2", label: "A Fechadura Viva", cost: 20,
    requires: ["door_9_b5"],
    description: "Uma vez por cena, ao destrancar magia de aliado/artefato, você 'Tranca' aquela alma do alvo; ele perde o acesso à magia e você ganha 2 Dobras."
  },
  {
    id: "door_key3", label: "O Mundo de Papel", cost: 20,
    requires: ["door_9_b3", "door_9_b4"],
    description: "Passagem Simbólica não custa Ação de Movimento. Custo 2 PE: Termina turno intangível dentro de parede por 1 rodada."
  },
  {
    id: "door_key4", label: "A Guilhotina de Carne", cost: 20,
    requires: ["door_9_b2"],
    description: "Ao usar Abertura de Sacrifício contra corpo a corpo, fecha espaço prendendo braço/arma do inimigo (Imobilizado e Crítico Automático)."
  },

  // SEQ 8
  {
    id: "door_key5", label: "O Palco é Meu", cost: 20,
    requires: ["door_8_b1", "door_8_b2"],
    description: "Ativar Truque de Fuga ou Cegar/Surdecer gera 1 Dobra. Próximo ataque ignora Reação de defesa do alvo distraído."
  },
  {
    id: "door_key6", label: "A Piada Física", cost: 20,
    requires: ["door_8_b3", "door_8_b4"],
    description: "Inimigos Caídos na área de Queda Cômica ou respirando gases transferidos sofrem 2d6 Dano de Força puro."
  },
  {
    id: "door_key7", label: "Mestre do Caos Menor", cost: 20,
    requires: ["door_8_b5", "door_8_b6"],
    description: "Uma vez por rodada, conjura qualquer truque elemental (Choque, Fogo, Gelo) como Ação Livre pagando 1 Dobra em vez de PE."
  },
  {
    id: "door_key8", label: "A Caixa de Surpresas do Mágico", cost: 20,
    requires: ["door_8_b7", "door_8_b8"],
    description: "Ativar feitiço de Diretor gera 1 Dobra. Gasta 2 Dobras para fundir dois feitiços diferentes deste ramo em uma única ação."
  },

  // SEQ 7
  {
    id: "door_key9", label: "O Destino Mapeado", cost: 20,
    requires: ["door_7_core", "door_7_b2"],
    description: "Aviso de perigo inato ou desmascarar inimigo gera automaticamente 2 Dobras Espaciais. Revele a verdade para ganhar poder."
  },
  {
    id: "door_key10", label: "A Nuvem de Oort", cost: 20,
    requires: ["door_7_b3", "door_9_b5"],
    description: "Aliados em 5m blindados contra rastreio. Revele localização e caminho de quem tentar espiar por magia."
  },
  {
    id: "door_key11", label: "A Chave Mestra Dimensional", cost: 20,
    requires: ["door_7_b5", "door_9_core"],
    description: "Realizar Phasing não custa PE. Viagem através da matéria cura 1d4 PV ou remove um efeito de Veneno/Sangramento."
  },

  // SEQ 6
  {
    id: "door_key12", label: "A BIBLIOTECA DE BABEL", cost: 20,
    requires: ["door_6_b1", "door_6_b6"],
    description: "Custo: 4 Dobras e 6 PE. Como uma Ação Padrão, conjura Três (3) Magias Gravadas Diferentes em um único turno sem custos de ações extras."
  },
  {
    id: "door_key13", label: "O PLÁGIO DO SEMIDEUS", cost: 20,
    requires: ["door_6_b2", "door_6_b9"],
    description: "Gravar feitiço de Semideus com 100% da Potência Original e impede o alvo de usá-lo pelo resto do combate (Bloqueio de Autor)."
  },
  {
    id: "door_key14", label: "CTRL+Z CÓSMICO", cost: 20,
    requires: ["door_6_b11", "door_6_core"],
    description: "Consome todas as Dobras (Mín. 4) e todo o PE. Apaga retrospectivamente a última ação inteira do inimigo (danos, mortes e terreno)."
  },
  {
    id: "door_key15", label: "O GRIMÓRIO ORBITAL", cost: 20,
    requires: ["door_6_s1", "door_6_b5"],
    description: "Gaste 10 PE. Atribui 1 feitiço para cada Dobra Espacial acumulada, disparando-os automaticamente como Ações Livres no início da rodada."
  },
  {
    id: "door_key16", label: "A PASTA ZIPADA", cost: 20,
    requires: ["door_6_b1", "door_6_b12"],
    description: "Gaste 2 Dobras e 4 PE fora de combate para zipar 3 Magias Gravadas. Em combate, consome 1 Ação Padrão para acionar as 3 simultaneamente."
  },

  // SEQ 5 (NEBULOSAS DE SINERGIA)
  {
    id: "door_key17", label: "O Manicômio de Espelhos Residuais", cost: 40,
    requires: ["door_5_b1", "door_8_b1", "door_9_b6"],
    description: "Custo: 10 PE e 4 Dobras. Você pisca 4 vezes ao redor do Chefe Inimigo, criando 4 Imagens Residuais suas que conjuram a Cortina Negra da Seq 8 simultaneamente, criando um Cubo de Vácuo Escuro perfeito que aprisiona o inimigo."
  },
  {
    id: "door_key18", label: "A Cirurgia do Cofre", cost: 40,
    requires: ["door_5_b6", "door_6_core"],
    description: "Você enfia a Mão Extradimensional no peito do Chefe e usa o Exílio de Bolso apenas no coração/núcleo dele, deletando-o para uma dimensão atemporal. O Chefe sofre Paralisia Mítica e Dano Contínuo Massivo."
  },
  {
    id: "door_key19", label: "O Assalto Multidimensional", cost: 40,
    requires: ["door_5_b9", "door_6_b6"],
    description: "Uma vez por Sessão Épica. Gastando todas as Dobras, você acessa uma magia de Semideus gravada e ativa a Duplicação, disparando o Ultimate do Chefe duas vezes simultaneamente, aniquilando o campo de batalha."
  },
  {
    id: "door_key20", label: "A Passagem da Estrela Morta", cost: 40,
    requires: ["door_7_b5", "door_5_b5"],
    description: "Ao usar Phasing com um aliado, a parede/estrutura se torna um Portal Acelerador. A velocidade de saída é multiplicada e o primeiro ataque físico do aliado causa Dano Triplicado e empurra o Chefe a 15 metros."
  },
  {
    id: "door_key21", label: "A Mão do Julgamento", cost: 40,
    requires: ["door_5_b6", "door_5_b11", "door_8_b8"],
    description: "Custo: 8 PE e 4 Dobras. Você usa a Mão Extradimensional para arrancar o conceito de um Artefato Divino, Espada Mítica ou Escudo do Chefe, colando a aura mágica dele na sua arma ou na de seu aliado."
  },
  {
    id: "door_key22", label: "O Mundo Engarrafado", cost: 40,
    requires: ["door_5_b8", "door_7_b5", "door_5_b9"],
    description: "Como Ação Completa (10 PE e 6 Dobras), abre a Porta do Viajante em Reverso para sugar e gravar no Compêndio uma armadilha fatal, explosão ou cenário destrutivo. Pode cuspir tudo no combate seguinte."
  },

  // SEQ 4 (NEBULOSAS DE SINERGIA)
  {
    id: "door_key23", label: "A Prisão do Conceito Apagado", cost: 40,
    requires: ["door_4_b1", "door_4_b2"],
    description: "Gastando 8 Dobras Espaciais, oculta área de 30x30m contendo domínio apocalíptico do Chefe e exila a dimensão ocultada inteira, anulando o dano."
  },
  {
    id: "door_key24", label: "A Câmara dos Segredos", cost: 40,
    requires: ["door_4_b1", "door_4_b3", "door_4_b8"],
    description: "Cria Espaço Oculto gigante com Manutenção de Segredos, indetectável por Deuses e Chefes, permitindo que a party monte emboscadas perfeitas."
  },
  {
    id: "door_key25", label: "A Roleta do Exílio", cost: 40,
    requires: ["door_4_b2", "door_4_b9"],
    description: "Ao exilar inimigo (12 PE + 5 Dobras), rola 1d4 para determinar a dimensão (1: Supernova - Dano Fogo/Gelo; 2: Predadores - Sangramento; 3: Conhecimento - Sanidade; 4: Buff ao inimigo)."
  },
  {
    id: "door_key26", label: "A Hecatombe de Botis", cost: 40,
    requires: ["door_4_b6", "door_6_b6"],
    description: "Gastando 15 PE e 4 Dobras, mantém estado de Anjo/Abominação no braço direito e Anjo de Luz no esquerdo por 3 rodadas, duplicando danos e debuffs."
  },
  {
    id: "door_key27", label: "A Inviolabilidade do Vazio", cost: 40,
    requires: ["door_4_b9", "door_4_b10"],
    description: "Enquanto seu corpo principal está invulnerável na Transfiguração, seus vermes estelares atiram suas magias gravadas do lado de fora do portal."
  },
  {
    id: "door_key28", label: "O Silêncio dos Deuses", cost: 40,
    requires: ["door_4_b3", "door_6_b9"],
    description: "Transmuta habilidade mítica/ultimate do Chefe em Segredo. O feitiço desaparece e o Chefe esquece como usá-lo pelo resto da campanha."
  },
  {
    id: "door_key29", label: "O Matadouro Geométrico", cost: 40,
    requires: ["door_3_b9", "door_9_b6"],
    description: "Encarcera o inimigo na Gaiola Espacial com apenas uma saída, onde a Fenda Falsa de Seq 9 está posicionada, conduzindo o alvo diretamente para o abate."
  },
  {
    id: "door_key30", label: "O Exílio do Vácuo", cost: 40,
    requires: ["door_3_b1", "door_4_b2"],
    description: "Ao exilar (12 PE + 5 Dobras), arremessa o alvo no vácuo espacial profundo por 3 rodadas; ele retorna com metade da vida, Sangrando e com Sanidade reduzida."
  },
  {
    id: "door_key31", label: "O Arsenal dentro do Rasgo", cost: 40,
    requires: ["door_3_b5", "door_5_b9"],
    description: "Gastando 15 PE e 4 Dobras, rasga o espaço no peito do alvo e detona feitiço de Semideus do Compêndio diretamente em seu interior, ignorando 100% de Absorção."
  },
  {
    id: "door_key32", label: "O Cometa Indestrutível", cost: 40,
    requires: ["door_3_b3", "door_7_b5", "door_5_b1"],
    description: "Gaste 6 Dobras. Desencadeia teleporte contínuo a 50m ultrapassando barreiras físicas/mágicas, causando Dano de Estilhaçamento a quem estiver no caminho."
  },
  {
    id: "door_key33", label: "O Abismo do Vazio e da Morte", cost: 40,
    requires: ["door_3_b9", "door_3_b1", "door_4_b2"],
    description: "Tranca o alvo na Gaiola Espacial e a lança nas trevas do universo profundo por 3 rodadas; retorna com Degradação de Sanidade Extrema e Defesa Zerada."
  },
  {
    id: "door_key34", label: "A Colisão do Ponto Cego", cost: 40,
    requires: ["door_3_b8", "door_5_b3"],
    description: "Gaste 8 PE e 4 Dobras. Blink para as costas do alvo com Acerto Crítico e planta Colapso Gradual; canalizar feitiços detona e causa dano contínuo."
  },
  // SEQ 2 (NEBULOSAS DE SINERGIA)
  {
    id: "door_key35", label: "O PARADOXO DA CAIXA DE BRINQUEDO", cost: 40,
    requires: ["door_2_b1", "door_9_b2", "door_3_b5"],
    description: "Custo: 10 PE e 5 Dobras. Comprime o Soberano inimigo via Cidade de Brinquedo. No centro de um Rasgo Espacial e Fosso Gravitacional, revoga o encolhimento, forçando a carne a explodir em tamanho real na gaveta cósmica, causando Dano Espacial Verdadeiro Indefensável."
  },
  {
    id: "door_key36", label: "O ECLIPSE DA ONIPRESENÇA CÁRMICA", cost: 40,
    requires: ["door_2_b6", "door_7_b5", "door_5_b2"],
    description: "Custo: 15 PE e Todas as Dobras. Ao prever tempestade apocalíptica, plasma uma praia paradisíaca via Replicação de Cenário, teletransportando a party inteira para as margens da Via Láctea enquanto o campo de batalha antigo é pulverizado."
  },
  {
    id: "door_key37", label: "A AMNÉSIA DOS CONCEITOS ETERNOS", cost: 40,
    requires: ["door_2_b10", "door_4_b4"],
    description: "Custo: 12 PE e 6 Dobras. Aponta para uma imunidade, passiva ou escudo de divindade. Destranca o vínculo daquele feitiço com o subconsciente dela e amarra a um Selo Estelar, aplicando amnésia arcana absoluta até o fim da jornada."
  },
  {
    id: "door_key38", label: "A ANARQUIA DO CROSS-REALM", cost: 40,
    requires: ["door_2_b2", "door_3_b6"],
    description: "Custo: 15 PE e 8 Dobras. Abre três Portas massivas ao redor do Soberano (Espelhos, Submundo e Vácuo). A Tempestade do Espaço-Tempo chicoteia a área, aplicando zero absoluto, laceração e putrefação que ignoram qualquer imunidade."
  },
  {
    id: "door_key39", label: "A INVASÃO DO EXÉRCITO DE UM HOMEM SÓ", cost: 40,
    requires: ["door_2_b8", "door_2_b11"],
    description: "Custo: 15 PE e 6 Dobras. Nas cinco interseções do seu Blink, materializa uma Replicação de Instância de heróis (curandeiro, arcanjo, bárbaro), fuzilando a aberração hostil com seus ataques supremos de forma unificada."
  },
  {
    id: "door_key40", label: "O HOSTEL DA PRISÃO PERPÉTUA", cost: 40,
    requires: ["door_2_b13", "door_2_b1"],
    description: "Custo: Ação Completa | 20 PE e Todas as Dobras. Comprime o inimigo colossal em uma Cidade de Brinquedo paralisada. Ergue o Vidro Escuro do Hostel como redoma e exila a peça via Portas do Cosmos, banindo-a nas ondas glaciais da Via Láctea."
  },
  // SEQ 1 (NEBULOSAS DE SINERGIA)
  {
    id: "door_key41", label: "O VETO DO DESTINO", cost: 60,
    requires: ["door_1_b7", "door_4_b1", "door_7_b3"],
    description: "Reação Extrema (1x por Crônica, 20 PE + Todas as Dobras [Mín. 5]). Diante de TPK iminente ou inicio da Fase 2 Mítica, sela a própria Possibilidade do evento. Ataque letal ou Fase 2 é Anulado/Deletado sem rolagem. Absorve 2 Símbolos de Corrupção [C] Inevitáveis pelo paradoxo."
  },
  {
    id: "door_key42", label: "A PRISÃO DO FIM DO MUNDO", cost: 60,
    requires: ["door_1_b5", "door_9_b2", "door_1_b1"],
    description: "Ação Completa (15 PE + 6 Dobras). Engolfa o Boss em espaço infinito dobrado. Qualquer movimento/dash/teleporte resulta em 0 Deslocamento. Tentar mover força teste de Vigor DT Mítica ou sofre 30 + 5d12 Dano Gravitacional Esmagador e -1 Dado (d10) permanente em Força/Destreza."
  },
  {
    id: "door_key43", label: "O ASSALTO TETRADIMENSIONAL", cost: 60,
    requires: ["door_5_b9", "door_2_b6", "door_1_b2"],
    description: "Ação Principal Suprema (20 PE + 8 Dobras). Fenda 4D que replica colapso de estrela morta. Defesa/Esquiva Proibida. Lança 20d12 Arcanos (100 + [S] Dano Misto de Calor/Força/Radiação). Oblitera Armaduras e zera RD."
  },
  {
    id: "door_key44", label: "O JULGAMENTO DO CÓDIGO", cost: 60,
    requires: ["door_5_b6", "door_6_b9"],
    description: "Reação Mítica (12 PE + 5 Dobras). Ao Boss disparar Ultimate, fenda no Mundo dos Espelhos reflete cópia geométrica exata do feitiço. As magias colidem e anulam-se (0 Dano). Ultimate evaporada, Boss perde turno/PE e fica Vulnerável."
  },
  {
    id: "door_key45", label: "A ABÓBADA DAS REGRAS UNIVERSAIS", cost: 60,
    requires: ["door_1_b6", "door_1_b7", "door_4_b4"],
    description: "Ritual Rápido (15 PE + 4 Dobras). Proíbe Conceito Físico ou Mágico no campo (ex: Teletransporte, Fogo, Cura). Se o Boss/lacaios tentarem usar, o feitiço sofre curto-circuito e falha. Infrator sofre 20 + 5d12 Dano Conceitual."
  },
  {
    id: "door_key46", label: "A CHUVA DE PORTAS DO ALÉM", cost: 60,
    requires: ["door_1_b10", "door_1_b2", "door_2_b11"],
    description: "Ação Completa (10 PE + Todas as Dobras [Mín. 5]). Ergue centenas de Câmaras de Portais Giratórios ao redor do Boss. Qualquer projétil/magia aliado atirado nas portas é clonado e dispara de todos os ângulos ilógicos. Anula Esquiva/Defesa do Boss (a zero), concede Acerto Automático Inesquivável e Dobra a Potência [S] e Dano Final dos aliados."
  }
];

export const DOOR_PATH: Path = {
  id: "door",
  label: "A Porta",
  god: "O Sr. da Porta",
  color: "#4682b4", // Steel Blue
  dimColor: "#1a2f40",
  description: "A magia do Espaço, da Viagem e da Chave Universal. O seguidor da Porta sabe que o universo é uma casa cheia de salas, e ele possui a chave para todas elas.",
  sequences: doorSequences,
  keystones: doorKeystones,
};
