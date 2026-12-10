import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const abismoData: PathwayData = {
    category: "Father of Devils",
    pathway: "CAMINHO DO ABISMO",
    keyAttributes: "Manipulação e Força",
    pvBase: 12,
    pvPorAvanço: 5,
    peBase: 10,
    pePorAvanço: 4,
    vontadeBonus: -1,
    sanidade: 6,
    description: "O Caminho do Abismo é a trilha daqueles que não temem barganhar com as trevas. Seus seguidores são sedutores, criminosos, e demônios em formação, que extraem poder dos desejos e pecados do mundo. Eles começam explorando a fraqueza alheia, mas rapidamente aprendem a invocar poderes profanos e a transformar seus próprios corpos em receptáculos para a malevolência do Abismo.",
    domain: {
        description: "A trilha daqueles que não temem barganhar com as trevas. O seguidor do Abismo extrai poder dos desejos e pecados do mundo.",
        particulas: [
            { name: "Malitia", translation: "Malícia", type: "Objeto/Característica", conceito: "A intenção maligna que corrompe a realidade.", exemplo: "Al Malitia (Manifestar Traço Demoníaco)." },
            { name: "Peccatum", translation: "Pecado", type: "Característica", conceito: "A falha espiritual que serve de combustível.", exemplo: "Il Azi Peccatum (Ler Fraqueza Moral)." }
        ]
    },
    mecanicaUnica: {
        titulo: "O PACTO DA CARNE E A MALÍCIA",
        recurso: {
            nome: "Ecos de Malícia (EM)",
            descricao: "Máximo: Vigor + Força. Energia profana gerada pelo pecado e pela dor ao seu redor. Sangue para os Aspectos Infernais.",
            calculoMaximo: "Vigor + Força"
        },
        habilidades: [
            {
                titulo: "A Colheita Profana (+1)",
                items: [
                    { nome: "Causar Dor Extrema", desc: "Ganhe 1 EM ao infligir um Acerto Crítico ou derrubar um inimigo a 0 PV." },
                    { nome: "Induzir o Pecado", desc: "Inimigo falha em Vontade contra suas provocações, seduções ou ilusões macabras." },
                    { nome: "Sucumbir (O Atalho)", desc: "Falha propositalmente em resistir a uma tentação ou impulso sádico do Mestre/cenário." }
                ]
            },
            {
                titulo: "Manifestação Liberta (Aspectos)",
                items: [
                    { nome: "Invocar Aspecto (Bônus)", custo: "2 EM", desc: "Manifesta a forma real de um Aspecto Infernal por uma cena. Bônus de combate devastadores." },
                    { nome: "Dilema da Carnificina", custo: "+1 EM/turno", desc: "Manter múltiplos Aspectos ativos. Cada um além do primeiro custa 1 EM extra por turno. Zerar EM causa Frenesi." },
                    { nome: "Pacto de Emergência (Reação)", custo: "Válvula Sombria", desc: "Transforma Falha Crítica em Sucesso Total. Ganha +1 Divindade (Balança da Alma) e perde 1 Humanidade." }
                ]
            },
            {
                titulo: "Profanação & Terra Natal",
                items: [
                    { nome: "Macular Ambiente (Ação)", custo: "3 EM", desc: "Área de 10m ganha Vantagem em testes físicos para você; inimigos de Luz/Ordem sofrem -1 dado em rolagens." }
                ]
            },
            {
                titulo: "Aspectos Infernais (Canônicos)",
                items: [
                    { nome: "Manto Luciferiano", desc: "Passivo: +1 AR. Liberto: Asas de morcego (Voo Total e ignora terreno difícil)." },
                    { nome: "Manoplas de Azazel", desc: "Passivo: +1 Briga. Liberto: Garras que causam Danos Agravados (Força + Briga)." },
                    { nome: "Arcada de Belzebu", desc: "Passivo: Recupera 1d10+Vig ao comer carne crua (1x/dia). Liberto: Mordida Letal e Agarrar inevitável." },
                    { nome: "Cauda de Asmodeus", desc: "Passivo: +2 Acrobacia. Liberto: Ataque extra por turno com ferrão de osso (-2 dados)." },
                    { nome: "Desejo de Leviatã", desc: "Passivo: +2 Sedução/Lábia. Liberto: Olhar do Predador (Vontade DT 7 ou Encantado/Paralisado)." },
                    { nome: "Escamas de Belphegor", desc: "Passivo: +2 resistir venenos/doenças. Liberto: +2 Defesa/Absorção vs Beyonder; rebate magias triviais." },
                    { nome: "Impertinência de Mammon", desc: "Passivo: Braços espectrais vestigiais. Liberto: Quatro braços físicos funcionais para armas e escudos extras." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Criminoso", bonus: "Justificativa Profana. Nunca rola Lábia para justificar a si mesmo ou NPCs ações que sirvam ao seu Pecado Capital escolhido.", burden: "Estigma do Pecado. Sua aura 'cheira' ao seu pecado (ex: Ira = Enxofre, Luxúria = Perfume Enjoativo) para outros Beyonders." },
        { seq: "8", nome: "Assassino a Sangue Frio", bonus: "Ressonância da Tentação. Sente automaticamente qual NPC em uma sala é mais suscetível a cometer o seu Pecado Capital escolhido.", burden: "Espelho da Alma. Hipersensível ao seu próprio Pecado nos outros. Ver alguém pecar como você causa dor física ou fúria irracional." },
        { seq: "7", nome: "Assassino em Série", bonus: "Ritual do Vício. Ao assassinar alvo saciando seu Pecado perfeitamente, restaura 100% de PV e PE instantaneamente.", burden: "Fome Crescente. Necessidade biológica de pecar. Se não cometer assassinato ritualístico semanal, carne definha e olhos sangram." },
        { seq: "6", nome: "Diabo", bonus: "Mutação de Pecado. Ganha alteração física permanente (ex: Ira = Chifres, Luxúria = Óleo Afrodisíaco) e bônus de combate automático.", burden: "Perda da Máscara Humana. Mutações são permanentes. Impossível esconder natureza monstruosa sem disfarces pesados ou ilusões mágicas." },
        { seq: "5", nome: "Apóstolo do Desejo", bonus: "Evangelho Profano. Sussurra justificativa mágica; se o alvo tiver faísca do desejo, ele executa o ato pecaminoso instantaneamente.", burden: "Eco do Abismo. Ao usar poder, aliados devem testar Vontade ou são infectados pelo mesmo pecado, arriscando a moralidade do grupo." },
        { seq: "4", nome: "Demônio", bonus: "Afinidade da Corrupção. Imune a danos de Corrupção, Insanidade ou Degeneração (Seq 4-). Bebe loucura como brisa refrescante.", burden: "Anseio pelo Profano. Pureza é veneno. Sofre Dano Agravado de Sagrado e dor excruciante (ácido) em locais santificados ou perto de clérigos." },
        { seq: "3", nome: "Palavra Imunda", bonus: "Palavra que Desfaz. Uma vez por cena, proferir comando na Língua do Abismo (ex: Ira = 'Quebre', Gula = 'Devore-se') que afeta física de objetos.", burden: "Ferida na Realidade. Falar Língua do Abismo gela o ar, faz chão sangrar enxofre e gritos ecoarem. Impossível agir de forma furtiva." },
        { seq: "2", nome: "Arquiduque da Corrupção", bonus: "Domínio do Pecado. Uma vez por arco, área de 1km segue a lei do seu Vício (ex: Inimigos na Gula devoram aliados).", burden: "Trono de Carne. Corpo dissolve-se no território (paredes criam olhos). Onipresente mas preso; dano no domínio é dano na alma." },
        { seq: "1", nome: "Monarca da Depravação", bonus: "Pecado Original. Sussurra corrupção em Conceito Divino (Honra vira Orgulho, Luz vira Radiação), desregulando poderes de Deuses.", burden: "Olhar do Abismo. Agora os Deuses Exteriores te encaram diretamente. Você é o abismo sendo observado. Foco de ódio cósmico." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9_NODES: Sequence = {
  id: "s9-abismo",
  seqNum: 9,
  label: "O Criminoso",
  focus: "Homicídio e Malícia",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "ab_core_9", label: "Criminoso", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Justificativa Profana. Nunca rola Lábia para justificar a si mesmo ou NPCs ações que sirvam ao seu Pecado Capital escolhido. Fardo: Estigma do Pecado. Sua aura 'cheira' ao seu pecado (ex: Ira = Enxofre, Luxúria = Perfume Enjoativo) para outros Beyonders.", dx: 0, dy: 0 },
// RAMO 1: O MESTRE DO HOMICÍDIO (NW)
    { id: "ab9-r1-1", label: "Proficiência Assassina", tier: "base", cost: 15, requires: ["ab_core_9"], description: "Ignora penalidades de armas não convencionais. Dano base de improvisados vira 1d6. Armas reais ganham +1 Dado de acerto.", dx: -220, dy: -150 },
    { id: "ab9-r1-1a", label: "Ferramenta Cruel", tier: "support", cost: 10, requires: ["ab9-r1-1"], description: "Dificulta cura mágica. Críticos com improvisados causam Sangramento.", dx: -85, dy: -55 },
    { id: "ab9-r1-1b", label: "Troca Fluida", tier: "support", cost: 10, requires: ["ab9-r1-1"], description: "Sacar/guardar é Ação Livre. +1 Dano após trocar arma no mesmo turno.", dx: 0, dy: -95 },
    { id: "ab9-r1-2", label: "Golpe Sujo", tier: "base", cost: 15, requires: ["ab_core_9"], description: "Ataque focado: Alvo testa Vigor (DT 3) ou fica Cego ou Lento por 1 rodada. Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "ab9-r1-2a", label: "Oportunismo Sádico", tier: "support", cost: 10, requires: ["ab9-r1-2"], description: "Golpe Sujo vs Alvos com debuff ou Semente causa +2 Dados de Dano.", dx: -85, dy: -55 },
    { id: "ab9-r1-2b", label: "Extrair Agonia", tier: "support", cost: 10, requires: ["ab9-r1-2"], description: "Golpe Sujo Crítico ou Abate gera 1 Eco de Malícia.", dx: 0, dy: -95 },

    // RAMO 2: O PREDADOR SOLTO (N)
    { id: "ab9-r2-1", label: "Instintos das Ruas", tier: "base", cost: 15, requires: ["ab_core_9"], description: "+2 Dados Iniciativa/Percepção em cidades. Nunca é surpreendido por emboscadas.", dx: -10, dy: -225 },
    { id: "ab9-r2-1a", label: "Faro da Vítima", tier: "support", cost: 10, requires: ["ab9-r2-1"], description: "Vantagem para rastrear alvos com HP < 50% ou Amedrontados.", dx: -85, dy: -55 },
    { id: "ab9-r2-1b", label: "Reflexo do Acuado", tier: "support", cost: 10, requires: ["ab9-r2-1"], description: "Em desvantagem numérica: +1 Defesa (Esquiva) vs ataques físicos.", dx: 0, dy: -95 },
    { id: "ab9-r2-2", label: "Fuga Desenfreada", tier: "base", cost: 15, requires: ["ab_core_9"], description: "Ignora Terreno Difícil, escala paredes sem teste e +3m Mov. Custo: 1 PE.", dx: 120, dy: -210 },
    { id: "ab9-r2-2a", label: "Rastro de Destruição", tier: "support", cost: 10, requires: ["ab9-r2-2"], description: "Atravessa inimigos; testa Destreza (DT 3) ou caem Caídos.", dx: -85, dy: -55 },
    { id: "ab9-r2-2b", label: "Adrenalina", tier: "support", cost: 10, requires: ["ab9-r2-2"], description: "Usar após sofrer Dano Letal dá 1d6 PV Temporários.", dx: 0, dy: -95 },

    // RAMO 3: O CULTIVADOR DO CAOS (NE)
    { id: "ab9-r3-1", label: "Toque da Profanação Rápida", tier: "base", cost: 15, requires: ["ab_core_9"], description: "Poder de classe Profanar via Ação Bônus. Custo: 1 EM.", dx: 220, dy: -145 },
    { id: "ab9-r3-1a", label: "Armadilha Sádica", tier: "support", cost: 10, requires: ["ab9-r3-1"], description: "Profanação causa 1d6 Dano de Corrupção (ignora armadura).", dx: -85, dy: -55 },
    { id: "ab9-r3-1b", label: "Corromper o Chão", tier: "support", cost: 10, requires: ["ab9-r3-1"], description: "Impede alvos de usarem Correr ou Desengajar.", dx: 0, dy: -95 },
    { id: "ab9-r3-2", label: "Palavras Peçonhentas", tier: "base", cost: 15, requires: ["ab_core_9"], description: "Ataque planta Semente do Pecado como parte do golpe. Custo: 1 PE.", dx: 230, dy: 20 },
    { id: "ab9-r3-2a", label: "Solo Fértil", tier: "support", cost: 10, requires: ["ab9-r3-2"], description: "Alvos com Semente sofrem Desvantagem vs Germinar.", dx: -85, dy: -55 },
    { id: "ab9-r3-2b", label: "Colheita Prematura", tier: "support", cost: 10, requires: ["ab9-r3-2"], description: "Matar alvo com Semente dormente gera 2 Ecos de Malícia.", dx: 0, dy: -95 }
  ]
};

const SEQ8_NODES: Sequence = {
  id: "s8-abismo",
  seqNum: 8,
  label: "O Anjo Sem Asas",
  focus: "Mutação e Opressão",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "ab_core_8", label: "Assassino a Sangue Frio", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Ressonância da Tentação. Sente automaticamente qual NPC em uma sala é mais suscetível a cometer o seu Pecado Capital escolhido. Fardo: Espelho da Alma. Hipersensível ao seu próprio Pecado nos outros. Ver alguém pecar como você causa dor física ou fúria irracional.", dx: 0, dy: 0 },
// RAMO 1: A GRAVIDADE DO PECADO (NW)
    { id: "ab8-r1-1", label: "Asas Quebradas", tier: "base", cost: 15, requires: ["ab_core_8"], description: "Raio 5m: Testa Força (DT 4) ou Lento + não voa/salta por 2 rd. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "ab8-r1-1a", label: "Peso da Culpa", tier: "support", cost: 10, requires: ["ab8-r1-1"], description: "Alvos com Semente caem Caídos sem teste adicional.", dx: -85, dy: -55 },
    { id: "ab8-r1-1b", label: "Campo de Opressão", tier: "support", cost: 10, requires: ["ab8-r1-1"], description: "Cria fosso gravitacional em área (3x3m) à distância. Custo: 3 PE.", dx: 0, dy: -95 },
    { id: "ab8-r1-2", label: "Agarrão Demoníaco", tier: "base", cost: 15, requires: ["ab_core_8"], description: "Puxa alvo (10m) para perto de você. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "ab8-r1-2a", label: "Aperto Farpado", tier: "support", cost: 10, requires: ["ab8-r1-2"], description: "Puxão causa 1d8 perfurante e -1 Defesa até próximo turno.", dx: -85, dy: -55 },
    { id: "ab8-r1-2b", label: "Encontro Marcado", tier: "support", cost: 10, requires: ["ab8-r1-2"], description: "Puxa alvo contra lâmina de aliado; aliado ataca com Vantagem. Custo: 1 EM.", dx: 0, dy: -95 },

    // RAMO 2: A FORNALHA DE CARNE (N)
    { id: "ab8-r2-1", label: "Chamas Peçonhentas", tier: "base", cost: 15, requires: ["ab_core_8"], description: "Ataque mágico (15m): 1d10 + Vig fogo + Envenenado (1d4 Corrupção/3 rd). Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "ab8-r2-1a", label: "Sangue Fervente", tier: "support", cost: 10, requires: ["ab8-r2-1"], description: "Fere-se para imbuir arma com Chamas Peçonhentas por 3 rodadas.", dx: -85, dy: -55 },
    { id: "ab8-r2-1b", label: "Combustão Necrosante", tier: "support", cost: 10, requires: ["ab8-r2-1"], description: "Alvo envenenado que morre vira poça de ácido (1d6 Corrosão).", dx: 0, dy: -95 },
    { id: "ab8-r2-2", label: "Exalar Corrupção", tier: "base", cost: 15, requires: ["ab_core_8"], description: "Fumaça Negra (5m raio) bloqueia visão; você enxerga misticamente. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "ab8-r2-2a", label: "Miasma Asfixiante", tier: "support", cost: 10, requires: ["ab8-r2-2"], description: "Inimigos na fumaça testam Vigor (DT 3) ou ficam Silenciados.", dx: -85, dy: -55 },
    { id: "ab8-r2-2b", label: "Gás Explosivo", tier: "support", cost: 10, requires: ["ab8-r2-2"], description: "Fumaça detona com fogo/pólvora: 2d6 Dano de Fogo. Custo: 1 EM.", dx: 0, dy: -95 },

    // RAMO 3: A LÍNGUA DA PODRIDÃO (NE)
    { id: "ab8-r3-1", label: "Palavra da Sujeira", tier: "base", cost: 15, requires: ["ab_core_8"], description: "1d8 Psíquico + Vulnerável (+2 dano fixo). Custo: 2 PE.", dx: 220, dy: -145 },
    { id: "ab8-r3-1a", label: "Eco Blasfemo", tier: "support", cost: 10, requires: ["ab8-r3-1"], description: "Afeta segundo alvo a 3m se o primeiro falhar.", dx: -85, dy: -55 },
    { id: "ab8-r3-1b", label: "Blasfêmia Paralisante", tier: "support", cost: 10, requires: ["ab8-r3-1"], description: "Em vez de Vulnerável, aplica Confuso por 1 rodada.", dx: 0, dy: -95 },
    { id: "ab8-r3-2", label: "Praga do Azar", tier: "base", cost: 15, requires: ["ab_core_8"], description: "Dura 3 turnos: Alvo sofre -1 Dado em ataques/defesa. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "ab8-r3-2a", label: "Ferida Carmesim", tier: "support", cost: 10, requires: ["ab8-r3-2"], description: "Todo dano letal sofrido aplica Sangramento. Custo: 1 EM.", dx: -85, dy: -55 },
    { id: "ab8-r3-2b", label: "Pecado Acelerado", tier: "support", cost: 10, requires: ["ab8-r3-2"], description: "Faz Semente dormente germinar instantaneamente sem custo.", dx: 0, dy: -95 }
  ]
};

const SEQ7_NODES: Sequence = {
  id: "s7-abismo",
  seqNum: 7,
  label: "O Assassino em Série",
  focus: "Rituais e Caçada Perfeita",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "ab_core_7", label: "Assassino em Série", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Ritual do Vício. Ao assassinar alvo saciando seu Pecado perfeitamente, restaura 100% de PV e PE instantaneamente. Fardo: Fome Crescente. Necessidade biológica de pecar. Se não cometer assassinato ritualístico semanal, carne definha e olhos sangram.", dx: 0, dy: 0 },
// RAMO 1: O OFICIANTE PROFANO (NW)
    { id: "ab7-r1-1", label: "Rito da Oferenda Menor", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Ritual com corpo: Custo em EM reduzido em 1 pelo resto do dia (mín 0).", dx: -220, dy: -150 },
    { id: "ab7-r1-1a", label: "Foco de Corrupção", tier: "support", cost: 10, requires: ["ab7-r1-1"], description: "Ataques físicos causam Dano de Corrupção ignorando armaduras.", dx: -85, dy: -55 },
    { id: "ab7-r1-1b", label: "Assinatura do Caos", tier: "support", cost: 10, requires: ["ab7-r1-1"], description: "Corpo emite aura de 10m: 1d4 Sanidade/rd e desvantagem investig.", dx: 0, dy: -95 },
    { id: "ab7-r1-2", label: "Invocação Demoníaca", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Invoca Diabo Menor (Seq 7) após padrão de crimes. Custo: 6 PE.", dx: -130, dy: -230 },
    { id: "ab7-r1-2a", label: "Contrato de Ferro", tier: "support", cost: 10, requires: ["ab7-r1-2"], description: "Pula padrão de crimes; sofre 1d10 Dano Letal sacrifício.", dx: -85, dy: -55 },
    { id: "ab7-r1-2b", label: "Besta do Poço", tier: "support", cost: 10, requires: ["ab7-r1-2"], description: "Projeção ganha Brutal e Imunidadade a Fogo.", dx: 0, dy: -95 },

    // RAMO 2: A SABOTAGEM ESPIRITUAL (N)
    { id: "ab7-r2-1", label: "Interferência Ativa", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Reação: -3 Dados em magia ritual/adivinhação inimiga. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "ab7-r2-1a", label: "Silenciar os Mortos", tier: "support", cost: 10, requires: ["ab7-r2-1"], description: "Aniquila espírito da vítima em tentativas de Médium (Seq 7-).", dx: -85, dy: -55 },
    { id: "ab7-r2-1b", label: "Dano de Feedback", tier: "support", cost: 10, requires: ["ab7-r2-1"], description: "Interferência causa 1d8 Dano Psíquico imediato ao conjurador.", dx: 0, dy: -95 },
    { id: "ab7-r2-2", label: "Falsa Conclusão", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Planta provas: Testa Vontade (DT 4) ou aceita sua versão. Custo: 3 PE.", dx: 120, dy: -210 },
    { id: "ab7-r2-2a", label: "Manipulação Causal", tier: "support", cost: 10, requires: ["ab7-r2-2"], description: "Alvo incriminado ganha condição Caçado no próximo arco.", dx: -85, dy: -55 },
    { id: "ab7-r2-2b", label: "Álibi Sobrenatural", tier: "support", cost: 10, requires: ["ab7-r2-2"], description: "Reação se pego: Clone foge e você fica Invisível (2 rd). Custo: 5 PE.", dx: 0, dy: -95 },
    { id: "ab7-r3-1", label: "Ataque de Sangue Frio", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Ataca alvo debufado/não agiu: Ignora 50% AR e +1d8 dano. Custo: 2 PE.", dx: 220, dy: -145 },
    { id: "ab7-r3-1a", label: "Estripador", tier: "support", cost: 10, requires: ["ab7-r3-1"], description: "Dano causa Sangramento Severo (1d4 PV/turno).", dx: -85, dy: -55 },
    { id: "ab7-r3-1b", label: "Foco no Medo", tier: "support", cost: 10, requires: ["ab7-r3-1"], description: "Ataque bem sucedido gera 1 Eco de Malícia automaticamente.", dx: 0, dy: -95 },
    { id: "ab7-r3-2", label: "Fio da Navalha", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Gesto sádico: Alvo testa Vontade ou ganha desvantagem p/ te atacar. Custo: 1 PE + 1 EM.", dx: 230, dy: 20 },
    { id: "ab7-r3-2a", label: "A Cor da Inveja", tier: "support", cost: 10, requires: ["ab7-r3-2"], description: "Alvo perde todos os bônus mágicos de arma/armadura no turno.", dx: -85, dy: -55 },
    { id: "ab7-r3-2b", label: "Reflexo Sádico", tier: "support", cost: 10, requires: ["ab7-r3-2"], description: "Se alvo errar ataque com desvantagem, você ganha Ataque Oportunidade.", dx: 0, dy: -95 },
    { id: "ab7-r4-1", label: "Toque Corruptor", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Vaza essência do pecado: Alvo testa Vontade ou Amaldiçoado. Custo: 3 PE.", dx: 170, dy: 145 },
    { id: "ab7-r4-1a", label: "Drenar Virtude", tier: "support", cost: 10, requires: ["ab7-r4-1"], description: "Falha do alvo gera 2 EM e 1d4 PV Temporários para você.", dx: -85, dy: -55 },
    { id: "ab7-r4-1b", label: "Pecado Permanente", tier: "support", cost: 10, requires: ["ab7-r4-1"], description: "Falha Crítica torna maldição um traço permanente do alvo.", dx: 0, dy: -95 },
    { id: "ab7-r4-2", label: "Convocação de Sombras", tier: "base", cost: 15, requires: ["ab_core_7"], description: "Inimigo sofre -2 Dados Vontade/Sanidade (duram 1h). Custo: 4 PE.", dx: 45, dy: 220 },
    { id: "ab7-r4-2a", label: "Assombração Tangível", tier: "support", cost: 10, requires: ["ab7-r4-2"], description: "Sombras ganham corpo p/ agarrar/desarmar. Custo: 2 EM.", dx: -85, dy: -55 },
    { id: "ab7-r4-2b", label: "Colheita de Terror", tier: "support", cost: 10, requires: ["ab7-r4-2"], description: "Cada falha na Vontade do alvo te concede 1 Eco de Malícia.", dx: 0, dy: -95 }
  ]
};

const SEQ6_NODES: Sequence = {
  id: "s6-abismo",
  seqNum: 6,
  label: "O Diabo",
  focus: "Enxofre e Malevolência",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "ab_core_6", label: "Diabo", tier: "core", cost: 0, requires: [], description: "Poder Inato: Mutação de Pecado. Ganha alteração física permanente (ex: Ira = Chifres, Luxúria = Óleo Afrodisíaco) e bônus de combate automático. Fardo: Perda da Máscara Humana. Mutações são permanentes. Impossível esconder natureza monstruosa sem disfarces pesados ou ilusões mágicas.", dx: 0, dy: 0 },
    { id: "ab6-r1-1", label: "Bola de Fogo Sulfúrica", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Padrão | Custo: 2 PE\nVocê conjura de 1 a 3 bolas de fogo azul-claro que explodem no impacto. Faça um ataque à distância (Destreza) para cada. Cada bola causa 1d8 de Dano de Fogo. Se pelo menos uma acertar, o alvo testa Vigor (DT 3) ou adquire a Condição Envenenado (-1 em testes físicos) por 1 turno devido ao enxofre tóxico.", dx: -220, dy: -140 },
    { id: "ab6-r1-1a", label: "Fogo Aderente", tier: "support", cost: 10, requires: ["ab6-r1-1"], description: "Ação: Passiva | Custo: Nenhum\nO enxofre derrete proteção. Inimigos que falharem no teste de Vigor sofrem a Condição Corrosão, perdendo 1 ponto de Armadura (RD) permanentemente pela chama ácida.", dx: -80, dy: -55 },
    { id: "ab6-r1-1b", label: "Vulcão Direcionado", tier: "support", cost: 10, requires: ["ab6-r1-1"], description: "Ação: Modificador | Custo: +1 Eco de Malícia\nVocê comprime as três esferas num único meteoro tóxico. O ataque torna-se um Cone de 5m, causando 3d10 de Dano de Fogo/Ácido inesquivável (Teste de Reflexos apenas para metade do dano).", dx: -70, dy: 70 },
    { id: "ab6-r1-2", label: "Espada de Magma", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Bônus | Custo: 3 PE\nVocê conjura uma cimitarra de magma incandescente por 1 cena. Ela usa sua Força, causa 2d10 de Dano de Fogo Severo e tem a qualidade Destruidora (ignora Dureza de objetos e corta escudos mundanos como manteiga). O dano desta espada contra criaturas da Luz (Sol/Justiceiro) não é reduzido.", dx: -130, dy: -230 },
    { id: "ab6-r1-2a", label: "Vapor Altamente Tóxico", tier: "support", cost: 10, requires: ["ab6-r1-2"], description: "Ação: Passiva | Custo: Nenhum\nQuando você atinge um alvo, o calor ferve o sangue dele. O ferimento libera fumaça letal. Todos os aliados do inimigo num raio de 2m do alvo atingido sofrem 1d4 de Dano de Veneno (Asfixia).", dx: -20, dy: -95 },
    { id: "ab6-r1-2b", label: "Fenda Vulcânica", tier: "support", cost: 10, requires: ["ab6-r1-2"], description: "Ação: Modificador | Custo: +2 PE\nSe cravar a Espada de Magma no chão, você aciona imediatamente a habilidade Erupção Vulcânica centrado no ponto da lâmina.", dx: -90, dy: -20 },
    { id: "ab6-r1-3", label: "Gaiola de Chamas", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Uso Ofensivo (Padrão): Você conjura uma gaiola de chamas azuis ao redor de inimigos em uma área de 3x3 metros. Ficam Imobilizados na área. Tentar cruzar as barras de fogo causa 2d10 de Dano de Fogo Severo.\nUso Defensivo (Reação): Se atirarem em você, acenda uma chama azul na palma da mão. Você intercepta e solidifica projéteis balísticos no ar, anulando 100% do dano de armas de fogo.", dx: -240, dy: -10 },
    { id: "ab6-r1-3a", label: "Prisão Asfixiante", tier: "support", cost: 10, requires: ["ab6-r1-3"], description: "Ação: Passiva | Custo: Nenhum\nO fogo consome o oxigênio. Inimigos presos na Gaiola devem testar Vigor no início de seus turnos ou sofrerão Dano de Asfixia e não poderão conjurar magias verbais.", dx: -85, dy: -50 },
    { id: "ab6-r1-3b", label: "Estilingue de Chumbo Derretido", tier: "support", cost: 10, requires: ["ab6-r1-3"], description: "Ação: Ação Bônus | Custo: Nenhum\nApós usar a Reação para capturar as balas na mão, você arremessa o chumbo derretido de volta no atirador, causando Dano de Fogo e cegando o alvo se atingir o rosto.", dx: -60, dy: 80 },
    { id: "ab6-r1-4", label: "Erupção Vulcânica", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Completa | Custo: 5 PE + 1 Eco de Malícia\nVocê bate no chão, fraturando o solo num raio de 10 metros. Lava ilusória e real irrompe, causando 3d8 de Dano de Fogo e Impacto. Fendas liberam um Vapor Tóxico: inimigos que sobreviverem ao fogo ficam Envenenados (sofrendo debuffs físicos pesados) até saírem da fumaça amarela.", dx: -50, dy: 180 },
    { id: "ab6-r1-4a", label: "Placas Tectônicas", tier: "support", cost: 10, requires: ["ab6-r1-4"], description: "Ação: Passiva | Custo: Nenhum\nA área da erupção se torna permanentemente acidentada e escorregadia por magma coagulado. Inimigos que tentarem Correr ou Investir na área devem testar Acrobacia ou cairão Derrubados.", dx: -30, dy: 70 },
    { id: "ab6-r1-4b", label: "Gêiser Retardado", tier: "support", cost: 10, requires: ["ab6-r1-4"], description: "Ação: Modificador | Custo: +1 PE\nVocê pode atrasar a erupção do Vapor Tóxico. A lava explode no turno atual, mas o gás mortífero só é ejetado no início do seu próximo turno, pegando curandeiros e suportes inimigos que avançaram para ajudar.", dx: -90, dy: -20 },
    { id: "ab6-r2-1", label: "Palavra do Retardo", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Livre (1x por turno) | Custo: 2 PE\nVocê sussurra o conceito de letargia. Todos os inimigos num raio de 8 metros devem testar Autocontrole (Vontade) (DT 3). Falhas os deixam com a Condição Lento e Entorpecido no turno atual deles (perdem Ação de Movimento e Reação). Perfeito para impedir assassinos ou garantir fugas.", dx: -10, dy: -225 },
    { id: "ab6-r2-1a", label: "Foco no Medo", tier: "support", cost: 10, requires: ["ab6-r2-1"], description: "Ação: Passiva | Custo: Nenhum\nO som gutural afeta o psicológico. Inimigos que falharem na resistência contra o Retardo também sofrem 1d6 de Dano Psíquico (Sanidade).", dx: 0, dy: -90 },
    { id: "ab6-r2-1b", label: "Fúria do Predador", tier: "support", cost: 10, requires: ["ab6-r2-1"], description: "Ação: Ação Livre | Custo: +1 Eco de Malícia\nSe o inimigo perder a velocidade pela Palavra, você realiza imediatamente uma Investida (Movimento + Ataque Básico) contra ele, aproveitando o estado indefeso.", dx: -80, dy: -35 },
    { id: "ab6-r2-2", label: "Sussurro da Ferrugem", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Padrão | Custo: 4 PE + 1 Eco de Malícia\nO sangue do alvo enferruja e coagula. Escolha um alvo a até 15m. Teste disputado de Manipulação + Ocultismo vs Vigor. Se vencer, o alvo sofre 3d10 de Dano de Corrupção (Necrose). O alvo cospe sangue escuro e adquire Sangramento Interno (1d6 Dano Letal no início do próximo turno dele).", dx: 120, dy: -210 },
    { id: "ab6-r2-2a", label: "Colapso Miasmático", tier: "support", cost: 10, requires: ["ab6-r2-2"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo for reduzido a 0 PV por esse ataque, o body dele derrete e explode em fumaça corrupta. Inimigos adjacentes sofrem 2d8 de Dano de Ácido e ficam Enjoados.", dx: 80, dy: -35 },
    { id: "ab6-r2-2b", label: "Sádica Satisfação", tier: "support", cost: 10, requires: ["ab6-r2-2"], description: "Ação: Passiva | Custo: Nenhum\nSempre que o Sussurro for bem-sucedido, a visão grotesca do sangue enferrujado recarrega sua alma: você recupera 1 Eco de Malícia, anulando o custo da magia.", dx: 10, dy: -95 },
    { id: "ab6-r2-3", label: "Palavra da Corrupção", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Padrão | Custo: 4 PE + 1 Eco de Malícia\nVocê profere a essência da putrefação. Escolha uma área (5x5 metros). Os alvos atingidos são cobertos por um líquido negro viscoso. No final do turno, o líquido explode de forma anômala em fragmentos e névoa negra, causando 2d8 de Dano Profano inesquivável. Onde a névoa se assentar, emite a Corrupção do Abismo, dobrando a chance de inimigos na área sofrerem ataques de pânico.", dx: 220, dy: -120 },
    { id: "ab6-r2-3a", label: "Corrupção Pegajosa", tier: "support", cost: 10, requires: ["ab6-r2-3"], description: "Ação: Passiva | Custo: Nenhum\nO líquido negro gruda. Inimigos atingidos pela explosão inicial sofrem penalidade de -1 Dado em rolagens de Esquiva pela duração da cena.", dx: 85, dy: -45 },
    { id: "ab6-r2-3b", label: "Contágio Verbal", tier: "support", cost: 10, requires: ["ab6-r2-3"], description: "Ação: Modificador | Custo: Nenhum\nSe o alvo coberto pela Corrupção tentar proferir feitiços verbais antes da explosão acontecer, ele se engasga com o líquido negro, cancelando o feitiço e sofrendo Dano Adicional instantâneo.", dx: 20, dy: -92 },
    { id: "ab6-r3-1", label: "Linhagem do Trocador de Sombras", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Reação | Custo: 2 PE\n(Gatilho: Receber um ataque que o reduziria a 0 PV). Seu corpo dissolve-se em fumaça sulfúrica e sombras, ignorando 100% do ataque letal. Você ressurge a até 10 metros de distância, mas deixa para trás uma \"Sombra Sólida\" no local, que absorve o golpe no seu lugar. (Limitação: Cooldown de 1 hora narrativa, ou seu corpo perde a coesão física).", dx: 60, dy: -180 },
    { id: "ab6-r3-1a", label: "Furtividade do Abismo", tier: "support", cost: 10, requires: ["ab6-r3-1"], description: "Ação: Passiva | Custo: Nenhum\nEnquanto estiver no resíduo da forma de sombra, você ganha Intangibilidade parcial, ignorando armadilhas físicas de chão e recebendo Vantagem Absoluta (+3 Dados) em Furtividade.", dx: -20, dy: -70 },
    { id: "ab6-r3-1b", label: "Troca Ofensiva", tier: "support", cost: 10, requires: ["ab6-r3-1"], description: "Ação: Modificador | Custo: +1 Eco de Malícia\nA \"Sombra\" deixada para trás não fica inerte; ela explode, agarrando o inimigo e impondo a Condição Imobilizado ao atacante por 1 turno.", dx: -50, dy: -90 },
    { id: "ab6-r3-2", label: "Sangue e Carne Retardantes", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Reação | Custo: 2 PE\n(Gatilho: Ser atingido por ataque físico perfurante, de corte ou balístico). Você contrai os músculos no impacto. A arma afunda na carne elástica, desacelerando. Você reduz o dano do ataque à metade. A arma (or o braço) do inimigo fica \"presa\" dentro de você. O inimigo fica Desarmado ou Agarrado a você até vencer um teste de Força para arrancar a arma da sua biologia.", dx: 170, dy: 140 },
    { id: "ab6-r3-2a", label: "Digestão de Lâminas", tier: "support", cost: 10, requires: ["ab6-r3-2"], description: "Ação: Modificador | Custo: +1 Eco de Malícia\nSua carne corrói a arma mundana presa com fluidos do Abismo, destruindo-a permanentemente no início do próximo turno do inimigo.", dx: 80, dy: -45 },
    { id: "ab6-r3-2b", label: "Expulsão Cinética", tier: "support", cost: 10, requires: ["ab6-r3-2"], description: "Ação: Ação Bônus | Custo: Nenhum\nVocê ejeta violentamente a bala ou a lâmina presa na sua carne, disparando o projétil de volta contra o inimigo como um tiro à queima-roupa (1d8 de Dano).", dx: 15, dy: -95 },
    { id: "ab6-r3-3", label: "Transformação Demoníaca", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Ação Completa | Custo: 3 Ecos de Malícia\nVocê se transforma inteiramente na sua verdadeira forma abissal (Gigante negro, chifres, asas) por todo o combate. Seus atributos de Força, Vigor e Destreza ganham +2 Dados. Sua pele torna-se Armadura Pesada (+5 de RD).\nRemoção de Restrições Mágicas: O custo em PE de TODAS as suas magias do Ramo 1 (Bola de Fogo, Espada) cai pela metade, e o alcance e áreas de efeito de suas magias são Dobrados. O Fardo: Manter a Forma queima sua alma. Você perde 1 PV por turno; se acabar antes do fim da luta, você sofre Exaustão Severa.", dx: 40, dy: 220 },
    { id: "ab6-r3-3a", label: "Banquete de Chamas", tier: "support", cost: 10, requires: ["ab6-r3-3"], description: "Ação: Ação Bônus | Custo: Nenhum\nEnquanto transformado, você pode engolir chamas naturais ou conjuradas próximas a você. Ao fazê-lo, você cura 2d8 PVs, cancelando o fardo da perda de vida.", dx: -85, dy: -40 },
    { id: "ab6-r3-3b", label: "Aura de Imundície", tier: "support", cost: 10, requires: ["ab6-r3-3"], description: "Ação: Passiva | Custo: Nenhum\nInimigos que iniciarem o turno adjacentes ao seu corpo demoníaco testam Vontade ou sofrem 1d6 de Dano Psíquico pelo puro cheiro e visão da morte.", dx: 0, dy: -95 },
    { id: "ab6-r3-4", label: "Cortar o Mal pela Raiz", tier: "base", cost: 15, requires: ["ab_core_6"], description: "Ação: Downtime (Preparação) | Custo: 2 Ecos de Malícia\nSe o Mestre ou NPCs planejam uma emboscada letal contra você nas próximas 24 horas, o seu alarme intuitivo dispara em detalhes. O Mestre é obrigado a lhe revelar o nome/aparência do líder inimigo e o local provável da emboscada. Você embosca a emboscada. O primeiro turno do combate a seu favor é uma Rodada de Massacre: você e seus aliados recebem Vantagem Absoluta (+3 Dados) nas Iniciativas, suas armadilhas têm Dano Dobrado, e o inimigo adquire a Condição Surpreso.", dx: 130, dy: 220 },
    { id: "ab6-r3-4a", label: "Marca do Conspirador", tier: "support", cost: 10, requires: ["ab6-r3-4"], description: "Ação: Passiva | Custo: Nenhum\nO líder inimigo identificado pela sua premonição fica \"marcado\" na sua mente. No combate, todos os seus testes de intimidação ou Palavras da Imundície contra esse líder ignoram as resistências mágicas dele.", dx: 60, dy: -70 },
    { id: "ab6-r3-4b", label: "Fuga Preventiva Perfeita", tier: "support", cost: 10, requires: ["ab6-r3-4"], description: "Ação: Narrativa | Custo: Nenhum\nCaso a ameaça prevista seja um Ser Divino ou Exército impossível de vencer, você usa essa intuição detalhada para garantir uma fuga impecável. O grupo não deixa nenhum rastro mágico ou físico para trás durante as próximas 12 horas de evacuação da cidade.", dx: 80, dy: -30 }
  ]
};

const SEQ5_NODES: Sequence = {
  id: "s5-abismo",
  seqNum: 5,
  label: "O Apóstolo do Desejo",
  focus: "Manipulação Mental e Corrupção",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "ab_core_5", label: "Apóstolo do Desejo", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Evangelho Profano. Sussurra justificativa mágica; se o alvo tiver faísca do desejo, ele executa o ato pecaminoso instantaneamente. Fardo: Eco do Abismo. Ao usar poder, aliados devem testar Vontade ou são infectados pelo mesmo pecado, arriscando a moralidade do grupo.", dx: 0, dy: 0 },
    // RAMO 1: O CULTIVADOR DE SEMENTES
    { id: "ab5-r1-1", label: "A Semente da Profanação", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Bônus | Custo: 3 PE + 1 EM\nPlanta semente invisível (alvo a 50m com emoção forte). Germina com Ação Livre nos próximos 3 turnos, causando 3d8 Dano de Corrupção Mágica (ignora escudos e RD).", dx: -220, dy: -140 },
    { id: "ab5-r1-1a", label: "Colapso Crucial", tier: "support", cost: 20, requires: ["ab5-r1-1"], description: "Ação: Modificador | Custo: Nenhum\nGerminar no momento da ação do alvo anula a ação do inimigo automaticamente e aplica a Condição Atordoado.", dx: -80, dy: -55 },
    { id: "ab5-r1-1b", label: "Degeneração Gradual", tier: "support", cost: 20, requires: ["ab5-r1-1"], description: "Ação: Modificador | Custo: Nenhum\nSemente causa a Condição Degenerando: -1 Dado em Atributos Físicos e 1d6 Dano Psíquico por turno. Parar exige Ação Completa acalmando a mente.", dx: -70, dy: 70 },
    { id: "ab5-r1-2", label: "Sobrecarga Carnal", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Padrão | Custo: 5 PE + 2 EM\nMultiplica emoção do alvo. Teste Vigor (DT 4) ou sofre 5d10 Dano Letal (Biológico). A 0 PV, o coração explode.", dx: -130, dy: -230 },
    { id: "ab5-r1-2a", label: "Distorção de Tempo", tier: "support", cost: 20, requires: ["ab5-r1-2"], description: "Ação: Passiva | Custo: Nenhum\nMesmo se resistir ao teste, a Iniciativa do inimigo vai para a última da fila ou ele perde 1 Ação Padrão.", dx: -20, dy: -95 },
    { id: "ab5-r1-2b", label: "Apatia Involuntária", tier: "support", cost: 20, requires: ["ab5-r1-2"], description: "Ação: Modificador | Custo: Nenhum\nEsvazia o desejo do alvo. O inimigo não pode realizar ataques letais por 1d3 turnos (só defende, recua ou ajuda).", dx: -90, dy: -20 },
    { id: "ab5-r1-3", label: "O Efeito Dominó", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Padrão | Custo: 4 PE\nAlvo sofre 1d8 Dano de Sanidade; aliados dele a até 5m são infectados pela mesma emoção.", dx: -240, dy: -10 },
    { id: "ab5-r1-3a", label: "Histeria Coletiva", tier: "support", cost: 20, requires: ["ab5-r1-3"], description: "Ação: Passiva | Custo: Nenhum\nInimigos infectados por Efeito Dominó não coordenam; magias de Suporte/Buff entre eles têm 50% de chance de falha.", dx: -85, dy: -50 },
    { id: "ab5-r1-3b", label: "Campo de Minas Emocionais", tier: "support", cost: 20, requires: ["ab5-r1-3"], description: "Ação: Modificador | Custo: Nenhum\nPlanta Sementes da Profanação gratuitamente em todos os infectados secundários.", dx: -60, dy: 80 },
    { id: "ab5-r1-4", label: "Arrancar a Racionalidade", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Reação | Custo: 3 PE + 1 EM\nContra magias lógicas/buffs de ordem. Disputa: Manipulação+Ocultismo vs Vontade. Vencer: magia falha e alvo fica Bestial por 1 turno.", dx: -50, dy: 180 },
    { id: "ab5-r1-4a", label: "Drenagem de Sanidade", tier: "support", cost: 20, requires: ["ab5-r1-4"], description: "Ação: Passiva | Custo: Nenhum\nAo quebrar racionalidade do alvo, recupera 2 EM e 1d4 PE.", dx: -30, dy: 70 },
    { id: "ab5-r1-4b", label: "Substituição de Instinto", tier: "support", cost: 20, requires: ["ab5-r1-4"], description: "Ação: Modificador | Custo: Nenhum\nDita o instinto do alvo: ele deve usar Ação de Movimento para fugir do objeto ou pessoa que mais deseja proteger.", dx: -90, dy: -20 },

    // RAMO 2: A ABOMINAÇÃO LÍQUIDA
    { id: "ab5-r2-1", label: "Mar de Pecados", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Movimento | Custo: 4 PE\nLiquefaz-se em lodo negro na cena. Escala paredes/tetos/frestas. Ataques físicos têm 50% de erro. Mover por inimigo causa 1d6 Dano de Corrupção.", dx: -10, dy: -225 },
    { id: "ab5-r2-1a", label: "Rastro de Piche", tier: "support", cost: 20, requires: ["ab5-r2-1"], description: "Ação: Passiva | Custo: Nenhum\nCria Terreno Difícil extremo. Inimigos lá sofrem -1 Dado em ataques físicos no próximo turno.", dx: 0, dy: -90 },
    { id: "ab5-r2-1b", label: "Afogamento Abissal", tier: "support", cost: 20, requires: ["ab5-r2-1"], description: "Ação: Padrão | Custo: Nenhum\nJoga-se no rosto. Vigor + Vontade (DT 4) ou 3d8 Dano Misto (Asfixia/Sanidade) e Cego. Rematerializa atrás dele.", dx: -80, dy: -35 },
    { id: "ab5-r2-2", label: "Fuga Contaminante", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Reação | Custo: 3 PE + 1 EM\nGatilho: dano mágico. Sofre metade do dano. Espirra lodo no conjurador (15m): Vulnerabilidade a Fogo e Psíquico por 2 turnos.", dx: 120, dy: -210 },
    { id: "ab5-r2-2a", label: "Absorção Emocional", tier: "support", cost: 20, requires: ["ab5-r2-2"], description: "Ação: Passiva | Custo: Nenhum\nAbsorve a intenção hostil da magia recebida, curando 1d10 PV.", dx: 80, dy: -35 },
    { id: "ab5-r2-2b", label: "Infiltração Pelos Poros", tier: "support", cost: 20, requires: ["ab5-r2-2"], description: "Ação: Modificador | Custo: +2 EM\nLodo plantado na pele do agressor germina uma Semente da Profanação gratuitamente.", dx: 10, dy: -95 },
    { id: "ab5-r2-3", label: "Tsunami Psicológico", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Completa | Custo: 8 PE + 3 EM\nTsunami de fluido negro (raio 15m). Manipulação+Ocultismo vs Vontade: falha sofre 4d10 Dano Psíquico e Amedrontado (sucesso metade).", dx: 220, dy: -120 },
    { id: "ab5-r2-3a", label: "Terror Paralisante", tier: "support", cost: 20, requires: ["ab5-r2-3"], description: "Ação: Passiva | Custo: Nenhum\nFalha crítica ou margem 2+ causa Catatonia (Paralisia) por 1 turno.", dx: 85, dy: -45 },
    { id: "ab5-r2-3b", label: "Devorar Esperança", tier: "support", cost: 20, requires: ["ab5-r2-3"], description: "Ação: Passiva | Custo: Nenhum\nCada falha inimiga recupera 1 PE e 1 EM.", dx: 20, dy: -92 },
    { id: "ab5-r2-4", label: "Espelho d'Água Negra", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Bônus | Custo: 2 PE\n+3 de RD contra próximo ataque. O atacante sofre seu próprio modificador de dano como Dano Psíquico.", dx: 170, dy: 140 },
    { id: "ab5-r2-4a", label: "Poça de Transmissão", tier: "support", cost: 20, requires: ["ab5-r2-4"], description: "Ação: Modificador | Custo: Nenhum\nPermite se teleportar entre dois espelhos (até 20m) como Ação de Movimento.", dx: 80, dy: -45 },
    { id: "ab5-r2-4b", label: "Distorção da Imagem", tier: "support", cost: 20, requires: ["ab5-r2-4"], description: "Ação: Passiva | Custo: Nenhum\nInimigos a até 2m testam Vontade (Sanidade) ou perdem o ataque corpo a corpo.", dx: 15, dy: -95 },

    // RAMO 3: A SIMBIOSE DO IMORTAL
    { id: "ab5-r3-1", label: "A Simbiose do Desejo", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Completa | Custo: 5 PE + 2 EM\nVincula-se ao desejo do alvo. Fica com 1 PV se o alvo tentar matá-lo (imortalidade condicional). Termina se o alvo abandonar o desejo por 1 turno.", dx: 60, dy: -180 },
    { id: "ab5-r3-1a", label: "Fio Nutritivo", tier: "support", cost: 20, requires: ["ab5-r3-1"], description: "Ação: Passiva | Custo: Nenhum\nToda vez que o alvo simbiotizado age por seu desejo, você recupera 1d10 PV e 1 EM.", dx: -20, dy: -70 },
    { id: "ab5-r3-1b", label: "Transferência de Ruína", tier: "support", cost: 20, requires: ["ab5-r3-1"], description: "Ação: Modificador | Custo: +1 EM\nSe outro inimigo causar dano letal, você fica com 1 PV e o alvo da simbiose sofre metade do dano.", dx: -50, dy: -90 },
    { id: "ab5-r3-2", label: "Leitura de Impulsos", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Bônus | Custo: 2 PE\nLê o log mental de ações do alvo. Próximo teste defensivo/interrupção contra ele ganha +3 Dados.", dx: 40, dy: 220 },
    { id: "ab5-r3-2a", label: "Antecipação Fatal", tier: "support", cost: 20, requires: ["ab5-r3-2"], description: "Ação: Modificador | Custo: Nenhum\nPreparar ataque contra ação lida causa Crítico automático como Ataque Surpresa.", dx: -85, dy: -40 },
    { id: "ab5-r3-2b", label: "Manipulação de Fraqueza", tier: "support", cost: 20, requires: ["ab5-r3-2"], description: "Ação: Modificador | Custo: Nenhum\nSussurro mina confiança: impõe Desvantagem (-2 Dados) na ação/magia lida do alvo.", dx: 0, dy: -95 },
    { id: "ab5-r3-3", label: "A Âncora do Pecado", tier: "base", cost: 30, requires: ["ab_core_5"], description: "Ação: Completa | Custo: 6 PE + 4 EM\nMini-domínio (raio 15m) focado em um pecado. Ações contrárias são proibidas (ex: Sobrevivência impede ataques letais; Ira zera defesa).", dx: 130, dy: 220 },
    { id: "ab5-r3-3a", label: "Campo de Luxúria", tier: "support", cost: 20, requires: ["ab5-r3-3"], description: "Ação: Passiva | Custo: Nenhum\nLuxúria: inimigo que sofre dano letal rola Vontade ou fica Fascinado pelo próprio sangue/agressor.", dx: 60, dy: -70 },
    { id: "ab5-r3-3b", label: "Prisão da Cobiça", tier: "support", cost: 20, requires: ["ab5-r3-3"], description: "Ação: Passiva | Custo: Nenhum\nCobiça: inimigos não arremessam magias de área benéficas ou soltam itens de cura para aliados.", dx: 80, dy: -30 }
  ]
};

const SEQ4_NODES: Sequence = {
  id: "s4-abismo",
  seqNum: 4,
  label: "O Demônio",
  focus: "Controle Psicológico e Dominação Corporal",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "ab_core_4", label: "Demônio", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Afinidade da Corrupção. Imune a danos de Corrupção, Insanidade ou Degeneração (Seq 4-). Bebe loucura como brisa refrescante. Fardo: Anseio pelo Profano. Pureza é veneno. Sofre Dano Agravado de Sagrado e dor excruciante (ácido) em locais santificados ou perto de clérigos.", dx: 0, dy: 0 },

    // RAMO 1: O DEMÔNIO DA MENTE (NW)
    { id: "ab4-r1-1", label: "Ilusão Inesquivável do Desejo", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Padrão | Custo: 4 PE + 1 Eco de Malícia\nVocê projeta o desejo reprimido do alvo no mundo real. O alvo (a até 30m) testa Autocontrole (Vontade) (DT 4). Se falhar, ele sofre alucinações aterrorizantes de si mesmo realizando desejos monstruosos (assassinato de aliados, desejos proibidos) e fica Paralisado e em Frenesi parcial por 1d3 turnos, perdendo a capacidade de distinguir aliados de inimigos. Contra alvos com Semente ativa, a DT sobe para 6.", dx: -220, dy: -150 },
    { id: "ab4-r1-1a", label: "Espelho do Horror", tier: "support", cost: 20, requires: ["ab4-r1-1"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo falhar e atacar um aliado, o aliado atacado sofre adicionalmente 1d8 de Dano Psíquico pelo choque de ser atacado por um companheiro.", dx: -85, dy: -55 },
    { id: "ab4-r1-1b", label: "Desejo Perpetuado", tier: "support", cost: 20, requires: ["ab4-r1-1"], description: "Ação: Modificador | Custo: +1 Eco de Malícia\nExtende a duração do Frenesi parcial em +1 turno e impõe penalidade de -2 Dados em Vontade para todos os testes de resistência do alvo durante a duração.", dx: 0, dy: -95 },
    { id: "ab4-r1-2", label: "Análise do Predador", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Bônus | Custo: 2 PE\nVocê observa e disseca a estratégia do inimigo. Testa Percepção + Ocultismo (DT 3). Sucesso revela: a fraqueza tática (qual atributo é mais baixo), a magia que ele tentará usar no próximo turno e se ele está com HP abaixo de 50%. Você ganha +2 Dados no próximo teste contra esse alvo específico.", dx: -130, dy: -230 },
    { id: "ab4-r1-2a", label: "Dissecção Comportamental", tier: "support", cost: 20, requires: ["ab4-r1-2"], description: "Ação: Passiva | Custo: Nenhum\nO bônus de +2 Dados da Análise agora se aplica a TODOS os testes contra o alvo analisado pela duração do combate, não apenas ao próximo.", dx: -85, dy: -55 },
    { id: "ab4-r1-2b", label: "Vetor de Humilhação", tier: "support", cost: 20, requires: ["ab4-r1-2"], description: "Ação: Ação Livre | Custo: 1 Eco de Malícia\nUse a análise para provocar o alvo precisamente. Ele testa Vontade (DT 4) ou age impulsivamente (Investida imediata contra você), caindo em sua armadilha.", dx: 0, dy: -95 },
    { id: "ab4-r1-3", label: "Implante de Loucura", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Completa | Custo: 6 PE + 2 Ecos de Malícia\nVocê escava a psique do alvo e planta uma Loucura Específica permanente (ex: aracnofobia súbita, crença de que aliados são demônios). O alvo testa Vontade (DT 5). Se falhar, a Loucura é implantada e dura até ser tratada por magia de cura mental de alto nível. Em combate, o Mestre sorteia quando o gatilho da Loucura aparece, causando pânico ou ação autodestrutiva.", dx: -240, dy: -10 },
    { id: "ab4-r1-3a", label: "Loucura Especializada", tier: "support", cost: 20, requires: ["ab4-r1-3"], description: "Ação: Modificador | Custo: Nenhum\nVocê pode escolher a Loucura implantada ao invés de deixar o Mestre definir. O gatilho pode ser configurado para disparar em situações táticas específicas (ex: quando aliados se aproximam).", dx: -85, dy: -50 },
    { id: "ab4-r1-3b", label: "Contágio da Insanidade", tier: "support", cost: 20, requires: ["ab4-r1-3"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo com Loucura Implantada entrar em pânico ou agir contra aliados, cada aliado adjacente (3m) testa Vontade (DT 3) ou adquire 1 Nível de Tensão.", dx: -60, dy: 80 },
    { id: "ab4-r1-4", label: "Estratégia do Mestre Demoníaco", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Ação Livre (1x/combate) | Custo: 3 PE\nNo início do combate, você anuncia um 'Objetivo Secreto Demoníaco' para a batalha (ex: 'Matar o líder no 3º turno' ou 'Fazer dois inimigos se atacarem'). Se você cumprir o objetivo, ganha 4 Ecos de Malícia e todos os seus testes de habilidade ganham +1 Dado pelo resto da cena.", dx: -50, dy: 180 },
    { id: "ab4-r1-4a", label: "Agenda Oculta", tier: "support", cost: 20, requires: ["ab4-r1-4"], description: "Ação: Passiva | Custo: Nenhum\nVocê pode definir dois Objetivos Secretos simultâneos. Cumprir ambos dobra o bônus: 8 Ecos de Malícia e +2 Dados nos testes.", dx: -30, dy: 70 },
    { id: "ab4-r1-4b", label: "Punição do Fracasso", tier: "support", cost: 20, requires: ["ab4-r1-4"], description: "Ação: Passiva | Custo: Nenhum\nSe o objetivo for interrompido por ação inimiga específica, você ganha Reação Imediata gratuita (sem gastar PE ou ação) para agir contra o responsável.", dx: -90, dy: -20 },

    // RAMO 2: O TIRANO DO CORPO (N)
    { id: "ab4-r2-1", label: "Toque da Corrupção Profunda", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Padrão | Custo: 4 PE + 1 Eco de Malícia\nContato físico (ou até 5m). Teste disputado Força + Ocultismo vs Vigor. Sucesso: Você corrompe um sistema orgânico do alvo (escolha: Pulmões = Condição Ofegante; Músculos = Lento e -2 Dados em Força; Visão = Cego por 2 turnos). O efeito dura a cena inteira se o alvo falhar por 2+ de margem.", dx: -10, dy: -225 },
    { id: "ab4-r2-1a", label: "Cascata Orgânica", tier: "support", cost: 20, requires: ["ab4-r2-1"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo já tiver outra condição negativa ativa, o Toque corrompido o segundo sistema orgânico automaticamente (sem escolha adicional).", dx: 0, dy: -90 },
    { id: "ab4-r2-1b", label: "Veneno Demoníaco", tier: "support", cost: 20, requires: ["ab4-r2-1"], description: "Ação: Modificador | Custo: +1 Eco de Malícia\nA corrupção se espalha: ao final de cada turno do alvo, ele testa Vigor (DT 3) ou a condição se agrava em 1 grau (ex: Ofegante → Asfixiado).", dx: -80, dy: -35 },
    { id: "ab4-r2-2", label: "Dominar o Limiar da Dor", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Reação | Custo: 3 PE\nGatilho: Você recebe dano que o reduz abaixo de 50% do HP máximo. Você manipula sua tolerância à dor demoniacamente. O dano é reduzido em 50% e você ganha Frenesi Controlado por 2 turnos: seus ataques físicos causam +1d8 de Dano Extra de Corrupção e você ignora penalidades de ferimentos leves.", dx: 120, dy: -210 },
    { id: "ab4-r2-2a", label: "Ódio Combustível", tier: "support", cost: 20, requires: ["ab4-r2-2"], description: "Ação: Passiva | Custo: Nenhum\nEnquanto no Frenesi Controlado, você ganha 1 Eco de Malícia por turno automaticamente.", dx: 80, dy: -35 },
    { id: "ab4-r2-2b", label: "Anestesia Abissal", tier: "support", cost: 20, requires: ["ab4-r2-2"], description: "Ação: Modificador | Custo: +2 PE\nExtende o Frenesi Controlado por mais 2 turnos adicionais e recupera 2d6 PV ao ativar.", dx: 10, dy: -95 },
    { id: "ab4-r2-3", label: "Convulsão Induzida", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Padrão | Custo: 5 PE + 2 Ecos de Malícia\nVocê envia um pulso de energia corrompida no sistema nervoso do alvo a até 20m. Testa Ocultismo + Manipulação vs Vigor. Sucesso: alvo sofre Convulsão (não pode agir, cai Derrubado, perde sua próxima Ação Padrão). Falha: sofre metade do efeito (perde apenas Ação de Movimento no próximo turno).", dx: 220, dy: -120 },
    { id: "ab4-r2-3a", label: "Sobrecarga Neural", tier: "support", cost: 20, requires: ["ab4-r2-3"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo já estiver com uma condição mental (Amedrontado, Confuso), a Convulsão Induzida não requer teste: é automática.", dx: 85, dy: -45 },
    { id: "ab4-r2-3b", label: "Eco da Dor", tier: "support", cost: 20, requires: ["ab4-r2-3"], description: "Ação: Passiva | Custo: Nenhum\nNo turno seguinte à Convulsão, o alvo testa Vigor (DT 3) ao tentar se levantar ou qualquer ação que exija concentração. Falha causa nova Derrubada.", dx: 20, dy: -92 },

    // RAMO 3: O SENHOR DOS ECOS (NE)
    { id: "ab4-r3-1", label: "Voz do Abismo", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Bônus | Custo: 2 PE\nSua voz carrega a autoridade demoníaca. Ao proferir um comando simples (ex: 'Recue!', 'Largue a arma!', 'Caia!'), alvos humanos e criaturas de Sequência 6 ou inferior testam Vontade (DT 4) ou obedecem involuntariamente por 1 turno. O comando deve ser fisicamente possível de executar.", dx: 60, dy: -180 },
    { id: "ab4-r3-1a", label: "Timbre Irresistível", tier: "support", cost: 20, requires: ["ab4-r3-1"], description: "Ação: Passiva | Custo: Nenhum\nA Voz do Abismo agora afeta criaturas de Sequência 5 e superior (até Sequência 2) sem penalidade adicional.", dx: -20, dy: -70 },
    { id: "ab4-r3-1b", label: "Comando em Cadeia", tier: "support", cost: 20, requires: ["ab4-r3-1"], description: "Ação: Modificador | Custo: +1 PE\nO mesmo comando ressoa em todos os alvos a até 10m que puderem ouvi-lo. Cada um testa separadamente.", dx: -50, dy: -90 },
    { id: "ab4-r3-2", label: "Eco de Malícia Amplificado", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Ação Livre (1x/turno) | Custo: Nenhum\nSempre que um inimigo falhar em qualquer teste de resistência contra seus poderes, você gera +1 Eco de Malícia bônus além do normal. Este efeito acumula: em rodadas com múltiplas falhas inimigas, cada falha gera seu EM extra.", dx: 170, dy: 140 },
    { id: "ab4-r3-2a", label: "Ressonância Infernal", tier: "support", cost: 20, requires: ["ab4-r3-2"], description: "Ação: Passiva | Custo: Nenhum\nQuando você acumular 5+ Ecos de Malícia em um único turno, o próximo poder que usar neste turno tem seu custo de PE reduzido à metade.", dx: 80, dy: -45 },
    { id: "ab4-r3-2b", label: "Colheita de Falhas", tier: "support", cost: 20, requires: ["ab4-r3-2"], description: "Ação: Passiva | Custo: Nenhum\nFalhas Críticas inimigas geram 2 Ecos de Malícia extras ao invés de 1.", dx: 15, dy: -95 },
    { id: "ab4-r3-3", label: "O Pacto da Fraqueza", tier: "base", cost: 30, requires: ["ab_core_4"], description: "Ação: Completa | Custo: 6 PE + 3 Ecos de Malícia\nVocê oferece ao alvo algo que ele deseja desesperadamente (informação, poder, proteção). Testa Manipulação + Ocultismo vs Vontade (DT 5). Sucesso: o alvo firma um Pacto involuntário. Ele não pode te atacar diretamente por 1 cena inteira e você conhece a maior fraqueza mecânica dele (qual condição o incapacita mais). Falha: alvo fica ciente da tentativa e imune por 24h.", dx: 40, dy: 220 },
    { id: "ab4-r3-3a", label: "Cláusula de Submissão", tier: "support", cost: 20, requires: ["ab4-r3-3"], description: "Ação: Passiva | Custo: Nenhum\nO Pacto agora impede o alvo de ordenar que aliados te ataquem indiretamente também. Qualquer tentativa de burlar o Pacto causa 2d8 Dano Psíquico instantâneo ao alvo.", dx: 60, dy: -70 },
    { id: "ab4-r3-3b", label: "Pacto Permanente", tier: "support", cost: 20, requires: ["ab4-r3-3"], description: "Ação: Modificador | Custo: +2 Ecos de Malícia\nA duração do Pacto se torna permanente (até o alvo morrer ou um ritual de purificação ser executado). Quebrar o Pacto causa Dano Agravado de Corrupção de 4d10.", dx: 80, dy: -30 }
  ]
};

const SEQ3_NODES: Sequence = {
  id: "s3-abismo",
  seqNum: 3,
  label: "O Sussurrador / Tagarela",
  focus: "Execução Remota e Ruídos do Abismo",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "ab_core_3", label: "Sussurrador / Tagarela", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Palavra que Desfaz. Comando na Língua do Abismo afeta física de objetos. Fardo: Ferida na Realidade. Língua do Abismo gela o ar, faz chão sangrar enxofre e gritos ecoarem. Impossível agir furtivamente.", dx: 0, dy: 0 },
    // RAMO 1: O SUSSURRO DO ASSASSINO
    { id: "ab3-r1-1", label: "A Frequência do Rancor", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Completa | Custo: 3 PE\nSe tiver item do alvo ou contato visual recente, cria Túnel Fônico Espiritual. Projeta voz na mente do alvo a qualquer distância.", dx: -220, dy: -140 },
    { id: "ab3-r1-1a", label: "Fio Bidirecional", tier: "support", cost: 20, requires: ["ab3-r1-1"], description: "Ação: Passiva | Custo: Nenhum\nTúnel bidirecional: você escuta batimentos, respiração e tudo o que o alvo falar em voz alta.", dx: -80, dy: -55 },
    { id: "ab3-r1-1b", label: "Conexão Epidêmica", tier: "support", cost: 20, requires: ["ab3-r1-1"], description: "Ação: Passiva | Custo: Nenhum\nSe o alvo usar telepatia ou corrente de comando, a conexão salta para a rede dele, afetando todos os aliados dele.", dx: -70, dy: 70 },
    { id: "ab3-r1-2", label: "O Verbo da Parada Cardíaca", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Padrão | Custo: 6 PE + 2 EM\nSussurra 'Morte' no túnel. Vontade+Vigor (DT 5 Divina) ou Morte Súbita (Seq 5-) ou 6d10 Dano de Corrupção Agravado (Seq 4+).", dx: -130, dy: -230 },
    { id: "ab3-r1-2a", label: "Gatilho Condicional", tier: "support", cost: 20, requires: ["ab3-r1-2"], description: "Ação: Modificador | Custo: Nenhum\nGatilho: adormecer. Vítima morre por asfixia/esquecimento respiratório enquanto dorme, garantindo álibi perfeito.", dx: -20, dy: -95 },
    { id: "ab3-r1-2b", label: "Dissonância de Autópsia", tier: "support", cost: 20, requires: ["ab3-r1-2"], description: "Ação: Passiva | Custo: Nenhum\nMorte parece 100% natural. Se investigada misticamente, magia residual explode causando Dano Psíquico severo.", dx: -90, dy: -20 },

    // RAMO 2: O EVANGELHO DO CAOS
    { id: "ab3-r2-1", label: "Tagarelice Enlouquecedora", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Bônus | Custo: 2 PE/turno\nRaio de 20m: inimigos testam Vontade (DT 4) ou ganham Marcador de Loucura (1: sem movimento; 2: Confuso; 3: Bestial/sem magias).", dx: -10, dy: -225 },
    { id: "ab3-r2-1a", label: "Sobrecarga Sensorial", tier: "support", cost: 20, requires: ["ab3-r2-1"], description: "Ação: Passiva | Custo: Nenhum\nInimigos na área ficam Surdos, ignorando ordens. Magias verbais deles têm 50% de chance de falhar.", dx: 0, dy: -90 },
    { id: "ab3-r2-1b", label: "Banquete de Loucura", tier: "support", cost: 20, requires: ["ab3-r2-1"], description: "Ação: Passiva | Custo: Nenhum\nCada inimigo que acumular 2+ Marcadores de Loucura recupera 1 EM para você.", dx: -80, dy: -35 },
    { id: "ab3-r2-2", label: "Dicionário das Hexes", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Reação ou Bônus | Custo: 3 PE\nAlvo (20m) testa Vontade ou sofre Hex: Ferrugem Mental (perde ação), Desnutrição (RD/Resistências caem a 0 por 1 turno) ou Atrofia (Caído/Desarmado).", dx: 120, dy: -210 },
    { id: "ab3-r2-2a", label: "Hex Epidêmico", tier: "support", cost: 20, requires: ["ab3-r2-2"], description: "Ação: Modificador | Custo: +1 EM\nSe o alvo esbarrar ou falar com aliado, o aliado pega o mesmo Hex instantaneamente.", dx: 80, dy: -35 },
    { id: "ab3-r2-2b", label: "Sintaxe do Parasita", tier: "support", cost: 20, requires: ["ab3-r2-2"], description: "Ação: Passiva | Custo: Nenhum\nAo aplicar Desnutrição, ganha a armadura removida do alvo como PV Temporários por 1 rodada.", dx: 10, dy: -95 },

    // RAMO 3: A INTUIÇÃO ASSASSINA
    { id: "ab3-r3-1", label: "O Eco Preventivo", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Reação/Downtime | Custo: 5 PE + 2 EM\nSe prever ataque/emboscada à base, projeta voz e maldições no esconderijo deles, antes de saírem para atacar.", dx: 220, dy: -120 },
    { id: "ab3-r3-1a", label: "Paranoia Invertida", tier: "support", cost: 20, requires: ["ab3-r3-1"], description: "Ação: Modificador | Custo: Nenhum\nAtacantes acreditam que há um traidor no grupo: cancelam emboscada e se atacam internamente no QG.", dx: 85, dy: -45 },
    { id: "ab3-r3-1b", label: "Contra-Magia Divinatória", tier: "support", cost: 20, requires: ["ab3-r3-1"], description: "Ação: Passiva | Custo: Nenhum\nSe ativado por tentativa de adivinhação/espionagem mágica, adivinho sofre 3d10 Dano de Sanidade e seu foco explode.", dx: 20, dy: -92 },
    { id: "ab3-r3-2", label: "A Resposta Sombria", tier: "base", cost: 30, requires: ["ab_core_3"], description: "Ação: Padrão | Custo: 3 PE\nAbençoa cultista ou intercepta preces inimigas. Alvo ganha Força e RD, mas vira agente dormente com Semente de Corrupção.", dx: 170, dy: 140 },
    { id: "ab3-r3-2a", label: "O Alto-Falante Carnal", tier: "support", cost: 20, requires: ["ab3-r3-2"], description: "Ação: Passiva | Custo: Nenhum\nCultista/agente vira torre de transmissão: projeta Tagarelice Enlouquecedora no local onde estiver.", dx: 80, dy: -45 },
    { id: "ab3-r3-2b", label: "Dízimo de Vida", tier: "support", cost: 20, requires: ["ab3-r3-2"], description: "Ação: Livre | Custo: Nenhum\nSe estiver gravemente ferido, mata o cultista/agente remotamente e suga todo o PV dele para si.", dx: 15, dy: -95 }
  ]
};

const SEQ2_NODES: Sequence = {
  id: "s2-abismo",
  seqNum: 2,
  label: "Arquiduque da Corrupção",
  focus: "Soberania do Sangue e Liquefação",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    {
      id: "ab_core_2",
      label: "Arquiduque da Corrupção",
      tier: "core",
      cost: 0,
      requires: [],
      description: "Poder Inato: Domínio do Pecado. Uma vez por arco, área de 1km segue a lei do seu Vício (ex: Inimigos na Gula devoram aliados). Fardo: Trono de Carne. Corpo dissolve-se no território. Onipresente mas preso; dano no domínio é dano na alma.",
      dx: 0,
      dy: 0
    },
    // RAMO 1: A MALÍCIA QUE NUNCA MORRE (A Autoridade da Mente)
    {
      id: "ab2-r1-1",
      label: "A Semente da Malícia",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Completa | Custo: 6 PE + 2 EM\nPlanta semente a até 50m (Vontade DT 6). Se morrer com ela ativa, ressurge consumindo o alvo: Morte Automática ou 10d10 Dano Agravado (se Anjo).",
      dx: -220,
      dy: -140,
      branchId: "mente"
    },
    {
      id: "ab2-r1-1a",
      label: "Propagação de Reflexos",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-1"],
      description: "Ação: Modificador | Custo: Nenhum\nAo ressurgir, a Malícia viaja e destrói instantaneamente todas as vidas extras, clones e backups do hospedeiro.",
      dx: -80,
      dy: -55,
      branchId: "mente"
    },
    {
      id: "ab2-r1-1b",
      label: "Semente Parasita",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-1"],
      description: "Ação: Bônus | Custo: Nenhum\nEspreme a semente no alvo vivo: causa 1d6 Dano Psíquico e drena 1d6 PE por turno dele para recarregar você.",
      dx: -70,
      dy: 70,
      branchId: "mente"
    },
    {
      id: "ab2-r1-2",
      label: "Indução de Sangue-Frio",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Padrão | Custo: 4 PE\nAlvo perde emoções. Se cometer ato cruel sob efeito, sofre Queda: banido por 1d4 turnos ao Abismo e volta corrompido.",
      dx: -130,
      dy: -230,
      branchId: "mente"
    },
    {
      id: "ab2-r1-2a",
      label: "Foco Letal",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-2"],
      description: "Ação: Modificador | Custo: Nenhum\nSe usado em si/aliado, imune a ilusões, dor ou debuffs mentais, e ganha +2 dados contra alvo marcado.",
      dx: -20,
      dy: -95,
      branchId: "mente"
    },
    {
      id: "ab2-r1-2b",
      label: "Dízimo da Depravação",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-2"],
      description: "Ação: Passiva | Custo: Nenhum\nQuando um inimigo cai no Abismo por sua indução, seus EM enchem ao máximo e você cura 25% do PV máximo.",
      dx: -90,
      dy: -20,
      branchId: "mente"
    },
    {
      id: "ab2-r1-3",
      label: "O Branco do Pavor",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Padrão ou Reação | Custo: 4 PE + 1 EM\nCone de 15m. Alvos falham em Vontade DT 5 perdem memória muscular por 2 turnos: só atacam básico ou fogem.",
      dx: -240,
      dy: -10,
      branchId: "mente"
    },
    {
      id: "ab2-r1-3a",
      label: "Amnésia de Batalha",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-3"],
      description: "Ação: Passiva | Custo: Nenhum\nInimigo afetado por Branco do Pavor fica Confuso, esquece quem são os aliados e perde bônus de auras.",
      dx: -85,
      dy: -50,
      branchId: "mente"
    },
    {
      id: "ab2-r1-3b",
      label: "Congelamento Sináptico",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-3"],
      description: "Ação: Reação | Custo: Nenhum\nAtive quando inimigo começa ritual: a magia falha instantaneamente e o PE dele é desperdiçado.",
      dx: -60,
      dy: 80,
      branchId: "mente"
    },
    {
      id: "ab2-r1-4",
      label: "O Abismo no Coração",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Livre (Gatilho) | Custo: 6 PE\nSe inimigo cometer ação cruel na sua frente, é engolido ao Abismo por 1d4 turnos; volta com 2d10 Dano Agravado e -2 Sanidade.",
      dx: -50,
      dy: -310,
      branchId: "mente"
    },
    {
      id: "ab2-r1-4a",
      label: "Depravação Permanente",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-4"],
      description: "Ação: Passiva | Custo: Nenhum\nSe o inimigo banido for Seq 5 ou inferior, morre e seu corpo retorna como Monstro Abissal sob seu controle.",
      dx: -80,
      dy: -50,
      branchId: "mente"
    },
    {
      id: "ab2-r1-4b",
      label: "Isca de Pecado",
      tier: "support",
      cost: 10,
      requires: ["ab2-r1-4"],
      description: "Ação: Bônus | Custo: 2 EM\nProvoca e força o alvo a atacá-lo de forma cruel, ativando o gatilho do Banimento em seu próprio turno.",
      dx: 40,
      dy: -80,
      branchId: "mente"
    },

    // RAMO 2: O SOBERANO DO SANGUE (A Autoridade do Corpo)
    {
      id: "ab2-r2-1",
      label: "Toque do Orifício",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Padrão | Custo: 5 PE + 1 EM\nToque causa 4d10 Dano Corrosão. Turnos seguintes: Vigor DT 5 ou sofre 2d10 Dano Agravado, Cego, Silenciado e Pânico.",
      dx: 220,
      dy: -140,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-1a",
      label: "Ignição Desejosa",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-1"],
      description: "Ação: Modificador | Custo: +2 EM\nO sangue que vaza do alvo pega fogo, causando 1d8 Dano de Fogo em área de 2m para afastar aliados.",
      dx: 80,
      dy: -55,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-1b",
      label: "Mar de Coágulos",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-1"],
      description: "Ação: Passiva | Custo: Nenhum\nO sangue derramado forma poças vivas de Terreno Ácido, ferindo inimigos que passarem por ele.",
      dx: 70,
      dy: 70,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-2",
      label: "Liquefação",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Reação ou Movimento | Custo: 3 PE\nTransforma-se em poça de sangue: anula 100% de um ataque físico e ressurge a até 10m. Permite passar por frestas.",
      dx: 130,
      dy: -230,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-2a",
      label: "Invasão Hemorrágica",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-2"],
      description: "Ação: Modificador | Custo: Nenhum\nSe ressurgir no mesmo espaço do inimigo, coalesce e o agarra, causando 2d8 Dano de Absorção no próximo turno.",
      dx: 20,
      dy: -95,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-2b",
      label: "Rio da Corrupção",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-2"],
      description: "Ação: Passiva | Custo: Nenhum\nA poça de sangue contamina o chão, matando a vida vegetal e apodrecendo magias de terra de Mãe/Gigante.",
      dx: 90,
      dy: -20,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-3",
      label: "Poluição Extrema",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Completa | Custo: 6 PE + 2 EM\nInfecta raio de 30m: causa 2d8 Dano Corrosão/Ácido p/ turno, apaga luz sagrada e desintegra constructos de Paragon.",
      dx: 240,
      dy: -10,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-3a",
      label: "Fervedouro de Desejos",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-3"],
      description: "Ação: Modificador | Custo: +2 PE\nPoluição exala gás alucinógeno: inimigos na área testam Vontade continuamente ou entram em Frenesi.",
      dx: 85,
      dy: -50,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-3b",
      label: "Geometria Corrompida",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-3"],
      description: "Ação: Passiva | Custo: Nenhum\nDeforma o espaço de 30m: inimigos que tentarem sair ou se teleportar reaparecem no centro.",
      dx: 60,
      dy: 80,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-4",
      label: "Clones de Sangue",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Bônus | Custo: 4 PE\nCria até 2 clones perfeitos de sangue coagulado (duram 3 turnos) com seus atributos físicos para atacar.",
      dx: 50,
      dy: -310,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-4a",
      label: "Escudo Líquido",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-4"],
      description: "Ação: Reação | Custo: Nenhum\nSe um aliado sofrer ataque fatal, comanda um clone a se derreter ao redor dele para absorver 100% do dano.",
      dx: 80,
      dy: -50,
      branchId: "corpo"
    },
    {
      id: "ab2-r2-4b",
      label: "Estilhaços de Coágulo",
      tier: "support",
      cost: 10,
      requires: ["ab2-r2-4"],
      description: "Ação: Livre | Custo: 1 EM\nDetona clones à distância in espinhos: causa 3d10 Dano Perfurante e Sangramento Crítico a até 3m.",
      dx: -40,
      dy: -80,
      branchId: "corpo"
    },

    // RAMO 3: A MÁQUINA DE CARNIFICINA (A Fúria Refinada)
    {
      id: "ab2-r3-1",
      label: "Marionetismo Arterial",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Padrão | Custo: 6 PE + 2 EM\nAlvos em 30m testam Vigor ou ficam Paralisados; permite controlar movimentos ou forçá-los a se atacarem.",
      dx: -100,
      dy: 240,
      branchId: "furia"
    },
    {
      id: "ab2-r3-1a",
      label: "Fervura Súbita",
      tier: "support",
      cost: 10,
      requires: ["ab2-r3-1"],
      description: "Ação: Modificador | Custo: 2 EM\nEm vez de paralisar, ordena ebulição reversa causando choque cardíaco e 4d10 Dano de Força/Corrupção limpo.",
      dx: -70,
      dy: 60,
      branchId: "furia"
    },
    {
      id: "ab2-r3-1b",
      label: "Dreno Total",
      tier: "support",
      cost: 10,
      requires: ["ab2-r3-1"],
      description: "Ação: Modificador | Custo: Nenhum\nRasga pele dos inimigos paralisados e puxa o sangue: cura 1d10 PV por inimigo afetado.",
      dx: 30,
      dy: 70,
      branchId: "furia"
    },
    {
      id: "ab2-r3-2",
      label: "Armadura de Sangue",
      tier: "base",
      cost: 15,
      requires: ["ab_core_2"],
      description: "Ação: Bônus | Custo: 3 PE\nGanha +10 de Armadura (RD Absoluta). Sofrer ataques físicos gera retaliação automática de 2d6 Dano Cortante.",
      dx: 100,
      dy: 240,
      branchId: "furia"
    },
    {
      id: "ab2-r3-2a",
      label: "Membros Descartáveis",
      tier: "support",
      cost: 10,
      requires: ["ab2-r3-2"],
      description: "Ação: Reação | Custo: Nenhum\nSacrifica a armadura (perde a RD) para anular completamente um ataque letal/Morte Súbita de Anjo.",
      dx: -30,
      dy: 70,
      branchId: "furia"
    },
    {
      id: "ab2-r3-2b",
      label: "Modelagem Armada",
      tier: "support",
      cost: 10,
      requires: ["ab2-r3-2"],
      description: "Ação: Passiva | Custo: Nenhum\nMolda o sangue em armas gigantes: ataques corporais ignoram escudos físicos e ganham 5m de alcance.",
      dx: 70,
      dy: 60,
      branchId: "furia"
    }
  ]
};

const SEQ1_NODES: Sequence = {
  id: "s1-abismo",
  seqNum: 1,
  label: "Monarca da Depravação",
  focus: "Autoridade do Pecado e Corrosão Cósmica",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    {
      id: "ab_core_1",
      label: "Monarca da Depravação",
      tier: "core",
      cost: 0,
      requires: [],
      description: "Poder Inato: Bonus: Pecado Original. Sussurra corrupção em Conceito Divino, desregulando poderes de Deuses. Fardo: Olhar do Abismo. Agora os Deuses Exteriores te encaram diretamente. Foco de ódio cósmico.",
      dx: 0,
      dy: 0
    },
    // RAMO 1: O REI DA IMUNDÍCIE (Autoridade do Pecado)
    {
      id: "ab1-r1-1",
      label: "Soberania do Pecado",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Livre | Custo: 3 PE\nDomínio sem teste de acerto sobre quem pecou: pode fazê-los ajoelhar (Caído/Imobilizado) ou causar 4d10 Dano Agravado automático.",
      dx: -220,
      dy: -140,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-1a",
      label: "Conversão da Escória",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-1"],
      description: "Ação: Passiva | Custo: Nenhum\nInimigos mortos por Soberania ressuscitam instantaneamente como Extensões da Imundície sob seu controle na cena.",
      dx: -80,
      dy: -55,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-1b",
      label: "Marca da Impureza",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-1"],
      description: "Ação: Modificador | Custo: +1 EM\nAlvos puros (Paladinos/Clérigos) perdem imunidades divinas por 3 turnos e viram alvos da sua Soberania.",
      dx: -70,
      dy: 70,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-2",
      label: "Convocação do Lixo",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Padrão | Custo: 5 PE + 2 EM\nTsunami de lodo/lixo em área de 50x50m: causa 5d10 Dano Impacto/Ácido e cria pântano tóxico permanente.",
      dx: -130,
      dy: -230,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-2a",
      label: "Amálgama de Pesadelos",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-2"],
      description: "Ação: Modificador | Custo: Nenhum\nLixo invocado forma criatura colossal de nível Semideus que atrai aggro inimigo e exala gases venenosos.",
      dx: -20,
      dy: -95,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-2b",
      label: "Arsenal Corrompido",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-2"],
      description: "Ação: Modificador | Custo: Nenhum\nVocê e aliados empunham armas de ossos por 1 cena, ganhando +3 dados de Dano de Corrupção em ataques físicos.",
      dx: -90,
      dy: -20,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-3",
      label: "Banquete de Sangue",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Reação | Custo: 4 PE\nAnula e absorve veneno, ácido, necromancia ou magias corrompidas contra o grupo, convertendo o dano em cura de PV/PE.",
      dx: -240,
      dy: -10,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-3a",
      label: "Refluxo Contaminante",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-3"],
      description: "Ação: Bônus | Custo: Nenhum\nCospe o feitiço inimigo anulado de volta contra o conjurador com dano maximizado no nível do Monarca.",
      dx: -85,
      dy: -50,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-3b",
      label: "Purgação Interna",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-3"],
      description: "Ação: Modificador | Custo: Nenhum\nPurifica e limpa aliados de debuffs e maldições, aumentando seu próprio dano base no próximo turno.",
      dx: -60,
      dy: 80,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-4",
      label: "Vento da Decadência",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Padrão | Custo: 6 PE\nSopro em cone de 30m: causa 6d10 Dano Necrótico, zera armadura física/mágica e desintegra armas comuns.",
      dx: -50,
      dy: -310,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-4a",
      label: "Ventania Sádica",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-4"],
      description: "Ação: Modificador | Custo: +2 EM\nO vento vira vórtice fechado: aplica as Condições Silenciado e Cego (tosse sangue e lodo negro) aos alvos.",
      dx: -80,
      dy: -50,
      branchId: "pecado"
    },
    {
      id: "ab1-r1-4b",
      label: "Poeira de Ossos",
      tier: "support",
      cost: 10,
      requires: ["ab1-r1-4"],
      description: "Ação: Passiva | Custo: Nenhum\nResíduo aéreo pune inimigos que tentarem teleporte ou salto místico na área com Dano Agravado Letal.",
      dx: 40,
      dy: -80,
      branchId: "pecado"
    },

    // RAMO 2: O CORROSOR (Autoridade da Corrosão)
    {
      id: "ab1-r2-1",
      label: "Beijo do Ácido",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Ataque | Custo: 5 PE + 2 EM\nIgnora absorção/escudos e aplica Corrosão Divina no alvo, reduzindo armadura in -5/turno e derretendo PV.",
      dx: 220,
      dy: -140,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-1a",
      label: "Derretimento Acelerado",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-1"],
      description: "Ação: Modificador | Custo: +3 PE\nDestrói completamente barreiras ou escudos divinos em apenas 1 turno, abrindo a defesa do inimigo.",
      dx: 80,
      dy: -55,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-1b",
      label: "Espalhar o Lodo",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-1"],
      description: "Ação: Passiva | Custo: Nenhum\nCorrosão se torna poça no chão: aliados do alvo que se aproximarem adquirem a mesma Corrosão Divina.",
      dx: 70,
      dy: 70,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-2",
      label: "Neblina da Aniquilação",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Completa | Custo: 8 PE\nNévoa em raio de 100m: derrete 100% de escudos mágicos, campos de força e esquiva, zerando a armadura inimiga.",
      dx: 130,
      dy: -230,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-2a",
      label: "Névoa Alucinatória",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-2"],
      description: "Ação: Passiva | Custo: Nenhum\nNévoa induz alucinação de derretimento: inimigos testam Vontade/turno ou perdem ação padrão gritando.",
      dx: 20,
      dy: -95,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-2b",
      label: "Foco Concentrado",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-2"],
      description: "Ação: Modificador | Custo: Nenhum\nConcentra a névoa em um único alvo colossal, multiplicando o poder de corrosão em 5x.",
      dx: 90,
      dy: -20,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-3",
      label: "Derreter Conceitos",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Padrão | Custo: 6 PE + 3 EM\nDerrete leis inorgânicas: desfaz elos de marionetes, contratos ou passivas de redução de dano de chefes.",
      dx: 240,
      dy: -10,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-3a",
      label: "Derreter o Espaço",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-3"],
      description: "Ação: Modificador | Custo: Nenhum\nEncolhe a distância dimensional, trazendo inimigos distantes (até 1km) instantaneamente para o corpo a corpo.",
      dx: 85,
      dy: -50,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-3b",
      label: "Dissolução de Memória",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-3"],
      description: "Ação: Modificador | Custo: Nenhum\nDerrete defesas psíquicas do alvo: causa 3d10 Dano Mental e apaga resistências contra medo/controle.",
      dx: 60,
      dy: 80,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-4",
      label: "Ambiente Degenerativo",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Completa | Custo: 8 PE\nDesmorona a física em raio de 100m (ar queima, água vira ácido): inimigos sofrem lentidão e dano a cada ação.",
      dx: 50,
      dy: -310,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-4a",
      label: "Imunidade Supressiva",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-4"],
      description: "Ação: Passiva | Custo: Nenhum\nMagias de cura de Luz/Vida falham na área, transformam-se em fumaça e curam o Monarca em vez do alvo.",
      dx: 80,
      dy: -50,
      branchId: "corrosao"
    },
    {
      id: "ab1-r2-4b",
      label: "Desgaste Mental",
      tier: "support",
      cost: 10,
      requires: ["ab1-r2-4"],
      description: "Ação: Passiva | Custo: Nenhum\nDrena passivamente 1d4 Ecos de Malícia e 1d4 PE de inimigos na área diretamente para suas barras.",
      dx: -40,
      dy: -80,
      branchId: "corrosao"
    },

    // RAMO 3: AS CHAMAS DO ABISMO (A Fusão Quádrupla Definitiva)
    {
      id: "ab1-r3-1",
      label: "Fogo do Fim do Mundo",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Padrão | Custo: 6 PE + 2 EM\nDispara chamas mistas (8d10 Dano Absoluto). Se imune a fogo, ataca como ácido, veneno ou corrupção de alma.",
      dx: -100,
      dy: 240,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-1a",
      label: "Combustão Prolongada",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-1"],
      description: "Ação: Passiva | Custo: Nenhum\nChamas não apagam e continuam causando 2d10 Dano Misto no início dos próximos 3 turnos.",
      dx: -70,
      dy: 60,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-1b",
      label: "Cinzas Contagiantes",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-1"],
      description: "Ação: Modificador | Custo: +2 EM\nFumaça espalha em área de 5m: causa metade do dano e aplica Envenenado, Em Chamas e Amedrontado.",
      dx: 30,
      dy: 70,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-2",
      label: "Coroa de Chamas",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Bônus | Custo: 5 PE\nCorpo vira fornalha: sofrer ataque corpo a corpo causa 3d8 Dano de Retaliação Misto e corrói a arma do agressor.",
      dx: 100,
      dy: 240,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-2a",
      label: "Vaporização",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-2"],
      description: "Ação: Passiva | Custo: Nenhum\nCalor e ácido vaporizam projéteis físicos a 1m de você, concedendo imunidade a projéteis físicos à distância.",
      dx: -30,
      dy: 70,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-2b",
      label: "Passos Incandescentes",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-2"],
      description: "Ação: Passiva | Custo: Nenhum\nChão onde pisa vira lava tóxica (rastro de chamas) no mapa, ferindo inimigos que passarem.",
      dx: 70,
      dy: 60,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-3",
      label: "Erupção Abissal",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Completa | Custo: 8 PE + 3 EM\nÁrea de 40m explode em lava, veneno e ácido (10d10 Dano Agravado) e arremessa alvos menores pelo ar.",
      dx: -200,
      dy: 180,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-3a",
      label: "Fissura Engolidora",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-3"],
      description: "Ação: Passiva | Custo: Nenhum\nInimigos falhando no teste caem em fendas tóxicas, ficando Imobilizados e soterrados em chamas.",
      dx: -60,
      dy: 60,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-3b",
      label: "Purgação da Vida",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-3"],
      description: "Ação: Passiva | Custo: Nenhum\nIncinera e evapora buffs mágicos, auras de proteção, ilusões ou curas ativas na zona de erupção.",
      dx: 20,
      dy: 70,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-4",
      label: "Lâmina da Ruína",
      tier: "base",
      cost: 15,
      requires: ["ab_core_1"],
      description: "Ação: Livre | Custo: 3 PE\n1x/combate: Próximo ataque corpo a corpo causa dano base + 5d10 Dano Misto e impede cura/ressurreição do alvo.",
      dx: 200,
      dy: 180,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-4a",
      label: "Corte Transdimensional",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-4"],
      description: "Ação: Passiva | Custo: Nenhum\nLâmina corta barreiras dos planos, atingindo alvos intangíveis ou escondidos no Vazio Histórico.",
      dx: -20,
      dy: 70,
      branchId: "chamas"
    },
    {
      id: "ab1-r3-4b",
      label: "Vampirismo das Chamas",
      tier: "support",
      cost: 10,
      requires: ["ab1-r3-4"],
      description: "Ação: Modificador | Custo: +2 EM\nDano causado por este golpe definitivo é convertido em cura para você (restaura 100% de PV se em perigo).",
      dx: 60,
      dy: 60,
      branchId: "chamas"
    }
  ]
};

export const ABISMO_PATH: Path = {
  id: "abismo",
  label: "Caminho do Abismo",
  god: "Father of Devils",
  description: "A trilha daqueles que não temem barganhar com as trevas e extraem poder da malícia.",
  color: "#d32f2f",
  dimColor: "rgba(211, 47, 47, 0.2)",
  sequences: [SEQ9_NODES, SEQ8_NODES, SEQ7_NODES, SEQ6_NODES, SEQ5_NODES, SEQ4_NODES, SEQ3_NODES, SEQ2_NODES, SEQ1_NODES],
  keystones: [
    { id: "kab9-k1", label: "AÇOUGUEIRO IMPLACÁVEL", cost: 20, requires: ["ab9-r1-1", "ab9-r2-2"], description: "Abate corpo a corpo ativa Fuga Desenfreada (Grátis) + Ataque Automático.", dxOffset: 150, dyOffset: -400 },
    { id: "kab9-k2", label: "ARQUITETO DA TRAGÉDIA", cost: 20, requires: ["ab9-r3-1", "ab9-r1-2"], description: "Forçar inimigo em Profanação ativa Semente e Germinar sem defesa.", dxOffset: 150, dyOffset: -400 },
    { id: "kab9-k3", label: "INDULGÊNCIA SOMBRIA", cost: 20, requires: ["ab9-r3-2", "ab9-r2-1"], description: "Sucumbir ao pecado enche EM e ataques ignoram AR. Custo: -1d4 Sanidade.", dxOffset: 150, dyOffset: -400 },

    { id: "kab8-k1", label: "POÇO SEM FUNDO", cost: 20, requires: ["ab8-r1-1", "ab8-r1-2"], description: "Dano inevitável de Corrupção gera EM quando alvos Lentos tentam fugir.", dxOffset: 150, dyOffset: -400 },
    { id: "kab8-k2", label: "MOTOR INFERNAL", cost: 20, requires: ["ab8-r2-1", "ab8-r2-2"], description: "Paga custos de PE com EM ou PV (1:1). Máquina de guerra infinita.", dxOffset: 150, dyOffset: -400 },
    { id: "kab8-k3", label: "PRECE INVERTIDA", cost: 20, requires: ["ab8-r3-1", "ab8-r3-2"], description: "Conjura Maldições como Ação Livre contra alvos em Crítico/Falha Crítica.", dxOffset: 150, dyOffset: -400 },

    { id: "kab7-k1", label: "MESTRE DA CENA", cost: 20, requires: ["ab7-r2-2", "ab9-r1-1"], description: "Indetectável por magias de Semideus (Seq 4) após incriminar alguém.", dxOffset: 150, dyOffset: -400 },
    { id: "kab7-k2", label: "PACTO DO AÇOUGUEIRO", cost: 20, requires: ["ab7-r1-2", "ab7-r3-1"], description: "Funde-se com Projeção: +2d8 Dano Corrupção e imune a medo/controle.", dxOffset: 150, dyOffset: -400 },
    { id: "kab7-k3", label: "LABIRINTO DO TERROR", cost: 20, requires: ["ab7-r3-2", "ab8-r3-1"], description: "Germina todas as Sementes em 10m sem teste. Custo: 4 EM.", dxOffset: 150, dyOffset: -400 },
    { id: "kab7-k4", label: "VÍCIO COMO ARMA", cost: 20, requires: ["ab7-r4-1", "ab7-r4-2"], description: "Força Germinação Imediata e autodestrutiva em alvo. Custo: 4 EM.", dxOffset: 150, dyOffset: -400 },
    { id: "kab7-k5", label: "PROTAGONISTA DO TERROR", cost: 20, requires: ["ab7-r4-2", "ab7-r2-2"], description: "Faz vítima acreditar ser a culpada por seus rituais. Causa catatonia.", dxOffset: 150, dyOffset: -400 },

    { id: "kab6-k1", label: "O ORÁCULO DO SANGUE FRESCO", cost: 20, requires: ["ab6-r3-4", "ab_core_6"], description: "A Premonição Definitiva de Combate: No primeiro turno do combate (ou se um inimigo recém-chegado focar um ataque letal em você), o Mestre é OBRIGADO a revelar em voz alta qual é a Magia, Feitiço ou Habilidade que o inimigo pretendia usar contra você, antes mesmo dele rolar o dado. Sabendo disso, você usa uma Reação Imediata (Custo: 2 Ecos de Malícia) para 'mudar o destino'. Você se reposiciona ou ataca o inimigo primeiro com Vantagem Máxima (+3 Dados), interrompendo a canalização do feitiço letal e deixando o inimigo desorientado." },
    { id: "kab6-k2", label: "A PALAVRA DA ANIQUILAÇÃO", cost: 20, requires: ["ab6-r2-2", "ab6-r2-1"], description: "O One-Shot Sádico: Você funde as Palavras de Poder em um único grito gutural inaudível. Uma vez por sessão, como Ação Padrão (Custo: 6 PE + 4 Ecos de Malícia). Você escolhe um alvo a até 20m. O ataque é automático (ignora teste de defesa de esquiva). O sangue do inimigo coagula instantaneamente. Ele sofre 6d10 de Dano Agravado (Corrupção). Se isso o reduzir a menos de 20% da Vida Máxima, o coração dele para (Morte Súbita). Se ele sobreviver, fica Completamente Paralisado e Silenciado por 1 turno inteiro, vomitando ferrugem." },
    { id: "kab6-k3", label: "O VULCÃO AMBULANTE", cost: 20, requires: ["ab6-r1-4", "ab6-r3-3"], description: "A Forma Mítica Apocalíptica: Quando você estiver em Transformação Demoníaca total, a sua Erupção Vulcânica deixa de ser uma Ação Completa e torna-se uma Ação Bônus. Você não conjura o vulcão no chão; você é o vulcão. A cada passo que der, o chão racha em magma e vapor tóxico é exalado dos seus pulmões demoníacos. Qualquer inimigo que inicie o turno a 5 metros de você sofre os efeitos letais da Erupção Vulcânica automaticamente. A arena inteira se torna um mar de lava tóxica seguindo seus rastros." },
    { id: "kab6-k4", label: "A GAIOLA DA CARNE E FOGO", cost: 20, requires: ["ab6-r3-2", "ab6-r1-3"], description: "O Combo Retaliatório Absoluto: Se um inimigo corpo a corpo atacá-lo com uma arma, e você usar a Reação da Carne Retardante para prender o braço/arma dele dentro do seu corpo, você engatilha a armadilha final. Imediatamente e como Ação Livre (sem gastar PE), você aciona a Gaiola de Chamas. A prisão de fogo azul irrompe ao redor de vocês dois. O inimigo fica preso pelo braço dentro das suas costelas e rodeado por grades de fogo letal. Você, sendo imune a chamas, pode massacrar o inimigo indefeso e encurralado, que será derretido no local se tentar se soltar e correr." },
    { id: "kab6-k5", label: "O CARNICEIRO DE PELE", cost: 20, requires: ["ab6-r3-1", "ab6-r3-4"], description: "O Infiltrador Monstruoso: Você aprende o Ritual do Esfolador Abissal. Durante o Downtime (4 horas de preparo), usando o cadáver fresco de um inimigo que você matou, você arranca a pele dele magicamente e cria um \"Traje de Pele\". Qualquer membro do seu grupo que vestir o Traje se transforma perfeitamente na vítima original. A voz, trejeitos e biometria enganam magias de reconhecimento de médio/alto nível. O usuário ganha acesso a UMA habilidade de Sequência que o morto possuía. O item se desfaz em pó em 24 horas, mas garante a infiltração suprema e a usurpação do poder inimigo para a sua party." },

    { id: "kab5-k1", label: "O MESTRE DAS MARIONETES DE CARNE", cost: 20, requires: ["ab5-r1-1", "ab5-r1-4"], description: "Se alvo com Semente falhar por 2+ margem contra Colapso Crucial, cérebro dele quebra e ele vira Marionete de Carne sob seu controle total no combate." },
    { id: "kab5-k2", label: "A ERUPÇÃO DO ABISMO", cost: 20, requires: ["ab5-r2-1", "ab5-r2-3"], description: "Na forma de Mar de Pecados, gasta Ação Completa (8 PE + 5 EM) para detonar seu corpo. Causa 8d10 Dano Agravado Misto (Físico + Sanidade) em raio de 30m e corrompe a área." },
    { id: "kab5-k3", label: "O JARDIM DAS SEMENTES PODRES", cost: 20, requires: ["ab5-r1-1", "ab5-r1-3"], description: "1x por sessão (Ação Completa, 8 PE + 4 EM): planta Semente da Profanação em todos os inimigos (max 10) sentindo emoção forte a até 50m. Pode germinar todas no mesmo turno." },
    { id: "kab5-k4", label: "IMORTALIDADE PARASITÁRIA", cost: 20, requires: ["ab5-r3-1", "ab5-r3-3"], description: "Elo de Simbiose com Chefe corta todo dano sofrido pela metade e transfere a outra metade a ele. A 0 PV, drena a vida dele causando 3d10 Dano Agravado. Se matá-lo, você ressuscita." },
    { id: "kab5-k5", label: "O APÓSTOLO DA RUÍNA", cost: 20, requires: ["ab5-r1-2", "ab5-r3-2"], description: "Reação (5 PE + 3 EM) ao ver alvo executar ação lida por Leitura de Impulsos: injeta Sobrecarga Carnal. Efeito triplica, mas alvo sofre Morte Súbita se HP < 30% ou 5d10 Dano de Colapso." },
    { id: "kab5-k6", label: "O ASSASSINATO CONCEITUAL", cost: 20, requires: ["ab5-r1-1", "ab_core_7"], description: "Plante Semente sem detonar e use Ritual do Vício (Ação Completa). Se alvo tiver < 30% HP, morre instantaneamente. Se matar chefe, cura PV/PE ao máximo." },
    { id: "kab5-k7", label: "O FANTASMA PARANOICO", cost: 20, requires: ["ab5-r2-1", "ab_core_6"], description: "Ao sofrer ataque surpresa/magia oculta fora da visão, Premonição de Malícia ativa Mar de Pecados gratuitamente (sem gastar PE/ações), fazendo o ataque passar reto." },
    { id: "kab5-k8", label: "O CÁRCERE DA LUXÚRIA", cost: 20, requires: ["ab5-r1-3", "ab_core_8"], description: "Ação Padrão (6 PE + 4 EM): granada de Gás Hormonal infundida com Catalisador. Área de 15m. Alvos testam Vontade (DT 5) ou atacam aliados ou entram em convulsão (Atordoados)." },
    { id: "kab5-k9", label: "A IMORTALIDADE DO CRIMINOSO", cost: 20, requires: ["ab5-r3-1", "ab_core_9"], description: "Gastando 3 EM, vincula a Simbiose do Desejo a uma função biológica inevitável do alvo (respirar). Alvo só quebra o elo se morrer, tornando sua imortalidade absoluta." },
    { id: "kab5-k10", label: "A PALAVRA DA BIZARRIA FINAL", cost: 20, requires: ["ab5-r1-4", "ab_core_6"], description: "Ação Completa (8 PE + 5 EM) dita 'SUCUMBA' a alvo a até 15m. Sem defesa mágica: Racionalidade é Arrancada (perde feitiços/ações lógicas) e sofre 5d10 Dano Agravado." },

    { id: "kab4-k1", label: "ANATOMIA DO TERROR", cost: 20, requires: ["ab4-r1-1", "ab4-r2-1"], description: "Combo Psico-Físico: Usar Ilusão Inesquivável do Desejo e Toque da Corrupção Profunda no mesmo turno contra o mesmo alvo. A Ilusão não requer ação separada; ela é ativada automaticamente no momento do Toque. O alvo testa ambas as resistências com -2 Dados em cada uma." },
    { id: "kab4-k2", label: "O DEMÔNIO IMPARÁVEL", cost: 20, requires: ["ab4-r2-2", "ab4-r2-3"], description: "Ao ativar Dominar o Limiar da Dor, você imediatamente dispara Convulsão Induzida em todos os inimigos a até 10m gratuitamente (sem custo de PE ou EM). O choque de ver você absorver dano e contra-atacar enfraquece a resistência nervosa inimiga." },
    { id: "kab4-k3", label: "O ARQUITETO DA PSICOSE", cost: 20, requires: ["ab4-r1-3", "ab4-r3-1"], description: "Usa Voz do Abismo em alvo com Loucura Implantada: o comando ativa o gatilho da Loucura instantaneamente como parte do mesmo efeito, sem ação adicional. Se o alvo obedecer ao comando E entrar em pânico pela Loucura no mesmo turno, você ganha 3 Ecos de Malícia." },
    { id: "kab4-k4", label: "O PACTO DO INFERNO ABSOLUTO", cost: 20, requires: ["ab4-r3-3", "ab4-r3-2"], description: "Ao firmar um Pacto da Fraqueza com sucesso, o alvo pactado passa a gerar 2 Ecos de Malícia para você por turno automaticamente (enquanto vivo). Se o alvo morrer enquanto o Pacto está ativo, você absorve a energia: cura 100% de PV e PE instantaneamente." },

    { id: "kab3-k1", label: "O EVANGELHO DO APOCALIPSE", cost: 20, requires: ["ab3-r1-1", "ab3-r2-1"], description: "1x por sessão (Ação Completa, 8 PE + 4 EM): conecta Tagarelice Enlouquecedora em todos os inimigos num raio de 1 km. Alvos fracos entram em Coma ou Frenesi instantaneamente." },
    { id: "kab3-k2", label: "A SENTENÇA DE MORTE ANTECIPADA", cost: 20, requires: ["ab3-r3-1", "ab3-r1-2"], description: "Se Eco Preventivo detectar que Chefe planeja ataque/ritual, conjura Verbo da Parada Cardíaca preventivamente. Boss inicia luta com menos PV e debuff severo de Dano Mental." },
    { id: "kab3-k3", label: "O CULTO DO SUSSURRO", cost: 20, requires: ["ab3-r3-2", "ab3-r2-2"], description: "Abençoados (cultistas) ou amaldiçoados (Hex) viram Portadores. Quem estiver a 2m deles sofre Dano de Sanidade constante e ouve os murmúrios do Abismo." },

    { id: "kab2-k1", label: "O IMORTAL DA MALÍCIA", cost: 20, requires: ["ab2-r1-1", "ab2-r2-2"], description: "Antes da batalha, espalhe 10 gotas de sangue e plantação de Semente. Se morto, ressurge com PV completo de qualquer gota/lacaio próximo a até 1km." },
    { id: "kab2-k2", label: "A PANDEMIA PROFANA", cost: 20, requires: ["ab2-r2-1", "ab2-r3-1"], description: "1x/sessão (Ação Completa, 10 PE + 5 EM): Onda de 50m. Inimigos testam Vigor+Vontade (DT 6) ou sofrem 6d10 Dano Agravado. Olhos/boca explodem e área vira pântano ácido por 3 rodadas." },
    { id: "kab2-k3", label: "O CONVERTER DE LOUCURA", cost: 20, requires: ["ab_core_2", "ab2-r1-2"], description: "Se sofrer controle mental, quebra o feitiço e o inimigo sofre Obsessão Paralisante. Ganha 1 Ação Bônus por 2 turnos para controlar as ações dele." },
    { id: "kab2-k4", label: "A ANIQUILAÇÃO DA MENTE ESPELHADA", cost: 20, requires: ["ab2-r1-1", "ab2-r1-2"], description: "No momento da ressurreição via Semente de Malícia, destrói simultaneamente todos os backups, avatares, clones e substitutos do alvo em qualquer dimensão." },
    { id: "kab2-k5", label: "O MONARCA DOS FLUIDOS", cost: 20, requires: ["ab2-r2-3", "ab2-r2-1"], description: "1x/sessão (Ação Completa, 10 PE + 5 EM): Controla fluidos em 50m. Aliados curam 2d10 PV/turno. Inimigos sofrem 5d10 Dano Agravado e ficam Cegos, Surdos e Paralisados por 1 turno." },

    { id: "kab1-k1", label: "O PESADELO MANIFESTO", cost: 50, requires: ["ab1-r1-1", "ab1-r3-2"], description: "Forma Mítica: Invulnerável a ataques não divinos/Grau 0. Inimigos a até 100m que respirarem o ar perdem passivamente 2d10 PV e 1d10 Sanidade por turno." },
    { id: "kab1-k2", label: "A LEI DO FIM INEVITÁVEL", cost: 50, requires: ["ab1-r2-1", "ab1-r2-3"], description: "1x/sessão (Ação Completa): Aponta para defesa/passiva divina de imortalidade ou invencibilidade e derrete o conceito dela permanentemente." },
    { id: "kab1-k3", label: "O INFERNO DE QUATRO CAMADAS", cost: 50, requires: ["ab1-r3-1", "ab1-r2-2"], description: "Combo: Cobre área de 50m com névoa corrosiva (zera armaduras) e ignita com fogo nefasto, aplicando crítico automático e 2x de dano." },
    { id: "kab1-k4", label: "A ONIPRESENÇA DA SUJEIRA", cost: 50, requires: ["ab1-r1-2", "ab2-r2-2"], description: "Lodo ou esgotos servem de spawn: teleporte livre entre poças no planeta. Se morto, ressurge com PV total de qualquer sujeira a até 1km no turno seguinte." },
    { id: "kab1-k5", label: "O VEREDITO DO MONARCA", cost: 50, requires: ["ab1-r1-1", "ab1-r3-4"], description: "Reação Imediata a magias de Semideus+: Dita palavra na língua do Abismo, fazendo o feitiço colapsar no peito do atacante e causando a ele o dano correspondente." }
  ]
};
