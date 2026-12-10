import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const padreVermelhoData: PathwayData = {
    category: "Calamity of Destruction",
    pathway: "CAMINHO DO PADRE VERMELHO",
    keyAttributes: "Inteligência e Destreza",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 10,
    pePorAvanço: 4,
    vontadeBonus: 2,
    sanidade: 7,
    description: "O Caminho do Padre Vermelho é a personificação da guerra, mas não do combate selvagem, e sim da guerra como uma arte. Seus seguidores são caçadores ardilosos, piromaníacos táticos, conspiradores brilhantes e, por fim, generais divinos. Eles veem o campo de batalha como um tabuleiro de xadrez e o fogo como sua peça mais poderosa. Um Padre Vermelho não apenas luta; ele provoca, manipula e comanda, usando a fúria dos outros e a sua própria chama interior para incinerar inimigos e inspirar legiões.",
    domain: {
        description: "Guerra como uma arte, intriga e chama da conspiração.",
        particulas: [
            { name: "Polemos", translation: "Guerra", type: "Tática", conceito: "Governa o campo de batalha e logística.", exemplo: "Am Ivi Polemos (Proteger com Guerra) — Bônus tático." },
            { name: "Mekhane", translation: "Intriga", type: "Manipulação", conceito: "Conspiração e desvios morais.", exemplo: "Mekhane Azi (Intriga com Informação) — Boatos misticamente eficazes." },
            { name: "Pyrrhos", translation: "Fogo do Ardil", type: "Provocação", conceito: "Queima a paciência e as paixões.", exemplo: "Im Eli Pyrrhos (Atacar com Ardil) — Fogo humilhante e doloroso." }
        ]
    },
    mecanicaUnica: {
        titulo: "A FÚRIA TÁTICA",
        recurso: {
            nome: "Fervor",
            descricao: "Máximo: Inteligência. Representa o momentum emocional e estratégico do combate, a 'temperatura' da batalha. Alimentado pela discórdia, paixão e caos do combate.",
            calculoMaximo: "Inteligência"
        },
        habilidades: [
            {
                titulo: "Acumulando Fervor (+1)",
                items: [
                    { nome: "Provocação Bem-Sucedida", desc: "Um inimigo falha em um teste para resistir a uma de suas habilidades de Provocação ou Intimidação." },
                    { nome: "Exploração de Fraqueza", desc: "Você acerta um ataque em um alvo que você analisou com Investigação de Fraqueza." },
                    { nome: "Escalada de Conflito", desc: "Um inimigo sofre dano de uma fonte de Fogo (sua ou de um aliado) ou é derrotado em combate." }
                ]
            },
            {
                titulo: "Comandos do Estrategista (Gastos)",
                items: [
                    { nome: "Investida Coordenada (Bônus)", custo: "1 Fervor", desc: "Um aliado que possa te ouvir usa a reação para se mover metade do deslocamento e atacar imediatamente." },
                    { nome: "Fogo de Supressão (Bônus)", custo: "2 Fervor", desc: "Designa um ponto. Próximo aliado atacando aquela zona ganha +2 dados na rolagem de ataque." },
                    { nome: "Sacrifício Tático (Reação)", custo: "2 Fervor", desc: "Força teste de Vontade no inimigo que atacou aliado; se falhar, ele deve te atacar em vez do aliado." }
                ]
            },
            {
                titulo: "Chamas da Conquista (Modificadores)",
                items: [
                    { nome: "Fogo Que Pensa", custo: "1 Fervor", desc: "Feitiço de fogo de alvo único ignora cobertura ou muda de trajetória (curvas) para acertar alvo visível." },
                    { nome: "Explosão Controlada", custo: "1 Fervor", desc: "Escolha alvos (até sua Inteligência) na área de explosão para serem imunes ao dano de fogo." },
                    { nome: "Conflagração", custo: "3 Fervor", desc: "Ao acertar alvo com Fogo, ele explode. Inimigos adjacentes sofrem metade do dano causado ao alvo principal." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Caçador", bonus: "Sentidos de Predador. Nunca rola dados para rastrear alvo ferido ou assustado; a trilha física brilha como uma linha vermelha incandescente.", burden: "Insônia do Predador. Incapaz de se sentir seguro no conforto civilizado. Compulsão por armadilhas no próprio quarto e dormir armado." },
        { seq: "8", nome: "Provocador", bonus: "Língua Incendiária. Se insultar um alvo focando em fraqueza, ele deve passar em VontadeTerrível ou perde racionalidade tática para te atacar cegamente.", burden: "Fobia da Paz. Diplomacia pacífica queima sua alma. Fisicamente incapaz de pedir desculpas ou recuar de insulto sem sentir dor aguda." },
        { seq: "7", nome: "Piromaníaco", bonus: "Habitat Ígneo. Imunidade a dano de fogo não-mágico, fumaça e calor extremo. Roupas não queimam em incêndios mundanos.", burden: "Fome Térmica. Corpo fornalha exige fogo por perto para não sentir frio doentio. Compulsão por queimar papéis ou fósforos constantemente." },
        { seq: "6", nome: "Conspirador", bonus: "Grande Imagem. Ao coletar pistas, o Mestre revela o plano inimigo sem testes. Aliados seguindo seu plano têm Sucesso Automático na 1ª ação tática.", burden: "Paranoia Perfeita. Vê toda bondade de aliado como conspiração. Esconde segredos vitais do próprio grupo." },
        { seq: "5", nome: "Ceifeiro", bonus: "Eixo da Morte. Vê o ponto fraco exato de seres ou estruturas. Ataques naquele ponto ignoram armadura/resistência e causam dano máximo.", burden: "Visão do Abate. Cérebro foca na jugular de todos, mesmo aliados. Visão do mundo como açougue destrói capacidade de amar." },
        { seq: "4", nome: "Cavaleiro Sangue de Ferro", bonus: "Corpo de Aço. Se mulher, torna-se homem irreversivelmente. Ganha densidade de aço: imune a ataques físicos cortantes/perfurantes de origem mundana.", burden: "Alma da Legião. Força vital ligada aos aliados sob comando. Se um aliado sob seu comando morrer, sofre dano espiritual e físico dilacerante (PV/SAN)." },
        { seq: "3", nome: "Bispo de Guerra", bonus: "Zona de Guerra. Cuspindo autoridade, proíbe teleporte, invisibilidade, fuga ou cura profunda em uma área por uma cena.", burden: "Oxidação da Paz. Corpo enferruja em períodos sem conflito (tosse fuligem, sangue vira óxido). Forçado a instigar guerras para se manter saudável." },
        { seq: "2", nome: "Feiticeiro do Clima", bonus: "Calamidade de Clima. Imunidade ambiental total. Sem rolagens, afoga metrópoles em tempestades, névoa fervente ou chamas celestiais.", burden: "Céu Empático. Humor fundido à atmosfera. Raiva causa chuva de cinzas; tristeza causa nevoeiro congelante que mata plantações." },
        { seq: "1", nome: "Conquistador", bonus: "Fogo do Conquistador. Uma vez por crônica, incendeia e apaga permanentemente um conceito do universo (ex: a 'Imortalidade' de um Deus).", burden: "Trono Vazio. Existência âncorada no conflito. Se estabelecer paz absoluta, começa a deixar de existir. Deve declarar guerra eterna para sobreviver." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
    mythicalForm: {
      incomplete: {
        tempHpBonus: 40,
        attributeBoosts: { forca: 2, destreza: 2 },
        sanityCostPerTurn: "1d2",
        abilities: [
          { name: "Aura de Calor Intenso", desc: "Inimigos a 2m sofrem 1d4 de dano de fogo no início dos turnos." },
          { name: "Arma de Fogo Espiritual", desc: "Gaste 3 PE para imbuir arma with +1d6 de dano de fogo por 3 turnos." }
        ]
      },
      complete: {
        tempHpBonus: 80,
        attributeBoosts: { forca: 4, destreza: 4 },
        abilities: [
          { name: "Comandar o Campo", desc: "Dá comando tático coletivo: +2 na iniciativa e ação de movimento extra." },
          { name: "Chama da Aniquilação", desc: "Cone de fogo negro que causa 8d10 e ignora armadura não-mágica." }
        ]
      }
    }
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-cacador",
  seqNum: 9,
  label: "O Caçador",
  focus: "Caçada e Guerrilha",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "h_core_9", label: "O Caçador", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Sentidos de Predador. Nunca rola dados para rastrear alvo ferido ou assustado; a trilha física brilha como uma linha vermelha incandescente. Fardo: Insônia do Predador. Incapaz de se sentir seguro no conforto civilizado. Compulsão por armadilhas no próprio quarto e dormir armado.", dx: 0, dy: 0 },
// RAMO 1: BATEDOR IMPLACÁVEL (NW)
    { id: "h9-r1-1", label: "Golpe Estrondoso", tier: "base", cost: 15, requires: ["h_core_9"], description: "Dano Impacto (1d8+For) quebra barreira do som e cancela reações auditivas. Custo: 1 PE.", dx: -220, dy: -150 },
    { id: "h9-r1-1a", label: "Concussão Sônica", tier: "support", cost: 10, requires: ["h9-r1-1"], description: "Alvo e adjacentes devem testar Vigor ou ficam Surdos e Lentos.", dx: -90, dy: -60 },
    { id: "h9-r1-1b", label: "Frenesi de Fervor", tier: "support", cost: 10, requires: ["h9-r1-1"], description: "Gaste 1 Fervor p/ realizar Ação de Movimento extra imediata.", dx: -70, dy: 70 },
    { id: "h9-r1-2", label: "Bote do Gato", tier: "base", cost: 15, requires: ["h_core_9"], description: "Salto explosivo 6m; +2 dados no acerto surpresa após salto. Custo: 1 PE.", dx: -170, dy: 70 },
    { id: "h9-r1-2a", label: "Queda Estabilizada", tier: "support", cost: 10, requires: ["h9-r1-2"], description: "Ignora 15m de queda e aterrissagem é totalmente silenciosa.", dx: -40, dy: -90 },
    { id: "h9-r1-2b", label: "Derrubada Predatória", tier: "support", cost: 10, requires: ["h9-r1-2"], description: "Salto sobre alvo imobiliza e derruba (Caído) via teste de Força.", dx: -95, dy: 10 },

    // RAMO 2: ENGENHEIRO DA SELVA (N)
    { id: "h9-r2-1", label: "Mestre Armadilhas", tier: "base", cost: 15, requires: ["h_core_9"], description: "Monta Laço ou Espetos em 1 Ação Padrão. Custo: 1 PE.", dx: -10, dy: -220 },
    { id: "h9-r2-1a", label: "Armadilha Explosiva", tier: "support", cost: 10, requires: ["h9-r2-1"], description: "Adiciona detonação de 2d6 dano de fogo em raio de 3m.", dx: 0, dy: -90 },
    { id: "h9-r2-1b", label: "Camuflagem Absoluta", tier: "support", cost: 10, requires: ["h9-r2-1"], description: "Dificuldade p/ detectar armadilhas aumenta em +2.", dx: -80, dy: -40 },
    { id: "h9-r2-2", label: "Ler o Campo", tier: "base", cost: 15, requires: ["h_core_9"], description: "Identifica armadilhas naturais no cenário. Custo: 2 PE.", dx: 60, dy: 180 },
    { id: "h9-r2-2a", label: "Explorar Fraqueza", tier: "support", cost: 10, requires: ["h9-r2-2"], description: "Dano ambiental identifcado causa Dano Duplo a todos atingidos.", dx: 80, dy: -40 },
    { id: "h9-r2-2b", label: "Luta às Cegas", tier: "support", cost: 10, requires: ["h9-r2-2"], description: "Imune a penalidades de Escuridão/Fumaça/Cego se memorizou local.", dx: 0, dy: -95 },

    // RAMO 3: SOBREVIVENTE (NE)
    { id: "h9-r3-1", label: "Cataplasma Hemost.", tier: "base", cost: 15, requires: ["h_core_9"], description: "Estanca sangramento e dá 5 PV Temporários. Custo: 1 PE.", dx: 220, dy: -140 },
    { id: "h9-r3-1a", label: "Unguento Adrenal.", tier: "support", cost: 10, requires: ["h9-r3-1"], description: "Cura instantaneamente as condições Exausto ou Atordoado.", dx: 70, dy: -70 },
    { id: "h9-r3-1b", label: "Refeição do Caçador", tier: "support", cost: 10, requires: ["h9-r3-1"], description: "Prepara carne de monstros p/ recuperar 1d10 PV e limpar fadiga.", dx: 95, dy: 0 },
    { id: "h9-r3-2", label: "Revestimento Tox.", tier: "base", cost: 15, requires: ["h_core_9"], description: "Arma aplica Envenenado (1d4 Dano Letal/turno). Custo: 1 PE.", dx: 180, dy: 70 },
    { id: "h9-r3-2a", label: "Veneno Paralisante", tier: "support", cost: 10, requires: ["h9-r3-2"], description: "Alvo envenenado perde 50% mov e direito a Esquiva.", dx: 75, dy: -45 },
    { id: "h9-r3-2b", label: "Fogo Químico", tier: "support", cost: 10, requires: ["h9-r3-2"], description: "Dano de fogo detona veneno no alvo causando 2d6 Agravado.", dx: 20, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-provocador",
  seqNum: 8,
  label: "O Provocador",
  focus: "Guerra Mental e Distração",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "h_core_8", label: "O Provocador", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Língua Incendiária. Se insultar um alvo focando em fraqueza, ele deve passar em VontadeTerrível ou perde racionalidade tática para te atacar cegamente. Fardo: Fobia da Paz. Diplomacia pacífica queima sua alma. Fisicamente incapaz de pedir desculpas ou recuar de insulto sem sentir dor aguda.", dx: 0, dy: 0 },
// RAMO 1: MAESTRO DA IRA (NW)
    { id: "h8-r1-1", label: "Insulto Cirúrgico", tier: "base", cost: 15, requires: ["h_core_8"], description: "Força o alvo a te focar e inibe buffs verbais. Custo: 2 PE.", dx: -210, dy: -150 },
    { id: "h8-r1-1a", label: "Cegueira de Fúria", tier: "support", cost: 10, requires: ["h8-r1-1"], description: "Alvo enfurecido sofre -2 Dados em ataques p/ 1 cena.", dx: -85, dy: -55 },
    { id: "h8-r1-1b", label: "A Isca Perfeita", tier: "support", cost: 10, requires: ["h8-r1-1"], description: "Recuo do Caçador gera Ataque de Oportunidade c/ Vantagem p/ aliados.", dx: -70, dy: 70 },
    { id: "h8-r1-2", label: "Humilhação Estrut.", tier: "base", cost: 15, requires: ["h_core_8"], description: "Dano Psíquico (1d8) e desestabiliza Moral de subordinados. Custo: 3 PE.", dx: -165, dy: 70 },
    { id: "h8-r1-2a", label: "Dissonância Cognit.", tier: "support", cost: 10, requires: ["h8-r1-2"], description: "Inimigo deve testar Vontade ou atacará o próprio aliado imediato.", dx: -35, dy: -95 },
    { id: "h8-r1-2b", label: "Escárnio Persist.", tier: "support", cost: 10, requires: ["h8-r1-2"], description: "Cada erro do inimigo contra você causa 1d4 Dano Psíquico p/ si.", dx: -95, dy: 15 },

    // RAMO 2: FAROL DO CAOS (N)
    { id: "h8-r2-1", label: "Aura Repugnante", tier: "base", cost: 15, requires: ["h_core_8"], description: "Atrai feras e beyonder descontrolados (15m). Custo: 2 PE.", dx: 0, dy: -220 },
    { id: "h8-r2-1a", label: "Conduzir Rebanho", tier: "support", cost: 10, requires: ["h8-r2-1"], description: "Monstros atraídos ignoram defesa e correm p/ armadilhas.", dx: -5, dy: -90 },
    { id: "h8-r2-1b", label: "Intimidar Bando", tier: "support", cost: 10, requires: ["h8-r2-1"], description: "3+ monstros sofrem 1d6 dano por se atropelarem na horda.", dx: -85, dy: -35 },
    { id: "h8-r2-2", label: "Gatilho de Frenesi", tier: "base", cost: 15, requires: ["h_core_8"], description: "Leva besta ferida ao limite; +2 Dados dano; ataca criatura mais próxima. Custo: 2 PE.", dx: 70, dy: 180 },
    { id: "h8-r2-2a", label: "Sobrecarga Cardíaca", tier: "support", cost: 10, requires: ["h8-r2-2"], description: "Fim do frenesi causa 2d8 Dano Letal à besta por exaustão.", dx: 85, dy: -35 },
    { id: "h8-r2-2b", label: "Tourada", tier: "support", cost: 10, requires: ["h8-r2-2"], description: "Esquiva perfecta (+4 Dados) faz besta colidir c/ cenário.", dx: 10, dy: -95 },

    // RAMO 3: CAÇADOR TRAUMAS (NE)
    { id: "h8-r3-1", label: "Leitura de Gatilho", tier: "base", cost: 15, requires: ["h_core_8"], description: "Descobre traumas do alvo via Visão Espiritual. Custo: 1 PE.", dx: 215, dy: -145 },
    { id: "h8-r3-1a", label: "Ferida Aberta", tier: "support", cost: 10, requires: ["h8-r3-1"], description: "Provocação trauma-focada causa Crítico Automático no acerto.", dx: 70, dy: -65 },
    { id: "h8-r3-1b", label: "Previsão de Fúria", tier: "support", cost: 10, requires: ["h8-r3-1"], description: "+3 Dados Defesa contra o inimigo lido pelo resto da cena.", dx: 92, dy: -5 },
    { id: "h8-r3-2", label: "Perda de Controle", tier: "base", cost: 15, requires: ["h_core_8"], description: "Ferve a poção do inimigo: Dano Psíquico (1d10) e mutação. Custo: 4 PE.", dx: 170, dy: 65 },
    { id: "h8-r3-2a", label: "Dreno Espiritual.", tier: "support", cost: 10, requires: ["h8-r3-2"], description: "Inimigo afetado perde 1d4 PE no processo de combustão.", dx: 78, dy: -42 },
    { id: "h8-r3-2b", label: "Efeito Cascata", tier: "support", cost: 10, requires: ["h8-r3-2"], description: "Aliados que veem a mutação ficam Amedrontados por 1 rd.", dx: 18, dy: -92 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-piromaníaco",
  seqNum: 7,
  label: "O Piromaníaco",
  focus: "Poder de Fogo e Estratégia",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "h_core_7", label: "O Piromaníaco", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Habitat Ígneo. Imunidade a dano de fogo não-mágico, fumaça e calor extremo. Roupas não queimam em incêndios mundanos. Fardo: Fome Térmica. Corpo fornalha exige fogo por perto para não sentir frio doentio. Compulsão por queimar papéis ou fósforos constantemente.", dx: 0, dy: 0 },
// RAMO 1: LANÇA DE APOLO (NW)
    { id: "h7-r1-1", label: "Fogo Comprimido", tier: "base", cost: 15, requires: ["h_core_7"], description: "Esfera rápida (2d8+Int) Mágica. Custo: 2 PE.", dx: -220, dy: -140 },
    { id: "h7-r1-1a", label: "Acúmulo de Poder", tier: "support", cost: 10, requires: ["h7-r1-1"], description: "Ação Mov p/ 'carregar': garante Dano Máximo no tiro.", dx: -80, dy: -55 },
    { id: "h7-r1-1b", label: "Bola Curva", tier: "support", cost: 10, requires: ["h7-r1-1"], description: "Fogo ignora cobertura ou muda trajetória p/ acertar. Custo: 1 Fervor.", dx: -70, dy: 70 },
    { id: "h7-r1-2", label: "Lança Flamejante", tier: "base", cost: 15, requires: ["h_core_7"], description: "Lança branca (3d10) que Imobiliza alvo no cenário. Custo: 4 PE.", dx: -130, dy: -230 },
    { id: "h7-r1-2a", label: "Fogo da Alma", tier: "support", cost: 10, requires: ["h7-r1-2"], description: "Dano Agravado contra seres do Plano Astral e Espíritos.", dx: -20, dy: -95 },
    { id: "h7-r1-2b", label: "Estilhaço Ardente", tier: "support", cost: 10, requires: ["h7-r1-2"], description: "Reduce 0 PV explode: dano em área (3m) p/ aliados do alvo.", dx: -90, dy: -20 },
    { id: "h7-r1-3", label: "Arma Encantada", tier: "base", cost: 15, requires: ["h_core_7"], description: "+1d8 Dano Fogo e fere espíritos. Custo: 2 PE.", dx: -240, dy: -10 },
    { id: "h7-r1-3a", label: "Infusão de Fogo", tier: "support", cost: 10, requires: ["h7-r1-3"], description: "Injeta chamas: +1d6 Dano Fogo por 2 turnos.", dx: -85, dy: -50 },
    { id: "h7-r1-3b", label: "Combustão Coord.", tier: "support", cost: 10, requires: ["h7-r1-3"], description: "Encanta arma de aliado (10m); hit gera +1 Fervor p/ si. Custo: 1 Fervor.", dx: -60, dy: 80 },

    // RAMO 2: ARQUITETO CONFLAG. (N)
    { id: "h7-r2-1", label: "Bola de Fogo Gig.", tier: "base", cost: 15, requires: ["h_core_7"], description: "Explosão 5m (2d10+Int); demolição em larga escala. Custo: 4 PE.", dx: -10, dy: -225 },
    { id: "h7-r2-1a", label: "Explosão Controlada", tier: "support", cost: 10, requires: ["h7-r2-1"], description: "Esculpe área p/ ignorar aliados no raio. Custo: 1 Fervor.", dx: 0, dy: -90 },
    { id: "h7-r2-1b", label: "Bomba-Relógio", tier: "support", cost: 10, requires: ["h7-r2-1"], description: "Esfera pulsante p/ detonação como Ação Livre posterior.", dx: -80, dy: -35 },
    { id: "h7-r2-2", label: "Armadura Chamas", tier: "base", cost: 15, requires: ["h_core_7"], description: "+2 AR; resistência total a Frio p/ 1 cena. Custo: 3 PE.", dx: 120, dy: -210 },
    { id: "h7-r2-2a", label: "Manto Purific.", tier: "support", cost: 10, requires: ["h7-r2-2"], description: "Vantagem vs venenos e magias de Morte/Abismo.", dx: 80, dy: -35 },
    { id: "h7-r2-2b", label: "Propulsão a Jato", tier: "support", cost: 10, requires: ["h7-r2-2"], description: "Foca chamas p/ saltos longos e ignorar terreno difícil.", dx: 10, dy: -95 },
    { id: "h7-r2-3", label: "Arma Conjuminada", tier: "base", cost: 15, requires: ["h_core_7"], description: "Cria espada/chicote de fogo; usa Inteligência p/ ataque. Custo: 2 PE.", dx: 220, dy: -120 },
    { id: "h7-r2-3a", label: "Chicote de Chamas", tier: "support", cost: 10, requires: ["h7-r2-3"], description: "Ganha Alcance (3m) e pode Desarmar via Inteligência.", dx: 85, dy: -45 },
    { id: "h7-r2-3b", label: "Lâmina Fantasma", tier: "support", cost: 10, requires: ["h7-r2-3"], description: "Ataques com arma ignora bônus de Escudos Físicos.", dx: 20, dy: -92 },

    // RAMO 3: VINGANÇA CORVOS (E)
    { id: "h7-r3-1", label: "Corvos de Fogo", tier: "base", cost: 15, requires: ["h_core_7"], description: "3 corvos batedores: interceptam projéteis e atacam. Custo: 3 PE.", dx: 230, dy: 20 },
    { id: "h7-r3-1a", label: "Detonação Precoce", tier: "support", cost: 10, requires: ["h7-r3-1"], description: "Corvos explodem criando fumaça que impõe Lento.", dx: 85, dy: -30 },
    { id: "h7-r3-1b", label: "Perseguicão Impl.", tier: "support", cost: 10, requires: ["h7-r3-1"], description: "Pássaros atacam pela retaguarda; ignora Esquiva/Escudo.", dx: 65, dy: -80 },
    { id: "h7-r3-2", label: "Muralha Serpentes", tier: "base", cost: 15, requires: ["h_core_7"], description: "Parede fuoco 10m; bloqueia visão e fere invasores. Custo: 4 PE.", dx: 170, dy: 140 },
    { id: "h7-r3-2a", label: "Serpentes Guard.", tier: "support", cost: 10, requires: ["h7-r3-2"], description: "Ataca invasores aéreos/teleporte sobre a muralha.", dx: 80, dy: -45 },
    { id: "h7-r3-2b", label: "Prisão de Cinzas", tier: "support", cost: 10, requires: ["h7-r3-2"], description: "Forma círculo (3m): -1 dado p/ alvos no calor asfixiante.", dx: 15, dy: -95 },
    { id: "h7-r3-3", label: "Controle Combust.", tier: "base", cost: 15, requires: ["h_core_7"], description: "Manipula tochas/pólvora inimiga à distância. Custo: 1 PE.", dx: 40, dy: 220 },
    { id: "h7-r3-3a", label: "Ignição Espont.", tier: "support", cost: 10, requires: ["h7-r3-3"], description: "Explode qualquer item inflamável visível sem faísca. Custo: 1 Fervor.", dx: -85, dy: -40 },
    { id: "h7-r3-3b", label: "Manip. Explosivos", tier: "support", cost: 10, requires: ["h7-r3-3"], description: "Desarma bombas ou Maximiza dano explosivo do grupo.", dx: 0, dy: -95 }
  ]
};


const SEQ6: Sequence = {
  id: "s6-conspirador",
  seqNum: 6,
  label: "O Conspirador",
  focus: "A Mente do General",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "h_core_6", label: "O Conspirador", tier: "core", cost: 0, requires: [], description: "Poder Inato: O Fio da Conspiração: Ao coletar 3 pistas de inimigo, a Grande Imagem é revelada. Vantagem em ataque aliado seguindo plano. Fardo: Paranoia Perfeita: Teste Vontade p/ receber cura/ajuda.", dx: 0, dy: 0 },

    // RAMO 1: O INCITADOR DO CAOS (A Guerra Psicológica)
    { id: "h6-r1-1", label: "Incitar a Chama Interna", tier: "base", cost: 15, requires: ["h_core_6"], description: "Incita desejo latente q dita ações por 1d3 turnos. Custo: 2 PE + 1 Fervor.", dx: -220, dy: -140 },
    { id: "h6-r1-1a", label: "Semente da Traição", tier: "support", cost: 10, requires: ["h6-r1-1"], description: "Ataque em aliado próprio pelo alvo incitado tem +3 Dados (Surpresa).", dx: -80, dy: -55 },
    { id: "h6-r1-1b", label: "Dissonância Tática", tier: "support", cost: 10, requires: ["h6-r1-1"], description: "Alvo q resiste perde 1d6 PE e fica Lento.", dx: -70, dy: 70 },
    { id: "h6-r1-2", label: "Falsa Abertura", tier: "base", cost: 15, requires: ["h_core_6"], description: "Finge recuo; Inimigo s/ crítico ataca, erra catastrófico e fica Vulnerável. Custo: 1 Fervor.", dx: -130, dy: -230 },
    { id: "h6-r1-2a", label: "Falsa Fuga", tier: "support", cost: 10, requires: ["h6-r1-2"], description: "Se inimigo seguir no recuo, sofre 2d8 Fogo em armadilha invisível.", dx: -20, dy: -95 },
    { id: "h6-r1-2b", label: "Ilusão de Status", tier: "support", cost: 10, requires: ["h6-r1-2"], description: "Mascara aura; leitura inimiga vê Quase Morto/Sem Magia. +1 PE.", dx: -90, dy: -20 },
    { id: "h6-r1-3", label: "Teia da Traição", tier: "base", cost: 15, requires: ["h_core_6"], description: "Tece conspiração em 15m. Falha em Vontade cria crença falsa (2 rds). Custo: 3 PE + 1 Fervor.", dx: -240, dy: -10 },
    { id: "h6-r1-3a", label: "Eco da Calúnia", tier: "support", cost: 10, requires: ["h6-r1-3"], description: "Inimigos contagiados espalham a mentira para aliados a 3m.", dx: -85, dy: -50 },
    { id: "h6-r1-3b", label: "Prova Forjada", tier: "support", cost: 10, requires: ["h6-r1-3"], description: "Cria ilusão de prova; DT aumenta +2. Custo: 1 PE.", dx: -60, dy: 80 },

    // RAMO 2: A FORJA BRANCA
    { id: "h6-r2-1", label: "Arsenal Incandescente", tier: "base", cost: 15, requires: ["h_core_6"], description: "Arma branca chamas (1 cena, 1d10+Int Fogo, não desarmada, +2 Defesa). Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "h6-r2-1a", label: "Chicote Estrangulador", tier: "support", cost: 10, requires: ["h6-r2-1"], description: "Alcance 5m; imobiliza e 1d6 Fogo contínuo. Custo: 1 Fervor.", dx: 0, dy: -90 },
    { id: "h6-r2-1b", label: "Lâmina Cauterizadora", tier: "support", cost: 10, requires: ["h6-r2-1"], description: "Fogo cauteriza; impede cura na ferida.", dx: -80, dy: -35 },
    { id: "h6-r2-2", label: "Fogo de Acampamento", tier: "base", cost: 15, requires: ["h_core_6"], description: "Círculo ígneo: Aliados ganham Resis Fogo e +1d4 Dano Fogo. Custo: 3 PE.", dx: 120, dy: -210 },
    { id: "h6-r2-3", label: "Fênix de Chama", tier: "base", cost: 15, requires: ["h_core_6"], description: "Fênix protetora defensiva. Custo: 4 PE.", dx: 220, dy: -120 },
    { id: "h6-r2-3a", label: "Renascimento Acelerado", tier: "support", cost: 10, requires: ["h6-r2-3"], description: "Fênix renasce instantaneamente c/ metade poder se destruída. Custo: 2 Fervor.", dx: 85, dy: -45 },

    // RAMO 3: O METEORO HUMANO
    { id: "h6-r3-1", label: "Metamorfose Ígnea", tier: "base", cost: 15, requires: ["h_core_6"], description: "Corpo dissolve em fogo; viaja e rematerializa onde o fogo (10m) aterrissar. Custo: 3 PE.", dx: 230, dy: 20 },
    { id: "h6-r3-1a", label: "Sequestro Ardente", tier: "support", cost: 10, requires: ["h6-r3-1"], description: "Viaja com agarrado e o inimigo sofre 2d8 Fogo inesquivável.", dx: 85, dy: -30 },
    { id: "h6-r3-1b", label: "Impacto do Meteoro", tier: "support", cost: 10, requires: ["h6-r3-1"], description: "Onda de choque 3m empurra 2m + Condição Em Chamas. Custo: 1 Fervor.", dx: 65, dy: -80 },
    { id: "h6-r3-2", label: "Rastro Piromaníaco", tier: "base", cost: 15, requires: ["h_core_6"], description: "Rastro fogo (2 turns). Cruzar: 1d10 Fogo, Mov interrompido. Custo: 2 PE.", dx: 170, dy: 140 },
    { id: "h6-r3-2a", label: "Gatilho Fechamento", tier: "support", cost: 10, requires: ["h6-r3-2"], description: "Fechando circulo incinera alvo interno com Dano Duplo. Custo: 1 Fervor.", dx: 80, dy: -45 },
    { id: "h6-r3-2b", label: "Cortina de Fumaça", tier: "support", cost: 10, requires: ["h6-r3-2"], description: "Fumaça densa aplica Cego a qm mirar através.", dx: 15, dy: -95 },
    { id: "h6-r3-3", label: "Detonação Remota", tier: "base", cost: 15, requires: ["h_core_6"], description: "Marca 3 inimigos invisível. Detonar causa 2d6 Fogo em todos. Custo: 3 PE.", dx: 40, dy: 220 },
    { id: "h6-r3-3a", label: "Ignição em Cadeia", tier: "support", cost: 10, requires: ["h6-r3-3"], description: "Morte do alvo faz runa saltar a próx em 5m grátis. Custo: 1 Fervor.", dx: -85, dy: -40 },
    { id: "h6-r3-3b", label: "Rastro Pólvora", tier: "support", cost: 10, requires: ["h6-r3-3"], description: "Marcados em 1,5m multiplicam explosão p/ dano duplo (chain reaction).", dx: 0, dy: -95 },
    { id: "h6-r3-4", label: "Dança Lâminas Cinzas", tier: "base", cost: 15, requires: ["h_core_6"], description: "Até 3 tp entre fogo + ataque. Deixa clones que explodem. Custo: 4 PE + 2 Fervor.", dx: -50, dy: 180 },
    { id: "h6-r3-4a", label: "Prisão de Fogo Negro", tier: "support", cost: 10, requires: ["h6-r3-4"], description: "Rastro da dança forma gaiola sólida p/ prender.", dx: -30, dy: 70 },
    { id: "h6-r3-4b", label: "Execução Imperador", tier: "support", cost: 10, requires: ["h6-r3-4"], description: "3 atqs mesmo alvo Maximiza dano do 3º e ignora Imunidade/Resistência.", dx: -90, dy: -20 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-ceifeiro",
  seqNum: 5,
  label: "O Ceifador",
  focus: "O Ceifeiro de Conceitos",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "h5_core", label: "O Ceifador", tier: "core", cost: 0, requires: [], description: "Eixo da Morte: Vê ponto fraco de seres/estruturas. Ataques ali ignoram armadura/RD e dão dano máximo.", dx: 0, dy: 0 },

    // RAMO 1: O CIRURGIÃO DO FIM
    { id: "h5-r1-1", label: "Visão da Rachadura", tier: "base", cost: 30, requires: ["h5_core"], description: "Livre (1 PE/alvo). Revela ponto fraco. Seus ataques ali ignoram 50% de Armadura/Absorção.", dx: -220, dy: -140 },
    { id: "h5-r1-1a", label: "Compartilhar o Eixo", tier: "support", cost: 20, requires: ["h5-r1-1"], description: "Grita fraqueza. Aliados na Corrente ignoram 50% Armadura no alvo até o fim do turno. Custo: +1 Fervor.", dx: -80, dy: -55 },
    { id: "h5-r1-1b", label: "Ler o Intangível", tier: "support", cost: 20, requires: ["h5-r1-1"], description: "Vê falhas de ilusões/sonhos. Ataque destrói a ilusão diretamente sem testes.", dx: -70, dy: 70 },

    { id: "h5-r1-2", label: "Golpe da Colheita", tier: "base", cost: 30, requires: ["h5_core"], description: "Padrão (5 PE). Infunde arma/punho. Ataque no ponto fraco é Crítico Automático (Dano Agravado). Instakill em Seq 6-.", dx: -130, dy: -230 },
    { id: "h5-r1-2a", label: "Lâmina Espectral", tier: "support", cost: 20, requires: ["h5-r1-2"], description: "Atinge espíritos e seres intangíveis (Sombras, Espectros) impedindo fuga. Custo: +2 PE.", dx: -20, dy: -95 },
    { id: "h5-r1-2b", label: "Execução de Fervor", tier: "support", cost: 20, requires: ["h5-r1-2"], description: "Se matar o inimigo com Colheita, recupera todo o PE gasto e Fervor máximo. Custo: +2 Fervor.", dx: -90, dy: -20 },

    { id: "h5-r1-3", label: "Regra das Três Lâminas", tier: "base", cost: 30, requires: ["h5_core"], description: "Passiva. 3º acerto de Colheita no mesmo alvo triplica o dano, causa Atordoado e Sangrando.", dx: -240, dy: -10 },
    { id: "h5-r1-3a", label: "Contagem Acelerada", tier: "support", cost: 20, requires: ["h5-r1-3"], description: "Acerto mecânico perfeito (Vantagem Absoluta) adiciona duas marcas de foice em vez de uma. Custo: +3 PE.", dx: -85, dy: -50 },
    { id: "h5-r1-3b", label: "Colapso Imobilizante", tier: "support", cost: 20, requires: ["h5-r1-3"], description: "Ruptura biológica. Detonar a 3ª marca reduz permanentemente o Deslocamento do alvo em 50%.", dx: -60, dy: 80 },

    { id: "h5-r1-4", label: "Colheita Fenomenológica", tier: "base", cost: 30, requires: ["h5_core"], description: "Padrão (8 PE + 1 Fervor). Corta e cancela fenômenos climáticos ou barreiras mágicas de nível Semideus.", dx: -50, dy: -180 },
    { id: "h5-r1-4a", label: "Rebote Estrutural", tier: "support", cost: 20, requires: ["h5-r1-4"], description: "Ao destruir a magia, o conjurador original sofre Dano de Impacto por feedback mágico. Custo: +2 PE.", dx: -30, dy: -70 },
    { id: "h5-r1-4b", label: "Abertura Pós-Colheita", tier: "support", cost: 20, requires: ["h5-r1-4"], description: "Aliados na Corrente de Comando ganham Ação de Movimento imediata e livre para invadir a área limpa.", dx: 40, dy: -60 },

    // RAMO 2: A FORNALHA DA PRECISÃO E DA FORMA
    { id: "h5-r2-1", label: "A Arte da Precisão", tier: "base", cost: 30, requires: ["h5_core"], description: "Modificador (4 PE). Magias de Fogo em área se fracionam em lasers teleguiados precisos (Fogo Amigo Zero).", dx: -10, dy: -225 },
    { id: "h5-r2-1a", label: "Sinergia do Corvo", tier: "support", cost: 20, requires: ["h5-r2-1"], description: "Aplicar precisão aos Corvos de Fogo reduz o custo do modificador para 0 PE.", dx: 0, dy: -90 },
    { id: "h5-r2-1b", label: "Perfuração em Cadeia", tier: "support", cost: 20, requires: ["h5-r2-1"], description: "Se o laser matar o primeiro alvo, continua e atinge o inimigo posicionado logo atrás. Custo: +1 Fervor.", dx: -80, dy: -35 },

    { id: "h5-r2-2", label: "Compressão Incandescente", tier: "base", cost: 30, requires: ["h5_core"], description: "Bônus (5 PE + 2 Fervor). Chamas viram chamas branco-incandescentes de Plasma (Agravado), ignorando Absorção/Imunidade a Fogo.", dx: 120, dy: -210 },
    { id: "h5-r2-2a", label: "O Clarão da Forja", tier: "support", cost: 20, requires: ["h5-r2-2"], description: "Ativar Compressão causa clarão. Inimigos devem testar Vigor/Autocontrole ou ficam Cegos por 1 rodada. Custo: +2 PE.", dx: 85, dy: -45 },
    { id: "h5-r2-2b", label: "Cauterização Neural", tier: "support", cost: 20, requires: ["h5-r2-2"], description: "Plasma causa dor inenarrável. Inimigos atingidos ficam Atordoados, incapazes de canalizar ou concentrar magias.", dx: 20, dy: -92 },

    { id: "h5-r2-3", label: "Fantasma da Fornalha", tier: "base", cost: 30, requires: ["h5_core"], description: "Padrão (6 PE). Cria um clone autônomo de chamas físicas que ataca e atrai as ações e golpes dos inimigos.", dx: 220, dy: -120 },
    { id: "h5-r2-3a", label: "Abraço de Kamikaze", tier: "support", cost: 20, requires: ["h5-r2-3"], description: "Se destruído em corpo a corpo, agarra o agressor e explode causando 3d10 de Fogo. Custo: +1 Fervor.", dx: 60, dy: -70 },
    { id: "h5-r2-3b", label: "Falsa Troca", tier: "support", cost: 20, requires: ["h5-r2-3"], description: "Movimento (3 PE). Clone fica idêntico a você e vocês trocam de posição/aparência instantaneamente.", dx: 80, dy: -30 },

    // RAMO 3: O METEORO HUMANO
    { id: "h5-r3-1", label: "Metamorfose Ígnea", tier: "base", cost: 30, requires: ["h5_core"], description: "Movimento (8 PE). Vira fogo puro e viaja de 150m a 200m. Ignora ataques físicos e Reações durante o voo.", dx: 230, dy: 20 },
    { id: "h5-r3-1a", label: "Supernova de Chegada", tier: "support", cost: 20, requires: ["h5-r3-1"], description: "Aterrissagem explosiva causa 3d10 de Fogo e aplica Caído em raio de 5m. Custo: +4 PE.", dx: 85, dy: -30 },
    { id: "h5-r3-1b", label: "Sequestro Incandescente", tier: "support", cost: 20, requires: ["h5-r3-1"], description: "Arrasta alvo/aliado no salto. Inimigo sofre dano de fogo e é arremessado. Custo: +2 Fervor.", dx: 65, dy: -80 },

    { id: "h5-r3-2", label: "A Dança das Cinzas", tier: "base", cost: 30, requires: ["h5_core"], description: "Completa (10 PE + 2 Fervor). Realiza 4 saltos rápidos entre chamas, desferindo um ataque após cada salto.", dx: 170, dy: 140 },
    { id: "h5-r3-2a", label: "Rastro Calcinante", tier: "support", cost: 20, requires: ["h5-r3-2"], description: "Ergue muralhas de fogo conectando os pontos de salto da dança para isolar alvos. Custo: +3 PE.", dx: 80, dy: -45 },
    { id: "h5-r3-2b", label: "Assassino do Ponto Cego", tier: "support", cost: 20, requires: ["h5-r3-2"], description: "Emergir nas costas do alvo garante Furtividade Absoluta. Ele não pode esquivar/bloquear.", dx: 15, dy: -95 },

    { id: "h5-r3-3", label: "Atração da Fornalha", tier: "base", cost: 30, requires: ["h5_core"], description: "Bônus (4 PE). Puxa chama/alvo inflamado (30m) por 10m em sua direção.", dx: 40, dy: 220 },
    { id: "h5-r3-3a", label: "Arrastão de Fervor", tier: "support", cost: 20, requires: ["h5-r3-3"], description: "O impacto da atração desestabiliza o alvo, aplicando Atordoado por 1 rodada. Custo: +1 Fervor.", dx: -85, dy: -40 },
    { id: "h5-r3-3b", label: "Resgate Incandescente", tier: "support", cost: 20, requires: ["h5-r3-3"], description: "Arrasta aliado em chamas até você, consumindo o fogo e purificando-o sem causar dano. Custo: +2 PE.", dx: 0, dy: -95 },

    { id: "h5-r3-4", label: "Domínio do Ar e Calor", tier: "base", cost: 30, requires: ["h5_core"], description: "Passiva. Flutua acima do solo, ignorando perigos de terreno/piso e ganha impulsão para escalar.", dx: -50, dy: 180 },
    { id: "h5-r3-4a", label: "Vantagem Aérea", tier: "support", cost: 20, requires: ["h5-r3-4"], description: "Golpe descendente aproveitando flutuação/salto dá +2d8 dano e força Condição Caído. Custo: +1 Fervor.", dx: -30, dy: 70 },
    { id: "h5-r3-4b", label: "Queda Explosiva", tier: "support", cost: 20, requires: ["h5-r3-4"], description: "Imune a dano de queda. Ao cair, gera explosão de fogo em área no ponto de impacto. Custo: +3 PE.", dx: -90, dy: -20 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-cavaleiro",
  seqNum: 4,
  label: "O Cavaleiro Sangue de Ferro",
  focus: "A Forja do Comandante",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "h_core_4", label: "O Cavaleiro Sangue de Ferro", tier: "core", cost: 0, requires: [], description: "Coragem Aço: Imune a Medo. +3 Dados detect emboscada. Chama Branco-Azulada: Fogo Causa Dano Estrutural extremo, derrete aço e evapora água.", dx: 0, dy: 0 },

    // RAMO 1: A CORRENTE DE COMANDO
    { id: "h4-r1-1", label: "O Elo da Legião", tier: "base", cost: 30, requires: ["h_core_4"], description: "Telepatia c/ (Intx10) subordinados em raio km. Envio emoções/info instatânea. Custo: 3 PE.", dx: -220, dy: -140 },
    { id: "h4-r1-1a", label: "Despertar Batalha", tier: "support", cost: 20, requires: ["h4-r1-1"], description: "Acorda todos p/ combate instatâneo e +2 Iniciativa 1º turno.", dx: -80, dy: -55 },
    { id: "h4-r1-1b", label: "Visão Compartilhada", tier: "support", cost: 20, requires: ["h4-r1-1"], description: "Espiona pelos olhos/ouvidos de qualquer lacaio. Custo: +1 PE.", dx: -70, dy: 70 },
    { id: "h4-r1-2", label: "Alívio de Fardo", tier: "base", cost: 30, requires: ["h_core_4"], description: "Dano devastador é fracionado entre todos da Corrente. Custo: 2 PE + 1 Fervor.", dx: -130, dy: -230 },
    { id: "h4-r1-2a", label: "Alívio Psicológico", tier: "support", cost: 20, requires: ["h4-r1-2"], description: "Fraciona Dano Mental/Sedução/Sanidade entre Corrente.", dx: -20, dy: -95 },
    { id: "h4-r1-2b", label: "Sacrifício Direcionado", tier: "support", cost: 20, requires: ["h4-r1-2"], description: "Sacrifica lacaio para absorver o dano letal intero sozinho.", dx: -90, dy: -20 },
    { id: "h4-r1-3", label: "Concentração de Força", tier: "base", cost: 30, requires: ["h_core_4"], description: "+1 Dado dano máx +5 (p/ cada 2 aliados). 3 turnos. Custo: 4 PE.", dx: -240, dy: -10 },
    { id: "h4-r1-3a", label: "Blindagem Coletiva", tier: "support", cost: 20, requires: ["h4-r1-3"], description: "Ganha 2 PV temp por cada aliado conectado.", dx: -85, dy: -50 },
    { id: "h4-r1-3b", label: "Dreno Letárgico", tier: "support", cost: 20, requires: ["h4-r1-3"], description: "Aliados Exaustos (-1 Dado) porém SEU custo PE cai pela metade.", dx: -60, dy: 80 },
    { id: "h4-r1-4", label: "Fervor Sincronizado", tier: "base", cost: 30, requires: ["h_core_4"], description: "Até 3 aliados ganham imunidade Medo e físico bruto Semideus. Custo: 2 PE.", dx: -50, dy: -180 },
    { id: "h4-r1-4a", label: "Compartilhar a Chama", tier: "support", cost: 20, requires: ["h4-r1-4"], description: "Ataques aliados passam ignorar armaduras metálicas.", dx: -30, dy: -70 },
    { id: "h4-r1-4b", label: "Vínculo de Morte", tier: "support", cost: 20, requires: ["h4-r1-4"], description: "Morte em aliado provê +1 Fervor para VC retroalimentando Fervor.", dx: 40, dy: -60 },

    // RAMO 2: A FORJA VIVA E ARSENAL DE SUCATA
    { id: "h4-r2-1", label: "Armamento Bizarro", tier: "base", cost: 30, requires: ["h_core_4"], description: "Cria bala canhão de objeto normal, 3d10 (50m). Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "h4-r2-1a", label: "Propulsão Chama Br.", tier: "support", cost: 20, requires: ["h4-r2-1"], description: "Lança branca gera 3d10 Fís. + 2d8 Fogo Azul.", dx: 0, dy: -90 },
    { id: "h4-r2-1b", label: "Estilhaço Estrutural", tier: "support", cost: 20, requires: ["h4-r2-1"], description: "Granada fragmenta -1 de RD alvo alta Armadura permanentemente.", dx: -80, dy: -35 },
    { id: "h4-r2-2", label: "Bombardeio Remoto", tier: "base", cost: 30, requires: ["h_core_4"], description: "Tiro estratosférico 5 a 10km (6d10 Dano Massivo). Custo: 5 PE + 2 Fervor.", dx: 120, dy: -210 },
    { id: "h4-r2-2a", label: "Fogo de Barragem", tier: "support", cost: 20, requires: ["h4-r2-2"], description: "Atira 3 projéteis pra cobrir 1 quarteirão em AOE. Custo: +3 PE.", dx: 80, dy: -35 },
    { id: "h4-r2-2b", label: "Ogiva Oculta", tier: "support", cost: 20, requires: ["h4-r2-2"], description: "Suprime aura: inimigos sofrem desv em Intuição.", dx: 10, dy: -95 },
    { id: "h4-r2-3", label: "Galvanização Corpo", tier: "base", cost: 30, requires: ["h_core_4"], description: "+6 AR física x corte/impacto (3 turns). Custo: 3 PE.", dx: 220, dy: -120 },
    { id: "h4-r2-3a", label: "Fogo de Aço", tier: "support", cost: 20, requires: ["h4-r2-3"], description: "Barreiras Muro Fogo ganham dureza blindagem Fís.", dx: 85, dy: -45 },
    { id: "h4-r2-3b", label: "Peso do Colosso", tier: "support", cost: 20, requires: ["h4-r2-3"], description: "Imune Derrubar/Arremessar. Ataques dão pushbacks 3m.", dx: 20, dy: -92 },
    { id: "h4-r2-4", label: "Bateria Antiaérea", tier: "base", cost: 30, requires: ["h_core_4"], description: "Reação destrói magias ou balísticas projéteis aos 20m. Custo: 2 PE.", dx: 60, dy: -180 },
    { id: "h4-r2-4a", label: "Fogo Cruzado", tier: "support", cost: 20, requires: ["h4-r2-4"], description: "Rebate ataques de volta 1/2 dano orig. atirador.", dx: -20, dy: -70 },
    { id: "h4-r2-4b", label: "Intercepção Cadeia", tier: "support", cost: 20, requires: ["h4-r2-4"], description: "Até 3 anulações magias simutâneas. Custo: 1 Fervor.", dx: 50, dy: -80 },

    // RAMO 3: A CALAMIDADE BRANCO-AZULADA
    { id: "h4-r3-1", label: "Fogo Praça Pública", tier: "base", cost: 30, requires: ["h_core_4"], description: "Explosão absurda 30m Raio, causa 5d10 Agravado. Custo: 5 PE + 2 Fervor.", dx: 230, dy: 20 },
    { id: "h4-r3-1a", label: "Piro-Compressão", tier: "support", cost: 20, requires: ["h4-r3-1"], description: "Isola Raio em 3m p/ Maximizar 50 Fixo.", dx: 85, dy: -30 },
    { id: "h4-r3-1b", label: "Vazio Calcinado", tier: "support", cost: 20, requires: ["h4-r3-1"], description: "Área inteira dá Dano Severo extra por 3 turnos.", dx: 65, dy: -80 },
    { id: "h4-r3-2", label: "Espada Camadas", tier: "base", cost: 30, requires: ["h_core_4"], description: "Magia varre 40m ignorando furtividade, 2d10 chamas rasteiras. Custo: 4 PE.", dx: 170, dy: 140 },
    { id: "h4-r3-2a", label: "Erupção Sincroni", tier: "support", cost: 20, requires: ["h4-r3-2"], description: "Guarda ativação via Reação qd aproximam.", dx: 80, dy: -45 },
    { id: "h4-r3-2b", label: "Labirinto Fogo", tier: "support", cost: 20, requires: ["h4-r3-2"], description: "Divide campo c/ paredes mortais separando cura e suporte.", dx: 15, dy: -95 },
    { id: "h4-r3-3", label: "Golpes Propagação", tier: "base", cost: 30, requires: ["h_core_4"], description: "Todos atq Brancos 2d8 Extra. Fogo exige Padrão apagar ou Dano Dobrado. Custo: 1 Fervor por hit.", dx: 40, dy: 220 },
    { id: "h4-r3-3a", label: "Colheita Fundida", tier: "support", cost: 20, requires: ["h4-r3-3"], description: "Perfurante carboniza órgãos causando letal instatâneo se falho Def.", dx: -85, dy: -40 },
    { id: "h4-r3-3b", label: "Salto do Incêndio", tier: "support", cost: 20, requires: ["h4-r3-3"], description: "Morte causa arco q salta dano pra novo Inimigo a 3m.", dx: 0, dy: -95 },
    { id: "h4-r3-4", label: "Dispersão Chamas", tier: "base", cost: 30, requires: ["h_core_4"], description: "Reação evade dispersando o corpo a 20m anulando dano. Custo: 4 PE.", dx: 130, dy: 220 },
    { id: "h4-r3-4a", label: "Banquete Incêndio", tier: "support", cost: 20, requires: ["h4-r3-4"], description: "Voar sob chamas recupera 3d10 PV maximos.", dx: 60, dy: -70 },
    { id: "h4-r3-4b", label: "Enxame Ardente", tier: "support", cost: 20, requires: ["h4-r3-4"], description: "Tocar em corpo inimigo p/ desloc causar 1d8 Azul.", dx: 80, dy: -30 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-bispo-guerra",
  seqNum: 3,
  label: "O Bispo de Guerra",
  focus: "Autoridade Supremo",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "h_core_3", label: "O Bispo de Guerra", tier: "core", cost: 0, requires: [], description: "Expansão Corrente: 3km alcance. Estandarte Humano: Ganha +1 PV máx / +1 PE por cada aliado em 3km.", dx: 0, dy: 0 },

    // RAMO 1: SENHOR DO TABULEIRO
    { id: "h3-r1-1", label: "Expropriação Tática", tier: "base", cost: 30, requires: ["h_core_3"], description: "Rouba 1 Magia do aliado e conjura como Custo e Força pessoal. Custo: 4 PE + 2 Fervor.", dx: -220, dy: -140 },
    { id: "h3-r1-1a", label: "Retorno Fortalece", tier: "support", cost: 20, requires: ["h3-r1-1"], description: "Devolver magia dá Vantagem Máx (+3) pro Aliado e 0 PE.", dx: -80, dy: -55 },
    { id: "h3-r1-1b", label: "Agrupamento Pas", tier: "support", cost: 20, requires: ["h3-r1-1"], description: "Rouba o Status em vez da magia (Ex: Força de Guerreiro).", dx: -70, dy: 70 },
    { id: "h3-r1-2", label: "Outorga do Bispo", tier: "base", cost: 30, requires: ["h_core_3"], description: "Concede Sua Magia de Fogo para aliado. Custo: 5 PE.", dx: -130, dy: -230 },
    { id: "h3-r1-2a", label: "Arsenal Distrib", tier: "support", cost: 20, requires: ["h3-r1-2"], description: "Concede Fogo Azul de atq P/ Batalhão de NPCs (até 10). Custo: +3 PE.", dx: -20, dy: -95 },
    { id: "h3-r1-2b", label: "Custos Assumidos", tier: "support", cost: 20, requires: ["h3-r1-2"], description: "Custo PE/Fervor de aliado sai de VC em vez dele.", dx: -90, dy: -20 },
    { id: "h3-r1-3", label: "Égide da Falange", tier: "base", cost: 30, requires: ["h_core_3"], description: "Reação imuniza em 1 rd contra AoE, Furação Mágico. Custo: 4 PE + 2 Fervor.", dx: -240, dy: -10 },
    { id: "h3-r1-3a", label: "Postura Tartaruga", tier: "support", cost: 20, requires: ["h3-r1-3"], description: "Sustentada q dá RD 10 Contra Tudo e Imovível.", dx: -85, dy: -50 },
    { id: "h3-r1-3b", label: "Reflexão Ferrug.", tier: "support", cost: 20, requires: ["h3-r1-3"], description: "Reflete magias alvo-único em Corrosão e Ferrugem.", dx: -60, dy: 80 },
    { id: "h3-r1-4", label: "Conspiração Rede", tier: "base", cost: 30, requires: ["h_core_3"], description: "Falsa comunicação / interceptar telepatia/comando Inimigo. Custo: 3 PE.", dx: -50, dy: -180 },
    { id: "h3-r1-4a", label: "Silêncio Rádio", tier: "support", cost: 20, requires: ["h3-r1-4"], description: "Área 100m Impede fala, Magia Somáticas por 2 Rds.", dx: -30, dy: -70 },
    { id: "h3-r1-4b", label: "Espelho Tático", tier: "support", cost: 20, requires: ["h3-r1-4"], description: "Magias Área Boss Buff inimiga = clona P/ sua tropa tbm.", dx: 40, dy: -60 },

    // RAMO 2: ARQUITETO DA NÉVOA
    { id: "h3-r2-1", label: "Névoa da Guerra", tier: "base", cost: 30, requires: ["h_core_3"], description: "Névoa raio 200m corta percepção inimiga e Advinhações. Custo: 6 PE.", dx: -10, dy: -225 },
    { id: "h3-r2-1a", label: "Desconexão Ânc.", tier: "support", cost: 20, requires: ["h3-r2-1"], description: "Inimigos magos (Divinos) tomam +3 DT sem rec de PE.", dx: 0, dy: -90 },
    { id: "h3-r2-1b", label: "Asfixia Tática", tier: "support", cost: 20, requires: ["h3-r2-1"], description: "Correr = Sufoca 1d6 asfixia forçado caminhar lente.", dx: -80, dy: -35 },
    { id: "h3-r2-2", label: "Emboscada Espec", tier: "base", cost: 30, requires: ["h_core_3"], description: "Pode Furtividade direta na visão; próx ataque Surpresa. Custo: 2 PE + 1 Fervor.", dx: 120, dy: -210 },
    { id: "h3-r2-2a", label: "Reposicionamento", tier: "support", cost: 20, requires: ["h3-r2-2"], description: "Teleporte na Névoa Livremente sem Custos.", dx: 80, dy: -35 },
    { id: "h3-r2-2b", label: "Ilusão Batalhão", tier: "support", cost: 20, requires: ["h3-r2-2"], description: "Cria Passos = inimigo ganha Amedrontar passivo.", dx: 10, dy: -95 },
    { id: "h3-r2-3", label: "Canto/Grito", tier: "base", cost: 30, requires: ["h_core_3"], description: "Grito(Inim:-2 Defesa) / Canto(Aliados: Imune Medo, +1 mov). Custo: 4 PE.", dx: 220, dy: -120 },
    { id: "h3-r2-3a", label: "Marcha Imortais", tier: "support", cost: 20, requires: ["h3-r2-3"], description: "Membros aliados resistem morrer (1Rd a mais mesmo PV0).", dx: 85, dy: -45 },
    { id: "h3-r2-3b", label: "Tímpanos Estilh", tier: "support", cost: 20, requires: ["h3-r2-3"], description: "Grito da 2d8 Sonico em Estrutura = quebra magias mão.", dx: 20, dy: -92 },
    { id: "h3-r2-4", label: "Isolamento Singular", tier: "base", cost: 30, requires: ["h_core_3"], description: "X1 fechado numa Esfera de 5m c Chefe. +2 INT/FOR. Custo: 3 Fervor.", dx: 60, dy: -180 },
    { id: "h3-r2-4a", label: "Arena Azul Letal", tier: "support", cost: 20, requires: ["h3-r2-4"], description: "Tocar Borda Causa 3d10 Agravado inesquivavel.", dx: -20, dy: -70 },
    { id: "h3-r2-4b", label: "Julgamento Ráp.", tier: "support", cost: 20, requires: ["h3-r2-4"], description: "Tempo Acelerado: 3 Rds passam a 1 do exterior.", dx: 50, dy: -80 },

    // RAMO 3: O ALTAR DO SANGUE
    { id: "h3-r3-1", label: "Ritual Sacrifício", tier: "base", cost: 30, requires: ["h_core_3"], description: "Marca inimigo Cadáver p/ 24hrs; fácil escravização mentes (DT 2+).", dx: 230, dy: 20 },
    { id: "h3-r3-1a", label: "Extensão de Vida", tier: "support", cost: 20, requires: ["h3-r3-1"], description: "Curase todo PV/Sanidade e limpa podridões/mutação.", dx: 85, dy: -30 },
    { id: "h3-r3-1b", label: "Tributo Explosivo", tier: "support", cost: 20, requires: ["h3-r3-1"], description: "Sacrifica 3 tropas inimiga e ganha 3 Fervores Imediatos.", dx: 65, dy: -80 },
    { id: "h3-r3-2", label: "Eco Bruxo Clima", tier: "base", cost: 30, requires: ["h_core_3"], description: "Milagre de Anjo 1km Tempestade Granizo 8d10 Dano Cerco. Perca reações. Custo: 6 PE.", dx: 170, dy: 140 },
    { id: "h3-r3-2a", label: "Clima Localizado", tier: "support", cost: 20, requires: ["h3-r3-2"], description: "Aplica Raio 10m focado invés do KM.", dx: 80, dy: -45 },
    { id: "h3-r3-2b", label: "Sinergia Plasma", tier: "support", cost: 20, requires: ["h3-r3-2"], description: "Chuva de Fogo que perfura Trevas c Dano Agravado.", dx: 15, dy: -95 },
    { id: "h3-r3-3", label: "Aniquilação Azure", tier: "base", cost: 30, requires: ["h_core_3"], description: "Tiro Raio Azul Causa 5d10 q Ignora Nv4 armaduras. Custo: 5 PE + 3 Fervor.", dx: 40, dy: 220 },
    { id: "h3-r3-3a", label: "Derrete Conceitos", tier: "support", cost: 20, requires: ["h3-r3-3"], description: "Fogo atinge Ilusões/Fios e causa backslash no Mestre.", dx: -85, dy: -40 },
    { id: "h3-r3-3b", label: "Fornalha Inexting", tier: "support", cost: 20, requires: ["h3-r3-3"], description: "Doença de 1d10 Fogo infinito sem curas s/ Seq2+.", dx: 0, dy: -95 },
    { id: "h3-r3-4", label: "Holocausto Coord", tier: "base", cost: 30, requires: ["h_core_3"], description: "Atq Inimigo focado por Aliados = dá +2d8 Azul extra passivamente. Custo: 4 Fervor.", dx: 130, dy: 220 },
    { id: "h3-r3-4a", label: "Abalo Estrutural", tier: "support", cost: 20, requires: ["h3-r3-4"], description: "Passivo: Hit corta 1m até prender alvo.", dx: 60, dy: -70 },
    { id: "h3-r3-4b", label: "Frenesi Aliment", tier: "support", cost: 20, requires: ["h3-r3-4"], description: "Passivo: Recupera 1 PE a cada gatilho d explosoes.", dx: 80, dy: -30 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-bruxo-clima",
  seqNum: 2,
  label: "O Bruxo do Clima",
  focus: "Manifestação Calamidade",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "h_core_2", label: "O Bruxo do Clima", tier: "core", cost: 0, requires: [], description: "Charme Conquistador: Lealdade absol. passiva de NPCs / Beyonders de baixe Seq. Maestria: Custo de PE pela metade.", dx: 0, dy: 0 },

    // RAMO 1: AUTORIDADE ATMOSFÉRICA
    { id: "h2-r1-1", label: "O Efeito Borboleta", tier: "base", cost: 30, requires: ["h_core_2"], description: "Batida mágica converte num Tsunami/Furacão Nv5 6d10 Dano de Desastres (3 rds). Custo: 5 PE + 2 Fervor.", dx: -220, dy: -140 },
    { id: "h2-r1-1a", label: "Foco Cíclico", tier: "support", cost: 20, requires: ["h2-r1-1"], description: "Desastre N Fere Aliados e até curam fadigas / desvia balas.", dx: -80, dy: -55 },
    { id: "h2-r1-1b", label: "Tsunami Mapeado", tier: "support", cost: 20, requires: ["h2-r1-1"], description: "Se Mar próximo, cria ondas 10m empurrando exercitos (Afogar). Custo: 2 PE.", dx: -70, dy: 70 },
    { id: "h2-r1-2", label: "Árvore de Prata", tier: "base", cost: 30, requires: ["h_core_2"], description: "Raio Braco Colossal de 20m 8d10 Eletric/Sagrado. Quebra itens Nv2/3. Custo: 8 PE.", dx: -130, dy: -230 },
    { id: "h2-r1-2a", label: "Raízes Elétricas", tier: "support", cost: 20, requires: ["h2-r1-2"], description: "Tronco dura 3 Rds dando Dano Contínuo/Paralisia próximos.", dx: -20, dy: -95 },
    { id: "h2-r1-2b", label: "Ramificações", tier: "support", cost: 20, requires: ["h2-r1-2"], description: "Raio suga alvos aéreos puxando tudo em 100m pro centro esmagando.", dx: -90, dy: -20 },
    { id: "h2-r1-3", label: "Pacif. Cósmica", tier: "base", cost: 30, requires: ["h_core_2"], description: "Reação destrói magias Climaticas / Areass de Inimigos / Deuses em 10km. Custo: 4 PE.", dx: -240, dy: -10 },
    { id: "h2-r1-3a", label: "Vácuo Térmico", tier: "support", cost: 20, requires: ["h2-r1-3"], description: "Rouba PV temporário de acordo c Dano Total q foi anulado.", dx: -85, dy: -50 },
    { id: "h2-r1-3b", label: "Falso Clima", tier: "support", cost: 20, requires: ["h2-r1-3"], description: "Engana Chefão que mantêm gsto energia no clima falso.", dx: -60, dy: 80 },
    { id: "h2-r1-4", label: "Bombardeio Cont.", tier: "base", cost: 30, requires: ["h_core_2"], description: "Míssil Madeira (Indestrutível) A 5000 KM atinge Base. 10d10 Dano Aniquilação. Custo: 10 PE + 4 Fervor.", dx: -50, dy: -180 },
    { id: "h2-r1-4a", label: "Propulsão Contín", tier: "support", cost: 20, requires: ["h2-r1-4"], description: "Corta Sentidos (Desvantagem Intuição Perigo 1 turno).", dx: -30, dy: -70 },
    { id: "h2-r1-4b", label: "Carga Biológica", tier: "support", cost: 20, requires: ["h2-r1-4"], description: "Carrega debuffs p espalhar cidades. Custo: 2 Fervor.", dx: 40, dy: -60 },

    // RAMO 2: O PANÓPTICO DA GUERRA
    { id: "h2-r2-1", label: "Descida Guerra", tier: "base", cost: 30, requires: ["h_core_2"], description: "Reação a Oração Inimiga(Aliado). TP livre trocando de local 10KM. Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "h2-r2-1a", label: "Retribuição Prot.", tier: "support", cost: 20, requires: ["h2-r2-1"], description: "Impacta com 2d8 onda Choque Esmagamento local Chegada.", dx: 0, dy: -90 },
    { id: "h2-r2-1b", label: "Extração Acens.", tier: "support", cost: 20, requires: ["h2-r2-1"], description: "Troca e Puxa Oração pro seu lado (Tp Reverso para resgate).", dx: -80, dy: -35 },
    { id: "h2-r2-2", label: "Omnicompart.", tier: "base", cost: 30, requires: ["h_core_2"], description: "Ação Completa permite dar Buff Extremos p/ Exército Global (Distrib. Habilidades). Custo: 5 PE + 3 Fervor.", dx: 120, dy: -210 },
    { id: "h2-r2-2a", label: "Bateria General", tier: "support", cost: 20, requires: ["h2-r2-2"], description: "Empresta espiritualidade própria: aliados não gastam PE. Custo: -1 PE por aliado.", dx: 80, dy: -35 },
    { id: "h2-r2-2b", label: "Fila de Comandos", tier: "support", cost: 20, requires: ["h2-r2-2"], description: "Duração sobe para 3 rodadas; aliados focam no mesmo Alvo Único pintado.", dx: 10, dy: -95 },
    { id: "h2-r2-3", label: "Engenharia Conc.", tier: "base", cost: 30, requires: ["h_core_2"], description: "Padrão (4 PE). Rouba passiva de aliado e a injeta na Corrente para toda a tropa.", dx: 220, dy: -120 },
    { id: "h2-r2-3a", label: "Proteção de Dados", tier: "support", cost: 20, requires: ["h2-r2-3"], description: "Injeta Névoa na rede: todos os aliados tornam-se Imunes a Adivinhações.", dx: 85, dy: -45 },
    { id: "h2-r2-3b", label: "Sobrecarga Comp.", tier: "support", cost: 20, requires: ["h2-r2-3"], description: "Rouba debuff/maldição de aliado e a injeta em inimigo subjugado na Corrente.", dx: 20, dy: -92 },
    { id: "h2-r2-4", label: "Sacrifício Conq.", tier: "base", cost: 30, requires: ["h_core_2"], description: "Ritual (1/Semana). Adquire poderes de Conquistador (Seq. 1) por 1 cena. Dano Base dobrado.", dx: 60, dy: -180 },
    { id: "h2-r2-4a", label: "Essência Roubada", tier: "support", cost: 20, requires: ["h2-r2-4"], description: "Sangue derramado flui para você, curando ferimentos/membros e PV/Sanidade ao Máximo.", dx: -20, dy: -70 },
    { id: "h2-r2-4b", label: "Extinção Paradoxo", tier: "support", cost: 20, requires: ["h2-r2-4"], description: "Chamas púrpuras quebram regras defensivas inimigas (ex: ignora corte de dano).", dx: 50, dy: -80 },

    // RAMO 3: A FORJA DO APOCALIPSE
    { id: "h2-r3-1", label: "Balística Hipers.", tier: "base", cost: 30, requires: ["h_core_2"], description: "Padrão. Objeto vira projétil Mach 3 Inesquivável (6d10 Perfurante Abs). Custo: 4 PE + 2 Fervor.", dx: 230, dy: 20 },
    { id: "h2-r3-1a", label: "Shrapnel Celulose", tier: "support", cost: 20, requires: ["h2-r3-1"], description: "Estilhaça agulhas: alvo e adjacentes (3m) sofrem Sangramento (2d8 PV/turno).", dx: 85, dy: -30 },
    { id: "h2-r3-1b", label: "Ignorar Atrito", tier: "support", cost: 20, requires: ["h2-r3-1"], description: "Ignora barreiras de ar, escudos mágicos (Seq 3-) ou paredes (<2m).", dx: 65, dy: -80 },
    { id: "h2-r3-2", label: "Aço Conceitual", tier: "base", cost: 30, requires: ["h_core_2"], description: "Bônus. Vira Aço por 10min; imune a Cortante/Perfurante e Calor. Custo: 6 PE.", dx: 170, dy: 140 },
    { id: "h2-r3-2a", label: "Arsenal Chamas Sól", tier: "support", cost: 20, requires: ["h2-r3-2"], description: "Armas de aço conceitual indestrutíveis; quebram escudos/armas mundanas de bloqueio.", dx: 80, dy: -45 },
    { id: "h2-r3-2b", label: "Prisão da Forja", tier: "support", cost: 20, requires: ["h2-r3-2"], description: "Modificador (+2 PE). Cubo de aço sela inimigo por 3 turnos (Isolamento Absoluto).", dx: 15, dy: -95 },
    { id: "h2-r3-3", label: "A Foice do Fim", tier: "base", cost: 30, requires: ["h_core_2"], description: "Padrão. Corpo a corpo canaliza Morte (8d10 Agravado). Ignora RD/Resistência. Custo: 5 PE + 3 Fervor.", dx: 40, dy: 220 },
    { id: "h2-r3-3a", label: "Choque Retaliação", tier: "support", cost: 20, requires: ["h2-r3-3"], description: "Quebra postura: sobrevivente sofre Desvantagem Máxima (-3 dados) no próximo ataque.", dx: -85, dy: -40 },
    { id: "h2-r3-3b", label: "Propagação Púrpura", tier: "support", cost: 20, requires: ["h2-r3-3"], description: "Modificador (+2 PE). Infesta chamas que drenam 1d6 PE e causam 1d6 Fogo/turno.", dx: 0, dy: -95 },
    { id: "h2-r3-4", label: "Fome da Fornalha", tier: "base", cost: 30, requires: ["h_core_2"], description: "Livre (1x/turno). Inala incêndio 3x3m do campo e recupera 4d10 PV. Custo: 0 PE.", dx: 130, dy: 220 },
    { id: "h2-r3-4a", label: "Fervor Regenerat.", tier: "support", cost: 20, requires: ["h2-r3-4"], description: "Curar mais de 20 PV concede 1 Fervor gratuito automaticamente.", dx: 60, dy: -70 },
    { id: "h2-r3-4b", label: "Ignorar Agonia", tier: "support", cost: 20, requires: ["h2-r3-4"], description: "Pele nova purificada pelo calor limpa Envenenado, Paralisado ou Exausto.", dx: 80, dy: -30 },

    // RAMO 4: O OLHO DA CALAMIDADE
    { id: "h2-r4-1", label: "Visão Totalidade", tier: "base", cost: 30, requires: ["h_core_2"], description: "Bônus. Identifica Clones, Marionetes, Avatares e revela linha de conexão vermelha. Custo: 3 PE.", dx: -220, dy: 140 },
    { id: "h2-r4-1a", label: "Desmascarar Farsa", tier: "support", cost: 20, requires: ["h2-r4-1"], description: "Olhar queima Substitutos de Papel ou Ilusões táteis em fogo azul espontaneamente.", dx: -80, dy: 45 },
    { id: "h2-r4-1b", label: "Rastreio Predat.", tier: "support", cost: 20, requires: ["h2-r4-1"], description: "Seguir linha vermelha dobra velocidade de voo e concede imunidade a Ataques Oportunidade.", dx: -15, dy: 95 },
    { id: "h2-r4-2", label: "Punição Colmeia", tier: "base", cost: 30, requires: ["h_core_2"], description: "Padrão. Não bate no clone; ataca o Conceito. Dano e efeitos de execução transmitidos ao Corpo Principal e todos clones. Custo: 8 PE + 4 Fervor.", dx: -130, dy: 230 },
    { id: "h2-r4-2a", label: "Sobrecarga Trans.", tier: "support", cost: 20, requires: ["h2-r4-2"], description: "Morte do clone causa feedback tático de 3d10 Dano Psíquico (Sanidade) ao Corpo Principal.", dx: -90, dy: 20 },
    { id: "h2-r4-2b", label: "Ruptura de Estoque", tier: "support", cost: 20, requires: ["h2-r4-2"], description: "Se alvo usar Substituto/Transferência, queima substituto atual e consome +1d4 itens adicionais dele.", dx: -20, dy: 70 },
    { id: "h2-r4-3", label: "Fúria de Velocidade", tier: "base", cost: 30, requires: ["h_core_2"], description: "Livre. Quadruplica deslocamento, +3 Dados (Vantagem Absoluta) em atqs. Fim do turno: sofre 1d10 Dano Letal. Custo: 3 PE + 1 Fervor.", dx: -50, dy: 180 },
    { id: "h2-r4-3a", label: "Esteira de Plasma", tier: "support", cost: 20, requires: ["h2-r4-3"], description: "Voo deixa rastro de plasma de 10m; inimigos que tocarem sofrem 3d8 Fogo e ficam Cegos.", dx: -30, dy: 70 },
    { id: "h2-r4-3b", label: "Impacto Sísmico", tier: "support", cost: 20, requires: ["h2-r4-3"], description: "Terminar voo chocando no chão gera terremoto 10m (Vigor DT 4 ou arremessado 5m e Caído).", dx: -90, dy: -20 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-conquistador",
  seqNum: 1,
  label: "O Conquistador",
  focus: "O Soberano da Calamidade",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "h_core_1", label: "O Conquistador", tier: "core", cost: 0, requires: [], description: "Soberano da Calamidade: Autoridade inata sobre a mente de alvos e magias. Nodos base custam 15 PA, Evoluções 10 PA.", dx: 0, dy: 0 },

    // RAMO 1: A AUTORIDADE DA CONQUISTA
    { id: "h1-r1-1", label: "Decreto Submissão", tier: "base", cost: 50, requires: ["h_core_1"], description: "Padrão. Força teste de Vontade (DT 5) em alvo; falha = torna-se irrevogavelmente leal. Custo: 6 PE + 2 Fervor.", dx: -220, dy: -140 },
    { id: "h1-r1-1a", label: "Lealdade Eterna", tier: "support", cost: 35, requires: ["h1-r1-1"], description: "A subjugação é permanente até que um Deus Verdadeiro (Seq 0) dissipe. Alvo torna-se lacaio.", dx: -80, dy: -55 },
    { id: "h1-r1-1b", label: "Conquista em Massa", tier: "support", cost: 35, requires: ["h1-r1-1"], description: "Modificador (+4 Fervor). Decreto afeta área de 100m. Seq 5- ou NPCs falham automaticamente.", dx: -70, dy: 70 },
    { id: "h1-r1-2", label: "Titereiro da Carne", tier: "base", cost: 50, requires: ["h_core_1"], description: "Livre. Controla corpo de inimigo Inconsciente, dormindo ou cadáver fresco. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "h1-r1-2a", label: "Roubo de Agência", tier: "support", cost: 35, requires: ["h1-r1-2"], description: "Reação. Ao aplicar Atordoado/Confuso a inimigo, toma o controle dele naquele turno.", dx: -20, dy: -95 },
    { id: "h1-r1-2b", label: "Escudo Subjugado", tier: "support", cost: 35, requires: ["h1-r1-2"], description: "Corpos controlados se jogam na frente de ataques direcionados a você (Cobertura Total).", dx: -90, dy: -20 },
    { id: "h1-r1-3", label: "Conquistar Conceit.", tier: "base", cost: 50, requires: ["h_core_1"], description: "Completa. Toma controle de magia/domínio persistente inimigo via teste disputado. Custo: 10 PE + 4 Fervor.", dx: -240, dy: -10 },
    { id: "h1-r1-3a", label: "Assimilação Aura", tier: "support", cost: 35, requires: ["h1-r1-3"], description: "Suga o conceito para o próprio corpo, ganhando bônus elementais/defensivos da magia roubada.", dx: -85, dy: -50 },
    { id: "h1-r1-3b", label: "Dízimo Conquist.", tier: "support", cost: 35, requires: ["h1-r1-3"], description: "Manutenção do feitiço roubado drena continuamente a reserva de PE do conjurador original.", dx: -60, dy: 80 },

    // RAMO 2: A FORJA DE LEGIÕES
    { id: "h1-r2-1", label: "Semeando a Guerra", tier: "base", cost: 50, requires: ["h_core_1"], description: "Padrão. Transforma feijões/gotas de sangue no chão em Soldados Metálicos ou Gigantes. Custo: 5 PE.", dx: -10, dy: -225 },
    { id: "h1-r2-1a", label: "Frag. Calamidade", tier: "support", cost: 35, requires: ["h1-r2-1"], description: "Cria soldados com detritos do cenário; soldados herdam a natureza do material.", dx: 0, dy: -90 },
    { id: "h1-r2-1b", label: "Tropa Característ.", tier: "support", cost: 35, requires: ["h1-r2-1"], description: "Downtime (Características). Infunde soldados com poções; eles usam magias daquela Via.", dx: -80, dy: -35 },
    { id: "h1-r2-2", label: "Rei e Reflexos", tier: "base", cost: 50, requires: ["h_core_1"], description: "Livre. Aliados na Corrente ou soldados criados compartilham seu Rank (Seq 1) e magias. Custo: dreno 4 PE/turno.", dx: 120, dy: -210 },
    { id: "h1-r2-2a", label: "Bateria Infinita", tier: "support", cost: 35, requires: ["h1-r2-2"], description: "Livre. Sacrifica 3 de seus soldados conjurados para restaurar 50% de seu PE Máximo.", dx: 80, dy: -35 },
    { id: "h1-r2-2b", label: "Fogo Cobertura", tier: "support", cost: 35, requires: ["h1-r2-2"], description: "Se for atacado, todos os soldados no alcance disparam fogo violeta contra atacante.", dx: 10, dy: -95 },

    // RAMO 3: A LANÇA DA DESTRUIÇÃO
    { id: "h1-r3-1", label: "Lança Destruição", tier: "base", cost: 50, requires: ["h_core_1"], description: "Padrão. Lança de destruição conceitual causa 10d10 Agravado. Dano viaja de clones ao Corpo Real. Custo: 8 PE + 5 Fervor.", dx: 230, dy: 20 },
    { id: "h1-r3-1a", label: "Aniquilação Área", tier: "support", cost: 35, requires: ["h1-r3-1"], description: "Modificador. Lança explode, aplicando o dano absoluto a todos os inimigos em 30m de raio.", dx: 85, dy: -30 },
    { id: "h1-r3-1b", label: "Fio da Guilhotina", tier: "support", cost: 35, requires: ["h1-r3-1"], description: "Modificador. Mirar ponto fraco força teste de Vigor (DT 5) ou morte instantânea irreversível.", dx: 65, dy: -80 },
    { id: "h1-r3-2", label: "Convergência Unid.", tier: "base", cost: 50, requires: ["h_core_1"], description: "Completa. Condensa calor/guerra em 50km; vaporiza entidades Seq 2- no centro. Custo: 10 PE + Fervor Máx.", dx: 170, dy: 140 },
    { id: "h1-r3-2a", label: "Armadura Imperador", tier: "support", cost: 35, requires: ["h1-r3-2"], description: "Modificador. Por 3 turnos, torna-se invulnerável a dano físico, mágico, tempo, espaço ou destino.", dx: 80, dy: -45 },
    { id: "h1-r3-2b", label: "Lâmina Julg. Púrp.", tier: "support", cost: 35, requires: ["h1-r3-2"], description: "Modificador. Próximos 3 ataques corpo a corpo destroem passivamente as Zonas de Domínio inimigas.", dx: 15, dy: -95 }
  ]
};

export const CACADOR_PATH: Path = {
  id: "padre-vermelho",
  label: "Caminho do Padre Vermelho",
  god: "Calamity of Destruction",
  color: "#ff4d00",
  dimColor: "rgba(255, 77, 0, 0.2)",
  description: "O caminho da guerra, da intriga e do fogo purificador.",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "kh-key1", label: "A ZONA DE MATANÇA", cost: 20,
      requires: ["h9-r2-1", "h9-r2-2"],
      description: "Preparação prévia gera +1d8 dano e recupera 2 Fervor por armadilha acionada." },
    { id: "kh-key2", label: "PREDADOR DE TOPO", cost: 20,
      requires: ["h9-r3-1", "h9-r3-2"],
      description: "Imunidade a venenos mundanos. Sobrevive a golpe fatal com 1 PV via Adrenalina (1x/cena)." },
    { id: "kh-key3", label: "O RASTRO DE SANGUE", cost: 20,
      requires: ["h9-r1-1", "h9-r1-2"],
      description: "Vantagem constante contra alvo ferido (Presa). Crítico furtivo gera +1 Fervor." },

    { id: "kh-key4", label: "GUERRA PSICOLÓGICA", cost: 20,
      requires: ["h8-r1-1", "h9-r2-1"],
      description: "Erro de inimigo Enfurecido gera 1 Fervor e reduz Armadura em 1 (Postura Quebrada)." },
    { id: "kh-key5", label: "FLAUTISTA MACABRO", cost: 20,
      requires: ["h8-r2-1", "h9-r2-1"],
      description: "Aura Repugnante não custa PE; Correr arrasta até 3 inimigos p/ suas armadilhas." },
    { id: "kh-key6", label: "SOCIOPATA TÁTICO", cost: 20,
      requires: ["h8-r3-1", "h9-r1-1"],
      description: "Condição mental aplicada gera 2 Fervor. Adiciona Raciocínio ao dano contra alvos sob trauma." },

    { id: "kh-key7", label: "O ATIRADOR FANTASMA", cost: 20,
      requires: ["h7-r1-1", "h7-r3-1"],
      description: "Kamikaze Kamikaze: Corvo persegue alvo contornando defesas e detona Lança/Bola Fire." },
    { id: "kh-key8", label: "CORAÇÃO DO INFERNO", cost: 20,
      requires: ["h7-r2-2", "h7-r2-1"],
      description: "Reação absorve fogo externo. Libera carga no próximo turno como Bola Gigante (Grátis)." },
    { id: "kh-key9", label: "INCÊNDIO INCONTROLÁVEL", cost: 20,
      requires: ["h7-r1-1", "h7-r2-1", "h7-r3-1"],
      description: "Abater com Fogo faz chamas saltarem (3m) p/ vizinho, causando 1d8 dano automático." },

    // SEQ 6: O CONSPIRADOR
    { id: "kh-key10", label: "O XEQUE-MATE DO ARQUITETO", cost: 20,
      requires: ["h6-r1-1", "h8-r1-1"],
      description: "Se inimigo Enfurecido atacar você, gasta 3 Fervor e Reação. Alvo perde Armadura, falha em Esquiva e sofre Dano Máximo de todas as fontes." },
    { id: "kh-key11", label: "A BOMBA HUMANA", cost: 20,
      requires: ["h7-r1-1", "h6-r3-1"],
      description: "Ação Completa (8 PE + 4 Fervor): Fusão ao Fogo Comprimido p/ se atirar como meteoro a até 60m. Causa dano de Fogo Comprimido somado ao Impacto do Meteoro." },
    { id: "kh-key12", label: "O CAMPO DE BATALHA COMO TABULEIRO", cost: 20,
      requires: ["h6-r1-2", "h9-r2-2"],
      description: "Ação Completa (6 PE + 4 Fervor): Visão de General reposiciona qualquer alvo em até 10m (Vontade). Aliados ganham 1 Ação de Movimento extra e Vantagem no ataque." },

    // SEQ 5: O CEIFEIRO
    { id: "kh-key19", label: "A GUILHOTINA BRANCO-AZULADA", cost: 40,
      requires: ["h5-r1-2", "h5-r2-2", "h9-r1-1"],
      description: "Gaste 15 PE e 4 Fervor: Foice superaquecida derrete blindagens. Causa Dano Agravado Triplicado ignorando RD. Alvo <30% PV morre decapitado imediatamente." },
    { id: "kh-key20", label: "O PELOTÃO DE FANTASMAS INCANDESCENTES", cost: 40,
      requires: ["h5-r2-3", "h7-r2-3"],
      description: "Gaste 12 PE e 5 Fervor: Invoca 4 Clones de Fogo Comprimido com espadas flamejantes e Iniciativa própria. Ao serem destruídos, explodem (3d10 Fogo)." },
    { id: "kh-key21", label: "A IRA DO ATIRADOR DE ELITE", cost: 40,
      requires: ["h5-r2-1", "h7-r2-1", "h8-r3-1"],
      description: "Gaste 10 PE e 3 Fervor: A Bola de Fogo Gigante se fraciona em agulhas que ignoram armadura física, causam dano físico/psíquico e forçam testes contra Sanidade." },
    { id: "kh-key22", label: "O METEORO DA EXTINÇÃO ESTRUTURAL", cost: 40,
      requires: ["h5-r3-1", "h4-r2-2", "h5-r1-4"],
      description: "1x/sessão (Todos PE e mín 6 Fervor): Mergulha como cometa no Ponto Fraco Estrutural do cenário. Masmorra entra em ruína e causa Dano de Esmagamento/Plasma supremo." },

    // SEQ 4: O CAVALEIRO SANGUE DE FERRO
    { id: "kh-key13", label: "O SENHOR DA GUERRA IMORTAL", cost: 40,
      requires: ["h4-r1-2", "h4-r1-3"],
      description: "Ao cair a 0 PV, absorve força da Corrente de Comando. Aliados sofrem dano físico severo e você ressurge com 50% PV e Fervor máximo." },
    { id: "kh-key14", label: "A BOMBA ATÔMICA BRANCO-AZULADA", cost: 40,
      requires: ["h4-r3-1", "h4-r2-2"],
      description: "Ignição de Praça Pública em escala de bombardeio remoto a até 10km. Causa dano em 50m de raio, incinerando estruturas e exércitos." },
    { id: "kh-key15", label: "A EXECUÇÃO DO CONQUISTADOR", cost: 40,
      requires: ["h4-r2-3", "h4-r3-3"],
      description: "Ação Completa (4 Fervor): Ataque de Colheita galvanizado aprisiona o alvo em Donzela de Ferro de aço fervente, causando dano térmico e de esmagamento contínuos." },

    // SEQ 3: O BISPO DE GUERRA
    { id: "kh-key16", label: "A QUIMERA DA GUERRA", cost: 40,
      requires: ["h3-r1-1", "h6-r2-1"],
      description: "Funde Chamas Negras ao Fogo Azul por toda a cena (Custo: 10 PE). Dano de fogo duplicado e cura recebida por inimigos queimados causa Dano Agravado." },
    { id: "kh-key17", label: "O TABULEIRO DO IMPERADOR", cost: 40,
      requires: ["h3-r2-1", "h4-r1-1"],
      description: "Com Névoa da Guerra ativa, ganha onisciência sobre ela. Ação Livre (2 Fervor) faz Roque: troca instantaneamente de posição com qualquer aliado." },
    { id: "kh-key18", label: "O SACRIFÍCIO DO BISPO", cost: 40,
      requires: ["h3-r3-1", "h4-r1-2"],
      description: "Ao sofrer dano fatal, puxa todo dano sofrido por aliados e explode em área (10d10 + dano acumulado). Aliados são curados ao máximo." },

    // SEQ 2: O BRUXO DO CLIMA
    { id: "kh-key23", label: "O COLOSSO DA CALAMIDADE", cost: 40,
      requires: ["h2-r3-2", "h2-r3-4"],
      description: "Ativa Forma Mítica e impede cura/fuga em 50m. Curas causam dano agravado, teleporte falha e emana 2d10 dano/turno." },
    { id: "kh-key24", label: "O FIM DA COVARDIA", cost: 40,
      requires: ["h2-r4-1", "h2-r4-2", "h2-r3-3"],
      description: "1x/sessão (10 PE + 5 Fervor): Foice do Fim (8d10 Agravado) no clone viaja e atinge o Corpo Principal diretamente." },
    { id: "kh-key25", label: "O MAESTRO DA CATÁSTROFE", cost: 40,
      requires: ["h2-r1-3", "h2-r1-1"],
      description: "Comanda o clima regional. Clima atua no Turno 0 gerando Granizo Cortante, Ventos de Força G ou Tempestade Elétrica." },
    { id: "kh-key26", label: "A ESTRELA DE AÇO", cost: 40,
      requires: ["h2-r3-1", "h2-r4-3", "h7-r1-1"],
      description: "Ação Completa (8 PE + 4 Fervor): Corpo vira aço e voa 60m. Queda causa 10d10 Impacto/Fogo em 30m e atorda." },
    { id: "kh-key27", label: "O EXÉRCITO NUMA GOTA DE SANGUE", cost: 40,
      requires: ["h2-r2-2", "h2-r2-3"],
      description: "Gaste 5 Fervor. Distribui 2 habilidades de aliados diferentes para todo o grupo por 2 rodadas. Você financia o custo de PE." },

    // SEQ 1: O CONQUISTADOR
    { id: "kh-key28", label: "O SACRIFÍCIO DO CONQUISTADOR", cost: 65,
      requires: ["h1-r3-2", "h1-r1-1"],
      description: "Ação Imediata. Sacrifica o próprio corpo (morte permanente e irreversível) para obliterar tudo em escala continental." },
    { id: "kh-key29", label: "A LEGIÃO DO FOGO VIOLETA", cost: 65,
      requires: ["h1-r2-1", "h1-r2-2"],
      description: "No modo Gigante, chamas que tocam o solo geram Soldados Conquistador passivos (1d4/rodada) que usam Lança da Destruição." },
    { id: "kh-key30", label: "O TRONO DA GUERRA", cost: 65,
      requires: ["h1-r3-1", "h2-r3-2"],
      description: "Ergue Trono. Sentar ergue Névoa e duplica custo PE inimigo em 50km. Ataques contra você sofrem retaliação de 3d10." }
  ]
};
