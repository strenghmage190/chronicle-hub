import type { Path, Sequence, SkillNode } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const maeData: PathwayData = {
    category: "Goddess of Origin",
    pathway: "CAMINHO DA MÃE",
    keyAttributes: "Inteligência e Vigor",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 2,
    sanidade: 8,
    description: "A vida é uma tapeçaria de dor e prazer, e eu sou a agulha que costura a existência. Através da carne, do sangue e da terra, eu manifesto o milagre da criação e o horror da mutação.",
    domain: {
        description: "O ciclo infinito de crescimento e apodrecimento. A vida como uma força de expansão contínua e a morte como fertilizante.",
        particulas: [
            { name: "Zoe", translation: "Vida", type: "Característica", conceito: "Essência da vitalidade biológica.", exemplo: "Al Ora Zoe (Acelerar Vegetação)." },
            { name: "Nosos", translation: "Peste", type: "Função", conceito: "O poder da doença e da decomposição.", exemplo: "Im Ivi Nosos (Atacar com Peste)." }
        ]
    },
    mecanicaUnica: {
        titulo: "ESSÊNCIA VITAL",
        recurso: {
            nome: "Essência",
            descricao: "Máximo: Vigor + Presença. Representa o excedente bioenergético que você pode manipular.",
            calculoMaximo: "Vigor + Presença"
        },
        habilidades: [
            {
                titulo: "A Semeadura (Como Acumular)",
                items: [
                    { nome: "Curar Aliado", desc: "Sempre que curar um aliado em combate, ganha 1 Essência (máximo 1x por turno)." },
                    { nome: "Simbiose Arbórea", desc: "Se estiver em terreno natural ou selva, ganha 1 Essência no início de cada turno." },
                    { nome: "Colher do Inimigo", desc: "Ação de Toque. Ganha 1d3 Essência ao drenar vitalidade superficial do alvo." }
                ]
            },
            {
                titulo: "A Floração (Gasto)",
                items: [
                    { nome: "Ciclo Acelerado (Bônus)", custo: "2 Essência", desc: "Reduz o tempo de conjuração de uma habilidade de Sequência 7 ou inferior para Ação Bônus." },
                    { nome: "Metabolismo Místico (Livre)", custo: "1 Essência", desc: "Cura 1d4 PV de um aliado ou remove uma condição física negativa (ex: Sangramento)." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Plantador", bonus: "Dedo Verde. Sente a saúde biológica de qualquer ser vivo e plantas ao toque. Detecta venenos/doenças mundanas instantaneamente.", burden: "Sede de Seiva. Precisa consumir 5x mais água que um humano normal; climas secos impõem -1 em testes Físicos." },
        { seq: "8", nome: "Médico", bonus: "Toque Analgésico. Suas mãos emitem calor que anula penalidades de dor em aliados. Pode realizar cirurgias emergenciais sem ferramentas.", burden: "Hipersensibilidade à Dor. Sofre +1 dano de qualquer fonte física. Gritos de dor de outros causam náusea e -1 em testes Mentais." },
        { seq: "7", nome: "Colhedor", bonus: "Foice da Vida. Seus golpes contra seres vivos ignoram 2 pontos de RD. Inimigos derrotados por você se tornam adubo (gera 2 Essência).", burden: "Ciclo de Decomposição. Alimento/água mundano apodrece em 1 hora em sua posse. Metal oxida e roupas desfiam se não forem purificadas diariamente." },
        { seq: "6", nome: "Biólogo Místico", bonus: "Mutação Catalisada. Pode gastar 3 Essência para dar uma característica animal temporária a um aliado (ex: guelras, garras, visão noturna).", burden: "Instabilidade Celular. Sua aparência muda levemente a cada dia (cor de olhos, cabelo, altura). Impossível manter disfarces longos." },
        { seq: "5", nome: "Druida do Sangue", bonus: "Comunhão com a Fauna. Animais mundanos (Seq 5-) não te atacam. Pode ver através dos olhos de um animal por 10 min gastando 2 PE.", burden: "Feralidade Latente. Em combate, deve passar em Vontade DT 3 ou entrar em frenesi; ataca o inimigo mais próximo sem recuar." },
        { seq: "4", nome: "Shaman da Terra", bonus: "Avatar da Natureza. Imunidade a Venenos e Doenças místicas (Seq 4-). Dano de terra/planta causado por você é aumentado em +2.", burden: "Enraizamento Espiritual. Ficar longe de solo natural (concreto, metal) por 12h causa fraqueza física e perda de 1d4 PV por hora." },
        { seq: "3", nome: "Invocador da Vida", bonus: "Gênesis Acelerado. Principal: Cria um constructo vegetal (Seq 4) que luta ao seu lado por uma cena. Custa 5 Essência.", burden: "Exaustão Vital. Após criar vida, sofre -1 em todos os Atributos Físicos até o próximo Descanso Longo." },
        { seq: "2", nome: "Progenitor", bonus: "Herança de Sangue. Quando você morre, renasce de um broto plantado anteriormente em 24h. Mantém memórias e Sequência.", burden: "Fragmentação do Eu. A cada renascimento, perde um traço de personalidade humana. Torna-se gradualmente indiferente ao sofrimento humano." },
        { seq: "1", nome: "Deusa da Natureza", bonus: "Mãe de Tudo. Aura (50m): Transforma o ambiente em um paraíso biológico. Aliados ganham Regeneração 3 PV/turno.", burden: "O Peso da Criação. Sente a dor de cada planta e animal morrendo em 1km. Exige isolamento meditativo para não enlouquecer." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
    mythicalForm: {
      incomplete: {
        tempHpBonus: 30,
        attributeBoosts: { vigor: 2, inteligência: 1 },
        abilities: [
          { name: "Abraço da Mãe", desc: "+4 dados contra venenos/pragas e 3 dados extras de absorção." }
        ]
      },
      complete: {
        tempHpBonus: 60,
        attributeBoosts: { vigor: 4, inteligência: 2 },
        abilities: [
          { name: "Praga das Sete Chagas", desc: "Gaste 8 PE para criar nuvem de esporos que ignora armadura." }
        ]
      }
    }
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 9: O PLANTADOR
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-mae",
  seqNum: 9,
  label: "O Plantador",
  focus: "Controle e Essência",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "m_core_9", label: "Plantador", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Dedo Verde. Sente a saúde biológica de qualquer ser vivo e plantas ao toque. Detecta venenos/doenças mundanas instantaneamente. Fardo: Sede de Seiva. Precisa consumir 5x mais água que um humano normal; climas secos impõem -1 em testes Físicos.", dx: 0, dy: 0 },
// RAMO 1: O Jardineiro de Batalha (NW)
    { id: "m9-p1-1", label: "Semeadura Explosiva", tier: "base", cost: 15, requires: ["m_core_9"], description: "Arremessa semente (15m): 2d6 dano contusão. Custo: 1 Essência.", dx: -220, dy: -150 },
    { id: "m9-p1-1a", label: "Semente de Estilhaço", tier: "support", cost: 10, requires: ["m9-p1-1"], description: "Raio 3m: Farpas aplicam Sangramento (Reflexos Dif 2).", dx: -85, dy: -55 },
    { id: "m9-p1-1b", label: "Semente Parasita", tier: "support", cost: 10, requires: ["m9-p1-1"], description: "Se acertar, raízes drenam movimento (-2 Deslocamento).", dx: 0, dy: -95 },
    { id: "m9-p1-2", label: "Videiras Construtivas", tier: "base", cost: 15, requires: ["m_core_9"], description: "Cria barreira 3x3m (Cobertura Total). Custo: 2 Essência.", dx: -130, dy: -230 },
    { id: "m9-p1-2a", label: "Floresta Viva", tier: "support", cost: 10, requires: ["m9-p1-2"], description: "Inimigos na área testam Destreza ou ficam Imobilizados.", dx: -85, dy: -55 },
    { id: "m9-p1-2b", label: "Seiva Fortalecedora", tier: "support", cost: 10, requires: ["m9-p1-2"], description: "Dá +3 RD para aliado por 3 turnos.", dx: 0, dy: -95 },

    // RAMO 2: O Manipulador de Essência (N)
    { id: "m9-p2-1", label: "Absorção Acelerada", tier: "base", cost: 15, requires: ["m_core_9"], description: "Extrai Essência Vital de fontes orgânicas (Vantagem Ocultismo).", dx: -10, dy: -225 },
    { id: "m9-p2-1a", label: "Drenagem Parasitária", tier: "support", cost: 10, requires: ["m9-p2-1"], description: "Ataque corpo a corpo: 1d6 Letal (ignora RD) e ganha 1 Essência.", dx: -85, dy: -55 },
    { id: "m9-p2-1b", label: "Reserva de Estocagem", tier: "support", cost: 10, requires: ["m9-p2-1"], description: "Limite Máximo de Essência Vital aumenta em +2 permanentemente.", dx: 0, dy: -95 },
    { id: "m9-p2-2", label: "Transfusão Botânica", tier: "base", cost: 15, requires: ["m_core_9"], description: "Cura 1d8 + Vigor PV. Custo: 2 Essência.", dx: 120, dy: -210 },
    { id: "m9-p2-2a", label: "Seiva Purificadora", tier: "support", cost: 10, requires: ["m9-p2-2"], description: "Remove Envenenamento e Doenças não-mágicas no alvo.", dx: -85, dy: -55 },
    { id: "m9-p2-2b", label: "Surto de Adrenalina", tier: "support", cost: 10, requires: ["m9-p2-2"], description: "Alvo ganha Ação de Movimento extra e ignora Exaustão.", dx: 0, dy: -95 },

    // RAMO 3: O Observador da Terra (NE)
    { id: "m9-p3-1", label: "Previsão Climática", tier: "base", cost: 15, requires: ["m_core_9"], description: "Previsão técnica de 24h sem erros. Previne desastres.", dx: 220, dy: -145 },
    { id: "m9-p3-1a", label: "Comunhão Herbácea", tier: "support", cost: 10, requires: ["m9-p3-1"], description: "Tocar planta antiga: Sabe o que passou ali nas últimas 48h.", dx: -85, dy: -55 },
    { id: "m9-p3-1b", label: "Adaptabilidade", tier: "support", cost: 10, requires: ["m9-p3-1"], description: "+2 dados contra armadilhas naturais e climas extremos.", dx: 0, dy: -95 },
    { id: "m9-p3-2", label: "Colheita Alquímica", tier: "base", cost: 15, requires: ["m_core_9"], description: "Cria Cataplasmas Rústicos (1d4 PV ou veneno leve). Custo: 1 Essência.", dx: 230, dy: 20 },
    { id: "m9-p3-2a", label: "Cataplasma Estabilizador", tier: "support", cost: 10, requires: ["m9-p3-2"], description: "Estabiliza alvo com 0 PV automaticamente.", dx: -85, dy: -55 },
    { id: "m9-p3-2b", label: "Pólvora Fúngica", tier: "support", cost: 10, requires: ["m9-p3-2"], description: "Transforma cataplasma em granada 1d6 fogo (1m).", dx: 0, dy: -95 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 8: O DOUTOR
// ════════════════════════════════════════════════════════════════════════════

const SEQ8: Sequence = {
  id: "s8-mae",
  seqNum: 8,
  label: "O Doutor",
  focus: "Cirurgia e Vitalidade",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "m_core_8", label: "Médico", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Toque Analgésico. Suas mãos emitem calor que anula penalidades de dor em aliados. Pode realizar cirurgias emergenciais sem ferramentas. Fardo: Hipersensibilidade à Dor. Sofre +1 dano de qualquer fonte física. Gritos de dor de outros causam náusea e -1 em testes Mentais.", dx: 0, dy: 0 },
// RAMO 1: Cirurgião do Campo (NW)
    { id: "m8-p1-1", label: "Toque de Trauma", tier: "base", cost: 15, requires: ["m_core_8"], description: "Cura 1d10 + Vigor PV. Custo: 2 Essência.", dx: -220, dy: -150 },
    { id: "m8-p1-1a", label: "Sutura Rápida", tier: "support", cost: 10, requires: ["m8-p1-1"], description: "Permite usar Toque de Trauma como Ação Bônus.", dx: -85, dy: -55 },
    { id: "m8-p1-1b", label: "Estancar Sangramento", tier: "support", cost: 10, requires: ["m8-p1-1"], description: "Remove Sangrando/Envenenado mundano instantaneamente.", dx: 0, dy: -95 },
    { id: "m8-p1-2", label: "Cirurgia Invasiva", tier: "base", cost: 15, requires: ["m_core_8"], description: "Cura 3d8 + Vigor e remove Ossos Quebrados. Custo: 4 Essência.", dx: -130, dy: -230 },
    { id: "m8-p1-2a", label: "Transplante Forçado", tier: "support", cost: 10, requires: ["m8-p1-2"], description: "Reconecta membros perdidos se feito em até 1 hora.", dx: -85, dy: -55 },
    { id: "m8-p1-2b", label: "Anestesia Biológica", tier: "support", cost: 10, requires: ["m8-p1-2"], description: "Ignora dor e dá RD 2 por 3 turnos após cirurgia.", dx: 0, dy: -95 },

    // RAMO 2: O Suturador de Almas (N)
    { id: "m8-p2-1", label: "Sutura da Alma", tier: "base", cost: 15, requires: ["m_core_8"], description: "Cura 1d4 Sanidade ou remove Maldições. Custo: 4 PE + 2 Essência.", dx: -10, dy: -225 },
    { id: "m8-p2-1a", label: "Amputação Emocional", tier: "support", cost: 10, requires: ["m8-p2-1"], description: "Remove emoção ou desejo específico da alma do alvo.", dx: -85, dy: -55 },
    { id: "m8-p2-1b", label: "Remendo Espiritual", tier: "support", cost: 10, requires: ["m8-p2-1"], description: "Recupera 1d6 PE por cada nível de maldição removido.", dx: 0, dy: -95 },
    { id: "m8-p2-2", label: "Bisturi Astral", tier: "base", cost: 15, requires: ["m_core_8"], description: "Ataque mental: 2d8 Dano de Sanidade (ignora RD). Custo: 3 PE.", dx: 120, dy: -210 },
    { id: "m8-p2-2a", label: "Fio Desfiado", tier: "support", cost: 10, requires: ["m8-p2-2"], description: "Alvo perde 1 PE por turno por 3 turnos (vazamento).", dx: -85, dy: -55 },
    { id: "m8-p2-2b", label: "Lobotomia Tática", tier: "support", cost: 10, requires: ["m8-p2-2"], description: "Sucesso Crítico bloqueia habilidade Beyonder mais forte do alvo.", dx: 0, dy: -95 },

    // RAMO 3: O Doador de Vida (NE)
    { id: "m8-p3-1", label: "Injeção de Vitalidade", tier: "base", cost: 15, requires: ["m_core_8"], description: "Remove Exausto/Lento e dá +2 dados Físicos. Custo: 2 Essência.", dx: 220, dy: -145 },
    { id: "m8-p3-1a", label: "Adrenalina Botânica", tier: "support", cost: 10, requires: ["m8-p3-1"], description: "Overdrive: Ação Bônus extra por turno, mas sofre 1d4 dano.", dx: -85, dy: -55 },
    { id: "m8-p3-1b", label: "Compartilhar o Ciclo", tier: "support", cost: 10, requires: ["m8-p3-1"], description: "Usa vida de plantas próximas em vez de sua Essência.", dx: 0, dy: -95 },
    { id: "m8-p3-2", label: "Tratamento de Aflições", tier: "base", cost: 15, requires: ["m_core_8"], description: "Purga doenças mágicas e anomalias biológicas. Custo: 3 PE.", dx: 230, dy: 20 },
    { id: "m8-p3-2a", label: "Anticorpos do Éden", tier: "support", cost: 10, requires: ["m8-p3-2"], description: "Alvo fica imune à aflição purgada por 24 horas.", dx: -85, dy: -55 },
    { id: "m8-p3-2b", label: "Reverter o Miasma", tier: "support", cost: 10, requires: ["m8-p3-2"], description: "Lança doença extraída de volta no conjurador (Reação).", dx: 0, dy: -95 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 7: SACERDOTE DA COLHEITA
// ════════════════════════════════════════════════════════════════════════════

const SEQ7: Sequence = {
  id: "s7-mae",
  seqNum: 7,
  label: "Sacerdote da Colheita",
  focus: "Domínio e Purificação",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "m_core_7", label: "Colhedor", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Foice da Vida. Seus golpes contra seres vivos ignoram 2 pontos de RD. Inimigos derrotados por você se tornam adubo (gera 2 Essência). Fardo: Ciclo de Decomposição. Alimento/água mundano apodrece em 1 hora em sua posse. Metal oxida e roupas desfiam se não forem purificadas diariamente.", dx: 0, dy: 0 },
// RAMO 1: Jardineiro de Sangue (NW)
    { id: "m7-p1-1", label: "Catalisação de Broto", tier: "base", cost: 15, requires: ["m_core_7"], description: "Vinhas irrompem (3x3m): 2d6 dano e Enraizado. Custo: 2 PE + 1 Essência.", dx: -220, dy: -150 },
    { id: "m7-p1-1a", label: "Raízes Asfixiantes", tier: "support", cost: 10, requires: ["m7-p1-1"], description: "Cegueira/Tosse e Recupera 1 Essência por alvo danificado.", dx: -85, dy: -55 },
    { id: "m7-p1-1b", label: "Semente Mutagênica", tier: "support", cost: 10, requires: ["m7-p1-1"], description: "Reação a ataque: Detona no rosto do atacante (1d6 + Corrosão).", dx: 0, dy: -95 },
    { id: "m7-p1-2", label: "Ciclo Acelerado", tier: "base", cost: 15, requires: ["m_core_7"], description: "Envelhece madeira ou seres: Ataca Vigor ou destrói objeto. Custo: 3 PE.", dx: -130, dy: -230 },
    { id: "m7-p1-2a", label: "Fervor Metabólico", tier: "support", cost: 10, requires: ["m7-p1-2"], description: "Aliado ganha +1 Ação Bônus, mas sofre 1d4 dano no fim.", dx: -85, dy: -55 },
    { id: "m7-p1-3", label: "Crescimento de Domínio", tier: "base", cost: 15, requires: ["m_core_7"], description: "30m vira selva: Terreno Difícil (x3) e Cobertura (+1 DEF). Custo: 4 Essência.", dx: -10, dy: -225 },
    { id: "m7-p1-3a", label: "Floresta Carnívora", tier: "support", cost: 10, requires: ["m7-p1-3"], description: "Inimigos na selva sofrem 1d4 Cortante por turno.", dx: -85, dy: -55 },

    // RAMO 2: O Lorde dos Enxames (N)
    { id: "m7-p2-1", label: "Comando da Praga", tier: "base", cost: 15, requires: ["m_core_7"], description: "Convoca nuvem de insetos (3m): Cegueira e 1d6 dano. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "m7-p2-1a", label: "Mandíbulas de Ferrugem", tier: "support", cost: 10, requires: ["m7-p2-1"], description: "Insetos devoram armas: Atacam com Desvantagem.", dx: -85, dy: -55 },
    { id: "m7-p2-1b", label: "Olhos da Névoa Espiã", tier: "support", cost: 10, requires: ["m7-p2-1"], description: "Revela furtivos em 30m e permite ver através dos insetos.", dx: 0, dy: -95 },
    { id: "m7-p2-2", label: "Animação Silvestre", tier: "base", cost: 15, requires: ["m_core_7"], description: "Dá vida a galhos para Desarmar ou Derrubar. Custo: 2 PE + 1 Essência.", dx: 220, dy: -145 },
    { id: "m7-p2-2a", label: "Escudo de Folhas", tier: "support", cost: 10, requires: ["m7-p2-2"], description: "Reação a ataque: Plantas interceptam (+4 DEF).", dx: -85, dy: -55 },
    { id: "m7-p2-2b", label: "Praga Portadora", tier: "support", cost: 10, requires: ["m7-p2-2"], description: "Sinergia: Enxame carrega doenças purgadas anteriormente.", dx: 0, dy: -95 },

    // RAMO 3: O Xamã do Clima (NE)
    { id: "m7-p3-1", label: "Alteração Climática", tier: "base", cost: 15, requires: ["m_core_7"], description: "20m: Chuva Torrencial (Lama + Sem Fogo) ou Céu Limpo. Custo: 4 PE.", dx: 230, dy: 20 },
    { id: "m7-p3-1a", label: "Chuva Purificadora", tier: "support", cost: 10, requires: ["m7-p3-1"], description: "Ao chover na floresta: Aliados recuperam 1d4 PV/turno.", dx: -85, dy: -55 },
    { id: "m7-p3-1b", label: "Tempestade Condutora", tier: "support", cost: 10, requires: ["m7-p3-1"], description: "Chuva dobra área e dano de efeitos Elétricos.", dx: 0, dy: -95 },
    { id: "m7-p3-2", label: "Purificação da Terra", tier: "base", cost: 15, requires: ["m_core_7"], description: "Purga corrupção e zonas de domínio inimigas (15m). Custo: 3 Essência.", dx: 170, dy: 145 },
    { id: "m7-p3-2a", label: "Transferência", tier: "support", cost: 10, requires: ["m7-p3-2"], description: "Puxa a doença para a mão e injeta no inimigo ao tocar.", dx: -85, dy: -55 },
    { id: "m7-p3-2b", label: "Colheita Consagrada", tier: "support", cost: 10, requires: ["m7-p3-2"], description: "Purificar área corrompida restaura toda a Essência Vital.", dx: 0, dy: -95 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 6: O BIÓLOGO
// ════════════════════════════════════════════════════════════════════════════

const SEQ6: Sequence = {
  id: "s6-mae",
  seqNum: 6,
  label: "O Biólogo",
  focus: "Quimeras e Toxinas",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "m_core_6", label: "O Código Fonte Orgânico", tier: "core", cost: 0, requires: [], description: "Poder Inato: Mutação Catalisada (gasta 3 Essências para dar traço animal temporário a aliado). Fardo: Instabilidade Celular (aparência muda diariamente, impede disfarces longos).", dx: 0, dy: 0 },

    // RAMO 1: O HIBRIDIZADOR LOUCO (Quimeras Botânicas e Fungos de Carne)
    { id: "m6-p1-1", label: "Esporos de Sangue", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 3 PE + 1 Essência. Arremessa esporos (15m). Destreza+Ocultismo vs Esquiva. Causa 1d6 Dano Letal Contínuo/turno e reduz deslocamento à metade.", dx: -220, dy: -140 },
    { id: "m6-p1-1a", label: "Colheita Macabra", tier: "support", cost: 10, requires: ["m6-p1-1"], description: "Ação Bônus. Você ou aliado adjacente colhe cogumelo do alvo infectado e cura 2d6 PV instantaneamente.", dx: -80, dy: -55 },
    { id: "m6-p1-1b", label: "Explosão de Esporos", tier: "support", cost: 10, requires: ["m6-p1-1"], description: "Passiva. Se alvo infectado morrer, explode em nuvem (3m) infectando inimigos automaticamente.", dx: -70, dy: 70 },
    { id: "m6-p1-2", label: "Arma Quimérica", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Bônus | Custo: 2 PE. Funde planta a item (1 cena). Escolha: Chicote-Serpente (+3m alcance, Agarra) ou Vagem Balística (1d8 Dano Perfurante, alcance 20m).", dx: -130, dy: -230 },
    { id: "m6-p1-2a", label: "Glândula de Ácido", tier: "support", cost: 10, requires: ["m6-p1-2"], description: "Passiva. Ataques com Arma Quimérica causam +1d4 de Dano de Ácido e destroem 1 RD por acerto.", dx: -20, dy: -95 },
    { id: "m6-p1-2b", label: "Armamento Simbiótico", tier: "support", cost: 10, requires: ["m6-p1-2"], description: "Passiva | Custo: Dreno 1 PV/turno. Arma se liga às veias: impede desarmar e dá Vantagem Absoluta (+3 dados) nos ataques.", dx: -90, dy: -20 },
    { id: "m6-p1-3", label: "Rejeição do Ecossistema", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 4 PE + 2 Essência. Chão (10m) vira ecossistema orgânico. Aliados ganham +2 Defesa passiva. Inimigos rolam Agilidade/Acrobacia para não tropeçar, e não podem ser curados na área.", dx: -240, dy: -10 },
    { id: "m6-p1-3a", label: "Digestão do Solo", tier: "support", cost: 10, requires: ["m6-p1-3"], description: "Passiva. Inimigos caídos/mortos no ecossistema são digeridos: gera 1 Essência por inimigo que iniciar o turno no solo.", dx: -85, dy: -50 },
    { id: "m6-p1-3b", label: "Camuflagem Predatória", tier: "support", cost: 10, requires: ["m6-p1-3"], description: "Passiva. Aliados agachados/deitados no ecossistema recebem Cobertura Total (Invisível) para quem está fora.", dx: -60, dy: 80 },
    { id: "m6-p1-4", label: "A Safra Quimérica", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ritual (10 min) | Custo: 3 PE + 1 Essência. Cria 1d3 Frutos (duram 24h): Cogumelo Leite/Carne (sacia e cura dano contínuo), Fruto-Lanterna (luz contra mortos-vivos) ou Vinha-Filtro (respiração subaquática por 1h).", dx: -50, dy: 180 },
    { id: "m6-p1-4a", label: "Híbrido Reativo", tier: "support", cost: 10, requires: ["m6-p1-4"], description: "Modificador. Fruto vira mina: explode com vibrações, aplicando Cegueira ao invasor.", dx: -30, dy: 70 },
    { id: "m6-p1-4b", label: "Colheita Abundante", tier: "support", cost: 10, requires: ["m6-p1-4"], description: "Modificador | Custo: +1 Essência. Dobra a quantidade de frutos ou itens biológicos gerados no ritual.", dx: -90, dy: -20 },

    // RAMO 2: O REATOR TÓXICO (Venenos Biológicos e Defesa)
    { id: "m6-p2-1", label: "Glândulas de Toxina", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Bônus/Reação | Custo: 2 PE. Bônus: Próximo acerto aplica Veneno Paralisante (Vigor DT 3 ou perde Movimento/Reação). Reação: Ao sofrer hit corpo a corpo, Sangue Ácido causa 1d8 Dano Químico e Cego por 1 turno (Agilidade).", dx: -10, dy: -225 },
    { id: "m6-p2-1a", label: "Destilação Neurotóxica", tier: "support", cost: 10, requires: ["m6-p2-1"], description: "Modificador. Veneno vira Alucinógeno: alvo ataca o aliado mais próximo no turno dele.", dx: 0, dy: -90 },
    { id: "m6-p2-1b", label: "O Frasco da Vida Murcha", tier: "support", cost: 10, requires: ["m6-p2-1"], description: "Ritual Rápido | Custo: 1 Essência. Destila veneno em frasco físico para aliados usarem (dura 24h).", dx: -80, dy: -35 },
    { id: "m6-p2-2", label: "Cabelos Urticantes", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 3 PE. Dispara agulhas em cone de 3m. Inimigos na área testam Esquiva; falha causa Dano Perfurante e Envenenado Severo (dano letal contínuo e impede cura).", dx: 120, dy: -210 },
    { id: "m6-p2-2a", label: "Fio Cirúrgico Retido", tier: "support", cost: 10, requires: ["m6-p2-2"], description: "Passiva. Agulhas quebram no alvo: ações físicas (Ataque, Correr) causam 1d6 Dano Físico extra.", dx: 80, dy: -35 },
    { id: "m6-p2-2b", label: "Pelagem Defensiva", tier: "support", cost: 10, requires: ["m6-p2-2"], description: "Passiva. Ganha imunidade a Agarrar, Estrangulamento ou Mordidas (inimigos que tentarem sofrem dano de agulhas venenosas).", dx: 10, dy: -95 },
    { id: "m6-p2-3", label: "Miasma de Rejeição", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 4 PE. Nuvem tóxica (5m de raio) viaja com você por 3 rodadas. Inimigos sofrem Silenciamento Absoluto e perdem 1 dado de Força.", dx: 220, dy: -120 },
    { id: "m6-p2-3a", label: "Simbiose Imunológica", tier: "support", cost: 10, requires: ["m6-p2-3"], description: "Passiva. Aliados na nuvem ganham imunidade a Medo e Fadiga.", dx: 85, dy: -45 },
    { id: "m6-p2-3b", label: "Ignição Volátil", tier: "support", cost: 10, requires: ["m6-p2-3"], description: "Reação. Fogo na nuvem de miasma causa explosão de 3d6 Dano de Fogo em área e dissipa o gás.", dx: 20, dy: -92 },
    { id: "m6-p2-4", label: "Toxina Cordyceps", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Padrão | Custo: 3 PE. Veneno em ataque cortante. Alvo testa Vigor (DT 3); falha permite que você decida o Movimento e Ação Bônus dele no próximo turno.", dx: 60, dy: -180 },
    { id: "m6-p2-4a", label: "Zumbificação Pós-Morte", tier: "support", cost: 10, requires: ["m6-p2-4"], description: "Passiva. Se alvo infectado morrer, levanta como Zumbi aliado por 1d3 rodadas antes de derreter.", dx: -20, dy: -70 },
    { id: "m6-p2-4b", label: "Sobrecarga de Dor", tier: "support", cost: 10, requires: ["m6-p2-4"], description: "Reação. Ao sofrer ataque do alvo infectado, inflama nervos impondo Desvantagem Absoluta (-2 dados) na rolagem dele.", dx: -50, dy: -90 },

    // RAMO 3: A MUTAÇÃO FORÇADA (Sabotagem Genética e Absorção)
    { id: "m6-p3-1", label: "O Câncer Tático", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 4 PE + 1 Essência. Toque corpo a corpo. Ocultismo vs Vigor (DT 3) induz mutação: alvo fica Mutilado (membro inútil por 1d4 rodadas, impedindo ataques ou reduzindo velocidade).", dx: 230, dy: 20 },
    { id: "m6-p3-1a", label: "Rejeição de Armadura", tier: "support", cost: 10, requires: ["m6-p3-1"], description: "Modificador. Cálcio destrói armadura inimiga permanentemente e aplica Vulnerabilidade a Dano Contundente.", dx: 85, dy: -30 },
    { id: "m6-p3-1b", label: "Mutação Contagiosa", tier: "support", cost: 10, requires: ["m6-p3-1"], description: "Passiva. Tumor se replica: contato físico do alvo com aliado dele exige teste de Vigor do aliado para não contrair a mutação.", dx: 65, dy: -80 },
    { id: "m6-p3-2", label: "Sequenciamento Genético", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Livre | Custo: 3 PE. Ao abater/tocar fera, absorve DNA e ganha 1 Traço Biológico dela por 1 hora (ex: Respiração Aquática, Escalada, Faro Perfeito).", dx: 170, dy: 140 },
    { id: "m6-p3-2a", label: "Memória Celular Extensa", tier: "support", cost: 10, requires: ["m6-p3-2"], description: "Passiva. Salva permanentemente até 2 traços biológicos no seu banco de sangue, alternando entre eles com Ação Bônus.", dx: 80, dy: -45 },
    { id: "m6-p3-2b", label: "Injeção Evolutiva", tier: "support", cost: 10, requires: ["m6-p3-2"], description: "Modificador | Custo: 1 Essência. Transmite traço absorvido para um aliado por 1 hora.", dx: 15, dy: -95 },
    { id: "m6-p3-3", label: "Colapso do Falso Deus", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Principal | Custo: 5 PE + 2 Essência. Por 3 rodadas, vira Aberração (impedido de falar/magia mental). Vigor e Força são dobrados (+4 dados), ganha 20 PV temporários e empurra alvos. Risco: Dano mental pode fazer atacar a coisa mais próxima.", dx: 40, dy: 220 },
    { id: "m6-p3-3a", label: "Metabolismo Perfeito", tier: "support", cost: 10, requires: ["m6-p3-3"], description: "Passiva. Ao final do efeito, purifica o corpo curando venenos, maldições e doenças sofridas na batalha.", dx: -85, dy: -40 },
    { id: "m6-p3-3b", label: "Semente do Terror", tier: "support", cost: 10, requires: ["m6-p3-3"], description: "Passiva. Forma grotesca: inimigos a 10m sofrem 1d4 Dano de Sanidade contínuo e testam contra Aterrorizado.", dx: 0, dy: -95 },
    { id: "m6-p3-4", label: "O Raio-X Anatômico", tier: "base", cost: 15, requires: ["m_core_6"], description: "Ação Livre (1x por inimigo) | Custo: 1 PE. Inteligência+Medicina vs Nível (Ocultismo) do inimigo. Revela PVs exatos, Imunidades, Resistência mais fraca e venenos no sangue.", dx: 130, dy: 220 },
    { id: "m6-p3-4a", label: "Golpe de Ponto de Pressão", tier: "support", cost: 10, requires: ["m6-p3-4"], description: "Modificador. Próximo ataque (seu ou de aliado) ganha Vantagem (+2 dados) e inflige Atordoado por 1 rodada no acerto.", dx: 60, dy: -70 },
    { id: "m6-p3-4b", label: "Dissecar a Espécie", tier: "support", cost: 10, requires: ["m6-p3-4"], description: "Passiva. Seus ataques físicos e venenosos contra a espécie analisada ignoram RD e Resistência Elemental pela cena.", dx: 80, dy: -30 }
  ]
};


// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 5: O DRUIDA
// ════════════════════════════════════════════════════════════════════════════

const SEQ5: Sequence = {
  id: "s5-mae",
  seqNum: 5,
  label: "O Druida",
  focus: "Litosfera e Extinção",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "m_core_5", label: "A Mente do Ecossistema", tier: "core", cost: 0, requires: [], description: "Poder Inato: Comunhão com a Fauna (animais mundanos de Seq 5- não te atacam; vê por seus olhos por 10 min por 2 PE). Fardo: Feralidade Latente (DT 3 Vontade em combate ou entra em frenesi atacando mais próximo).", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DA LITOSFERA (Armadura, Golems e Pântano)
    { id: "m5-p1-1", label: "Filho do Carvalho e da Pedra", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Bônus | Custo: 4 PE. Ganha +5 de Armadura Física Absoluta (RD) e imunidade a críticos mundanos por 3 rodadas.", dx: -220, dy: -140 },
    { id: "m5-p1-1a", label: "A Forja do Titã Telúrico", tier: "support", cost: 20, requires: ["m5-p1-1"], description: "Ação Principal | Custo: 8 PE + 2 Essências. Cria Golem de Pedra (4m) autônomo, imune a fogo/veneno e com provocação (Taunt).", dx: -80, dy: -55 },
    { id: "m5-p1-1b", label: "Construto de Lama Absorvente", tier: "support", cost: 20, requires: ["m5-p1-1"], description: "Modificador. Golem de lama causa menos dano, mas ataques corpo a corpo desarmam agressor e tiros afundam sem dano.", dx: -70, dy: 70 },
    { id: "m5-p1-2", label: "Viagem Subterrânea", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação de Movimento | Custo: 3 PE. Nadar no solo: fica indetectável, imune a magias de superfície, emerge no deslocamento.", dx: -130, dy: -230 },
    { id: "m5-p1-2a", label: "O Predador da Trincheira", tier: "support", cost: 20, requires: ["m5-p1-2"], description: "Modificador. Emergir sob inimigo arremessa-o ao ar: dá Vantagem Absoluta (+3 dados) no ataque e derruba (Caído).", dx: -20, dy: -95 },
    { id: "m5-p1-2b", label: "Resgate Abissal", tier: "support", cost: 20, requires: ["m5-p1-2"], description: "Ação Bônus | Custo: +1 Essência. Arrasta aliado ferido para o subsolo, removendo-o instantaneamente de linhas de fogo.", dx: -90, dy: -20 },
    { id: "m5-p1-3", label: "O Pântano Devorador", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Principal | Custo: 6 PE + 1 Essência. Raio de 30m vira pântano: deslocamento inimigo vira 1m; teste de Força vs Ocultismo ou afunda asfixiado.", dx: -240, dy: -10 },
    { id: "m5-p1-3a", label: "Lama Cáustica", tier: "support", cost: 20, requires: ["m5-p1-3"], description: "Passiva. Lama ácida causa Dano Químico contínuo e derrete permanentemente a armadura (RD) dos atolados.", dx: -85, dy: -50 },
    { id: "m5-p1-3b", label: "O Pântano Ilusório", tier: "support", cost: 20, requires: ["m5-p1-3"], description: "Passiva. Aliados caminham por cima sem penalidade, enquanto inimigos afundam indefesos.", dx: -60, dy: 80 },

    // RAMO 2: O ARAUTO DA EXTINÇÃO (A Ira da Natureza e Sabotagem Genética)
    { id: "m5-p2-1", label: "A Ira da Natureza", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Principal | Custo: 8 PE. Marca até 50 inimigos. Perigos ambientais ativam catástrofes inevitáveis e letais contra eles por 3 rodadas.", dx: -10, dy: -225 },
    { id: "m5-p2-1a", label: "Rejeição Absoluta do Habitat", tier: "support", cost: 20, requires: ["m5-p2-1"], description: "Passiva. Inimigos marcados atacam/defendem com Desvantagem (-2 dados) pelo atrito e asfixia do ambiente.", dx: 0, dy: -90 },
    { id: "m5-p2-1b", label: "Criar a Oportunidade", tier: "support", cost: 20, requires: ["m5-p2-1"], description: "Passiva. Magia elemental de aliado é amplificada em furacão concentrado nos alvos marcados, maximizando o dano.", dx: -80, dy: -35 },
    { id: "m5-p2-2", label: "Catalisação de Raízes Mutantes", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Principal | Custo: 5 PE + 2 Essências. Videiras perfuram sob inimigo (30m), causando 3d8 Dano Perfurante Mítico e rasgando escudos.", dx: 120, dy: -210 },
    { id: "m5-p2-2a", label: "Gaiola de Empalamento", tier: "support", cost: 20, requires: ["m5-p2-2"], description: "Modificador. Videiras formam cúpula: imobiliza alvo; se tentar agir/mover, sofre 2d6 Dano Cortante inesquivável.", dx: 80, dy: -35 },
    { id: "m5-p2-2b", label: "Sifão Botânico", tier: "support", cost: 20, requires: ["m5-p2-2"], description: "Passiva. Vinhas cravadas no alvo drenam sangue, gerando 1 Essência para sua reserva a cada turno dele.", dx: 10, dy: -95 },
    { id: "m5-p2-3", label: "Combustão Capilar Tóxica", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Bônus | Custo: 4 PE. Queima mechas de cabelo no ar, liberando nuvem tóxica que causa Cegueira e Veneno Letal contínuo.", dx: 220, dy: -120 },
    { id: "m5-p2-3a", label: "Asfixia Mágica", tier: "support", cost: 20, requires: ["m5-p2-3"], description: "Modificador. Fumaça corrói cordas vocais, impondo Silêncio por 2 rodadas (anula magias verbais).", dx: 85, dy: -45 },
    { id: "m5-p2-3b", label: "Pólvora Biológica", tier: "support", cost: 20, requires: ["m5-p2-3"], description: "Modificador. Fogo aplicado na fumaça a detona termobaricamente, causando +3d10 Dano de Explosão em Área.", dx: 20, dy: -92 },
    { id: "m5-p2-4", label: "Polinização Quimérica", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Principal | Custo: 5 PE + 1 Essência. Sopra pólen (15m): flores carnívoras brotam nos inimigos, causando Dano Letal Contínuo e -2 dados nos ataques.", dx: 60, dy: -180 },
    { id: "m5-p2-4a", label: "Cruzamento Neural", tier: "support", cost: 20, requires: ["m5-p2-4"], description: "Modificador | Custo: +1 Essência. Alvo vira besta (1d3 rds): perde fala/magias e ataca louco a coisas próximas.", dx: -20, dy: -70 },
    { id: "m5-p2-4b", label: "O Jardim Sanguíneo", tier: "support", cost: 20, requires: ["m5-p2-4"], description: "Passiva. Aliados curam 1d6 PV a cada golpe corpo a corpo acertado no alvo infectado ao absorver pólen.", dx: -55, dy: -90 },

    // RAMO 3: A QUIMERA VIVA E O SOBREVIVENTE
    { id: "m5-p3-1", label: "A Fúria do Urso Gigante", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Principal | Custo: 6 PE + 2 Essências. Vira Urso Gigante (4m). Ganha +30 PV Temp, Vantagem Absoluta em testes Físicos, ataques dão Dano Esmagador Duplo e empurram.", dx: 230, dy: 20 },
    { id: "m5-p3-1a", label: "Frenesi Ininterrupto", tier: "support", cost: 20, requires: ["m5-p3-1"], description: "Passiva. Totalmente imune a Lento, Enfraquecido, Sangramento e Paralisado na forma de urso.", dx: 85, dy: -30 },
    { id: "m5-p3-1b", label: "O Rugido do Guardião", tier: "support", cost: 20, requires: ["m5-p3-1"], description: "Ação Bônus. Ruge e força todos os inimigos a 15m a atacarem exclusivamente você.", dx: 65, dy: -80 },
    { id: "m5-p3-2", label: "O Trono do Ecossistema", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Livre | Custo: 3 PE. Sente a terra (quilômetros): ganha visão 360º; imune a emboscadas, invisibilidade e ilusões.", dx: 170, dy: 140 },
    { id: "m5-p3-2a", label: "O Fardo da Floresta", tier: "support", cost: 20, requires: ["m5-p3-2"], description: "Reação | Custo: +3 Essências. Redireciona dano de ataque fatal para a fauna do cenário, saindo 100% intacto.", dx: 80, dy: -45 },
    { id: "m5-p3-2b", label: "Sabotagem da Fauna", tier: "support", cost: 20, requires: ["m5-p3-2"], description: "Modificador. Infestação de animais força inimigos a rolarem todas as defesas e ataques com Desvantagem.", dx: 15, dy: -95 },
    { id: "m5-p3-3", label: "A Forma do Ritual", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Bônus/Reação | Custo: 3 PE. Vira pequeno animal do seu ritual para fuga/evasão. Não ataca, ganha mobilidade absoluta.", dx: 40, dy: 220 },
    { id: "m5-p3-3a", label: "Metamorfose Evasiva Cíclica", tier: "support", cost: 20, requires: ["m5-p3-3"], description: "Modificador. Troca de forma no mesmo turno (ex: pássaro para voar e volta a humano) sem gastar ações adicionais.", dx: -85, dy: -40 },
    { id: "m5-p3-3b", label: "A Quimera Tática", tier: "support", cost: 20, requires: ["m5-p3-3"], description: "Modificador | Custo: +1 Essência. Funde dois animais do ritual para ignorar restrições de terreno.", dx: 0, dy: -95 },
    { id: "m5-p3-4", label: "Fotossíntese Abissal", tier: "base", cost: 30, requires: ["m_core_5"], description: "Ação Livre. Enraíza-se (imóvel): gera 1 Essência Vital ou cura 1d8 PV no fim da rodada automaticamente.", dx: 130, dy: 220 },
    { id: "m5-p3-4a", label: "Extração Brutal", tier: "support", cost: 20, requires: ["m5-p3-4"], description: "Ação Bônus. Suga a vida do solo: gera 3 Essências instantaneamente, mas mata a flora num raio de 10m.", dx: 60, dy: -70 },
    { id: "m5-p3-4b", label: "Expelir Nutrientes", tier: "support", cost: 20, requires: ["m5-p3-4"], description: "Passiva. Esporos de cura passiva restauram PV e fôlego de aliados adjacentes enquanto estiver enraizado.", dx: 80, dy: -30 }
  ]
};


// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 4: ALQUIMISTA ANTIGO
// ════════════════════════════════════════════════════════════════════════════

const SEQ4: Sequence = {
  id: "s4-mae",
  seqNum: 4,
  label: "Alquimista Antigo",
  focus: "Criação de Vida e Mutação",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "m_core_4", label: "A Forja da Criação", tier: "core", cost: 0, requires: [], description: "Poder Inato: Avatar da Natureza (imunidade a venenos e doenças místicas de Seq 4- e dano de terra/planta +2). Fardo: Enraizamento Espiritual (ficar longe de solo natural por 12h causa fraqueza e perda de 1d4 PV por hora).", dx: 0, dy: 0 },

    // RAMO 1: O ARQUITETO DE ALMAS (Golems, Quimeras e Monstros)
    { id: "m4-p1-1", label: "Transmutação de Vida Artificial", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ritual (1 min) | Custo: 10 PE + 3 Essências. Forja servo perfeito (Nível 5). Golem de Aço (armadura absoluta e imune a magia base) ou Humano Artificial (perfeitamente humano, espionagem).", dx: -220, dy: -140 },
    { id: "m4-p1-1a", label: "Transferência de Dor", tier: "support", cost: 20, requires: ["m4-p1-1"], description: "Passiva. Ataque que mataria o criador é 100% transferido ao Homúnculo, que explode para salvá-lo.", dx: -80, dy: -55 },
    { id: "m4-p1-1b", label: "O Sacrifício do Criador", tier: "support", cost: 20, requires: ["m4-p1-1"], description: "Ação Bônus. Explode Golem em raio de 10m: fragmentos da alma atormentada causam Confusão e Cegueira Espiritual.", dx: -70, dy: 70 },
    { id: "m4-p1-2", label: "O Sopro na Quimera", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 8 PE + 2 Essências. Invoca Quimera Senciente (com alma). Resiste a controles mentais, lança feitiços e dá suporte com plantas/veneno.", dx: -130, dy: -230 },
    { id: "m4-p1-2a", label: "Fusão Sinergética", tier: "support", cost: 20, requires: ["m4-p1-2"], description: "Modificador. Quimera funde-se a equipamento: espada morde ativamente ou armadura ganha olhos que anulam ataques furtivos.", dx: -20, dy: -95 },
    { id: "m4-p1-2b", label: "O Vínculo de Ressurreição", tier: "support", cost: 20, requires: ["m4-p1-2"], description: "Passiva. Morte da Quimera retorna a alma a você: recupera Essências gastas e dá Vantagem (+3 dados) na próxima criação.", dx: -90, dy: -20 },
    { id: "m4-p1-3", label: "O Comandante de Bestas", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 6 PE. Domina besta irracional (30m) via Manipulação+Ocultismo vs Vontade (DT 4). Acalma a fera para lutar em grupo de forma tática.", dx: -240, dy: -10 },
    { id: "m4-p1-3a", label: "O Chamado da Fera", tier: "support", cost: 20, requires: ["m4-p1-3"], description: "Passiva. Aura apaziguadora fora de combate: monstros irracionais não atacam e oferecem obediência passiva.", dx: -85, dy: -50 },
    { id: "m4-p1-3b", label: "Sobrecarga Biológica", tier: "support", cost: 20, requires: ["m4-p1-3"], description: "Modificador | Custo: +2 PE. Besta comandada ganha dobro de tamanho, Vantagem nos ataques e dano esmagador; morre após 3 turnos.", dx: -60, dy: 80 },
    { id: "m4-p1-4", label: "O Familiar de Rubis", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ritual (10 min) | Custo: 6 PE. Cria familiar utilitário voador imune a venenos e ataques mentais, com visão térmica/mística e controle telepático.", dx: -50, dy: 180 },
    { id: "m4-p1-4a", label: "Compartilhamento Sensorial", tier: "support", cost: 20, requires: ["m4-p1-4"], description: "Ação Livre. Enxerga, ouve e voa através do Familiar em raio de até 5 km de forma indetectável.", dx: -30, dy: 70 },
    { id: "m4-p1-4b", label: "O Pássaro Bomba", tier: "support", cost: 20, requires: ["m4-p1-4"], description: "Reação | Custo: +1 Essência. Explode familiar no ar, causando Dano Misto Mítico (Perfurante e Psíquico) em área.", dx: -90, dy: -20 },

    // RAMO 2: O ENGENHEIRO DA LOUCURA E MUTAÇÃO
    { id: "m4-p2-1", label: "O Toque Mutagênico", tier: "base", cost: 30, requires: ["m_core_4"], description: "Passiva. Seus ataques aplicam semente de Mutação. Alvo testa Vigor (DT 4) ou sofre Mutação: nascem órgãos extras, sofre Dano Verdadeiro contínuo, fica Lento e Debilitado.", dx: -10, dy: -225 },
    { id: "m4-p2-1a", label: "O Jardim de Carne", tier: "support", cost: 20, requires: ["m4-p2-1"], description: "Modificador. Frutos mutantes brotam na pele do alvo; arrancá-los ou comê-los inflige Contaminação e Dano de Sanidade Extremo.", dx: 0, dy: -90 },
    { id: "m4-p2-1b", label: "O Gatilho da Perda de Controle", tier: "support", cost: 20, requires: ["m4-p2-1"], description: "Passiva. Após o inimigo acumular 3 falhas seguidas no teste de Mutação, perde o controle e ataca a coisa mais próxima.", dx: -80, dy: -35 },
    { id: "m4-p2-2", label: "Metamorfose Mítica", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 8 PE + 3 Essências. Transforma-se em criatura mística (ex: Gárgula, Basilisco) por 1 cena, ganhando atributos, imunidades e danos dela.", dx: 120, dy: -210 },
    { id: "m4-p2-2a", label: "Mimetismo Arcano", tier: "support", cost: 20, requires: ["m4-p2-2"], description: "Passiva. Adquire 1 magia/feitiço exclusivo da criatura mística enquanto mantiver a transformação.", dx: 80, dy: -35 },
    { id: "m4-p2-2b", label: "Metamorfose Fluida", tier: "support", cost: 20, requires: ["m4-p2-2"], description: "Reação | Custo: +2 PE. Transforma-se instantaneamente na criatura ideal para ignorar ou absorver 100% de um ataque letal.", dx: 10, dy: -95 },
    { id: "m4-p2-3", label: "A Colheita Macabra", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 8 PE. Transforma membro do inimigo em cogumelos/trigo, inutilizando-o. Chefes perdem ataques com o membro e sofrem Agonia contínua.", dx: 220, dy: -120 },
    { id: "m4-p2-3a", label: "Contaminação Sádica", tier: "support", cost: 20, requires: ["m4-p2-3"], description: "Passiva. Comer o membro botânico causa Envenenamento Abissal instantâneo, dobrando a Loucura.", dx: 85, dy: -45 },
    { id: "m4-p2-3b", label: "Enraizamento do Tumor", tier: "support", cost: 20, requires: ["m4-p2-3"], description: "Passiva. Plantas do tumor enraízam no chão; se o alvo não mover no turno seguinte, fica Imobilizado.", dx: 20, dy: -92 },
    { id: "m4-p2-4", label: "A Sobrecarga da Vida", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 6 PE. Pulso (20m): aliados ganham Regeneração. Inimigos sofrem hiper-reprodução celular (tumores) perdendo -2 dados de Agilidade e tomando dano contínuo.", dx: 60, dy: -180 },
    { id: "m4-p2-4a", label: "Rejeição do Metal", tier: "support", cost: 20, requires: ["m4-p2-4"], description: "Passiva. Armaduras metálicas, constructos mecânicos e armas de fogo inimigas na área apodrecem e quebram.", dx: -20, dy: -70 },
    { id: "m4-p2-4b", label: "O Sifão de Tumores", tier: "support", cost: 20, requires: ["m4-p2-4"], description: "Ação Bônus. Drena a bioenergia anômala dos inimigos infectados, gerando Essência Vital igual ao número de alvos doentes.", dx: -50, dy: -90 },

    // RAMO 3: A GRAÇA DO ABSOLUTO (Milagres Médicos e Sutura de Sanidade)
    { id: "m4-p3-1", label: "A Cura Milagrosa", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Padrão | Custo: 5 PE + 1 Essência. Cura instantaneamente metade do PV Máximo de um aliado e remove todas as condições físicas e pragas.", dx: 230, dy: 20 },
    { id: "m4-p3-1a", label: "Regeneração Pós-Morte", tier: "support", cost: 20, requires: ["m4-p3-1"], description: "Reação | Custo: +3 Essências. Ressuscita na mesma batalha aliado morto na rodada atual (desde que a cabeça/alma estejam intactas).", dx: 85, dy: -30 },
    { id: "m4-p3-1b", label: "O Casulo Protetor", tier: "support", cost: 20, requires: ["m4-p3-1"], description: "Passiva. Ao curar ou ressuscitar um aliado, ele é envolto em um casulo protetor por 1 rodada, ganhando imunidade a debuffs e +5 de Armadura Física.", dx: 65, dy: -80 },
    { id: "m4-p3-2", label: "Sutura de Sanidade", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 5 PE + 1 Essência. Costura os fragmentos mentais de um aliado, recuperando 2d6 de Sanidade e removendo condições de Loucura ou Medo.", dx: 170, dy: 140 },
    { id: "m4-p3-2a", label: "Transferência de Fardo", tier: "support", cost: 20, requires: ["m4-p3-2"], description: "Passiva. Ao curar a Sanidade de um aliado, você pode transferir um fardo mental temporário dele para um inimigo próximo como Dano Psíquico (2d6).", dx: 80, dy: -45 },
    { id: "m4-p3-2b", label: "Mente Inabalável", tier: "support", cost: 20, requires: ["m4-p3-2"], description: "Passiva. Aliados que passarem pela Sutura de Sanidade tornam-se imunes a efeitos de Medo, Confusão ou Aterrorizado por 3 rodadas.", dx: 15, dy: -95 },
    { id: "m4-p3-3", label: "Sopor de Vida", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Principal | Custo: 6 PE. Sopra ar puro em área (cone de 5m), curando todos os aliados em 2d8 PV e dissipando gases venenosos.", dx: 40, dy: 220 },
    { id: "m4-p3-3a", label: "Brisa Revigorante", tier: "support", cost: 20, requires: ["m4-p3-3"], description: "Passiva. Sopro de Vida também concede +2m de deslocamento e remove a condição Lento de todos os afetados.", dx: -85, dy: -40 },
    { id: "m4-p3-3b", label: "Esporos de Purificação", tier: "support", cost: 20, requires: ["m4-p3-3"], description: "Passiva. O Sopro deixa esporos flutuando: aliados curados recuperam 1d4 PV no início do próximo turno.", dx: 0, dy: -95 },
    { id: "m4-p3-4", label: "Transfusão Vitalícia", tier: "base", cost: 30, requires: ["m_core_4"], description: "Ação Livre | Custo: 2 PE. Transfere até 20 PV de você ou de um Golem/Quimera seu para um aliado necessitado.", dx: 130, dy: 220 },
    { id: "m4-p3-4a", label: "Sacrifício Mútuo", tier: "support", cost: 20, requires: ["m4-p3-4"], description: "Reação | Custo: +1 Essência. Ao sofrer dano, divide o valor igualmente com um aliado voluntário ou com um Golem.", dx: 60, dy: -70 },
    { id: "m4-p3-4b", label: "Elo Inquebrável", tier: "support", cost: 20, requires: ["m4-p3-4"], description: "Passiva. Aliados que receberam PV da Transfusão Vitalícia compartilham um elo: se um deles for curado, o outro recupera metade da cura.", dx: 80, dy: -30 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 3: O CARREGADOR DE CAIXÃO
// ════════════════════════════════════════════════════════════════════════════

const SEQ3: Sequence = {
  id: "s3-mae",
  seqNum: 3,
  label: "O Carregador de Caixão",
  focus: "Morte e Selamento",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "m_core_3", label: "O Carregador de Caixão", tier: "core", cost: 0, requires: [], description: "Poder Inato: Gênesis Acelerado. Principal: Cria um constructo vegetal (Seq 4) que luta ao seu lado por uma cena. Custa 5 Essência. Fardo: Exaustão Vital. Após criar vida, sofre -1 em todos os Atributos Físicos até o próximo Descanso Longo.", dx: 0, dy: 0 },

    // RAMO 1: O JUIZ DA CARNE (Negação de Vida e Execução)
    { id: "m3-p1-1", label: "O Julgamento da Morte", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Principal | Custo: 8 PE + 2 Essências. Ao atingir alvo, ele deve fazer Teste de Vigor Mítico (DT 4) ou sofre Morte Instantânea. Se for Anjo ou passar, sofre 30% da Vida Máxima atual como Dano Necrótico irredutível.", dx: -220, dy: -140 },
    { id: "m3-p1-1a", label: "Julgamento Contagioso", tier: "support", cost: 20, requires: ["m3-p1-1"], description: "Passiva. Se alvo sofrer Morte Instantânea, inimigo mais próximo a até 3m deve testar contra o Julgamento imediatamente.", dx: -80, dy: -55 },
    { id: "m3-p1-1b", label: "Ceifa Vital", tier: "support", cost: 20, requires: ["m3-p1-1"], description: "Passiva. Se alvo perder vida ou morrer pelo Julgamento, você recupera 3d10 PV e 2 Essências Vitais.", dx: -70, dy: 70 },
    { id: "m3-p1-2", label: "A Descida da Morte", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Bônus | Custo: 6 PE. Aura de 30m: inimigos sofrem Dano Contínuo Massivo/turno e magias de cura divinas/poções perdem 50% do efeito.", dx: -130, dy: -230 },
    { id: "m3-p1-2a", label: "Fraqueza Murcha", tier: "support", cost: 20, requires: ["m3-p1-2"], description: "Passiva. Inimigos na Aura sofrem envelhecimento: Força e Destreza caem em -1 Dado a cada rodada (cumulativo).", dx: -20, dy: -95 },
    { id: "m3-p1-2b", label: "Solo Consagrado", tier: "support", cost: 20, requires: ["m3-p1-2"], description: "Passiva. Todo chão num raio de 30m vira Solo Abençoado pela Mãe; habilidades de Plantador/Biólogo custam 0 Essência.", dx: -90, dy: -20 },
    { id: "m3-p1-3", label: "A Gravidade do Túmulo", tier: "base", cost: 30, requires: ["m_core_3"], description: "Reação Especial | Custo: 4 PE. Gatilho: Inimigo voar, levitar ou ficar intangível. Esmaga contra o chão, perdem voo (dano queda duplo) e intangibilidade.", dx: -240, dy: -10 },
    { id: "m3-p1-3a", label: "Âncora de Chumbo", tier: "support", cost: 20, requires: ["m3-p1-3"], description: "Modificador. Capacidade de saltar, voar ou teletransportar-se para fora da sala é Selada Absolutamente por 3 rodadas.", dx: -85, dy: -50 },
    { id: "m3-p1-3b", label: "Osmagamento Submundo", tier: "support", cost: 20, requires: ["m3-p1-3"], description: "Passiva | Custo: +1 Essência. Alvo adquire Caído e Imobilizado até passar em teste de Força Mítica (DT 4) vs seu Ocultismo.", dx: -60, dy: 80 },
    { id: "m3-p1-4", label: "Retirar a Centelha", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Principal | Custo: 5 PE + 1 Essência Vital. Dissipa magias de Regeneração ou Armaduras Bio-orgânicas, ou desintegra Constructos/Bestas do chefe em pó.", dx: -50, dy: 180 },
    { id: "m3-p1-4a", label: "Silenciamento Biológico", tier: "support", cost: 20, requires: ["m3-p1-4"], description: "Modificador | Custo: +2 PE. Arranca centelha mágica das cordas vocais/mãos do inimigo; mago não pode usar PE para feitiços por 1 rodada.", dx: -30, dy: 70 },
    { id: "m3-p1-4b", label: "Colheita da Centelha", tier: "support", cost: 20, requires: ["m3-p1-4"], description: "Modificador. Centelha vira Esfera de Luz; como Ação Bônus, infunde armas de aliados para dar +2d8 de Dano Espiritual/Necrótico.", dx: -90, dy: -20 },

    // RAMO 2: O ABRAÇO MATERNAL (Exorcismo Massivo e Selamento)
    { id: "m3-p2-1", label: "O Retorno à Terra", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Completa | Custo: 10 PE + 3 Essências. Dissipa instantaneamente mortos-vivos, espíritos e constructos mortuários em área colossal. Anjos sofrem 5d10 dano.", dx: -10, dy: -225 },
    { id: "m3-p2-1a", label: "Resistência Agonizante", tier: "support", cost: 20, requires: ["m3-p2-1"], description: "Passiva. Se Chefe Morto-Vivo resistir ao Retorno, fica paralisado na próxima rodada (perde Ação Principal e Bônus).", dx: 0, dy: -90 },
    { id: "m3-p2-1b", label: "O Solo Fértil do Pó", tier: "support", cost: 20, requires: ["m3-p2-1"], description: "Passiva. A cada 10 mortos-vivos dissipados, brota Arbusto Curativo; aliados podem colher frutos (Ação Livre) para curar 2d8 PV.", dx: -80, dy: -35 },
    { id: "m3-p2-2", label: "O Caixão Maternal", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Principal | Custo: 12 PE + 4 Essências. Sarcófago de obsidiana e raízes engole alvo (Ocultismo vs Vontade); sofre Banimento e 2d10 dano contínuo.", dx: 120, dy: -210 },
    { id: "m3-p2-2a", label: "Dama de Ferro de Ébano", tier: "support", cost: 20, requires: ["m3-p2-2"], description: "Modificador. Interior com espinhos de Madeira de Ferro; tentativas de quebrar as paredes de dentro causam 4d10 dano perfurante/sagrado.", dx: 80, dy: -35 },
    { id: "m3-p2-2b", label: "A Paz do Ventre", tier: "support", cost: 20, requires: ["m3-p2-2"], description: "Modificador. Usado em aliado voluntário: concede proteção indestrutível e cura 100% dos PV em 1 rodada, emergindo purificado.", dx: 10, dy: -95 },
    { id: "m3-p2-3", label: "Campo Anti-Ressurreição", tier: "base", cost: 30, requires: ["m_core_3"], description: "Passiva e Ação Bônus | Custo: 4 PE. Passivo: mortos a 50m não ressuscitam/reanimam. Bônus: zera regeneração e imortalidade de um alvo.", dx: 220, dy: -120 },
    { id: "m3-p2-3a", label: "Fissura na Necromancia", tier: "support", cost: 20, requires: ["m3-p2-3"], description: "Passiva. Se inimigo tentar Levantar Mortos na área, magia falha e conjurador sofre dano espiritual igual ao PE da própria magia.", dx: 85, dy: -45 },
    { id: "m3-p2-3b", label: "Desenterrar Ecos", tier: "support", cost: 20, requires: ["m3-p2-3"], description: "Ação Livre | Custo: 2 PE. Fora de combate, bate no chão e projeta voz e memórias do inimigo abatido naquele solo.", dx: 20, dy: -92 },
    { id: "m3-p2-4", label: "Absorção de Divindade", tier: "base", cost: 30, requires: ["m_core_3"], description: "Reação | Custo: 6 PE. Ao destruir fantasma/morto-vivo alto nível, ganha inatas dele temporariamente (ex: Intangibilidade por 3 rodadas).", dx: 60, dy: -180 },
    { id: "m3-p2-4a", label: "A Aura do Submundo", tier: "support", cost: 20, requires: ["m3-p2-4"], description: "Passiva. Aparência aterrorizante sobreposta; inimigos testam Vontade com Desvantagem ou ganham Aterrorizado.", dx: -20, dy: -70 },
    { id: "m3-p2-4b", label: "Transferência Sombria", tier: "support", cost: 20, requires: ["m3-p2-4"], description: "Modificador. Transmite a habilidade inata absorvida para um aliado (ex: atravessar portas ou andar pelo teto).", dx: -50, dy: -90 },

    // RAMO 3: O PASTOR DOS ESPÍRITOS MALIGNOS
    { id: "m3-p3-1", label: "O Mestre dos Poltergeists", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Principal | Custo: 5 PE + 1 Essência/Espírito. Transforma 1-3 corpses recém-abatidos em Espíritos Vingadores invisíveis e imunes a físico; 2d8 psíquico.", dx: 230, dy: 20 },
    { id: "m3-p3-1a", label: "Grito da Alma Partida", tier: "support", cost: 20, requires: ["m3-p3-1"], description: "Ação Bônus. Espíritos gritam; inimigos a 15m testam Vontade (DT 4) ou sofrem Surdez Mágica e Pânico por 2 rodadas.", dx: 85, dy: -30 },
    { id: "m3-p3-1b", label: "Escudo Espectral", tier: "support", cost: 20, requires: ["m3-p3-1"], description: "Passiva. Espíritos possuem sua armadura; ganha Intangibilidade Tática, ignorando totalmente o próximo golpe físico letal do chefe.", dx: 65, dy: -80 },
    { id: "m3-p3-2", label: "A Última Ceia", tier: "base", cost: 30, requires: ["m_core_3"], description: "Reação/Principal | Custo: 8 PE. Se inimigo comeu sua comida ou foi curado por você, sofre 4d10 dano interno inesquivável ou vira Espírito servo.", dx: 170, dy: 140 },
    { id: "m3-p3-2a", label: "O Veneno da Confiança", tier: "support", cost: 20, requires: ["m3-p3-2"], description: "Passiva. Rompe mentes do alvo sob a Última Ceia, permitindo ver e ouvir através dele em um raio de até 50 km.", dx: 80, dy: -45 },
    { id: "m3-p3-2b", label: "Motim Biológico", tier: "support", cost: 20, requires: ["m3-p3-2"], description: "Modificador | Custo: +1 Essência. Comida vira vinhas no estômago; causa Hemorragia Divina e reduz vida máxima continuamente.", dx: 15, dy: -95 },
    { id: "m3-p3-3", label: "Forja de Titãs de Argila", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Completa | Custo: 15 PE + 6 Essências. Ritual de 1 rodada: cria 3 Titãs de Argila (5m) Nível Semideus com 100 PV e soco de 3d10 impacto.", dx: 40, dy: 220 },
    { id: "m3-p3-3a", label: "Infusão Sinergética", tier: "support", cost: 20, requires: ["m3-p3-3"], description: "Modificador. Adiciona venenos da Seq. 6 nos Titãs: um exala névoa tóxica, outro lança raízes e o terceiro esporos carnívoros.", dx: -85, dy: -40 },
    { id: "m3-p3-3b", label: "Transferência Vanguarda", tier: "support", cost: 20, requires: ["m3-p3-3"], description: "Passiva. Redireciona qualquer dano fatal iminente que o seu grupo sofreria diretamente para as barras de HP dos Titãs.", dx: 0, dy: -95 },
    { id: "m3-p3-4", label: "Quimera de Carne/Espírito", tier: "base", cost: 30, requires: ["m_core_3"], description: "Ação Principal | Custo: 8 PE. Espírito possui Titã de Argila: ganha Semi-Intangibilidade e ataques aplicam Julgamento da Morte e dano psíquico.", dx: 130, dy: 220 },
    { id: "m3-p3-4a", label: "Fantasma Enraizado", tier: "support", cost: 20, requires: ["m3-p3-4"], description: "Passiva. Destruição do Titã liberta o Espírito enfurecido, que ganha +2 Ações Extras fora de Iniciativa na rodada seguinte.", dx: 60, dy: -70 },
    { id: "m3-p3-4b", label: "Possessão de Cerco", tier: "support", cost: 20, requires: ["m3-p3-4"], description: "Modificador. Espírito possui máquinas, canhões ou carruagens inimigas, fazendo a própria artilharia atacar os capangas.", dx: 80, dy: -30 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 2: A MATRIARCA DESOLADA
// ════════════════════════════════════════════════════════════════════════════

const SEQ2: Sequence = {
  id: "s2-mae",
  seqNum: 2,
  label: "A Matriarca Desolada",
  focus: "Golens Divinos e Desolação",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "m_core_2", label: "A Matriarca Desolada", tier: "core", cost: 0, requires: [], description: "Poder Inato: Herança de Sangue. Quando você morre, renasce de um broto plantado anteriormente em 24h. Mantém memórias e Sequência. Fardo: Fragmentação do Eu. A cada renascimento, perde um traço de personalidade humana. Torna-se gradualmente indiferente ao sofrimento humano.", dx: 0, dy: 0 },

    // RAMO 1: A FORJA DA TERRA (Criação de Golens Divinos e Fartura Absoluta)
    { id: "m2-p1-1", label: "A Enéade da Terra", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ritual Extenso | Custo: 20 PE + 10 Essências. Cria até 9 Golens Titânicos Semideuses (Seq. 3) de Lava, Ouro ou Minérios Raros com intelecto de batalha.", dx: -220, dy: -140 },
    { id: "m2-p1-1a", label: "Sacrifício de Xadrez", tier: "support", cost: 20, requires: ["m2-p1-1"], description: "Reação Passiva. Se sofrer ataque fatal, um Golem no campo se estilhaça absorvendo 100% do dano divina em seu lugar.", dx: -80, dy: -55 },
    { id: "m2-p1-1b", label: "Compartilhamento da Matriarca", tier: "support", cost: 20, requires: ["m2-p1-1"], description: "Modificador. Suas magias de Cura, Veneno ou Pragas podem originar-se fisicamente de qualquer um dos 9 Golens.", dx: -70, dy: 70 },
    { id: "m2-p1-2", label: "O Jardim dos Esquecidos", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Completa | Custo: 10 PE + 5 Essências. Abençoa área de 50km: flora exótica comestível e curativa brota; concede Regeneração +2d10 PV/turno a aliados.", dx: -130, dy: -230 },
    { id: "m2-p1-2a", label: "Barreira de Imunidade", tier: "support", cost: 20, requires: ["m2-p1-2"], description: "Passiva. Dentro da área do Jardim, nenhum aliado pode falhar em Teste de Morte Súbita ou ser apagado da existência.", dx: -20, dy: -95 },
    { id: "m2-p1-2b", label: "Mutação de Flora Defensiva", tier: "support", cost: 20, requires: ["m2-p1-2"], description: "Reação Automática. Vinhas tecem casulos protegendo aliados contra magias de área (Nukes) inimigas, absorvendo todo o dano.", dx: -90, dy: -20 },
    { id: "m2-p1-3", label: "A Dominação do Feral", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Livre | Custo: 4 PE. Toma controle mental automático de qualquer monstro, fera mítica ou aberração irracional num raio de 50km.", dx: -240, dy: -10 },
    { id: "m2-p1-3a", label: "Fúria da Matilha", tier: "support", cost: 20, requires: ["m2-p1-3"], description: "Modificador | Custo: +2 Essências. Feras domadas dobram de tamanho, causam Dano Duplo e ganham Imunidade Absoluta a controles mentais.", dx: -85, dy: -50 },
    { id: "m2-p1-3b", label: "Assimilação Alimentar", tier: "support", cost: 20, requires: ["m2-p1-3"], description: "Passiva. Quando uma fera domada morre, seu corpo derrete no solo e cura suas feridas instantaneamente.", dx: -60, dy: 80 },
    { id: "m2-p1-4", label: "O Botânico Extraordinário", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Principal | Custo: 8 PE + 3 Essências. Brota semente divina aplicando Lei da Natureza: Árvore Estática (anula ilusões), Vinha de Silêncio ou Fruto da Estabilidade.", dx: -50, dy: 180 },
    { id: "m2-p1-4a", label: "Crescimento Asfixiante", tier: "support", cost: 20, requires: ["m2-p1-4"], description: "Modificador. Invoca semente na garganta do Chefe, impedindo movimento e drenando seu PE a cada turno.", dx: -30, dy: 70 },
    { id: "m2-p1-4b", label: "Pólvora Orgânica Divina", tier: "support", cost: 20, requires: ["m2-p1-4"], description: "Ação Bônus. Destruir planta extraordinária com Fogo/Corte gera choque kármico que dissipa feitiços/auras de Anjos inimigos a até 20m.", dx: -90, dy: -20 },

    // RAMO 2: O ARAUTO DA DESOLAÇÃO E DO SUBMUNDO
    { id: "m2-p2-1", label: "A Extensão da Desolação", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Principal | Custo: 15 PE. Domínio de 30km: inimigos perdem 20% de Vigor e Força por rodada; mortos-vivos inferiores são desativados.", dx: -10, dy: -225 },
    { id: "m2-p2-1a", label: "Esterilização de Adivinhação", tier: "support", cost: 20, requires: ["m2-p2-1"], description: "Passiva. Na zona de Desolação, buffs, teleportes e escudos mágicos inimigos duram apenas metade do tempo.", dx: 0, dy: -90 },
    { id: "m2-p2-1b", label: "O Inverno Eterno", tier: "support", cost: 20, requires: ["m2-p2-1"], description: "Passiva. Inimigos na Desolação não podem curar PV de forma alguma, a menos que por magia de Purificação nível Anjo (Seq 2+).", dx: -80, dy: -35 },
    { id: "m2-p2-2", label: "O Exército da Noite Eterna", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ritual | Custo: 20 PE + 10 Essências. Converte todo cadáver num raio de 50km em Espírito Maligno de alto nível (Seq 5 a 4).", dx: 120, dy: -210 },
    { id: "m2-p2-2a", label: "Assalto Psíquico", tier: "support", cost: 20, requires: ["m2-p2-2"], description: "Ação Bônus. Espíritos atravessam o Chefe causando colapso celular e a condição Loucura Extremada.", dx: 80, dy: -35 },
    { id: "m2-p2-2b", label: "Canibalismo Etéreo", tier: "support", cost: 20, requires: ["m2-p2-2"], description: "Reação Passiva. Sacrifica Espírito Maligno para interceptar e engolir feitiços ou raios inimigos no ar.", dx: 10, dy: -95 },
    { id: "m2-p2-3", label: "A Última Ceia da Matriarca", tier: "base", cost: 30, requires: ["m_core_2"], description: "Reação Especial | Custo: 5 PE. Alvos num raio de 300km que comeram sua comida ou receberam cura sofrem Morte Súbita se te traírem.", dx: 220, dy: -120 },
    { id: "m2-p2-3a", label: "Banquete Compartilhado", tier: "support", cost: 20, requires: ["m2-p2-3"], description: "Modificador. Se alvo compartilhou comida, o pelotão inteiro vira horda de Poltergeists sob seu controle.", dx: 85, dy: -45 },
    { id: "m2-p2-3b", label: "Sifão da Dívida", tier: "support", cost: 20, requires: ["m2-p2-3"], description: "Modificador. Drena 90% da vida máxima do alvo a até 300km para curar você, deixando o alvo in coma anêmico.", dx: 20, dy: -92 },
    { id: "m2-p2-4", label: "A Maldição da Barrenza", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Principal | Custo: 10 PE + 5 Essências. Amaldiçoa área (300km): plantações viram cinzas; impede invocações e enfraquece cura sagrada.", dx: 60, dy: -180 },
    { id: "m2-p2-4a", label: "Asfixia Vital", tier: "support", cost: 20, requires: ["m2-p2-4"], description: "Passiva. Inimigos na Barrenza têm suas habilidades passivas (Auras de cura, Imunidades e Resistências) suspensas.", dx: -20, dy: -70 },
    { id: "m2-p2-4b", label: "O Vácuo Espiritual", tier: "support", cost: 20, requires: ["m2-p2-4"], description: "Passiva. Seca umidade arcana da área: dobra o custo de PE de todas as habilidades dos inimigos.", dx: -50, dy: -90 },

    // RAMO 3: A QUIMERA DOS DEUSES E A NÉVOA DO CAOS
    { id: "m2-p3-1", label: "Transmutação de Mito", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Principal | Custo: 15 PE + 8 Essências. Transforma na Forma Mítica Completa de outro caminho. Risco: teste de Vontade DT 5/rodada ou sofre Degradação.", dx: 230, dy: 20 },
    { id: "m2-p3-1a", label: "Absorção Anatômica", tier: "support", cost: 20, requires: ["m2-p3-1"], description: "Passiva. Derrotar Chefe na Forma Mítica dele ou de outro Deus anula risco de sanidade e recupera PE/Essências gastas.", dx: 85, dy: -30 },
    { id: "m2-p3-1b", label: "A Troca Fluida", tier: "support", cost: 20, requires: ["m2-p3-1"], description: "Reação. Cancela transformação voltando à forma de Górgona, limpando todas as condições de dano contínuo sofridas.", dx: 65, dy: -80 },
    { id: "m2-p3-2", label: "O Ar da Loucura", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Livre | Custo: 10 PE. Aura de 50km: conjurar magias divinas ou usar ultimates inimigas exige teste contra Perda de Controle.", dx: 170, dy: 140 },
    { id: "m2-p3-2a", label: "A Vacina Matriarcal", tier: "support", cost: 20, requires: ["m2-p3-2"], description: "Passiva. Concede imunidade absoluta ao Veneno Cognitivo do Ar da Loucura para todos os aliados do grupo.", dx: 80, dy: -45 },
    { id: "m2-p3-2b", label: "Detonação do Caos", tier: "support", cost: 20, requires: ["m2-p3-2"], description: "Reação Automática. Se Chefe entrar em Perda de Controle pelo Ar da Loucura, tumores explodem causando 5d10 dano agravado.", dx: 15, dy: -95 },
    { id: "m2-p3-3", label: "Arsenal Botânico Anômalo", tier: "base", cost: 30, requires: ["m_core_2"], description: "Ação Principal | Custo: 8 PE + 5 Essências. Conjura toxinas conceituais: Toxina de Ossos (derrete armadura/RD) ou Toxina Kármica (impede curas/buffs).", dx: 40, dy: 220 },
    { id: "m2-p3-3a", label: "Pólvora Orgânica Volátil", tier: "support", cost: 20, requires: ["m2-p3-3"], description: "Modificador. Se magia de impacto/fogo cruzar a nuvem de toxina, detona em área multiplicando o dano tóxico.", dx: -85, dy: -40 },
    { id: "m2-p3-3b", label: "A Vacina do Exército", tier: "support", cost: 20, requires: ["m2-p3-3"], description: "Ritual Rápido | Custo: +2 Essências. Grupo ganha imunidade absoluta a veneno, gás, ácido ou pragas por toda a campanha.", dx: 0, dy: -95 }
  ]
};

// ════════════════════════════════════════════════════════════════════════════
//  SEQUÊNCIA 1: O ANDARILHO DA NATUREZA
// ════════════════════════════════════════════════════════════════════════════

const SEQ1: Sequence = {
  id: "s1-mae",
  seqNum: 1,
  label: "Deusa da Natureza",
  focus: "Elementos e Gênese",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "m_core_1", label: "Deusa da Natureza", tier: "core", cost: 0, requires: [], description: "Poder Inato: Mãe de Tudo. Aura (50m): Transforma o ambiente em um paraíso biológico. Aliados ganham Regeneração 3 PV/turno. Fardo: O Peso da Criação. Sente a dor de cada planta e animal morrendo in 1km. Exige isolamento meditativo para não enlouquecer.", dx: 0, dy: 0 },

    // RAMO 1: A MÃE DOS ELEMENTOS (Imunidade Mítica e Transmutação Física)
    { id: "m1-p1-1", label: "Adoção do Conceito", tier: "base", cost: 50, requires: ["m_core_1"], description: "Reação Especial | Custo: 10 PE + 4 Essências. Rouba autoria de magia elemental inimiga (Fogo, Raio, Sol, etc) e redireciona de volta com 100% de potência.", dx: -220, dy: -140 },
    { id: "m1-p1-1a", label: "Supressão do Filho Rebelde", tier: "support", cost: 35, requires: ["m1-p1-1"], description: "Modificador. Em vez de redirecionar, suga o elemento letal para o ventre, convertendo-o na Cura Completa de seus PVs e PEs.", dx: -80, dy: -55 },
    { id: "m1-p1-1b", label: "O Castigo da Mãe", tier: "support", cost: 35, requires: ["m1-p1-1"], description: "Passiva. O Chefe inimigo que teve o elemento roubado sofre Vulnerabilidade Absoluta (dobro do dano) contra ele por 3 rodadas.", dx: -70, dy: 70 },
    { id: "m1-p1-2", label: "Fusão Panteísta", tier: "base", cost: 50, requires: ["m_core_1"], description: "Reação/Movimento | Custo: 5 PE. Funde-se à matéria (Terra, Metal, Luz) para ganhar Intangibilidade Perfeita e viajar em alta velocidade.", dx: -130, dy: -230 },
    { id: "m1-p1-2a", label: "Assassinato Interno", tier: "support", cost: 35, requires: ["m1-p1-2"], description: "Modificador | Custo: +3 PE. Funde-se à armadura ou pedras do inimigo para conjurar raízes tóxicas internas, ignorando retaliação.", dx: -20, dy: -95 },
    { id: "m1-p1-2b", label: "Extração de Componentes", tier: "support", cost: 35, requires: ["m1-p1-2"], description: "Passiva. Viajar dentro de crosta terrestre/montanha drena a Essência de Vida do planeta, dobrando seu limite máximo de Essência.", dx: -90, dy: -20 },
    { id: "m1-p1-3", label: "Terraformação do Abismo", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Completa | Custo: 15 PE. Purifica ecossistema num raio de 10km: anula corrupção de domínios inimigos de forma absoluta.", dx: -240, dy: -10 },
    { id: "m1-p1-3a", label: "Oxigênio Vingativo", tier: "support", cost: 35, requires: ["m1-p1-3"], description: "Passiva. O ar purificado regenera aliados, mas age como Gás Mostarda Biológico para inimigos (dano de asfixia/turno).", dx: -85, dy: -50 },
    { id: "m1-p1-3b", label: "Reescrita de Buffs do Mestre", tier: "support", cost: 35, requires: ["m1-p1-3"], description: "Passiva. Desliga permanentemente bônus de terreno a favor que os inimigos teriam no cenário (ex: lodo, trevas).", dx: -60, dy: 80 },
    { id: "m1-p1-4", label: "Convocação Primordial", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Principal | Custo: 10 PE. Conjura cataclismo elemental (fogo solar, tempestade de raios) equivalente à especialidade primária de outras vias.", dx: -50, dy: 180 },
    { id: "m1-p1-4a", label: "A Trindade da Punição", tier: "support", cost: 35, requires: ["m1-p1-4"], description: "Modificador | Custo: +3 PE. Mistura fogo, vento e raio no ataque, ignorando imunidades elementais de forma absoluta (dano misto).", dx: -30, dy: 70 },
    { id: "m1-p1-4b", label: "Alimentar as Feras", tier: "support", cost: 35, requires: ["m1-p1-4"], description: "Modificador | Custo: +2 Essências. Canaliza tempestade para feras/golens, transformando-os em elementais com RD absoluta e dobro de dano.", dx: -90, dy: -20 },

    // RAMO 2: A ARQUITETA DA GÊNESE E ISOLAMENTO
    { id: "m1-p2-1", label: "O Ventre da Natureza", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Completa | Custo: 25 PE + 10 Essências. Envolve inimigo em dimensão isolada com ecossistema agressivo onde suas habilidades operam a 200%.", dx: -10, dy: -225 },
    { id: "m1-p2-1a", label: "Fome Dimensional", tier: "support", cost: 35, requires: ["m1-p2-1"], description: "Passiva. Mundo criado suga 5% da vida máxima e pontos mágicos do inimigo a cada rodada para crescer.", dx: 0, dy: -90 },
    { id: "m1-p2-1b", label: "Barricada de Ébano", tier: "support", cost: 35, requires: ["m1-p2-1"], description: "Modificador | Custo: +5 Essências. Cúpula de raízes indestrutíveis eleva a dificuldade de fuga dimensional para DT 6.", dx: -80, dy: -35 },
    { id: "m1-p2-2", label: "Sobreposição do Éden", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Principal | Custo: 15 PE. Sobrepõe leis de sua dimensão num raio de 100m, mudando a geografia e anulando armadilhas do mestre.", dx: 120, dy: -210 },
    { id: "m1-p2-2a", label: "Gravidade do Ventre", tier: "support", cost: 35, requires: ["m1-p2-2"], description: "Passiva. Ar com densidade de fluido amniótico impõe Lentidão Extrema a inimigos; aliados movem-se livremente.", dx: 80, dy: -35 },
    { id: "m1-p2-2b", label: "O Inverno ou o Verão", tier: "support", cost: 35, requires: ["m1-p2-2"], description: "Modificador | Custo: +3 PE. Aplica dano contínuo elemental absoluto (frio ou fogo solar) em área, limpando outros climas na arena.", dx: 10, dy: -95 },
    { id: "m1-p2-3", label: "O Panteão Quimérico", tier: "base", cost: 50, requires: ["m_core_1"], description: "Passiva. A cada rodada, brotam das paredes da dimensão dois Predadores Botânicos (Nível 5) para atacar o chefe de graça.", dx: 220, dy: -120 },
    { id: "m1-p2-3a", label: "Mutação Devoradora", tier: "support", cost: 35, requires: ["m1-p2-3"], description: "Passiva. Ataques das quimeras aplicam Toque Mutagênico, gerando tumores e debilitação se forem ignorados.", dx: 85, dy: -45 },
    { id: "m1-p2-3b", label: "A Linha de Montagem", tier: "support", cost: 35, requires: ["m1-p2-3"], description: "Passiva. Cospe frutos de cura e pólen alquímico no mapa; aliados curam e limpam efeitos sem gastar ações ou PE.", dx: 20, dy: -92 },

    // RAMO 3: A COROADA DA EVOLUÇÃO ABSOLUTA
    { id: "m1-p3-1", label: "O Fim do Darwinismo", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Principal | Custo: 12 PE. Inteligência Mítica vs Vigor (DT 4): reverte genética do alvo a estágio primitivo, anulando imortalidade e reduzindo atributos pela metade.", dx: 230, dy: 20 },
    { id: "m1-p3-1a", label: "A Extorsão do Sangue", tier: "support", cost: 35, requires: ["m1-p3-1"], description: "Passiva. Inimigo afetado sofre Dano Letal Agravado sempre que tentar lançar magia de nível supremo (Seq. 2 ou 1).", dx: 85, dy: -30 },
    { id: "m1-p3-1b", label: "Epidemia Mitológica", tier: "support", cost: 35, requires: ["m1-p3-1"], description: "Passiva. Colapso genético propaga-se a lacaios e anjos menores na área, desintegrando-os instantaneamente.", dx: 65, dy: -80 },
    { id: "m1-p3-2", label: "Argila da Divindade", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ritual | Custo: 20 PE + 10 Essências. Mistura sua própria carne primordial com anjos caídos para forjar um Golias da Natureza (Seq. 2) sob seu comando.", dx: 170, dy: 140 },
    { id: "m1-p3-2a", label: "Sacrifício Místico", tier: "support", cost: 35, requires: ["m1-p3-2"], description: "Reação Absoluta. O Golias se desintegra para neutralizar 100% de uma magia de aniquilação total de área inimiga.", dx: 80, dy: -45 },
    { id: "m1-p3-2b", label: "O Assentamento do Trono", tier: "support", cost: 35, requires: ["m1-p3-2"], description: "Modificador. Você veste o Golias como armadura biomecânica, ganhando PV temporários e usando seus ataques titânicos.", dx: 15, dy: -95 },
    { id: "m1-p3-3", label: "O Retorno Supremo", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Principal | Custo: 15 PE. Alvo Seq. 2- falha em Autoridade e vira adubo (apagado). Aliado morto resuscita 100% curado de corpo e alma.", dx: 40, dy: 220 },
    { id: "m1-p3-3a", label: "Ressurreição da Fúria", tier: "support", cost: 35, requires: ["m1-p3-3"], description: "Passiva. Aliado ressuscitado ganha acertos críticos garantidos e imunidade a dano por 1 rodada.", dx: -85, dy: -40 },
    { id: "m1-p3-3b", label: "Ceifar Múltiplo", tier: "support", cost: 35, requires: ["m1-p3-3"], description: "Modificador | Gasta toda Essência (mín. 5). Julga toda a horda de lacaios do chefe de uma vez, transformando-os em arbustos.", dx: 0, dy: -95 },
    { id: "m1-p3-4", label: "Partenogênese Divina", tier: "base", cost: 50, requires: ["m_core_1"], description: "Ação Principal | Custo: 12 PE + 4 Essências. Ocultismo vs Vigor (DT 4): gera gestação extrema que causa 5d10 dano e dá luz a monstro quimérico Seq 4 aliado.", dx: 130, dy: 220 },
    { id: "m1-p3-4a", label: "Herança Roubada", tier: "support", cost: 35, requires: ["m1-p3-4"], description: "Passiva. O monstro gerado herda 1 habilidade passiva do chefe original para usar contra ele.", dx: 60, dy: -70 },
    { id: "m1-p3-4b", label: "Reprodução Contagiosa", tier: "support", cost: 35, requires: ["m1-p3-4"], description: "Passiva. Ataques do monstro transmitem a semente, ativando gestação forçada no próximo alvo mordido (efeito cascata).", dx: 80, dy: -30 }
  ]
};

export const MAE_PATH: Path = {
  id: "mae",
  label: "Caminho da Mãe",
  god: "Goddess of Origin",
  description: "O ciclo infinito de crescimento e apodrecimento. A vida como força de expansão e a morte como adubo.",
  color: "#4caf50",
  dimColor: "rgba(76, 175, 80, 0.2)",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    // SEQ 9
    { id: "km9-k1", label: "ESTRATEGISTA DA DECOMPOSIÇÃO", cost: 20, requires: ["m9-p1-1", "m9-p2-1a"], description: "Sementes causam Dano Agravado em Mortos-Vivos/Abismo e florescem no alvo.", dxOffset: 150, dyOffset: -400 },
    { id: "km9-k2", label: "A FLORESTA SENCIENTE", cost: 20, requires: ["m9-p1-2", "m9-p3-1a"], description: "Vinhas enxergam por você. Reação de Espinhos (1d4) se atacarem vinhas.", dxOffset: 150, dyOffset: -400 },
    { id: "km9-k3", label: "MOTOR DO ÉDEN", cost: 20, requires: ["m9-p2-2", "m9-p3-2"], description: "Cura em 100% gera 1 Essência e dá Aura de Vitalidade (+1 dado).", dxOffset: 150, dyOffset: -400 },

    // SEQ 8
    { id: "km8-k1", label: "TRANSPLANTE QUIMÉRICO", cost: 20, requires: ["m8-p1-2", "m9-p1-1"], description: "Cirurgia com matéria vegetal dá +3 AR e Danos Perfurantes por uma cena.", dxOffset: 150, dyOffset: -400 },
    { id: "km8-k2", label: "RESSUSCITAÇÃO NO FIO", cost: 20, requires: ["m8-p1-1", "m9-p2-1"], description: "Uma vez por sessão, traz aliado de 0 PV à vida com massagem no coração.", dxOffset: 150, dyOffset: -400 },
    { id: "km8-k3", label: "O PACIENTE ZERO", cost: 20, requires: ["m8-p2-2", "m8-p3-2"], description: "Injeta Corrupção Sintética: Raio de 3m sofre contágio mental de sanidade.", dxOffset: 150, dyOffset: -400 },

    // SEQ 7
    { id: "km7-k1", label: "ALQUIMISTA BOTÂNICO", cost: 20, requires: ["m7-p1-1", "m9-p1-1"], description: "Cria sementes mutantes: Bomba de Fogo, Parasita Neural ou Escudo de Madeira.", dxOffset: 150, dyOffset: -400 },
    { id: "km7-k2", label: "MALDICAO DO PÂNTANO", cost: 20, requires: ["m7-p1-3", "m9-p2-1"], description: "Apodrece floresta para criar Pântano Fétido: Lento, Envenenado e drena Essência.", dxOffset: 150, dyOffset: -400 },
    { id: "km7-k3", label: "CIRURGIÃO DO ECOSSISTEMA", cost: 20, requires: ["m7-p3-2", "m8-p1-1"], description: "Cura pelo solo: Ao tocar chão natural, cura todos a 5m.", dxOffset: 150, dyOffset: -400 },
    { id: "km7-k4", label: "AVATAR DA ESTAÇÃO", cost: 20, requires: ["m7-p3-1", "m7-p1-3"], description: "Ritual Climático via Livre. Custo de magias reduzido em 1 e +50% cura.", dxOffset: 150, dyOffset: -400 },

    // SEQ 6
    { id: "km6-k1", label: "O JARDIM DE FRANK LEE", cost: 20, requires: ["m6-p1-2", "m9-p1-1"], description: "Custo: 4 PE + 2 Essência. Funde inimigo morto ou solo com sangue em Predador Botânico Tanque aliado. Ele suga vida ao atacar, cura com névoa e explode em esporos se morrer.", dxOffset: 150, dyOffset: -400 },
    { id: "km6-k2", label: "O BANQUETE DE CARNE MÍSTICA", cost: 20, requires: ["m6-p1-4", "m9-p2-2"], description: "Custo: 3 Essência. Fora de combate, usa 2 cadáveres para brotar jardim. Comer os frutos remove 2 de Degradacao de Sanidade, cura PV ao máximo e dá PV temporário.", dxOffset: 150, dyOffset: -400 },
    { id: "km6-k3", label: "A ARMA HOMÚNCULA", cost: 20, requires: ["m6-p1-2", "m6-p3-2"], description: "Custo: 5 PE + 2 Essência. Fora de combate, funde arma com DNA de Chefe recém-morto. Ganha 1 habilidade dele, +2 no Acerto, mas drena 1 PV/turno.", dxOffset: 150, dyOffset: -400 },
    { id: "km6-k4", label: "A PRAGA DO PACIENTE ZERO", cost: 20, requires: ["m6-p2-3", "m8-p3-2"], description: "Custo: 3 Essência. Se você curou veneno/maldição na campanha, seu Miasma de Rejeição passa a carregar essa doença de alto nível, infectando todos na nuvem.", dxOffset: 150, dyOffset: -400 },
    { id: "km6-k5", label: "O CIRURGIÃO QUIMÉRICO", cost: 20, requires: ["m6-p3-1", "m8-p1-2"], description: "Custo: 5 Essência. Ritual (1h) fora de combate. Costura traço monstruoso permanente em aliado por 1 Missão (ex: braço extra). Dá desvantagem em testes Sociais.", dxOffset: 150, dyOffset: -400 },
    { id: "km6-k6", label: "O BIODIGESTOR CÁRMICO", cost: 20, requires: ["m6-p1-1", "m9-p2-2"], description: "Passiva. Abater inimigo sob Esporos de Sangue gera 1 Essência, cura 15 PV e reseta exaustão do aliado que deu o golpe final.", dxOffset: 150, dyOffset: -400 },

    // SEQ 5
    { id: "km5-k1", label: "A ASCENSÃO DO TITÃ DE PRANA", cost: 40, requires: ["m5-p3-1", "m5-p1-1a"], description: "Custo: 15 PE + toda Essência restante. Funde-se à rocha e carvalhos, virando Titã (10m). Causa terremotos, imune a Morte Instantânea e dano mundano; ataques ganham dano de cerco.", dxOffset: 150, dyOffset: -400 },
    { id: "km5-k2", label: "O URSO COLOSSO DA FLORESTA NEGRA", cost: 40, requires: ["m5-p3-1", "m5-p1-1"], description: "Custo: 10 PE + 4 Essência. Vira Urso com armadura de rocha: invulnerável a fogo, frio e eletricidade; causa dano massivo e de cerco.", dxOffset: 150, dyOffset: -400 },
    { id: "km5-k3", label: "A IRA DA MÃE ABSOLUTA", cost: 40, requires: ["m5-p2-1", "m5-p1-3"], description: "1x/Campanha. Se inimigo atolar no Pântano Devorador, videiras o arrastam sob a terra: morte imediata de lacaios; dano contínuo de asfixia em chefes.", dxOffset: 150, dyOffset: -400 },
    { id: "km5-k4", label: "O ECLIPSE DE VERDUM", cost: 40, requires: ["m5-p1-1a", "m9-p1-1"], description: "Custo: 8 Essências. Golem Quimérico (pedra + fungos + videiras) causa dano de impacto, aplica Toxina Cordyceps e absorve cadáveres para curar-se/crescer.", dxOffset: 150, dyOffset: -400 },
    { id: "km5-k5", label: "O CORDYCEPS DO REI ETERNO", cost: 40, requires: ["m5-p2-4", "m5-p2-2"], description: "Custo: 8 PE + 4 Essência. Se monstro chefe/elite morrer, árvore quimérica gigante irrompe do corpo atuando como torre estática que exala miasma e esporos na área.", dxOffset: 150, dyOffset: -400 },

    // SEQ 4
    { id: "km4-k1", label: "A ENCARNAÇÃO DO DEUS ANTIGO", cost: 40, requires: ["m4-p2-2", "m6-p3-2"], description: "Custo: 15 PE + 8 Essências. Transforma-se em quimera de duas criaturas míticas simultaneamente, somando atributos e Ultimates por 1 cena.", dxOffset: 150, dyOffset: -400 },
    { id: "km4-k2", label: "O HOMÚNCULO DA MATRIARCA", cost: 40, requires: ["m4-p1-1", "m8-p1-2"], description: "Custo: 10 PE + 5 Essências. Cria Homúnculo Biológico Perfeito que pensa taticamente, tem fração de sua Essência e pode lançar suas magias de cura da Seq 8/5 de forma independente.", dxOffset: 150, dyOffset: -400 },
    { id: "km4-k3", label: "A QUIMERA DO APOCALIPSE ORGÂNICO", cost: 40, requires: ["m4-p1-2", "m6-p1-1", "m7-p1-3"], description: "Custo: 15 PE + 6 Essências. 1x/sessão. Invoca Titã de 6m de carne e plantas que engole feitiços, aplica Esporos de Sangue ao bater e gera cura pro grupo.", dxOffset: 150, dyOffset: -400 },
    { id: "km4-k4", label: "O CÂNCER DO CAOS ABSOLUTO", cost: 40, requires: ["m4-p2-1", "m6-p3-1"], description: "Custo: 5 Essências. Aplica mutação que bloqueia passiva ou ultimate de chefe inimigo. Se ele tentar forçar o uso da magia bloqueada, sofre 3d10 Dano Irredutível.", dxOffset: 150, dyOffset: -400 },
    { id: "km4-k5", label: "A COLHEITA DO LEVIATÃ", cost: 40, requires: ["m4-p2-3", "m4-p1-2"], description: "Custo: 10 PE + 5 Essências. Sopra alma no tumor do chefe inimigo. As plantas geradas da carne ganham vida e dentes (Quimeras Parasitas), devorando o hospedeiro por dentro.", dxOffset: 150, dyOffset: -400 },
    { id: "km4-k6", label: "O JARDIM DO RETORNO", cost: 40, requires: ["m4-p3-1", "m9-p1-2", "m7-p3-2"], description: "Custo: 10 PE + 4 Essências. Cria Éden de 10m: curas são dobradas; se aliado cair a 0 PV, terra o suga e o ressuscita com 50% de PV via Cura Milagrosa.", dxOffset: 150, dyOffset: -400 },

    // SEQ 3
    { id: "km3-k1", label: "O TRIBUNAL DO SUBMUNDO", cost: 40, requires: ["m3-p2-2", "m3-p1-1"], description: "Custo: 10 PE + 6 Essências. Se inimigo estiver no Caixão Maternal, ativa Julgamento da Morte com DT 6 (quase impossível). Falha causa morte instantânea, deixando apenas o loot.", dxOffset: 150, dyOffset: -400 },
    { id: "km3-k2", label: "A CEIA DO APOCALIPSE", cost: 40, requires: ["m3-p3-2", "m9-p1-1", "m6-p2-1"], description: "Custo: 10 PE + 6 Essências. Inimigos que comeram sua magia sofrem 8d10 Dano Agravado Interno inesquivável; espíritos e plantas brotam de seus torsos como servos.", dxOffset: 150, dyOffset: -400 },
    { id: "km3-k3", label: "A TERRAFORMAÇÃO DO NECROTÉRIO", cost: 40, requires: ["m3-p1-2", "m3-p3-3", "m7-p1-3"], description: "1x/Sessão | Custo: 15 PE + 8 Essências. Funde área (100x100m) em bioma necrótico. Inimigos mortos na área levantam no turno seguinte como Titãs ou Espíritos aliados.", dxOffset: 150, dyOffset: -400 },
    { id: "km3-k4", label: "O CICLO ABSOLUTO", cost: 40, requires: ["m3-p2-1", "m9-p2-2"], description: "Custo: +8 Essências ao usar Retorno à Terra. Toda energia das invocações dissipadas cura 100% dos PV de todo o grupo, remove debuffs e ressuscita aliados com 50% de PV.", dxOffset: 150, dyOffset: -400 },

    // SEQ 2
    { id: "km2-k1", label: "O ÚTERO DO APOCALIPSE", cost: 60, requires: ["m2-p2-1", "m2-p1-2"], description: "Custo: 15 PE + 10 Essências. Drena tudo de área de 50m onde inimigos pisam; transfere para área de 10m onde aliados estão. Cura além do máximo, dá escudos e recupera Mana.", dxOffset: 150, dyOffset: -400 },
    { id: "km2-k2", label: "O BANQUETE DE JUDAS", cost: 60, requires: ["m2-p2-3", "m2-p2-2"], description: "Aciona Última Ceia em massa em raio de 300km; alvos comidos/curados explodem em poltergeists controlados de Seq 4/5.", dxOffset: 150, dyOffset: -400 },
    { id: "km2-k3", label: "A FORJA DOS NOVE REIS", cost: 60, requires: ["m2-p1-1", "m4-p1-1"], description: "Ritual Completo. Funde sua própria Forma Mítica aos 9 Golens. Eles ganham inteligência tática, capacidade de conjurar magias e pragas da Via.", dxOffset: 150, dyOffset: -400 },
    { id: "km2-k4", label: "A PANTOMIMA DOS DEUSES", cost: 60, requires: ["m2-p3-1", "m4-p2-2"], description: "Custo: 15 Essências. Mistura Forma Mítica de Mãe com a do Deus copiado. Acumula todos os bônus físicos, imunidades e RD dos dois.", dxOffset: 150, dyOffset: -400 },

    // SEQ 1
    { id: "km1-k1", label: "O BERÇO DO APOCALIPSE", cost: 60, requires: ["m1-p2-1", "m6-p3-3", "m9-p2-2"], description: "Custo: 15 PE + 8 Essências. Prende o Chefe Divino dentro do seu Mundo Criado (Dimensão Isolada), acelerando o tempo biológico. Ele morre de velhice cósmica em um milissegundo.", dxOffset: 150, dyOffset: -400 },
    { id: "km1-k2", label: "A REDEFINIÇÃO PANTEÍSTA", cost: 60, requires: ["m1-p1-1", "m1-p1-4"], description: "Uma vez por Campanha. Redireciona magia suprema do inimigo e torna-se a dona daquele Caminho elemental; o inimigo perde a Autoridade dele.", dxOffset: 150, dyOffset: -400 },
    { id: "km1-k3", label: "O ALVO OMEBELLA", cost: 60, requires: ["m1-p3-3", "m3-p3-3", "m7-p1-3"], description: "Se sofrer morte definitiva, explode na Árvore Mãe cósmica, que empala, suga e arranca as Características Divinas do inimigo enquanto cura a equipe.", dxOffset: 150, dyOffset: -400 },
    { id: "km1-k4", label: "O MUNDO CARNÍVORO", cost: 60, requires: ["m1-p2-1", "m4-p1-1"], description: "Custo: 20 PE + 10 Essências. Dimensão de Bolso ganha alma e consciência de Homúnculo Colossal em forma de Planeta, atacando inimigos independentemente.", dxOffset: 150, dyOffset: -400 },
    { id: "km1-k5", label: "A PANDEMIA DA GÊNESE NEGRA", cost: 60, requires: ["m1-p3-4", "m5-p2-1"], description: "Gasta todas as Essências e libera Miasma Supremo: inimigos mortos explodem em Árvores de Fogo Negro que atacam outros inimigos e espalham mais praga.", dxOffset: 150, dyOffset: -400 }
  ]
};
