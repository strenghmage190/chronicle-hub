import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const toloData: PathwayData = {
    category: "Lord of Mysteries",
    pathway: "CAMINHO DO TOLO",
    keyAttributes: "Inteligência e Manipulação",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 0,
    sanidade: 6,
    description: "À primeira vista, o Caminho do Tolo parece ser sobre enganos e truques. Seus seguidores são mestres da ilusão, adivinhos enigmáticos e contorcionistas sobrenaturais. Para um Tolo, todas as criaturas são, em potencial, marionetes esperando por seu mestre.",
    mecanicaUnica: {
        titulo: "A FARSA (A REESCRITA DA CENA)",
        recurso: {
            nome: "Pontos de Engano (PEng)",
            descricao: "Sua licença poética para dobrar as regras. Reserva Máxima: Inteligência + Manipulação. Começa com 1 PEng por sessão.",
            calculoMaximo: "Inteligência + Manipulação"
        },
        habilidades: [
            {
                titulo: "A Geração (Ganhando a Confiança da Sorte)",
                items: [
                    { nome: "Sucesso do Ilusionista / Vidente Precavido", desc: "Ganhe 1 PEng se inimigo crer em mentira ou se usar adivinhação p/ justificar preparo prévio bizarro." },
                    { nome: "O Palco é Seu", desc: "Ganhe 1 PEng se arrancar risadas, choque ou palmas da mesa por interpretação astuta ou cômica." }
                ]
            },
            {
                titulo: "A Palavra Mágica - 'NA VERDADE...' (Usando a Farsa)",
                items: [
                    { nome: "Ação: Usar a Farsa", desc: "Custo 1-3 PEng. Altera retroativamente detalhe da cena. Exige justificativa plausível e risco de dano dobrado em falha." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Vidente", bonus: "Pressentimento Físico. Narrador avisa se ação iminente é letal (cabeça lateja).", burden: "Compulsão do Oráculo. Incapacidade de decidir sob pressão sem adivinhação rápida; perde ação se falhar Vontade." },
        { seq: "8", nome: "Palhaço", bonus: "Controle Motor Absoluto. Sucesso automático em equilíbrio e supressão de dor/microexpressões.", burden: "Sorriso Pintado. Rosto trava em simetria bizarra; penalidade em interações que exijam parecer 'genuíno'." },
        { seq: "7", nome: "Mágico", bonus: "Furtividade de Mãos. Esconde itens pequenos ou troca objetos na mão instantaneamente sem rolar dados.", burden: "Fardo do Espetáculo. Compulsão por reverências ou frases de efeito após resolver problemas." },
        { seq: "6", nome: "Sem Rosto", bonus: "Mimetismo Biológico. Altera ossos, voz e biologia perfeitamente para ser a cópia de alvo estudado.", burden: "Erosão da Identidade. Passar +24h disfarçado causa adoção de tiques e perda de memórias originais." },
        { seq: "5", nome: "Marionetista", bonus: "Visão de Fios. Enxerga linhas astrais (alma) em 50m. Pode converter alvo em marionete em 5 rodadas a 5m.", burden: "Apatia Psicológica. Morte da empatia; vê humanos como bonecos e falha em demonstrar luto/choque." },
        { seq: "4", nome: "Feiticeiro Bizarro", bonus: "Realidade Tropa. Ataques mundanos fracos viram borboletas/fumaça passivamente antes de atingir.", burden: "Vale da Estranheza. Fenômenos perturbadores (insetos andam de ré, chamas mudam de cor) o seguem." },
        { seq: "3", nome: "Estudioso do Outrora", bonus: "Inventário Histórico. Pode invocar cópia perfeita de qualquer objeto mundano que já tenha tocado na vida.", burden: "Desassociação Temporal. Mente mescla eras; esquece época atual e usa moedas de impérios mortos." },
        { seq: "2", nome: "Invocador de Milagres", bonus: "Improbabilidade. Uma vez por sessão, resolve problema mundano intransponível declarando um desejo.", burden: "Maldição da Lâmpada. Se aliado suplicar milagre, sofre dano de Sanidade se recusar por pragmatismo." },
        { seq: "1", nome: "Atendente do Mistério", bonus: "Buraco Negro do Destino. Imune a adivinhação/profecia de deuses; rituais não o rastreiam.", burden: "Alarme do Lorde. Farol cósmico; deuses exteriores e anjos rivais sentem sua gravidade ao usar poder máximo." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Avatar da Loucura",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Seu corpo físico se desfaz em uma massa incontável de 'Vermes Espirituais' translúcidos. Uma máscara sorridente flutua onde seu rosto deveria estar.",
        bonus: "Sua Inteligência e Manipulação aumentam em +2. Imune a dano de contusão mundano.",
        poderes: [
            { tipo: "Passivo", nome: "Multiprocessamento Mental (Seq. 4)", desc: "Pode controlar até 3 marionetes simultaneamente com foco total." },
            { tipo: "Ação", nome: "Reescrita do Destino (Seq. 3 Requisito)", desc: "Gaste 10 PE. Força o universo a aceitar uma Farsa de nível Alto sem teste." },
            { tipo: "Reação", nome: "Pulo entre Fios (Seq. 2)", desc: "Gaste 5 PE. Quando você ou uma marionete for atacada, troque de lugar instantaneamente." }
        ]
    },
    mythicalForm: { incomplete: { tempHpBonus: 20, attributeBoosts: { inteligencia: 2, manipulacao: 1 }, abilities: [] }, complete: { tempHpBonus: 40, attributeBoosts: { inteligencia: 4, manipulacao: 2 }, abilities: [] } },
    domain: {
      description: "A magia do Mistério, da Fraude e da História.",
      particulas: [
        { name: "Neurospasta", translation: "Marionete", type: "Objeto", conceito: "A essência dos Fios do Espírito, os elos invisíveis de controle e destino que conectam todas as coisas.", exemplo: "Et Neurospasta (Controlar Marionete) — Base para controlar os corpos de outras criaturas.", uso: "As Neurospasta (Destruir Marionete) — Corta permanentemente os Fios do Espírito que ligam um alvo a sentimentos ou pessoas." },
        { name: "Apatē", translation: "Falha", type: "Função", conceito: "A magia do erro. Introduz uma falha lógica e fundamental em um sistema.", exemplo: "Apatē Machina (Falha em Mecanismo) — Faz uma arma emperrar no momento crucial.", uso: "Apatē Imu (Falha na Mente) — Introduz lapso de memória ou erro de julgamento." },
        { name: "História", translation: "História", type: "Objeto", conceito: "O registro etéreo do passado, os ecos de eventos que já aconteceram.", exemplo: "Ev História (Invocar História) — Traz uma Projeção Histórica à existência.", uso: "Al História (Alterar História) — Altera sutilmente um eco do passado e como ele é lembrado." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (O Tolo) ─────────────────────────────────────────────────────────

export const foolSequences: Sequence[] = [
  // ── SEQ 9: O VIDENTE ────────────────────────────────────────────────────────────────
  {
    id: "fool_9", seqNum: 9,
    label: "O Vidente",
    focus: "Adivinhação · Percepção · Sugestão",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"fool_9_core", label:"A Consciência Desperta", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Pode ler as notas de rodapé da criação para reescrever o destino. Ganha 1 PEng ao usar ações preparatórias baseadas em adivinhação.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Olho que Sussurra
      { id:"fool_9_b1", label:"Adivinhação com Pêndulo", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Ação Principal (1 PE). Resposta de Sim ou Não verdadeira do mundo espiritual.", dx: -220, dy: -150, branchId: "olho" },
      { id:"fool_9_s1", label:"Radiestesia", tier:"support", cost: 10, requires:["fool_9_b1"],
        description:"Bússola mística para encontrar direção de objeto ou pessoa via item de conexão.", dx: -85, dy: -55, branchId: "olho" },
      { id:"fool_9_s2", label:"Justificativa Precavida", tier:"support", cost: 10, requires:["fool_9_b1"],
        description:"Ganha 1 PEng se agir ativamente contra um perigo previsto pelo Pêndulo.", dx: 0, dy: -95, branchId: "olho" },

      { id:"fool_9_b2", label:"Leitura de Tarô", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Ritual (1min, 2 PE). Fornece imagem simbólica abrangente sobre passado/presente/futuro.", dx: -130, dy: -230, branchId: "olho" },
      { id:"fool_9_s3", label:"Interpretação Guiada", tier:"support", cost: 10, requires:["fool_9_b2"],
        description:"+2 Dados para decifrar símbolos do Tarô, obrigando o Mestre a traduzir em fatos.", dx: -85, dy: -55, branchId: "olho" },
      { id:"fool_9_s4", label:"Visão Compartilhada", tier:"support", cost: 10, requires:["fool_9_b2"],
        description:"Aliado também recebe impacto da visão simbólica; ambos deduzem juntos.", dx: 0, dy: -95, branchId: "olho" },

      // Ramo 2: O Fantasma na Multidão
      { id:"fool_9_b3", label:"Visão Além dos Véus", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Ação Livre (1 PE/rod). Vê auras de vida, resíduos mágicos e espíritos (15m).", dx: -10, dy: -225, branchId: "fantasma" },
      { id:"fool_9_s5", label:"Leitura de Aura Básica", tier:"support", cost: 10, requires:["fool_9_b3"],
        description:"Descobre estado emocional e intenção reprimida via teste de INT+Empatia.", dx: -85, dy: -55, branchId: "fantasma" },
      { id:"fool_9_s6", label:"Desvio de Olhar", tier:"support", cost: 10, requires:["fool_9_b3"],
        description:"Inimigos testando sua aura rolam com Desvantagem Absoluta.", dx: 0, dy: -95, branchId: "fantasma" },

      { id:"fool_9_b4", label:"Alerta de Perigo", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Reação (2 PE). Permite Defesa Total mesmo contra ataques surpresa ou pelas costas.", dx: 120, dy: -210, branchId: "fantasma" },
      { id:"fool_9_s7", label:"O Passo para Trás", tier:"support", cost: 10, requires:["fool_9_b4"],
        description:"Gasta 1 PEng após Alerta para se mover até 3m como parte da reação.", dx: -85, dy: -55, branchId: "fantasma" },
      { id:"fool_9_s8", label:"Instinto Compartilhado", tier:"support", cost: 10, requires:["fool_9_b4"],
        description:"Usa reação para aviso profético a aliado, concedendo direito à Defesa dele.", dx: 0, dy: -95, branchId: "fantasma" },

      // Ramo 3: O Manipulador de Regras
      { id:"fool_9_b5", label:"Numerologia Básica", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Ação Completa (1 PE). Identifica 'sorte' ou 'azar' inerente a uma situação (dica vital).", dx: 220, dy: -145, branchId: "regras" },
      { id:"fool_9_s9", label:"Quebrar Cifra", tier:"support", cost: 10, requires:["fool_9_b5"],
        description:"+2 Dados para decifrar códigos, senhas numéricas ou quebra-cabeças lógicos.", dx: -85, dy: -55, branchId: "regras" },
      { id:"fool_9_s10", label:"Sorte Fabricada", tier:"support", cost: 10, requires:["fool_9_b5"],
        description:"Declara 'Número da Sorte' (1-10); se rolar no d10, é Sucesso Duplo Absoluto (1x/sessão).", dx: 0, dy: -95, branchId: "regras" },

      { id:"fool_9_b6", label:"Conhecimento Ritualístico", tier:"base", cost: 15, requires:["fool_9_core"],
        description:"Passiva. Pode realizar rituais Nível 1 de outros caminhos se tiver materiais e tempo.", dx: 230, dy: 20, branchId: "regras" },
      { id:"fool_9_s11", label:"Adaptação de Componentes", tier:"support", cost: 10, requires:["fool_9_b6"],
        description:"Pode substituir componente vital por energia (+50% custo PE do ritual).", dx: -85, dy: -55, branchId: "regras" },
      { id:"fool_9_s12", label:"Foco Rápido", tier:"support", cost: 10, requires:["fool_9_b6"],
        description:"Corta pela metade o tempo necessário para configurar e realizar rituais Nível 1.", dx: 0, dy: -95, branchId: "regras" }
    ],
  },
  // ── SEQ 8: O PALHAÇO ────────────────────────────────────────────────────────────────
  {
    id: "fool_8", seqNum: 8,
    label: "O Palhaço",
    focus: "Espetáculo Grotesco · Agilidade Absurda · Humilhação",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"fool_8_core", label:"A Fisiologia do Espetáculo", tier:"core", cost: 0, requires:[],
        description:"Inato. Controle absoluto sobre o corpo; gravidade e dor são conceitos flexíveis.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Prestidigitador Macabro
      { id:"fool_8_b1", label:"Arsenal de Celulose", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Livre (1 PE/conjunto). Transforma papel em lâminas de aço (1d6 Letal). Qualidade Oculta.", dx: -220, dy: -150, branchId: "macabro" },
      { id:"fool_8_s1", label:"Interceptação de Papel", tier:"support", cost: 10, requires:["fool_8_b1"],
        description:"Reação. Arremessa carta para anular projéteis inimigos (teste de ataque vs atirador).", dx: -85, dy: -55, branchId: "macabro" },
      { id:"fool_8_s2", label:"Tufão de Confetes Letais", tier:"support", cost: 10, requires:["fool_8_b1"],
        description:"Ação Principal (3 PE). Causa 2d6 Letal + Sangramento em área 3x3m automática.", dx: 0, dy: -95, branchId: "macabro" },

      { id:"fool_8_b2", label:"O Truque da Substituição Física", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Movimento (2 PE). Troca de lugar instantaneamente com objeto arremessado até 10m.", dx: -130, dy: -230, branchId: "macabro" },
      { id:"fool_8_s3", label:"Emboscada do Teto", tier:"support", cost: 10, requires:["fool_8_b2"],
        description:"Ataques do alto ganham Vantagem e ignoram Defesa base (Ataque Surpresa).", dx: -85, dy: -55, branchId: "macabro" },
      { id:"fool_8_s4", label:"Ponto de Retorno", tier:"support", cost: 10, requires:["fool_8_b2"],
        description:"Livre (1 PE). Puxado de volta para local de carta deixada (até 3 rodadas).", dx: 0, dy: -95, branchId: "macabro" },

      // Ramo 2: A Gravidade é uma Piada
      { id:"fool_8_b3", label:"Contorcionismo Tático", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Reação (1 PE). Anula Dano Crítico físico ou ganha +4 Absorção contra áreas.", dx: -10, dy: -225, branchId: "gravidade" },
      { id:"fool_8_s5", label:"A Tropeçada do Idiota", tier:"support", cost: 10, requires:["fool_8_b3"],
        description:"Se o inimigo errar o Contorcionismo, ele perde o turno e adquire condição Caído.", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"fool_8_s6", label:"Escapar de Amarras", tier:"support", cost: 10, requires:["fool_8_b3"],
        description:"Ação Livre. Escapa automaticamente de algemas, cordas ou magias de contenção física.", dx: 0, dy: -95, branchId: "gravidade" },

      { id:"fool_8_b4", label:"Passo Sincopado", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Passiva. Nunca provoca Atax Oportunidade. Desvantagem em ataques à distância contra você.", dx: 120, dy: -210, branchId: "gravidade" },
      { id:"fool_8_s7", label:"Dança da Provocação", tier:"support", cost: 10, requires:["fool_8_b4"],
        description:"Teste Performance vs Vontade. Força alvo a focar ataques em você no próximo turno.", dx: -85, dy: -55, branchId: "gravidade" },
      { id:"fool_8_s8", label:"O Chute do Pêndulo", tier:"support", cost: 10, requires:["fool_8_b4"],
        description:"Usa parede como trampolim. Próximo ataque corpo a corpo ganha +1d8 Impacto.", dx: 0, dy: -95, branchId: "gravidade" },

      // Ramo 3: A Premonição do Picadeiro
      { id:"fool_8_b5", label:"A Visão de 1 Segundo", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Ação Bônus (2 PE). Mestre revela exatamente a primeira Ação e o Alvo do inimigo no próximo turno.", dx: 220, dy: -145, branchId: "premonicao" },
      { id:"fool_8_s9", label:"O Ponto Cego Perfeito", tier:"support", cost: 10, requires:["fool_8_b5"],
        description:"Ganha Imunidade total a ataques de área (AoE) previstos no turno seguinte.", dx: -85, dy: -55, branchId: "premonicao" },
      { id:"fool_8_s10", label:"O Contra-Ataque Profético", tier:"support", cost: 10, requires:["fool_8_b5"],
        description:"Prepara ataque contra ação prevista; interrompe e rola com Vantagem Absoluta (+3 Dados).", dx: 0, dy: -95, branchId: "premonicao" },

      { id:"fool_8_b6", label:"A Porta Transparente", tier:"base", cost: 15, requires:["fool_8_core"],
        description:"Ação Principal (1 PE). Vê através de obstáculos descrevendo perigos no local selado.", dx: 230, dy: 20, branchId: "premonicao" },
      { id:"fool_8_s11", label:"Sentir a Emboscada", tier:"support", cost: 10, requires:["fool_8_b6"],
        description:"Revelar emboscada garante Iniciativa Automática e Rodada Surpresa contra eles.", dx: -85, dy: -55, branchId: "premonicao" },
      { id:"fool_8_s12", label:"Leitura de Intenção Fechada", tier:"support", cost: 10, requires:["fool_8_b6"],
        description:"Capta emoção bruta através da porta (pânico, intenção assassina, mentira).", dx: 0, dy: -95, branchId: "premonicao" }
    ],
  },
  // ── SEQ 7: O MÁGICO ────────────────────────────────────────────────────────────────
  {
    id: "fool_7", seqNum: 7,
    label: "O Mágico",
    focus: "Mestre dos Bastidores · Ilusão Real · Evasão",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"fool_7_core", label:"O Mestre dos Bastidores", tier:"core", cost: 0, requires:[],
        description:"Inato. O palco é perigoso, mas o Mágico nunca está lá quando a cortina cai.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Truque de Mestre (Defesa/Sobrevivência)
      { id:"fool_7_b1", label:"O Substituto de Origami", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Reação (3 PE). Troca de lugar com boneco de papel que recebe o ataque; ressurge a 3m.", dx: -220, dy: -150, branchId: "truque" },
      { id:"fool_7_s1", label:"Fuga Alinhada", tier:"support", cost: 10, requires:["fool_7_b1"],
        description:"Aumenta alcance do teleporte do Substituto de Origami para 5 metros.", dx: -85, dy: -55, branchId: "truque" },
      { id:"fool_7_s2", label:"Dublê de Ilusão", tier:"support", cost: 10, requires:["fool_7_b1"],
        description:"Substituto persiste por 1 rodada enganando inimigos (teste Percepção DT 4).", dx: 0, dy: -95, branchId: "truque" },

      { id:"fool_7_b2", label:"Transferência de Dano", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Bônus/Reação (2 PE). Move ferida vital para membro periférico; corta dano pela metade.", dx: -130, dy: -230, branchId: "truque" },
      { id:"fool_7_s3", label:"Cicatrização do Ilusionista", tier:"support", cost: 10, requires:["fool_7_b2"],
        description:"Ignora penalidades mecânicas do membro ferido; magia sustenta a função corporal.", dx: -85, dy: -55, branchId: "truque" },
      { id:"fool_7_s4", label:"Transferência Espelhada", tier:"support", cost: 10, requires:["fool_7_b2"],
        description:"Se adjacente ao inimigo (Seq -), empurra metade do dano para ele (Agravado).", dx: 0, dy: -95, branchId: "truque" },

      // Ramo 2: O Sumiço Elemental (Evasão/Fuga)
      { id:"fool_7_b3", label:"Salto Flamejante", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Movimento (3 PE). Viaja instantaneamente entre chamas visíveis até 30m.", dx: -10, dy: -225, branchId: "sumico" },
      { id:"fool_7_s5", label:"Faísca de Rastilho", tier:"support", cost: 10, requires:["fool_7_b3"],
        description:"Livre. Deixa checkpoint de brasa (10min) para retorno via Salto Flamejante.", dx: -85, dy: -55, branchId: "sumico" },
      { id:"fool_7_s6", label:"Manto de Fuligem", tier:"support", cost: 10, requires:["fool_7_b3"],
        description:"Ganha RD 5 contra Fogo e imunidade a ser alvejado por 1 rodada após o salto.", dx: 0, dy: -95, branchId: "sumico" },

      { id:"fool_7_b4", label:"Amolecimento Ósseo", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Livre (1 PE). Escapa automaticamente de amarras físicas; +3 dados em fugas corpóreas.", dx: 120, dy: -210, branchId: "sumico" },
      { id:"fool_7_s7", label:"O Homem-Borracha", tier:"support", cost: 10, requires:["fool_7_b4"],
        description:"Converte Dano Letal de queda/esmagamento em Dano de Contusão no impacto.", dx: -85, dy: -55, branchId: "sumico" },
      { id:"fool_7_s8", label:"O Tubo de Ar Invisível", tier:"support", cost: 10, requires:["fool_7_b4"],
        description:"Livre (1 PE). Conjura tubo de 5m para respirar livremente sob a água ou em gases.", dx: 0, dy: -95, branchId: "sumico" },

      // Ramo 3: O Truque de Salão (Ataque)
      { id:"fool_7_b5", label:"Bala de Ar", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Ação (1 PE). Projétil místico 1d8+2 Letal (20m). Sem munição, inaudível, sem rastro.", dx: 220, dy: -145, branchId: "salao" },
      { id:"fool_7_s9", label:"Fuzilamento de Vento", tier:"support", cost: 10, requires:["fool_7_b5"],
        description:"Completa (3 PE). Rajada rápida atingindo até 3 alvos (-1 Dado cumulativo).", dx: -85, dy: -55, branchId: "salao" },
      { id:"fool_7_s10", label:"Tiro Silenciado", tier:"support", cost: 10, requires:["fool_7_b5"],
        description:"Qualidade Oculta Perfeita. Inaudível e invisível; requer Percepção DT 4 para localizar.", dx: 0, dy: -95, branchId: "salao" },

      { id:"fool_7_b6", label:"Controle de Chamas", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Principal (2 PE). Manipula fogos (30m); dano 2d6 Fogo se usado ofensivamente.", dx: 230, dy: 20, branchId: "salao" },
      { id:"fool_7_s11", label:"A Forja do Ilusionista", tier:"support", cost: 10, requires:["fool_7_b6"],
        description:"Cria chama do nada (1 rodada) como escudo ardente (1d4 dano retaliação).", dx: -85, dy: -55, branchId: "salao" },
      { id:"fool_7_s12", label:"Igniparous", tier:"support", cost: 10, requires:["fool_7_b6"],
        description:"Livre. Move fonte de fogo até 10m pelo ar para bloquear ou iluminar.", dx: 0, dy: -95, branchId: "salao" },

      // Ramo 4: Arte da Ilusão Material
      { id:"fool_7_b7", label:"Desenhar Armas de Papel", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Bônus (2 PE). Transforma papel em qualquer arma de aço (dura 1 cena).", dx: 170, dy: 145, branchId: "arte" },
      { id:"fool_7_s13", label:"O Baralho Cortante", tier:"support", cost: 10, requires:["fool_7_b7"],
        description:"Armas de papel ganham qualidade Cruel e ignoram 1 Ponto de Armadura.", dx: -85, dy: -55, branchId: "arte" },
      { id:"fool_7_s14", label:"Ferramenta de Improviso Absoluto", tier:"support", cost: 10, requires:["fool_7_b7"],
        description:"Molda papel em utilidades ou Escudo de Torre (+4 Defesa, gasta no uso).", dx: 0, dy: -95, branchId: "arte" },

      { id:"fool_7_b8", label:"Criação de Ilusão Completa", tier:"base", cost: 15, requires:["fool_7_core"],
        description:"Principal (3 PE). Área 10x10m com todos os sentidos. Pode transferir a própria voz.", dx: 45, dy: 220, branchId: "arte" },
      { id:"fool_7_s15", label:"Farsa Olfativa", tier:"support", cost: 10, requires:["fool_7_b8"],
        description:"Odores de veneno/fogo forçam fuga de alvos com faro aguçado (Confuso).", dx: -85, dy: -55, branchId: "arte" },
      { id:"fool_7_s16", label:"Realidade Sobreposta", tier:"support", cost: 10, requires:["fool_7_b8"],
        description:"Vítimas sentem dor táctil se falharem em Vontade (1d4 Dano Psíquico).", dx: 0, dy: -95, branchId: "arte" }
    ],
  },
  // ── SEQ 6: O SEM ROSTO ──────────────────────────────────────────────────────────────
  {
    id: "fool_6", seqNum: 6,
    label: "O Sem Rosto",
    focus: "Mimetismo Biológico · Ocultação Olfativa · Farsa",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"fool_6_core", label:"Sem Rosto", tier:"core", cost: 0, requires:[],
        description:"Poder Inato: Bonus: Mimetismo Biológico. Altera ossos, voz e biologia perfeitamente para ser a cópia de alvo estudado. Fardo: Erosão da Identidade. Passar +24h disfarçado causa adoção de tiques e perda de memórias originais.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Escultor de Carne
      { id:"fool_6_b1", label:"Anatomia Fluida", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Ação Livre (1x/turno, 1 PE). Desloca órgãos. Imune a Críticos. Olhos nas costas: imune a Flanqueamento.", dx: -220, dy: -150, branchId: "escultor" },
      { id:"fool_6_s1", label:"Membros Elásticos", tier:"support", cost: 10, requires:["fool_6_b1"],
        description:"Modificador (+1 PE). Ataques corpo a corpo e Agarrar ganham Alcance de 3m pelo resto da cena.", dx: -85, dy: -55, branchId: "escultor" },
      { id:"fool_6_s2", label:"Prisão de Ossos", tier:"support", cost: 10, requires:["fool_6_b1"],
        description:"Reação (Nenhum). Contrair ossos ao redor da lâmina inimiga; alvo fica Agarrado ou Desarmado (For vs Vig).", dx: 0, dy: -95, branchId: "escultor" },

      { id:"fool_6_b2", label:"O Rosto do Pesadelo", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Ação Bônus (2 PE). Apaga o rosto. Cone de 5m: Vontade DT 3 ou sofre 1d6 Psíquico e Amedrontado (1 turn).", dx: -130, dy: -230, branchId: "escultor" },
      { id:"fool_6_s3", label:"Mimetismo Macabro", tier:"support", cost: 10, requires:["fool_6_b2"],
        description:"Modificador (Nenhum). Rosto vira ente querido: dano psíquico sobe para 2d8 e alvo perde Movimento.", dx: -85, dy: -55, branchId: "escultor" },
      { id:"fool_6_s4", label:"Olhos Falsos", tier:"support", cost: 10, requires:["fool_6_b2"],
        description:"Livre (1 PE). Cria olhos falsos na nuca/palmas; imune a Cegueira, névoa e luz focada.", dx: 0, dy: -95, branchId: "escultor" },

      // Ramo 2: O Fantasma Químico
      { id:"fool_6_b3", label:"Ocultação Olfativa", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Passiva ativada (1 PE/h). Sela poros: sem odor ou calor. Indetectável a faro, armadilhas térmicas e digitais.", dx: -10, dy: -225, branchId: "quimico" },
      { id:"fool_6_s5", label:"Mimetismo de Feromônios", tier:"support", cost: 10, requires:["fool_6_b3"],
        description:"Modificador (+1 PE). Copia cheiro de espécie; monstros irracionais dessa espécie o tratam como bando.", dx: -85, dy: -55, branchId: "quimico" },
      { id:"fool_6_s6", label:"Álibi de Carne", tier:"support", cost: 10, requires:["fool_6_b3"],
        description:"Narrativa (1 PEng). Excreta vestígios da última pessoa imitada; adivinhação/faro aponta para o alvo.", dx: 0, dy: -95, branchId: "quimico" },

      { id:"fool_6_b4", label:"O Caçador Silencioso", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Ação Livre (2 PE). Fareja medo/adrenalina; localiza alvos invisíveis a até 15m se transpirarem.", dx: 120, dy: -210, branchId: "quimico" },
      { id:"fool_6_s7", label:"Rastreio de Longa Distância", tier:"support", cost: 10, requires:["fool_6_b4"],
        description:"Narrativa (Nenhum). Rastreia cheiro de amostra pessoal (roupa, sangue) a até 5km em área urbana.", dx: -85, dy: -55, branchId: "quimico" },
      { id:"fool_6_s8", label:"Veneno de Poro", tier:"support", cost: 10, requires:["fool_6_b4"],
        description:"Passiva (Nenhum). Sequestra toxina na pele; agressor agarrado ganha Envenenado (-1 dado e -1d4 PV/turno).", dx: 0, dy: -95, branchId: "quimico" },

      // Ramo 3: O Diretor do Palco
      { id:"fool_6_b5", label:"\"Eu Sempre Fui Ele\"", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Livre Narrativa (2 PEng + 3 PE). Substitui NPC lacaio no início do combate; ganha Turno de Surpresa (+2 dados).", dx: 220, dy: -145, branchId: "diretor" },
      { id:"fool_6_s9", label:"A Faca Mais Afiada", tier:"support", cost: 10, requires:["fool_6_b5"],
        description:"Passiva (Nenhum). Ataque furtivo pelas costas com arma leve vira Crítico Automático (dano max + cruel).", dx: -85, dy: -55, branchId: "diretor" },
      { id:"fool_6_s10", label:"Caos da Traição", tier:"support", cost: 10, requires:["fool_6_b5"],
        description:"Modificador (Nenhum). Simula voz do lacaio; NPCs de baixa Int ficam confusos e podem se atacar.", dx: 0, dy: -95, branchId: "diretor" },

      { id:"fool_6_b6", label:"\"Isso Faz Parte do Show\"", tier:"base", cost: 15, requires:["fool_6_core"],
        description:"Reação (1 PEng). Falha/Crítica em combate vira Farsa: Mestre converte erro em movimento útil/narrativo.", dx: 230, dy: 20, branchId: "diretor" },
      { id:"fool_6_s11", label:"Aplausos do Público", tier:"support", cost: 10, requires:["fool_6_b6"],
        description:"Passiva (Nenhum). Converter desastre em farsa com sucesso recupera 1d4+1 PE instantaneamente.", dx: -85, dy: -55, branchId: "diretor" },
      { id:"fool_6_s12", label:"Isca Letal", tier:"support", cost: 10, requires:["fool_6_b6"],
        description:"Passiva (Nenhum). Inimigo que tenta explorar seu erro recebe reação de Ataque com Vantagem (+2 dados).", dx: 0, dy: -95, branchId: "diretor" }
    ]
  },
  // ── SEQ 5: O MARIONETISTA ──────────────────────────────────────────────────────────
  {
    id: "fool_5", seqNum: 5,
    label: "O Marionetista",
    focus: "Controle Astral · Economia de Ações · Marionetes",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"fool_5_core", label:"O Processo de Conversão", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: Visão dos Fios Espirituais (Radar alma 100m, vê parasitados). Processo de Conversão: Agarre (Lento/Desvantagem), Aprofundamento (sem Mov/Rea), Quebra (dano letal rompe) e Morte Perfeita (após 3-5 rd: vira Marionete; limite 3).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Titereiro do Campo de Batalha
      { id:"fool_5_b1", label:"Puxão de Cinesiologia", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Reação (2 PE). Inimigo a até 15m fazendo ataque/movimento: Int+Oc vs Vont; erra ou cai Caído.", dx: -220, dy: -150, branchId: "titereiro" },
      { id:"fool_5_s1", label:"Espasmo Doloroso", tier:"support", cost: 20, requires:["fool_5_b1"],
        description:"Passiva (Nenhum). Tranco no fio espiritual interrompido causa 1d6 de Dano Psíquico ao alvo.", dx: -85, dy: -55, branchId: "titereiro" },
      { id:"fool_5_s2", label:"Redirecionamento de Ação", tier:"support", cost: 20, requires:["fool_5_b1"],
        description:"Modificador (+1 PEng). Em vez de errar, desvia o golpe para acertar um aliado adjacente.", dx: 0, dy: -95, branchId: "titereiro" },

      { id:"fool_5_b2", label:"Emaranhado Espiritual", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Ação Padrão (4 PE). Área 10x10m: testar Vontade DT 4 ou fica Letárgico 2t (sem Bônus/Reação, 50% falha magia).", dx: -130, dy: -230, branchId: "titereiro" },
      { id:"fool_5_s3", label:"Fios Colantes", tier:"support", cost: 20, requires:["fool_5_b2"],
        description:"Passiva (Nenhum). Se alvo Letárgico se afastar +3m de outro Letárgico, fica Imobilizado no turno.", dx: -85, dy: -55, branchId: "titereiro" },
      { id:"fool_5_s4", label:"Drenagem de Foco", tier:"support", cost: 20, requires:["fool_5_b2"],
        description:"Passiva (Nenhum). Cada alvo afetado e Letárgico recupera 1 Ponto de Espiritualidade (PE) para você.", dx: 0, dy: -95, branchId: "titereiro" },

      { id:"fool_5_b3", label:"Embaraçar os Fios", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Ação Padrão (3 PE). Une dois alvos a 5m: Manip+Oc vs Vont; Cognitivamente Amarrados 2t (mov opostos causa 1d6 Psíquico; buffs/debuffs replicados).", dx: -10, dy: -225, branchId: "titereiro" },
      { id:"fool_5_s5", label:"Fio de Troca", tier:"support", cost: 20, requires:["fool_5_b3"],
        description:"Modificador (Nenhum). Em vez de amarrar, faz puxão cruzado: testam Força DT 4 ou trocam de lugar.", dx: -85, dy: -55, branchId: "titereiro" },
      { id:"fool_5_s6", label:"Nó de Estrangulamento", tier:"support", cost: 20, requires:["fool_5_b3"],
        description:"Modificador (+1 PEng). Aplica Silenciado e Sufocar (1d8 Dano Contusão irredutível/turno) até usar Ação Completa.", dx: 0, dy: -95, branchId: "titereiro" },

      { id:"fool_5_b4", label:"O Puxão do Mestre", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Reação (2 PE). Ao usar habilidade especial: Des DT 4 com desvantagem ou erra/explode a 1m.", dx: 120, dy: -210, branchId: "titereiro" },
      { id:"fool_5_s7", label:"Travar Gatilho", tier:"support", cost: 20, requires:["fool_5_b4"],
        description:"Passiva (Nenhum). Trava mecanismo de fogo/besta; arma não atira e alvo fica Desarmado.", dx: -85, dy: -55, branchId: "titereiro" },
      { id:"fool_5_s8", label:"Dissonância Motora", tier:"support", cost: 20, requires:["fool_5_b4"],
        description:"Passiva (Nenhum). Corpo desalinhado; sofre -2 dados em testes físicos e na Iniciativa pelo resto da cena.", dx: 0, dy: -95, branchId: "titereiro" },

      // Ramo 2: O Diretor do Elenco de Carne
      { id:"fool_5_b5", label:"Possessão Sincronizada", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Ação Livre (1 PE/turno). Transfere consciência para Marionete até 200m; corpo original catatônico.", dx: 220, dy: -145, branchId: "elenco" },
      { id:"fool_5_s9", label:"Memória Residual", tier:"support", cost: 20, requires:["fool_5_b5"],
        description:"Passiva (Nenhum). Revela informação crucial (senha/segredo) ao encontrar local/NPC do passado da marionete.", dx: -85, dy: -55, branchId: "elenco" },
      { id:"fool_5_s10", label:"Escudo de Substituição", tier:"support", cost: 20, requires:["fool_5_b5"],
        description:"Reação (1 PEng). Marionete a até 10m salta na frente para receber 100% de ataque fatal em seu lugar.", dx: 0, dy: -95, branchId: "elenco" },

      { id:"fool_5_b6", label:"Maestro do Macabro", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Ação Padrão (3 PE). Comanda ataque/magia da Marionete (gasta PE dela); Marionetista mantém Movimento ou ataque básico.", dx: 230, dy: 20, branchId: "elenco" },
      { id:"fool_5_s11", label:"Troca de Palco", tier:"support", cost: 20, requires:["fool_5_b6"],
        description:"Reação (2 PE). Se a até 30m da Marionete, dobra espaço e troca de lugar instantaneamente ao ser atacado.", dx: -85, dy: -55, branchId: "elenco" },
      { id:"fool_5_s12", label:"Cordas Compartilhadas", tier:"support", cost: 20, requires:["fool_5_b6"],
        description:"Modificador (Nenhum). Estende buff aplicado em si mesmo (ex: Invisibilidade) para a Marionete automaticamente.", dx: 0, dy: -95, branchId: "elenco" },

      { id:"fool_5_b7", label:"Transplante de Dano", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Reação Automática (1 PEng + 2 PE). Transfere 100% de dano/maldição fatal para Marionete até 30m; marionete é destruída.", dx: 170, dy: 145, branchId: "elenco" },
      { id:"fool_5_s13", label:"Escudo de Celulose Misto", tier:"support", cost: 20, requires:["fool_5_b7"],
        description:"Modificador (+1 PE). Divide dano: metade para Marionete e metade para Substituto de Origami (não destrói).", dx: -85, dy: -55, branchId: "elenco" },
      { id:"fool_5_s14", label:"O Custo do Elenco", tier:"support", cost: 20, requires:["fool_5_b7"],
        description:"Passiva (Nenhum). Destruição de Marionete gera chicote espiritual no agressor: 3d8 Dano Psíquico.", dx: 0, dy: -95, branchId: "elenco" },

      { id:"fool_5_b8", label:"Sincronia de Espelhos", tier:"base", cost: 30, requires:["fool_5_core"],
        description:"Ação Padrão (Custo do Feitiço). Força Marionete a replicar feitiço do Tolo simultaneamente com seus atributos.", dx: 45, dy: 220, branchId: "elenco" },
      { id:"fool_5_s15", label:"Eco Atrasado", tier:"support", cost: 20, requires:["fool_5_b8"],
        description:"Modificador (Nenhum). Marionete segura a cópia do feitiço; dispara como Ação Livre em turno subsequente.", dx: -85, dy: -55, branchId: "elenco" },
      { id:"fool_5_s16", label:"Empréstimo Inverso", tier:"support", cost: 20, requires:["fool_5_b8"],
        description:"Modificador (+2 PEng). Conjura temporariamente uma habilidade da Via original da marionete usando seu PE.", dx: 0, dy: -95, branchId: "elenco" }
    ]
  },
  // ── SEQ 4: O FEITICEIRO BIZARRO ────────────────────────────────────────────────────
  {
    id: "fool_4", seqNum: 4,
    label: "O Feiticeiro Bizarro",
    focus: "Massa de Vermes · Legião · Ilusão Qualitativa",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"fool_4_core", label:"A Fundação Divina", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: Vermes do Espírito (reserva de 50). A Legião (limite 50 marionetes, alcance 1km). Domínio Acelerado (controle inicial 1 Ação, conversão total 3 turnos).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Rede de Cascata
      { id:"fool_4_b1", label:"A Dádiva do Tolo", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Livre (1x/turno). Empresta 1-5 Vermes para marionete até 1km; cada verme dá uma habilidade sua de Seq inferior.", dx: -220, dy: -150, branchId: "cascata" },
      { id:"fool_4_s1", label:"Retorno Convergente", tier:"support", cost: 20, requires:["fool_4_b1"],
        description:"Passiva (Nenhum). Vermes da marionete morta se teleportam de volta instantaneamente sem risco de perda.", dx: -85, dy: -55, branchId: "cascata" },
      { id:"fool_4_s2", label:"Topologia Bizarra", tier:"support", cost: 20, requires:["fool_4_b1"],
        description:"Ação Padrão (Nenhum). Marionete com verme se achata até 2 dedos de espessura para passar por frestas.", dx: 0, dy: -95, branchId: "cascata" },

      { id:"fool_4_b2", label:"A Rede de Cascata", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Padrão (2 PE). Usa marionete com verme como roteador para iniciar conversão remota e estender alcance em +1km.", dx: -130, dy: -230, branchId: "cascata" },
      { id:"fool_4_s3", label:"Delegação de Vermes", tier:"support", cost: 20, requires:["fool_4_b2"],
        description:"Modificador (Nenhum). Marionete roteadora divide vermes com nova convertida, liberando habilidades nela.", dx: -85, dy: -55, branchId: "cascata" },
      { id:"fool_4_s4", label:"Leitura Remota", tier:"support", cost: 20, requires:["fool_4_b2"],
        description:"Ação Principal (2 PE). Lê pensamentos superficiais de alvo observado por marionete a quilômetros de distância.", dx: 0, dy: -95, branchId: "cascata" },

      { id:"fool_4_b3", label:"Intercâmbio Mestre-Escravo", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Movimento ou Reação (3 PE). Troca perfeita com marionete até 1km (escolhe levar equipamentos ou não).", dx: -10, dy: -225, branchId: "cascata" },
      { id:"fool_4_s5", label:"Fuga do Dano", tier:"support", cost: 20, requires:["fool_4_b3"],
        description:"Reação (+1 PEng). Ao sofrer dano letal inescapável, realiza o Intercâmbio; a marionete recebe o golpe.", dx: -85, dy: -55, branchId: "cascata" },
      { id:"fool_4_s6", label:"Substituição Ofensiva", tier:"support", cost: 20, requires:["fool_4_b3"],
        description:"Modificador (Nenhum). Lança marionete e troca antes do impacto; ganha Vantagem e Ataque Surpresa.", dx: 0, dy: -95, branchId: "cascata" },

      // Ramo 2: O Artesão de Almas
      { id:"fool_4_b4", label:"A Forja do Martírio Cósmico", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Downtime (1h). Sacrifica permanente 1-3 Vermes; sofre 1d10 Dano Psíquico e reduz Sanidade Máxima. Forja Amuleto/Bala que replica magia nível Semideus de qualquer Via.", dx: 120, dy: -210, branchId: "artesao" },
      { id:"fool_4_s7", label:"Canhão de Ar", tier:"support", cost: 20, requires:["fool_4_b4"],
        description:"Ação Padrão (2 PE). Dispara rajada: 4d8 Impacto/Perf (100m); destrói armaduras leves e paredes.", dx: -85, dy: -55, branchId: "artesao" },
      { id:"fool_4_s8", label:"Balas Gêmeas da Bizarria", tier:"support", cost: 20, requires:["fool_4_b4"],
        description:"Modificador (+2 PEng). Forja 2 Balas Especiais idênticas com o sacrifício de apenas 1 Verme.", dx: 0, dy: -95, branchId: "artesao" },

      { id:"fool_4_b5", label:"Emissão de Bizarria", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Padrão (1 Verme). Solta verme: área 10x10m dá -2 dados mentais a inimigos e 25% chance de pânico/perder ação.", dx: 220, dy: -145, branchId: "artesao" },
      { id:"fool_4_s9", label:"Aclimação do Tolo", tier:"support", cost: 20, requires:["fool_4_b5"],
        description:"Passiva (Nenhum). Marionetes e você são imunes à Zona de Bizarria emitida pelos seus vermes.", dx: -85, dy: -55, branchId: "artesao" },
      { id:"fool_4_s10", label:"Colapso do Verme", tier:"support", cost: 20, requires:["fool_4_b5"],
        description:"Ação Livre (Sacrifício do Verme). Detona verme exposto: inimigos sofrem 3d6 Dano Psíquico instantâneo.", dx: 0, dy: -95, branchId: "artesao" },

      { id:"fool_4_b6", label:"Forja Anímica", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Exploração 10min (2 PE + 1 Verme). Cria amuleto de uso único contendo magia de Seq inferior de seu arsenal.", dx: 230, dy: 20, branchId: "artesao" },
      { id:"fool_4_s11", label:"Colheita de Poder Externo", tier:"support", cost: 20, requires:["fool_4_b6"],
        description:"Modificador (Nenhum). Se na presença de entidade superior, amuleto retém versão miniatura do poder dela.", dx: -85, dy: -55, branchId: "artesao" },
      { id:"fool_4_s12", label:"Produção em Massa", tier:"support", cost: 20, requires:["fool_4_b6"],
        description:"Modificador (2 Fragmentos Ocultos). Sacrifício de 1 Verme cria 1d4+1 amuletos idênticos.", dx: 0, dy: -95, branchId: "artesao" },

      { id:"fool_4_b7", label:"Detonação do Eu", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Reação/Bônus (1 Verme). Detona verme: 3d8 Dano Psíquico a todos em 5m e dissipa ilusões; sofre 1d4 Psíquico.", dx: 170, dy: 145, branchId: "artesao" },
      { id:"fool_4_s13", label:"Foco da Insanidade", tier:"support", cost: 20, requires:["fool_4_b7"],
        description:"Modificador (Nenhum). Direciona detonação a alvo único: causa 5d8 Dano Psíquico direto (Vontade metade).", dx: -85, dy: -55, branchId: "artesao" },
      { id:"fool_4_s14", label:"Estilhaços de Loucura", tier:"support", cost: 20, requires:["fool_4_b7"],
        description:"Passiva (Nenhum). Alvos que falharem na Vontade ficam Confusos por 1d4 turnos.", dx: 0, dy: -95, branchId: "artesao" },

      // Ramo 3: O Diretor do Grande Palco
      { id:"fool_4_b8", label:"Ilusão de Escala Global", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Exploração (1-10min, 8 PE). Ilusão total perfeita em área de até 1km² sustentada por até 1 dia.", dx: 45, dy: 220, branchId: "palco" },
      { id:"fool_4_s15", label:"Armadilha Ilusória", tier:"support", cost: 20, requires:["fool_4_b8"],
        description:"Passiva (Nenhum). Contem elemento real (queda causa dano, parede ilusoria bloqueia projetil 1x).", dx: -85, dy: -55, branchId: "palco" },
      { id:"fool_4_s16", label:"Grito do Tirano Ilusório", tier:"support", cost: 20, requires:["fool_4_b8"],
        description:"Ação Padrão (3 PE). Som explosivo 15m raio: Vig DT 4 ou 2d8 Dano Sônico + Surdo/Atordoado 2t.", dx: 0, dy: -95, branchId: "palco" },

      { id:"fool_4_b9", label:"Injeção de Pensamento", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Padrão (3 PE + 1 Frag Oculto). Escreve pensamento/comando simples a 20m; Vontade DT 4 ou executa.", dx: 110, dy: 300, branchId: "palco" },
      { id:"fool_4_s17", label:"Sugestão Pós-Hipnótica", tier:"support", cost: 20, requires:["fool_4_b9"],
        description:"Modificador (+1 PEng). Comando fica selado sob gatilho específico no cérebro do alvo.", dx: -85, dy: -55, branchId: "palco" },
      { id:"fool_4_s18", label:"Paranoia em Massa", tier:"support", cost: 20, requires:["fool_4_b9"],
        description:"Modificador (+2 PE). Injeta paranoia em até 3 alvos; testam Vontade para não se atacarem.", dx: 0, dy: -95, branchId: "palco" },

      { id:"fool_4_b10", label:"Metamorfose Desacorrentada", tier:"base", cost: 30, requires:["fool_4_core"],
        description:"Ação Padrão (3 PE). Transforma biologia em qualquer animal de tamanho similar/menor mantendo consciência.", dx: 180, dy: 350, branchId: "palco" },
      { id:"fool_4_s19", label:"Libertação Espiritual", tier:"support", cost: 20, requires:["fool_4_b10"],
        description:"Modificador (Nenhum). Corpo Espiritual remove limite de tamanho (assume dragão/baleia colossal).", dx: -85, dy: -55, branchId: "palco" },
      { id:"fool_4_s20", label:"Enxame de Papel", tier:"support", cost: 20, requires:["fool_4_b10"],
        description:"Reação (+2 PE). Corpo se desfaz em revoada de pombas/ratos; imune a ataques de alvo único por 1 turno.", dx: 0, dy: -95, branchId: "palco" }
    ]
  },
  // ── SEQ 3: O ESTUDIOSO DO OUTRORA ──────────────────────────────────────────────────
  {
    id: "fool_3", seqNum: 3,
    label: "O Estudioso do Outrora",
    focus: "Vazio Histórico · Névoa do Passado · Relíquias",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"fool_3_core", label:"A Fundação Divina", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: Regra de Ouro da Classe: Você pode manter, no máximo, 3 Projeções Históricas ativas simultaneamente (incluindo as invocadas indiretamente por suas marionetes).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Senhor da Névoa da História
      { id:"fool_3_b1", label:"Empréstimo do Vazio Histórico", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Livre (1x/turno, 1 PEng ou 2 PE). Puxa estado passado: restaura PE ou quebra ilusão/controle mental.", dx: -220, dy: -150, branchId: "historico" },
      { id:"fool_3_s1", label:"Fôlego da Juventude", tier:"support", cost: 20, requires:["fool_3_b1"],
        description:"Modificador (Nenhum). Puxa vitalidade passada; cura 2d10 + Inteligência de PV perdidos na rodada.", dx: -85, dy: -55, branchId: "historico" },
      { id:"fool_3_s2", label:"Empréstimo Contínuo", tier:"support", cost: 20, requires:["fool_3_b1"],
        description:"Modificador (3 PEng). Fluxo constante: reduz custo a 0 PE para magias de custo 4 PE ou menos por 3 turnos.", dx: 0, dy: -95, branchId: "historico" },

      { id:"fool_3_b2", label:"Invocação de Projeção Histórica (Objetos)", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Padrão (3 PE). Retira objeto do passado (sustenta por 15min); objetos mundanos automáticos, artefatos requerem Ocultismo.", dx: -130, dy: -230, branchId: "historico" },
      { id:"fool_3_s3", label:"Eco do Selado", tier:"support", cost: 20, requires:["fool_3_b2"],
        description:"Passiva (Nenhum). Reduz maldições/penalidades e dano autoinfligido de Artefatos projetados pela metade.", dx: -85, dy: -55, branchId: "historico" },
      { id:"fool_3_s4", label:"Arsenal Marionetista", tier:"support", cost: 20, requires:["fool_3_b2"],
        description:"Modificador (Nenhum). Materializa projeção de arma/artefato direto nas mãos de marionete até 5km.", dx: 0, dy: -95, branchId: "historico" },

      { id:"fool_3_b3", label:"Invocação de Projeção Histórica (Lendas)", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Completa (6 PE + 2 PEng). Invoca aliado ou inimigo derrotado do passado (fração de poder, sem memórias).", dx: -10, dy: -225, branchId: "historico" },
      { id:"fool_3_s5", label:"Fios da História", tier:"support", cost: 20, requires:["fool_3_b3"],
        description:"Passiva (Nenhum). Lendas inviabilizam autonomia; agarra fios transformando-as em Pseudo-Marionetes na sua Iniciativa.", dx: -85, dy: -55, branchId: "historico" },
      { id:"fool_3_s6", label:"Consciência Inserida (O Hospedeiro)", tier:"support", cost: 20, requires:["fool_3_b3"],
        description:"Modificador (Nenhum). Se alma real (Anjo aliado/escondido) habita Projeção, luta com 100% da capacidade original.", dx: 0, dy: -95, branchId: "historico" },

      { id:"fool_3_b4", label:"O Refúgio no Vazio Histórico", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Movimento/Reação (5 PE + 1 PEng). Retira-se para Névoa da História; imune a dano/maldição; retorna ao mesmo ponto.", dx: 120, dy: -210, branchId: "historico" },
      { id:"fool_3_s7", label:"Névoa Gélida do Passado", tier:"support", cost: 20, requires:["fool_3_b4"],
        description:"Passiva (Nenhum). Névoa cinzenta congela área 10m: queda de temp cria Cobertura Total e Lento nos inimigos.", dx: -85, dy: -55, branchId: "historico" },
      { id:"fool_3_s8", label:"O Operador das Sombras", tier:"support", cost: 20, requires:["fool_3_b4"],
        description:"Passiva (Nenhum). Enquanto estiver escondido fisicamente e em segurança inquebrável dentro do Vazio Histórico, você pode estender sua mente de volta à realidade para comandar telepaticamente suas Marionetes e as suas Projeções Históricas.", dx: 0, dy: -95, branchId: "historico" },

      // Ramo 2: O Titereiro Global
      { id:"fool_3_b5", label:"Domínio dos Fios", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Padrão Sustentada (5 PE + 1 PEng). Agarra fios em 100m. Alvos falham em Vont DT 5: Lentidão Bizarra 1t, Paralisado 2t, conversão/morte 3t.", dx: 220, dy: -145, branchId: "titereiro_global" },
      { id:"fool_3_s9", label:"Fios Cortantes", tier:"support", cost: 20, requires:["fool_3_b5"],
        description:"Passiva (Nenhum). Inimigos que resistem ou fogem do Domínio sofrem 2d10 de Dano Espiritual/Cortante no Corpo Espiritual.", dx: -85, dy: -55, branchId: "titereiro_global" },
      { id:"fool_3_s10", label:"A Farsa da Liberdade", tier:"support", cost: 20, requires:["fool_3_b5"],
        description:"Modificador (+2 PEng). Cancelar conversão implanta sugestão hipnótica; próximo ataque do alvo falha e se volta contra si.", dx: 0, dy: -95, branchId: "titereiro_global" },

      { id:"fool_3_b6", label:"O Enxame de Controle", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Livre (3 PE, 1x/turno). Marionete empoderada dispara fios e converte alvo até 150m (usa ação dela, você livre/escondido).", dx: 230, dy: 20, branchId: "titereiro_global" },
      { id:"fool_3_s11", label:"Conversão Acelerada", tier:"support", cost: 20, requires:["fool_3_b6"],
        description:"Passiva (Nenhum). Se a Marionete agarrar o alvo fisicamente, tempo de conversão cai pela metade (5s / morte no turno seguinte).", dx: -85, dy: -55, branchId: "titereiro_global" },
      { id:"fool_3_s12", label:"Parasitismo de Combate", tier:"support", cost: 20, requires:["fool_3_b6"],
        description:"Modificador (+1 PEng). Drena alvo: perde 1d6 PE por turno de conversão; Marionete recupera 1d6 PV.", dx: 0, dy: -95, branchId: "titereiro_global" },

      { id:"fool_3_b7", label:"Metamorfose Anômala", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Movimento (2 PE). Remodela estrutura: braços +5m alcance, carapaça (+5 RD e sem fala), ou corpo achatado 2D (imune a Impacto).", dx: 170, dy: 145, branchId: "titereiro_global" },
      { id:"fool_3_s13", label:"O Marcador Sanguinário", tier:"support", cost: 20, requires:["fool_3_b7"],
        description:"Modificador (Nenhum). Forma 2D ganha Vantagem (+3 dados) Furtividade; inflar para ataque garante Crítico Automático e Apavorado.", dx: -85, dy: -55, branchId: "titereiro_global" },
      { id:"fool_3_s14", label:"Quimera de Órgãos", tier:"support", cost: 20, requires:["fool_3_b7"],
        description:"Modificador (+1 PEng). Força órgãos de espécies: por 1h ganha respiração aquática, visão térmica e sangue venenoso (1d6 corrosão).", dx: 0, dy: -95, branchId: "titereiro_global" },

      { id:"fool_3_b8", label:"Fio de Segurança", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Reação (4 PE + 1 PEng). Aliado até 500m sob ataque letal ou mente invadida: anula golpe ou cura 1d4 Sanidade resets.", dx: 45, dy: 220, branchId: "titereiro_global" },
      { id:"fool_3_s15", label:"Realocação Tática", tier:"support", cost: 20, requires:["fool_3_b8"],
        description:"Modificador (Nenhum). Arrasta aliado magicamente pelo ar até 30m para segurança ou posição de contra-ataque.", dx: -85, dy: -55, branchId: "titereiro_global" },
      { id:"fool_3_s16", label:"Tensão Compartilhada", tier:"support", cost: 20, requires:["fool_3_b8"],
        description:"Modificador (Nenhum). Anula dano de magia de área no aliado; Marionetista sofre 1d6 dano de força mágica pelo desgaste.", dx: 0, dy: -95, branchId: "titereiro_global" },

      // Ramo 3: O Fraudador da Existência
      { id:"fool_3_b9", label:"O Falso Destinatário", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Reação/Passiva (4 PE + 1 Substituto). Transfere doenças, maldições, profecias e olhares cósmicos para Substituto, saindo 100% ileso.", dx: 110, dy: 300, branchId: "fraudador" },
      { id:"fool_3_s17", label:"Falsa Semente", tier:"support", cost: 20, requires:["fool_3_b9"],
        description:"Passiva (Nenhum). Magia deixa eco: fumaça mística revela conjurador; garante Vantagem (+3 dados) para rastrear/atacar.", dx: -85, dy: -55, branchId: "fraudador" },
      { id:"fool_3_s18", label:"Escudo de Farsa", tier:"support", cost: 20, requires:["fool_3_b9"],
        description:"Modificador (+2 PEng). Vincula boneco a aliado até 100m; próxima maldição ou dano de Sanidade dele é transferida para o papel.", dx: 0, dy: -95, branchId: "fraudador" },

      { id:"fool_3_b10", label:"Cirurgia de Celulose", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Padrão (5 PE + 1 PEng). Substitui órgãos/membros por papel; alvo ignora debuffs de ferimento letal por 1h.", dx: 180, dy: 350, branchId: "fraudador" },
      { id:"fool_3_s19", label:"Bomba Biológica", tier:"support", cost: 20, requires:["fool_3_b10"],
        description:"Modificador (Nenhum). Ataque de toque: substitui órgão inimigo por papel; detonar como Ação Livre causa 4d10 Fogo interno.", dx: -85, dy: -55, branchId: "fraudador" },
      { id:"fool_3_s20", label:"Prolongamento da Mentira", tier:"support", cost: 20, requires:["fool_3_b10"],
        description:"Passiva (2 PE diários). Sustenta órgão de papel por semanas, mantendo aliado vivo até cura de alto nível.", dx: 0, dy: -95, branchId: "fraudador" },

      { id:"fool_3_b11", label:"A Ponte das Cinzas", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Padrão (3 PE por alvo). Teleporta objetos e aliados voluntários através do fogo para chama a até 5km.", dx: -100, dy: 380, branchId: "fraudador" },
      { id:"fool_3_s21", label:"Sequestro Ígneo", tier:"support", cost: 20, requires:["fool_3_b11"],
        description:"Ação Padrão (Nenhum). Inimigo perto de chama: disputa Int vs Des; teleporta inimigo para seus pés ou de marionete até 5km.", dx: -85, dy: -55, branchId: "fraudador" },
      { id:"fool_3_s22", label:"Extração de Carga", tier:"support", cost: 20, requires:["fool_3_b11"],
        description:"Modificador (+1 PEng). Chama suga e puxa objeto inanimado (arma, chave, artefato) a até 5km direto para sua mão.", dx: 0, dy: -95, branchId: "fraudador" },

      { id:"fool_3_b12", label:"O Paradoxo do Artilheiro", tier:"base", cost: 30, requires:["fool_3_core"],
        description:"Ação Padrão (5 PE). Dispara canhão de ar (5m diâmetro, 100m alcance): For DT 4 ou 6d10 Impacto + arremessado 10m e Atordoado.", dx: -50, dy: 450, branchId: "fraudador" },
      { id:"fool_3_s23", label:"Foco de Calibragem", tier:"support", cost: 20, requires:["fool_3_b12"],
        description:"Modificador (Nenhum). Comprime força em projétil de alvo único: role Int+Oc; invisível, ignora armadura e causa Sangramento Crítico.", dx: -85, dy: -55, branchId: "fraudador" },
      { id:"fool_3_s24", label:"Onda de Vácuo", tier:"support", cost: 20, requires:["fool_3_b12"],
        description:"Modificador (Nenhum). Cria vácuo 15m raio a 50m: dano de Asfixia contínuo e silencia de forma absoluta por 2 turnos.", dx: 0, dy: -95, branchId: "fraudador" }
    ]
  },
  // ── SEQ 2: O INVOCADOR DE MILAGRES ──────────────────────────────────────────────────
  {
    id: "fool_2", seqNum: 2,
    label: "O Invocador de Milagres",
    focus: "Desejos · Banco de Milagres · Entropia · Ressurreição",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"fool_2_core", label:"A Fundação Angelical", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: A Ressurreição Inevitável: 4 Vidas Extras. Ao morrer, espírito entra no Vazio Histórico e ressurge em 3 dias perdendo memórias/humanidade. Banco de Milagres: Ganha PEng ao realizar Desejos de NPCs; gasta PEng para declarar \"Eu Desejo...\" forçando milagres.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Banqueiro da Esperança
      { id:"fool_2_b1", label:"Colheita de Súplicas", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Padrão/Passiva (3 PE). Ouve desejos da multidão em cidades. Ação ativa: lê desejo mais profundo do alvo para ganhar PEng.", dx: -220, dy: -150, branchId: "esperanca" },
      { id:"fool_2_s1", label:"A Promessa do Tolo", tier:"support", cost: 20, requires:["fool_2_b1"],
        description:"Passiva (Nenhum). Cumprir desejo de NPC cria dívida cósmica: pode cobrar forçando ação dele por 1t (sem Vontade).", dx: -85, dy: -55, branchId: "esperanca" },
      { id:"fool_2_s2", label:"Canalização de Artefatos", tier:"support", cost: 20, requires:["fool_2_b1"],
        description:"Passiva (Nenhum). Usar maldição/poder de Artefato Selado perigoso para realizar desejo alheio gera o dobro de PEng.", dx: 0, dy: -95, branchId: "esperanca" },

      { id:"fool_2_b2", label:"O Desejo Menor", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Padrão (1 a 3 PEng). Queima PEng para replicar qualquer feitiço de Nível Semideus ou inferior de qualquer Caminho do jogo.", dx: -130, dy: -230, branchId: "esperanca" },
      { id:"fool_2_s3", label:"Otimização de Desejo", tier:"support", cost: 20, requires:["fool_2_b2"],
        description:"Modificador (Nenhum). Impõe restrição drástica à magia (ex: barreira dura 5s); reduz custo em 1 PEng (mín 1).", dx: -85, dy: -55, branchId: "esperanca" },
      { id:"fool_2_s4", label:"O Desejo Distorcido", tier:"support", cost: 20, requires:["fool_2_b2"],
        description:"Modificador (+1 PEng). Realiza desejo de inimigo de forma distorcida (ex: inatingível vira pedra/Paralisado; velocidade quebra pernas).", dx: 0, dy: -95, branchId: "esperanca" },

      { id:"fool_2_b3", label:"O Desejo Maior", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Completa (4 a 5 PEng). Milagre em larga escala: reconstrói fortaleza do pó, cura peste ou dissipa Divindade. Causa rebote cósmico.", dx: -10, dy: -225, branchId: "esperanca" },
      { id:"fool_2_s5", label:"Metamorfose Divina", tier:"support", cost: 20, requires:["fool_2_b3"],
        description:"Ação Completa (5 PEng + 10 PE). Transforma-se na Forma Mítica Incompleta de outro Caminho por 1 cena, ganhando atributos.", dx: -85, dy: -55, branchId: "esperanca" },
      { id:"fool_2_s6", label:"Esculpir a Realidade", tier:"support", cost: 20, requires:["fool_2_b3"],
        description:"Ação Padrão (3 PEng). Encolhe ou estica dimensões: corredor de 100m vira 5m, ou sala vira estádio para evitar AoE.", dx: 0, dy: -95, branchId: "esperanca" },

      { id:"fool_2_b4", label:"Desejo de Autopreservação", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Reação (3 PEng, ao morrer). Ressuscita em qualquer local seguro conhecido na mesma região, em vez de perto do cadáver.", dx: 120, dy: -210, branchId: "esperanca" },
      { id:"fool_2_s7", label:"O Legado Fantasma", tier:"support", cost: 20, requires:["fool_2_b4"],
        description:"Passiva (Nenhum). Deixa cadáver temporário sólido (Impressão Histórica) por 24h que executa comandos criando distração.", dx: -85, dy: -55, branchId: "esperanca" },
      { id:"fool_2_s8", label:"O Desejo de Imortalidade", tier:"support", cost: 20, requires:["fool_2_b4"],
        description:"Modificador (+2 PEng). Ressurgimento reconstrói corpo no pico de juventude, anulando velhice ou decrepitude.", dx: 0, dy: -95, branchId: "esperanca" },

      // Ramo 2: O Censor do Destino
      { id:"fool_2_b5", label:"Entropia Seletiva", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Padrão Sustentada (4 PE/turno). Área 15m: rebaixa acertos/falhas críticas (de qualquer um) para sucessos/falhas normais.", dx: 220, dy: -145, branchId: "censor" },
      { id:"fool_2_s9", label:"Probabilidade Favorável", tier:"support", cost: 20, requires:["fool_2_b5"],
        description:"Modificador (+1 PEng). Seus próprios feitiços e ataques continuam podendo atingir nível Crítico, quebrando a regra.", dx: -85, dy: -55, branchId: "censor" },
      { id:"fool_2_s10", label:"Drenar o Futuro", tier:"support", cost: 20, requires:["fool_2_b5"],
        description:"Passiva (Nenhum). Sempre que um crítico inimigo for rebaixado, ele perde 1d4 PE e você ganha +1 PEng.", dx: 0, dy: -95, branchId: "censor" },

      { id:"fool_2_b6", label:"O Veredito Inevitável", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Livre (3 PEng, 1x/turno). Decreta falha automática na próxima ação de alvo até 50m; sem rolagens.", dx: 230, dy: 20, branchId: "censor" },
      { id:"fool_2_s11", label:"Eco do Fracasso", tier:"support", cost: 20, requires:["fool_2_b6"],
        description:"Passiva (Nenhum). Alvo do Veredito perde ação/recursos, fica Atordoado por 1t e Vulnerável (ataques com Vantagem).", dx: -85, dy: -55, branchId: "censor" },
      { id:"fool_2_s12", label:"A Morte da Sorte Alheia", tier:"support", cost: 20, requires:["fool_2_b6"],
        description:"Modificador (+2 PEng). Nega conceito: se anular cura ou teleporte, alvo fica impedido de usá-los por 2 rodadas.", dx: 0, dy: -95, branchId: "censor" },


      { id:"fool_2_b7", label:"Farol do Destino", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Padrão (Fora de combate, 1 PEng). Destino desenha mapa: dá pista inicial exata e mais segura para alcançar objetivo.", dx: 170, dy: 145, branchId: "censor" },
      { id:"fool_2_s13", label:"Projeção de Ameaça", tier:"support", cost: 20, requires:["fool_2_b7"],
        description:"Passiva (Nenhum). Garante flash visual do maior perigo ou traidor que encontrará na jornada do objetivo.", dx: -85, dy: -55, branchId: "censor" },
      { id:"fool_2_s14", label:"O Atalho do Preguiçoso", tier:"support", cost: 20, requires:["fool_2_b7"],
        description:"Modificador (+3 PEng). Teleporta você e 3 aliados direto para o local final do objetivo; pode haver inimigos esperando.", dx: 0, dy: -95, branchId: "censor" },

      // Ramo 3: O Historiador-Deus
      { id:"fool_2_b8", label:"Evocar Eco Histórico", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Completa (6 PE). Sobrepõe cena histórica (20x20m) na realidade por 3t; cria terrain difícil e pântano/lodaçal.", dx: 45, dy: 220, branchId: "historiador" },
      { id:"fool_2_s15", label:"Terreno Assombrado", tier:"support", cost: 20, requires:["fool_2_b8"],
        description:"Modificador (Nenhum). Evoca tragédia: inimigos na área testam Vontade DT 5 ou sofrem 1d4 Dano Psíquico e Amedrontado.", dx: -85, dy: -55, branchId: "historiador" },
      { id:"fool_2_s16", label:"Arquitetura Sólida", tier:"support", cost: 20, requires:["fool_2_b8"],
        description:"Modificador (+2 PEng). Elementos (trincheiras, pontes, paredes) tornam-se 100% materiais servindo de Cobertura Total.", dx: 0, dy: -95, branchId: "historiador" },

      { id:"fool_2_b9", label:"Convocar o Regimento Perdido", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ação Completa (8 PE + 3 PEng). Materializa unidade de 1d6+3 soldados históricos genéricos sob comando telepático.", dx: 110, dy: 300, branchId: "historiador" },
      { id:"fool_2_s17", label:"Legado da Tradição", tier:"support", cost: 20, requires:["fool_2_b9"],
        description:"Passiva (Nenhum). Soldados ganham passiva baseada na facção (Formação de Escudo ou Vantagem em combates navais).", dx: -85, dy: -55, branchId: "historiador" },
      { id:"fool_2_s18", label:"O Exército de Sombras", tier:"support", cost: 20, requires:["fool_2_b9"],
        description:"Modificador (+1 PEng). Soldados atacam das cinzas; ataques ignoram armadura mundana e causam Dano Profano/Necrótico.", dx: 0, dy: -95, branchId: "historiador" },

      { id:"fool_2_b10", label:"O Retorno do Campeão", tier:"base", cost: 30, requires:["fool_2_core"],
        description:"Ritual Rápido 1min (10 PE + 4 PEng). Invoca Projeção autónoma de Anjo, Santo ou Semideus por 5min com ficha completa.", dx: 180, dy: 350, branchId: "historiador" },
      { id:"fool_2_s19", label:"Conexão Pessoal", tier:"support", cost: 20, requires:["fool_2_b10"],
        description:"Passiva (Nenhum). Se o Campeão pertencer à sua facção, ganha Vantagem Absoluta (+3 dados) em rolagens de ataque/defesa.", dx: -85, dy: -55, branchId: "historiador" }
    ]
  },
  // ── SEQ 1: O ATENDENTE DOS MISTÉRIOS ───────────────────────────────────────────────
  {
    id: "fool_1", seqNum: 1,
    label: "O Atendente dos Mistérios",
    focus: "Pontos de Costura · O Enxerto · Isolamento de Domínio",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"fool_1_core", label:"A Autoridade Cósmica", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: Imunidade à Onisciência. Ressurreição Perfeita. Mecânica Única: Pontos de Costura (SP) gerados por paradoxos (limite Int+Manip); gasta SP para enxertar realidade.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Tecelão do Paradoxo
      { id:"fool_1_b1", label:"Costurar Localização", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão (1 SP + 4 PE). Conecta dois pontos em 5km; marionetes agem como a 5m de você para comando e Intercâmbio.", dx: -220, dy: -150, branchId: "tecelao" },
      { id:"fool_1_s1", label:"Loop Temporal de Espaço", tier:"support", cost: 35, requires:["fool_1_b1"],
        description:"Modificador (Nenhum). Costura entrada e saída de corredor; inimigos ficam presos em Loop Infinito.", dx: -85, dy: -55, branchId: "tecelao" },
      { id:"fool_1_s2", label:"Intersecção de Perigos", tier:"support", cost: 35, requires:["fool_1_b1"],
        description:"Modificador (+1 SP). Costura local do inimigo a perigo ativo (fornalha, vulcão) por 1 segundo.", dx: 0, dy: -95, branchId: "tecelao" },

      { id:"fool_1_b2", label:"Costurar Conceitos", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão (2 SP + 5 PE). Conecta conceitos abstratos (ex: você e parede = solidez; bala e invisibilidade = intangível).", dx: -130, dy: -230, branchId: "tecelao" },
      { id:"fool_1_s3", label:"A Preguiça da Cura", tier:"support", cost: 35, requires:["fool_1_b2"],
        description:"Modificador (Nenhum). Costura cura à entropia: curas causam 1d10 Necrótico ou -1 atributo físico.", dx: -85, dy: -55, branchId: "tecelao" },
      { id:"fool_1_s4", label:"Compartilhar o Fardo", tier:"support", cost: 35, requires:["fool_1_b2"],
        description:"Reação (Nenhum). Transfere maldição ou degradação de Sanidade de você para marionete distante.", dx: 0, dy: -95, branchId: "tecelao" },

      { id:"fool_1_b3", label:"Reconstituição Póstuma", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão (1 a 5 SP). Costura presente ao passado; recria Semideus de cinzas/cadáver como marionete com memórias e fichas.", dx: -10, dy: -225, branchId: "tecelao" },
      { id:"fool_1_s5", label:"Infeccionar a Memória", tier:"support", cost: 35, requires:["fool_1_b3"],
        description:"Modificador (Nenhum). Alvo ingerindo matéria com fios testam Vontade DT 5 ou entram em Lentidão Bizarra.", dx: -85, dy: -55, branchId: "tecelao" },

      // Ramo 2: O Reino da Farsa
      { id:"fool_1_b4", label:"Evocar Reino dos Mistérios", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Livre 1x/cena (6 PE). Aura 10m: isolamento absoluto de som/magias e impede teleporte/saída de alvos.", dx: 120, dy: -210, branchId: "reino" },
      { id:"fool_1_s6", label:"A Prisão Elástica", tier:"support", cost: 35, requires:["fool_1_b4"],
        description:"Reação (2 SP). Costura chão: alvo gasta movimento sem sair do lugar (correndo em esteira).", dx: -85, dy: -55, branchId: "reino" },
      { id:"fool_1_s7", label:"Lei da Hospitalidade Quebrada", tier:"support", cost: 35, requires:["fool_1_b4"],
        description:"Passiva Automática (Nenhum). Inimigo que forçar entrada no Reino sofre 3d10 Espiritual e Desvantagem.", dx: 0, dy: -95, branchId: "reino" },

      { id:"fool_1_b5", label:"Ancoragem de Âncoras", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão (1 SP + 4 PE). Costura âncora à alma de aliado por 1h; ele resiste a loucura usando seus dados.", dx: 220, dy: -145, branchId: "reino" },
      { id:"fool_1_s8", label:"Falso Profeta", tier:"support", cost: 35, requires:["fool_1_b5"],
        description:"Modificador (+1 PEng). Alvo crê em bênção mas é parasita: atacar você falha e causa Dano Sagrado reverso nele.", dx: -85, dy: -55, branchId: "reino" },

      { id:"fool_1_b6", label:"Cegueira Divina", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão Sustentada (5 PE + 1 SP/turno). Seleciona conceito/lei na bolha; deixa de existir para onisciência externa.", dx: 230, dy: 20, branchId: "reino" },
      { id:"fool_1_s9", label:"Armadilha de Memória", tier:"support", cost: 35, requires:["fool_1_b6"],
        description:"Passiva (Nenhum). Inimigo derrotado/fugitivo do Reino esquece totalmente eventos e segredos de lá de dentro.", dx: -85, dy: -55, branchId: "reino" },
      { id:"fool_1_s10", label:"Prisão Conceitual", tier:"support", cost: 35, requires:["fool_1_b6"],
        description:"Modificador (Nenhum). Corta conexão do inimigo com seu Deus: perde buffs, milagres e bênçãos por toda a cena.", dx: 0, dy: -95, branchId: "reino" },

      // Ramo 3: A Vontade do Encenador
      { id:"fool_1_b7", label:"Manipular a Ressurreição", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Reação/Ação Padrão (1 SP + 4 PE). Cancela morte instantânea de aliado ou anula ressurreição/vida extra de inimigo.", dx: 170, dy: 145, branchId: "vontade" },
      { id:"fool_1_s11", label:"Transferência de Fatalidade", tier:"support", cost: 35, requires:["fool_1_b7"],
        description:"Modificador (+1 PEng). Transfere letalidade de aliado diretamente para sua marionete mais próxima.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"fool_1_s12", label:"Troca de Status", tier:"support", cost: 35, requires:["fool_1_b7"],
        description:"Reação (+2 PE). Rouba buff de alto nível ativado por inimigo perto de você por 2 turnos.", dx: 0, dy: -95, branchId: "vontade" },

      { id:"fool_1_b8", label:"Invocador de Milagres Menores", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Ação Padrão (3 SP). Realiza milagre sem falha técnica (curar tudo, portal estável, restaurar item por 1h).", dx: 45, dy: 220, branchId: "vontade" },
      { id:"fool_1_s13", label:"A Distorção Silenciosa", tier:"support", cost: 35, requires:["fool_1_b8"],
        description:"Passiva (Nenhum). Milagres ocorrem sem som/luz/energia; impossível deduzir autoria sem linha de visão.", dx: -85, dy: -55, branchId: "vontade" },
      { id:"fool_1_s14", label:"Quebrar a Profecia", tier:"support", cost: 35, requires:["fool_1_b8"],
        description:"Modificador (+2 SP). Futuro previsto por místico vira impossibilidade física; adivinhações mostram estática.", dx: 0, dy: -95, branchId: "vontade" },

      { id:"fool_1_b9", label:"O Fantasma Histórico Autônomo", tier:"base", cost: 50, requires:["fool_1_core"],
        description:"Passiva (Nenhum). Primeira Projeção do dia retém memórias/personalidade e luta de forma autônoma (Iniciativa própria).", dx: 110, dy: 300, branchId: "vontade" }
    ]
  }
];

// ── KEYSTONES O TOLO ────────────────────
export const foolKeystones: Keystone[] = [
  // SEQ 9
  { id: "fool_key1", label: "O Olho da Verdade", cost: 20,
    requires: ["fool_9_b2", "fool_9_s5"],
    description: "Tarô revela visão hiper-realista da Âncora Emocional ou maior medo subconsciente do alvo; informação íntima para manipulação absoluta." },
  { id: "fool_key2", label: "A Realidade Reescrevida", cost: 20,
    requires: ["fool_9_s7", "fool_9_core"],
    description: "Uma vez por sessão, se for reduzido a 0 PV, gasta 3 PEng para anular o dano e se mover retroativamente 10m (apagando erro tático)." },
  { id: "fool_key3", label: "O Cálculo Perfeito", cost: 20,
    requires: ["fool_9_b5", "fool_9_s5"],
    description: "Após Leitura de Aura, gasta 2 PE para descobrir mecanicamente o Atributo mais alto e mais baixo do chefe inimigo." },

  // SEQ 8
  { id: "fool_key4", label: "Na Verdade, Eu Nunca Caí", cost: 20,
    requires: ["fool_8_b3", "fool_9_core"],
    description: "Interrompe Mestre em falhas críticas físicas/armadilhas. Gasta 2 PEng para converter desastre em Sucesso Menor cômico (Inimigos ficam Confusos)." },
  { id: "fool_key5", label: "A Carta Premonitória", cost: 20,
    requires: ["fool_8_b5", "fool_8_b1"],
    description: "Uma vez por combate, gasta 4 PE para interromper ação devastadora anunciada. Lança carta no pulso/olho de 1s atrás, cancelando a magia." },
  { id: "fool_key6", label: "O Espelho do Horror Cognitivo", cost: 20,
    requires: ["fool_8_core", "fool_9_b3"],
    description: "Canaliza a loucura do Tolo contra quem tenta ler sua mente. Invasor sofre 2d10 Psíquico e fica Amedrontado ao ver o abismo sem rosto." },

  // SEQ 7 Superiores
  { id: "fool_key7", label: "O Gran Finale", cost: 20,
    requires: ["fool_7_b5", "fool_7_b6", "fool_7_b1"],
    description: "Ação Completa (6 PE). Dispara Canhão de Vácuo Ígneo (4d10 Fogo/Impacto em linha 20m). Inimigos arremessados 5m e ficam Em Chamas." },
  { id: "fool_key8", label: "A Mágica da Caixa Fechada", cost: 20,
    requires: ["fool_7_b3", "fool_7_b4"],
    description: "Salto Flamejante contorna bloqueios cósmicos/antiteleporte de nível Semideus ou inferior; viaja através de faíscas minúsculas." },
  { id: "fool_key9", label: "O Bode Expiatório de Celulose", cost: 20,
    requires: ["fool_7_b1", "fool_7_b8"],
    description: "Substituto agora deixa cadáver ilusório sangrento. Próximo ataque em retaliação é Surpresa Perfeita (+3 Dados e Acerto Automático)." },
  { id: "fool_key10", label: "A Dança da Mira Fantasma", cost: 20,
    requires: ["fool_7_b8", "fool_7_b3", "fool_8_core"],
    description: "Salto Flamejante deixa Ilusão Perfeita no local de origem. Ataques inimigos desperdiçados na cópia; você ataca de ponto cego (Vantagem +3)." },
  { id: "fool_key11", label: "O Labirinto de Carta e Espelho", cost: 20,
    requires: ["fool_7_b7", "fool_7_b2"],
    description: "Arma de Papel vira Para-Raios. Reação Livre transfere 100% de Dano Letal de você/aliado para o objeto, que se estilhaça anulando o ataque." },
  { id: "fool_key12", label: "O Cirurgião do Engano", cost: 20,
    requires: ["fool_7_b2", "fool_7_b7"],
    description: "Transfere dano fatal/decapitação de aliado para seu próprio braço. Cria órgão/membro substituto de papel no aliado, mantendo-o na luta." },
  { id: "fool_key13", label: "O Ventríloquo Assassino", cost: 20,
    requires: ["fool_7_b5", "fool_7_b8"],
    description: "Bala de Ar redirecionada acusticamente para as costas do inimigo. Atire conversando cara a cara; vantagem total e culpa recai em inocentes." },
  { id: "fool_key14", label: "A Armadilha da Maldição Recusada", cost: 20,
    requires: ["fool_7_b1", "fool_7_b2"],
    description: "Substituto devora elo simpático da maldição. Inimigo perde conexão mística (sangue/fio de cabelo) permanentemente ao falhar na magia." },

  // SEQ 6 - Novas
  { id: "fool_key15", label: "A SÍNDROME DE CAPGRAS", cost: 20,
    requires: ["fool_6_b2", "fool_9_b2"],
    description: "Ritual (3 PEng + 5 PE). Assume rosto da Âncora Emocional do alvo. Ataque à queima-roupa: dano de arma + 3d10 Dano Psíquico puro + Amedrontado." },
  { id: "fool_key16", label: "O HOMEM DE LUGAR NENHUM", cost: 20,
    requires: ["fool_6_b3", "fool_9_s6"],
    description: "Ação Bônus (4 PE + 1 PEng). Apaga identidade no Mundo Espiritual por 1 cena. Adivinhação/rastreio/maldições falham 100%. Custo: 1d6 Dano Psíquico e esquece nome de Âncora." },
  { id: "fool_key17", label: "A DANÇA MACABRA", cost: 20,
    requires: ["fool_6_b5", "fool_8_s7"],
    description: "Ação Completa (6 PE + 2 PEng, 1x/sessão). Move-se 15m mudando rosto/roupa. Ataca disfarçado; alvos falham em Int DT 4 e se atacam." },

  // SEQ 5 - Novas
  { id: "fool_key18", label: "A FARSA DA MORTE FINAL", cost: 40,
    requires: ["fool_5_core", "fool_6_b2"],
    description: "Reação (1 PEng). Ao abater alvo com ressurreição/vidas extras, congela alma no corpo impedindo renascimento." },
  { id: "fool_key19", label: "O TEATRO DO VAZIO HISTÓRICO", cost: 40,
    requires: ["fool_5_b8", "fool_8_b5"],
    description: "Ação Completa (8 PE + 3 PEng, 1x/combate). Dança do Palco: por 3 rodadas, você e 3 marionetes ganham 3 Ações Padrão compartilhadas por turno." },
  { id: "fool_key20", label: "A MARIONETE ONISCIENTE", cost: 40,
    requires: ["fool_5_b5", "fool_9_b2"],
    description: "Passiva (Nenhum). Ao possuir marionete, pode usar habilidades de adivinhação (Pêndulo, Tarô) a partir da localização remota dela." },
  { id: "fool_key21", label: "O GRANDE ESCAPE DE HOUDINI", cost: 40,
    requires: ["fool_5_s11", "fool_7_b1"],
    description: "Modificador (Nenhum). Troca de Palco pode visar tanto marionetes quanto Substitutos de Origami para teleporte defensivo." },

  // SEQ 4 - Novas
  { id: "fool_key22", label: "O HOSPITAL PSIQUIÁTRICO INVISÍVEL", cost: 40,
    requires: ["fool_4_b5", "fool_4_b8"],
    description: "Passiva (Nenhum). Esconde 5 vermes sob Ilusão Global. Inimigos na área sofrem penalidades de Bizarria duplicadas sem ver a origem." },
  { id: "fool_key23", label: "A TEIA DO TOLO", cost: 40,
    requires: ["fool_4_b2", "fool_5_b1"],
    description: "Ação Completa (Nenhum). Triangula 3 marionetes ao redor do alvo: tempo de conversão para Marionete cai para 1 único turno." },
  { id: "fool_key24", label: "O ARMIGEIRO DE DEUSES", cost: 40,
    requires: ["fool_4_b4", "fool_4_b3"],
    description: "Ação Padrão (Nenhum). Forja Balas de Semideus, entrega para 3 marionetes e ordena disparo simultâneo (Morte, Sol, Tempestade)." },
  { id: "fool_key25", label: "O PALCO DESCARTÁVEL", cost: 40,
    requires: ["fool_4_b2", "fool_4_b8"],
    description: "Passiva (Nenhum). Ilusão oculta dezenas de marionetes como guardas reais. Revelação ou ataque à marionete causa 2d8 Psíquico e Atordoado 1t." },
  { id: "fool_key26", label: "A ÚLTIMA PIADA", cost: 40,
    requires: ["fool_6_b5", "fool_4_b3"],
    description: "Reação (5 PEng, 1x/campanha). Ao sofrer morte definitiva, sacrifica sua marionete mais forte até 1km; transfere alma e corpo para o local dela. Causa -2 Sanidade Permanente." },

  // SEQ 3 - Novas
  { id: "fool_key27", label: "O TEATRO DA HISTÓRIA", cost: 40,
    requires: ["fool_3_b3", "fool_5_core"],
    description: "Ação Completa (10 PE + 3 PEng, 1x/sessão). Invoca 3 lendas do passado que viram marionetes temporárias por 3 turnos sob seu controle tático total." },
  { id: "fool_key28", label: "A IMORTALIDADE DO EDITOR", cost: 40,
    requires: ["fool_3_b4", "fool_7_b1", "fool_7_b8"],
    description: "Modificador (+2 PEng). Ao jogar para o Vazio, deixa clone de papel tátil lutando em seu lugar; inimigos atacam o clone e você fica imune no passado." },
  { id: "fool_key29", label: "O LADRÃO DE MILAGRES", cost: 40,
    requires: ["fool_3_b1", "fool_8_b5"],
    description: "Reação (6 PE + 2 PEng, 1x/combate). Magia Semideus ou cura/escudo a até 100m: disputa Int+Oc; falha automática do inimigo. Próximo turno dispara o feitiço como Ação Livre." },
  { id: "fool_key30", label: "A REDE ONIPRESENTE", cost: 40,
    requires: ["fool_3_b12", "fool_5_b5"],
    description: "Ação Completa (5 PE + 1 PEng). Controla marionete a até 5km de distância e dispara o Paradoxo do Artilheiro ou conversão a partir dela." },
  { id: "fool_key31", label: "O PACIENTE IMORTAL", cost: 40,
    requires: ["fool_3_b10", "fool_7_b4", "fool_6_core"],
    description: "Downtime (1 Sanidade + 5 PEng). Substitui coração, pulmão e coluna por origamis com Vermes; imune a veneno, asfixia e falha de órgão." },
  { id: "fool_key32", label: "A QUIMERA DO TOLO", cost: 40,
    requires: ["fool_3_b7", "fool_6_b1", "fool_4_b10"],
    description: "Ação Padrão (6 PE + 2 PEng). Funde-se com 3 marionetes/animais: soma PVs, ganha braços extras e 1 passiva de cada corpo. Se morrer, explode em corvos/ratos." },

  // SEQ 2 - Novas
  { id: "fool_key33", label: "A CÓPIA FÍSICA PERFEITA", cost: 40,
    requires: ["fool_3_b2", "fool_7_b7"],
    description: "Modificador (+3 PEng). Ao invocar objeto histórico, ele se torna real e permanente. Chance diária de um sumir." },
  { id: "fool_key34", label: "EU SOU A LEGIÃO", cost: 40,
    requires: ["fool_2_b9", "fool_7_b1"],
    description: "Ação Completa (15 PE + 3 PEng, 1x/dia). Invoca 1d4+1 clones históricos de si mesmo com metade do PV." },
  { id: "fool_key35", label: "O ECO INFINITO", cost: 40,
    requires: ["fool_3_b1", "fool_6_b6"],
    description: "Ação Livre (Nenhum). Reseta PE para o valor de 5s atrás sem custo. Reduz permanentemente a Sanidade Máxima em 2." },
  { id: "fool_key36", label: "E SE...?", cost: 40,
    requires: ["fool_2_b7", "fool_8_b5", "fool_3_b1"],
    description: "Ação Principal (6 PEng, 1x/sessão). Apaga a linha temporal atual e reseta a cena para o instante antes do desastre com memórias retidas." },
  { id: "fool_key37", label: "O PALCO DA TRAGÉDIA", cost: 40,
    requires: ["fool_2_b8", "fool_5_b5", "fool_3_b2"],
    description: "Ação Completa (Nenhum). Evoca cena da morte de chefe e a lenda que o matou: ataque da lenda ganha Vantagem e Crítico Automático inevitável." },
  { id: "fool_key38", label: "IMUNIDADE A DEUSES E ACIDENTES", cost: 40,
    requires: ["fool_2_b6", "fool_9_b4", "fool_6_b3"],
    description: "Passiva (Nenhum). Imunidade a manipulação de Sorte, Milagres ou Profecias de outras Vias, e a falhas críticas por acaso." },
  { id: "fool_key39", label: "O LADRÃO DE MILAGRES DIVINO", cost: 40,
    requires: ["fool_2_b2", "fool_8_b5"],
    description: "Reação (6 PE + 2 PEng, 1x/combate). Quando inimigo a 100m conjurar magia Semideus ou Buff de cura/escudo: disputa Int+Oc; falha automática da magia. Próximo turno dispara o feitiço como Ação Livre." },

  // SEQ 1
  { id: "fool_key40", label: "A RODA DO ABSURDO", cost: 65,
    requires: ["fool_1_b1", "fool_7_b8"],
    description: "Ação Completa (10 PE + 3 SP). Conecta todos os pontos em 30m; caminhos e ataques ficam caóticos. Inimigos rolam 1d6 no turno: 1-3 são teleportados para local inútil aleatório, perdendo a ação." },
  { id: "fool_key41", label: "O ESPELHO DO OUTRO LADO", cost: 65,
    requires: ["fool_1_core", "fool_3_b1"],
    description: "Enquanto Corpo Espiritual e Físico estiverem separados, você existe em incerteza quântica. Atacar o físico causa 2d10 retaliação psíquica; atacar a alma causa Canhão de Ar de 2d10." },
  { id: "fool_key42", label: "A LEGIÃO DO EU", cost: 40,
    requires: ["fool_3_b1", "fool_5_core"],
    description: "Ação Completa (10 SP, 1x/arco). Invoca avatares do passado das Seq 8 (Palhaço), Seq 7 (Mágico) e Seq 5 (Marionetista) que lutam juntos na sua Iniciativa por 5 minutos." },
  { id: "fool_key43", label: "O ROUBO DE CONVERGÊNCIA", cost: 65,
    requires: ["fool_3_b2", "fool_1_b7"],
    description: "Reação Imediata (5 SP). Quando Anjo inimigo morre, sela sua característica divina em objeto comum invocado no momento. Divindades daquele grupo sentem que você carrega o coração deles." },
  { id: "fool_key44", label: "O IMPERADOR GRÁVIDO", cost: 65,
    requires: ["fool_3_b1", "fool_1_b2"],
    description: "Ação Completa (8 PE + 3 SP). Invoca gota de Sangue Divino/Mãe e costura à bala. Alvo atingido fica grávido misticamente (-2 dados físicos e expele criatura em 1d4 rodadas drenando metade dos PVs)." },
  { id: "fool_key45", label: "O VEREDITO DO TOLO", cost: 65,
    requires: ["fool_1_core"],
    description: "Forma Mítica vira estado passivo: controle de densidade à vontade sem gastar ações. Imunidade a morte (só morre se todos os vermes forem destruídos). Uma vez por campanha, dissolve forma: alvos tocados por vermes trocam permanentemente de Caminho Beyonder entre si." }
];

export const FOOL_PATH: Path = {
  id: "fool",
  label: "O Tolo",
  god: "O Senhor dos Mistérios",
  color: "#c8a96e", // Ouro envelhecido
  dimColor: "#5a4820",
  description: "A magia do Mistério, da Fraude e da História. Um Tolo não quebra as regras; ele as reescreve sem que ninguém perceba.",
  sequences: foolSequences,
  keystones: foolKeystones,
};
