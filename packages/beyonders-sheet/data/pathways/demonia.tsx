import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const demoniaData: PathwayData = {
    category: "Calamity of Destruction",
    pathway: "CAMINHO DO DEMÔNIO",
    keyAttributes: "Manipulação e Sedução",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 0,
    sanidade: 6,
    domain: {
        description: "A magia da Tentação, da Corrupção da Vontade e da manifestação dos Pecados Capitais. Um Demônio não quebra as leis com força, mas sussurra no ouvido dos homens as razões perfeitas para que eles mesmos as quebrem.",
        particulas: [
            { name: "Paroxyno", translation: "Instigação", type: "Função", conceito: "O poder de inflamar uma emoção negativa latente até seu ponto de ruptura. É a arte de empurrar alguém para o frenesi com um único sussurro.", exemplo: "Paroxyno Ivi (Instigar Pessoa) — Pega uma irritação e a transforma em fúria homicida, ou uma preocupação e a transforma em pânico paralisante.", uso: "Paroxyno Pathos (Instigar o Desejo) — Amplifica um desejo (cobiça, luxúria) a tal ponto que ele se torna uma compulsão que sobrepuja toda a lógica e autocontrole." },
            { name: "Pathos", translation: "Desejo", type: "Característica", conceito: "A essência da emoção crua, da tentação e dos impulsos que governam os seres vivos. Infunde magia com uma irresistível força de vontade.", exemplo: "Al Ivi Pathos (Alterar Pessoa com Desejo) — Amplifica um desejo latente em um alvo, fazendo-o agir sobre ele.", uso: "Un Ala-Pathos (Conectar Abstrato-Desejo) — Vincula o desejo de um alvo a um objeto. Enquanto o objeto permanecer intacto, o alvo será incapaz de abandonar aquele desejo." },
            { name: "Corruptus", translation: "Corromper", type: "Função", conceito: "A Função de manchar, perverter e degradar. Diferente de Enfraquecer, Corruptus não diminui o poder, mas o torce para um propósito sombrio.", exemplo: "Corruptus Locus (Corromper Lugar) — Transforma um lugar sagrado em profano.", uso: "Corruptus Lex (Corromper a Lei) — Perverte uma regra ou proibição mágica." }
        ]
    },
    sequences: {}, // Legado
    mecanicaUnica: {
        titulo: "As Sementes do Pecado e a Colheita do Caos",
        recurso: {
            nome: "Ecos de Malícia",
            descricao: "Recurso gerado pelo caos e sofrimento ao redor.",
            calculoMaximo: "Manipulação + 10-Sequência"
        },
        habilidades: [
            {
                titulo: "Como Acumular Ecos (+1)",
                items: [
                    { nome: "Ataque Inimigo", desc: "Inimigo ataca outro inimigo em 30m." },
                    { nome: "Explosão de Destino", desc: "Sucesso Crítico Máximo ou Falha Crítica em cena." },
                    { nome: "Corrupção/Engano", desc: "Sucesso em rolagens de Manipulação, Lábia ou Intimidação." }
                ]
            },
            {
                titulo: "Sementes do Pecado",
                items: [
                    { nome: "Semear Pecado", custo: "1 Ação / Lábia", desc: "Alcance 15m. Planta semente invisível (Ira, Luxúria, Avareza) no alvo (limite = limite de Ecos)." },
                    { nome: "Germinar", custo: "2 Ecos", desc: "Alcance 30m. Autocontrole vs Manipulação + Intimidação/Lábia (DT 1 contra minions). Efeitos:\n- Ira: Ataca criatura mais próxima.\n- Luxúria: Fascínio por 1 turno (sem hostilidade contra o objeto).\n- Avareza: Não gasta PE, itens ou habilidades caras." }
                ]
            },
            {
                titulo: "Profanação",
                items: [
                    { nome: "Profanar Objeto", custo: "1 Eco / Movimento", desc: "Toque. Objeto amaldiçoado por 1h. Interação active efeito nocivo (arma esquenta, porta tranca, água vira ácido)." }
                ]
            },
            {
                titulo: "Ferramentas do Demônio",
                items: [
                    { nome: "Espelho do Engano (Seq 8+)", desc: "Projeta voz/habilidades verbais por reflexo a até 30m." },
                    { nome: "Substituto de Sangue (Seq 6+)", custo: "Todos os Ecos (mín. 3)", desc: "Reação a golpe letal/Crítico: Troca com alvo com semente a até 15m." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Assassino", bonus: "Silêncio Absoluto. Corpo esquece como produzir som por atrito. Nunca rola Furtividade para abafar passos ou rutilo de roupas; movimento é silencioso mesmo sobre vidro.", burden: "Frieza do Predador. A empatia visceral morre. Calma psicopata diante de carnificina; vê jugulares pulsando e calcula instintivamente a pressão para rompê-las." },
        { seq: "8", nome: "Instigador", bonus: "Cicatriz da Malícia. Ao observar uma interação por 1 turno, o Mestre revela o maior ressentimento, inveja ou frustração oculta do alvo.", burden: "Ímã da Discórdia. Presença aumenta a irritação ambiente. Animais rosnam, bebês choram e discussões banais escalam para brigas físicas ao seu redor." },
        { seq: "7", nome: "Bruxa", bonus: "Atração Fatal. Alteração biológica absoluta para forma feminina impecável e divina (se homem, transforma-se). Biologia é a definição da atração, sem rolagens.", burden: "Obsessão Radioativa. Impossível passar despercebida. NPCs de vontade fraca ficam obcecados, seguindo-a e desenvolvendo ciúmes assassinos na sua presença." },
        { seq: "6", nome: "Demônia do Prazer", bonus: "Fios da Carne. Produz fios invisíveis do próprio corpo para escalar ou fatiar inimigos. Nunca está desarmada.", burden: "Parasitismo do Desejo. Corpo movido a luxúria. Precisa induzir desejo nos outros para manter estabilidade mental ou sofre tremores e perda de sanidade." },
        { seq: "5", nome: "Demônia das Aflições", bonus: "Reservatório de Pestes. Imune a doenças/venenos mundanos; armazena e cultiva pragas no corpo. Transmite qualquer doença absorvida com um toque, sem rolagens.", burden: "Rastro de Murchar. A ruína vaza de você. Plantas murcham, leite coalha e frutas apodrecem perto de você. Incapaz de manter vida frágil ao redor." },
        { seq: "4", nome: "Demônia do Desespero", bonus: "Caminhante do Reflexo. Superfícies reflexivas são portas físicas. Atravessa vidros e espelhos para espionar ou se mover, ignorando paredes mundanas.", burden: "Reflexo da Abominação. Imagem física bela, mas reflexo revela monstruosidade de cabelos de serpente e fumaça negra, denunciando seu caminho imediatamente." },
        { seq: "3", nome: "Demônia Sem Idade", bonus: "Eternidade Estática. Corpo desconecta do tempo biológico e não envelhece. Regenera-se de fragmentos se morta por meios mundanos, ignorando entropia.", burden: "Congelamento da Alma. Estagnação emocional absoluta. Apática e incapaz de amor/luto. Sacia o vazio apenas com sadismo e destruição da vontade alheia." },
        { seq: "2", nome: "Demônia da Catástrofe", bonus: "Causa Primordial. Uma vez por cena, declara 'Zona de Desastre'. Clima obedece à sua fúria (nevasca, meteoros, terremotos) em quilômetros sem rolagens.", burden: "Fúria Irreprimível. Vontade ligada às catástrofes. Raiva ou dor causam desastres acidentais, forçando-a a suprimir emoções sob máscara de gelo perpétuo." },
        { seq: "1", nome: "Demônia do Apocalipse", bonus: "Palavra do Fim. Uma vez por crônica, profere 'Fim' para um ser/objeto/conceito. O alvo entra em colapso conceitual e vira cinzas sem resistência.", burden: "Sombra da Primordial. Exala entropia pesada. Leis da realidade 'gritam' perto de você; aliados sofrem mutações grotescas. Alvo final de todos os Deuses." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Medusa da Perdição",
        disponivel: "(Habilidade disponível a partir da Sequência 4)",
        ativacao: "Requer uma ação completa; causa Degradação de Sanidade.",
        descricao: "Seu corpo se funde com a essência de um terror primordial. Pele de mármore rachado, cabelos de serpentes negras e olhos verdes petrificantes.",
        bonus: "Sua Destreza e Aparência (Carisma/Manipulação) aumentam em +2.",
        poderes: [
            { tipo: "Passivo", nome: "Aura Petrificante", desc: "Dificuldade para resistir a medos ou controle mental aumenta em 2. Olhar direto causa hesitação." },
            { tipo: "Ação", nome: "Olhar da Medusa", desc: "Alvo testa Vigor (Extremo) ou começa a se petrificar." }
        ]
    }
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Caminho da Demônia) ────────────────────────────────────────────────

export const demoniaSequences: Sequence[] = [
  // ── SEQ 9: ASSASSINO ──────────────────────────────────────────────────
  {
    id: "dem_9", seqNum: 9,
    label: "Assassino",
    focus: "Ocultação · Verticalidade · Execução",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id: "dem_core_9", label: "Assassino", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Silêncio Absoluto. Corpo esquece como produzir som por atrito. Nunca rola Furtividade para abafar passos ou rutilo de roupas; movimento é silencioso mesmo sobre vidro. Fardo: Frieza do Predador. A empatia visceral morre. Calma psicopata diante de carnificina; vê jugulares pulsando e calcula instintivamente a pressão para rompê-los.", dx: 0, dy: 0 },
// RAMO 1: A LÂMINA INVISÍVEL
      { id: "dem_9_b1", label: "Ocultação nas Sombras", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Você se funde com a escuridão. Invisível para visão mundana na sombra. Quebra ao atacar, correr ou magia brilhante.", dx: -220, dy: -150, branchId: "lamina" },
      { id: "dem_9_b1_e1", label: "Manto Aderente", tier: "support", cost: 10, requires: ["dem_9_b1"],
        description: "Pode usar Ação de Movimento normal sem quebrar a ocultação.", dx: -85, dy: -55, branchId: "lamina" },
      { id: "dem_9_b1_e2", label: "Passo do Abismo", tier: "support", cost: 10, requires: ["dem_9_b1"],
        description: "+2 dados no primeiro ataque ao sair da ocultação e gera 1 Eco de Malícia.", dx: 0, dy: -95, branchId: "lamina" },

      { id: "dem_9_b1_2", label: "Sentidos Predatórios", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Audição aguda e Visão Noturna Perfeita (enxerga no breu como se fosse dia).", dx: -130, dy: -230, branchId: "lamina" },
      { id: "dem_9_b1_2_e1", label: "Audição de Morcego", tier: "support", cost: 10, requires: ["dem_9_b1_2"],
        description: "Anula Vantagem/Crítico de ataques surpresa ou furtivos pelas costas.", dx: -85, dy: -55, branchId: "lamina" },
      { id: "dem_9_b1_2_e2", label: "Olhar do Franco-Atirador", tier: "support", cost: 10, requires: ["dem_9_b1_2"],
        description: "Alcance efetivo de adagas, arcos e bestas é dobrado.", dx: 0, dy: -95, branchId: "lamina" },

      // RAMO 2: A FÍSICA DA PLUMA
      { id: "dem_9_b2", label: "Queda de Plumas", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Altera densidade. Ignora dano de queda de até 6 andares (18m). Pouso silencioso.", dx: -10, dy: -225, branchId: "pluma" },
      { id: "dem_9_b2_e1", label: "Deslizar no Ar", tier: "support", cost: 10, requires: ["dem_9_b2"],
        description: "Pode planar: 1m horizontal para cada 2m verticais de queda.", dx: -85, dy: -55, branchId: "pluma" },
      { id: "dem_9_b2_e2", label: "Morte Vinda de Cima", tier: "support", cost: 10, requires: ["dem_9_b2"],
        description: "Ataque corpo-a-corpo após cair causa +1d6 de Dano Fixo.", dx: 0, dy: -95, branchId: "pluma" },

      { id: "dem_9_b2_2", label: "Passo Ágil", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Membros ágeis. Escala paredes/cordas com velocidade de corrida. Ignora custo de escalada.", dx: 120, dy: -210, branchId: "pluma" },
      { id: "dem_9_b2_2_e1", label: "Reflexos de Gato", tier: "support", cost: 10, requires: ["dem_9_b2_2"],
        description: "+2 dados em Reflexos contra armadilhas e explosões no turno.", dx: -85, dy: -55, branchId: "pluma" },
      { id: "dem_9_b2_2_e2", label: "Reposicionamento Sádico", tier: "support", cost: 10, requires: ["dem_9_b2_2"],
        description: "Se inimigo errar corpo a corpo, usa Reação para mover-se para as costas dele.", dx: 0, dy: -95, branchId: "pluma" },

      // RAMO 3: A EXECUÇÃO
      { id: "dem_9_b3", label: "Golpe Devastador", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Ataque fulminante Penetrante (ignora 2 Armadura). Dificuldade de esquiva do inimigo +1.", dx: 220, dy: -145, branchId: "execucao" },
      { id: "dem_9_b3_e1", label: "Foco na Jugular", tier: "support", cost: 10, requires: ["dem_9_b3"],
        description: "Rolagem Brutal: Se tirar valor máximo no dado de dano, rola dado extra.", dx: -85, dy: -55, branchId: "execucao" },
      { id: "dem_9_b3_e2", label: "Semear o Medo", tier: "support", cost: 10, requires: ["dem_9_b3"],
        description: "Se causar dano de surpresa, implanta 'Semente do Pecado' (Medo/Ira) sem gastar ação.", dx: 0, dy: -95, branchId: "execucao" },

      { id: "dem_9_b3_2", label: "Faca da Viúva", tier: "base", cost: 15, requires: ["dem_core_9"],
        description: "Imbue lâmina/dardo com veneno anestésico por 1 turno.", dx: 230, dy: 20, branchId: "execucao" },
      { id: "dem_9_b3_2_e1", label: "Toxina Paralisante", tier: "support", cost: 10, requires: ["dem_9_b3_2"],
        description: "Alvo perde Reações e -2m Deslocamento por 1 turno (Teste Vigor DT 2).", dx: -85, dy: -55, branchId: "execucao" },
      { id: "dem_9_b3_2_e2", label: "A Dor Oculta", tier: "support", cost: 10, requires: ["dem_9_b3_2"],
        description: "Alvo não sente a dor do ataque imediatamente (útil em furtividade/surpresa).", dx: 0, dy: -95, branchId: "execucao" }
    ]
  },

  // ── SEQ 8: INSTIGADOR ──────────────────────────────────────────────────
  {
    id: "dem_8", seqNum: 8,
    label: "Instigador",
    focus: "Manipulação · Caos · Discórdia",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id: "dem_core_8", label: "Instigador", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Cicatriz da Malícia. Ao observar uma interação por 1 turno, o Mestre revela o maior ressentimento, inveja ou frustração oculta do alvo. Fardo: Ímã da Discórdia. Presença aumenta a irritação ambiente. Animais rosnam, bebês choram e discussões banais escalam para brigas físicas ao seu redor.", dx: 0, dy: 0 },
// RAMO 1: VENDEDOR DE VÍCIOS
      { id: "dem_8_b1", label: "Sentir a Brecha", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "Sabe a vulnerabilidade (Pecado Capital) de quem conversa por 1 min. Indica qual Semente usar.", dx: -220, dy: -150, branchId: "vicios" },
      { id: "dem_8_b1_e1", label: "Aura Confiável", tier: "support", cost: 10, requires: ["dem_8_b1"],
        description: "+2 dados para fazer amigos, parecer inofensivo ou extrair segredos.", dx: -85, dy: -55, branchId: "vicios" },
      { id: "dem_8_b1_e2", label: "Farejar Emoção", tier: "support", cost: 10, requires: ["dem_8_b1"],
        description: "Ação Livre: Sente a emoção dominante de todos em 10m.", dx: 0, dy: -95, branchId: "vicios" },

      { id: "dem_8_b1_2", label: "Máscara da Confiança", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "DT de Lábia/Sedução reduzida em 2 por uma cena. Alvos querem acreditar em você.", dx: -130, dy: -230, branchId: "vicios" },
      { id: "dem_8_b1_2_e1", label: "Falsa Sinceridade", tier: "support", cost: 10, requires: ["dem_8_b1_2"],
        description: "Testes mágicos (Sonda Mental) sofrem -2 dados para ler suas intenções.", dx: -85, dy: -55, branchId: "vicios" },
      { id: "dem_8_b1_2_e2", label: "Bode Expiatório", tier: "support", cost: 10, requires: ["dem_8_b1_2"],
        description: "Culpabiliza outro por seus crimes (Manipulação vs Vontade).", dx: 0, dy: -95, branchId: "vicios" },

      // RAMO 2: A CHAMA DA DISCÓRDIA
      { id: "dem_8_b2", label: "Espelho do Engano", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "Usa superfícies reflexivas para projetar presença e usar habilidades à distância.", dx: -10, dy: -225, branchId: "chama" },
      { id: "dem_8_b2_e1", label: "Salto de Reflexo", tier: "support", cost: 10, requires: ["dem_8_b2"],
        description: "Teleporte entre superfícies reflexivas a até 30m (3 PE).", dx: -85, dy: -55, branchId: "chama" },
      { id: "dem_8_b2_e2", label: "Distorção de Imagem", tier: "support", cost: 10, requires: ["dem_8_b2"],
        description: "Imagem no reflexo parece demoníaca. +2 dados em Intimidação via espelho.", dx: 0, dy: -95, branchId: "chama" },

      { id: "dem_8_b2_2", label: "Instigar Violência", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "Teste Manipulação+Intimidação. Alvo entra em frenesi e ataca quem você designar.", dx: 120, dy: -210, branchId: "chama" },
      { id: "dem_8_b2_2_e1", label: "Fúria Cega", tier: "support", cost: 10, requires: ["dem_8_b2_2"],
        description: "Alvo forçado ganha +1 Dano, mas sua Defesa cai a 0.", dx: -85, dy: -55, branchId: "chama" },
      { id: "dem_8_b2_2_e2", label: "Motim Instigado", tier: "support", cost: 10, requires: ["dem_8_b2_2"],
        description: "Afeta até 3 minions simultaneamente (Battle Royale).", dx: 0, dy: -95, branchId: "chama" },

      // RAMO 3: PREDADOR PSICOLÓGICO
      { id: "dem_8_b3", label: "Lâmina da Tentação", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "Imbue arma com Semente do Pecado. Ataques por 3 turnos forçam efeito mental.", dx: 220, dy: -145, branchId: "predador" },
      { id: "dem_8_b3_e1", label: "Veneno da Mente", tier: "support", cost: 10, requires: ["dem_8_b3"],
        description: "DT para resistir ao efeito mental +1. Dura 2 turnos.", dx: -85, dy: -55, branchId: "predador" },
      { id: "dem_8_b3_e2", label: "Semente no Aço", tier: "support", cost: 10, requires: ["dem_8_b3"],
        description: "Gaste 1 Eco: Acerto implanta Semente automaticamente sem gastar ação.", dx: 0, dy: -95, branchId: "predador" },

      { id: "dem_8_b3_2", label: "Dança da Frieza", tier: "base", cost: 15, requires: ["dem_core_8"],
        description: "Passivo: +1,5m deslocamento e +1d6 dano furtivo. Ativo (Provocação): Inimigo foca ataques em você.", dx: 230, dy: 20, branchId: "predador" },
      { id: "dem_8_b3_2_e1", label: "Esquiva Zombeteira", tier: "support", cost: 10, requires: ["dem_8_b3_2"],
        description: "Se inimigo provocado errar, você ganha 1 Eco de Malícia.", dx: -85, dy: -55, branchId: "predador" },
      { id: "dem_8_b3_2_e2", label: "Sombra Líquida", tier: "support", cost: 10, requires: ["dem_8_b3_2"],
        description: "Usa Desengajar as Bônus. Se na sombra, +2 no próximo ataque.", dx: 0, dy: -95, branchId: "predador" }
    ]
  },

  // ── SEQ 7: BRUXA ──────────────────────────────────────────────────────
  {
    id: "dem_7", seqNum: 7,
    label: "Bruxa",
    focus: "Chama Negra · Gelo · Maldições",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id: "dem_core_7", label: "Bruxa", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Atração Fatal. Alteração biológica absoluta para forma feminina impecável e divina (se homem, transforma-se). Biologia é a definição da atração, sem rolagens. Fardo: Obsessão Radioativa. Impossível passar despercebida. NPCs de vontade fraca ficam obcecados, seguindo-a e desenvolvendo ciúmes assassinos na sua presença.", dx: 0, dy: 0 },
// RAMO 1: CHAMA DE ANIQUILAÇÃO
      { id: "dem_7_b1", label: "Conjurar Chama Negra", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Arremessa fogo negro (15m). 1d10 + Int de Dano Espiritual (ignora armadura).", dx: -220, dy: -150, branchId: "fogo" },
      { id: "dem_7_b1_e1", label: "Beijo da Cinza", tier: "support", cost: 10, requires: ["dem_7_b1"],
        description: "Alvo perde 1d4 PE por 2 turnos (Queimadura Espiritual).", dx: -85, dy: -55, branchId: "fogo" },
      { id: "dem_7_b1_e2", label: "Muralha de Almas", tier: "support", cost: 10, requires: ["dem_7_b1"],
        description: "Cria parede de fogo negro (5m) por 3 turnos.", dx: 0, dy: -95, branchId: "fogo" },

      { id: "dem_7_b1_2", label: "Lâmina de Fogo Negro", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Armas/mãos causam Dano Espiritual por uma cena.", dx: -130, dy: -230, branchId: "fogo" },
      { id: "dem_7_b1_2_e1", label: "Marca do Incinerador", tier: "support", cost: 10, requires: ["dem_7_b1_2"],
        description: "Pelos próximos 3 turnos, feitiços de fogo contra o alvo têm DT +1.", dx: -85, dy: -55, branchId: "fogo" },
      { id: "dem_7_b1_2_e2", label: "Alimentar a Chama", tier: "support", cost: 10, requires: ["dem_7_b1_2"],
        description: "Morte drena alma: Recupera 1d4 PE e gera 1 Eco de Malícia.", dx: 0, dy: -95, branchId: "fogo" },

      // RAMO 2: CORAÇÃO DO INVERNO
      { id: "dem_7_b2", label: "Toque de Geada", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Chão Escorregadio (Terreno Difícil) ou Chave de Gelo (utilidade).", dx: -10, dy: -225, branchId: "gelo" },
      { id: "dem_7_b2_e1", label: "Patinação Sombra", tier: "support", cost: 10, requires: ["dem_7_b2"],
        description: "Aliados dobram deslocamento no gelo e inimigos ficam Lentos.", dx: -85, dy: -55, branchId: "gelo" },
      { id: "dem_7_b2_e2", label: "Estilhaços Glaciais", tier: "support", cost: 10, requires: ["dem_7_b2"],
        description: "Inimigo que cair no gelo sofre 1d6 dano perfurante.", dx: 0, dy: -95, branchId: "gelo" },

      { id: "dem_7_b2_2", label: "Selo de Gelo", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Raio congelante (15m). 1d8 dano e alvo fica Imobilizado por 1 turno.", dx: 120, dy: -210, branchId: "gelo" },
      { id: "dem_7_b2_2_e1", label: "Prisão de Cristal", tier: "support", cost: 10, requires: ["dem_7_b2_2"],
        description: "Se crítico ou já lento, alvo fica Paralisado (indefeso).", dx: -85, dy: -55, branchId: "gelo" },
      { id: "dem_7_b2_2_e2", label: "Drenar Calor", tier: "support", cost: 10, requires: ["dem_7_b2_2"],
        description: "Gera 1 Eco e recupera 1 PE quando alvo falha em resistir ao selo.", dx: 0, dy: -95, branchId: "gelo" },

      // RAMO 3: PRISÃO DE ESPELHOS
      { id: "dem_7_b3", label: "Substituição por Espelho", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Reação ao ser alvo de ataque: Anula dano/efeitos e troca com duplicata em até 3m.", dx: 220, dy: -145, branchId: "espelhos" },
      { id: "dem_7_b3_e1", label: "Estilhaços de Sanidade", tier: "support", cost: 10, requires: ["dem_7_b3"],
        description: "Duplicata quebra explodindo 1d8 dano físico e 1d8 sanidade.", dx: -85, dy: -55, branchId: "espelhos" },
      { id: "dem_7_b3_e2", label: "Elo de Cabelo", tier: "support", cost: 10, requires: ["dem_7_b3"],
        description: "Usa reação para salvar aliado (requer fio de cabelo).", dx: 0, dy: -95, branchId: "espelhos" },

      { id: "dem_7_b3_2", label: "Esconder-se no Espelho", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Toca superfície reflexiva e entra nela por 3 turnos. Desaparece do mapa.", dx: 230, dy: 20, branchId: "espelhos" },
      { id: "dem_7_b3_2_e1", label: "Emboscada de Vidro", tier: "support", cost: 10, requires: ["dem_7_b3_2"],
        description: "Sai por outro reflexo a até 15m. Primeiro ataque é Surpresa (+1d6 frio).", dx: -85, dy: -55, branchId: "espelhos" },
      { id: "dem_7_b3_2_e2", label: "Mão do Outro Lado", tier: "support", cost: 10, requires: ["dem_7_b3_2"],
        description: "Gasta 1 PE para mão espectral interagir (roubar/empurrar) do reflexo.", dx: 0, dy: -95, branchId: "espelhos" },

      // RAMO 4: ARAUTO DA MALDIÇÃO
      { id: "dem_7_b4", label: "Maldição de Infortúnio", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Sussurra palavra de azar. Alvo ganha Desvantagem em ações por 3 turnos.", dx: 170, dy: 145, branchId: "maldicao" },
      { id: "dem_7_b4_e1", label: "Cascata de Erros", tier: "support", cost: 10, requires: ["dem_7_b4"],
        description: "Se inimigo falhar crítico, maldição pula para outro alvo próximo.", dx: -85, dy: -55, branchId: "maldicao" },
      { id: "dem_7_b4_e2", label: "Quebrar a Sorte", tier: "support", cost: 10, requires: ["dem_7_b4"],
        description: "Alvo não pode se beneficiar de rerrolagens ou alterações de dados.", dx: 0, dy: -95, branchId: "maldicao" },

      { id: "dem_7_b4_2", label: "Boneca de Carne", tier: "base", cost: 15, requires: ["dem_core_7"],
        description: "Vodu. Requer material biológico. Causa 2d6 Dano Agravado no boneco = no alvo.", dx: 45, dy: 220, branchId: "maldicao" },
      { id: "dem_7_b4_2_e1", label: "Quebrador de Ossos", tier: "support", cost: 10, requires: ["dem_7_b4_2"],
        description: "Quebra membro do boneco = Membro do alvo inutilizado (DT 3 Vigor).", dx: -85, dy: -55, branchId: "maldicao" },
      { id: "dem_7_b4_2_e2", label: "Elo de Substituição", tier: "support", cost: 10, requires: ["dem_7_b4_2"],
        description: "Sacrifica boneco como Reação: anula dano e gera 2 Ecos.", dx: 0, dy: -95, branchId: "maldicao" }
    ]
  },

  // ── SEQ 6: A DEMÔNIA DO PRAZER ──────────────────────────────────────────────────
  {
    id: "dem_6", seqNum: 6,
    label: "Demônia do Prazer",
    focus: "A Cirurgiã do Êxtase · A Tecelã de Lâminas · O Cálice da Perdição",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"dem_6_core", label:"A Aranha Viúva", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos e Maldições. Adquiridos automaticamente ao avançar. Custo: 0 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Cirurgiã do Êxtase
      { id:"dem_6_b1", label:"Marionete Sensorial", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Padrão (3 PE). Ataque Destreza Mística vs Esquiva (15m). Inimigo perde capacidade de processar realidade: próximo ataque sofrido será sentido como Prazer Avassalador, não reage a dor, perde Reação de defesa, perde próxima Ação Padrão.", dx: -220, dy: -150, branchId: "cirurgia" },
      { id:"dem_6_s1", label:"Prazer Fantasma", tier:"support", cost: 10, requires:["dem_6_b1"],
        description:"Modificador (0 PE): Sinal de dor/prazer extremo sem dano real. Alvo cai no chão gritando, perdendo o turno inteiro.", dx: -85, dy: -55, branchId: "cirurgia" },
      { id:"dem_6_s2", label:"O Vício do Curandeiro", tier:"support", cost: 10, requires:["dem_6_b1"],
        description:"Passivo: Inverte sinapse mágica. Qualquer cura lançada sobre o alvo causa overdose; cura funciona mas alvo fica Paralisado de Euforia por 1 rodada.", dx: 0, dy: -95, branchId: "cirurgia" },

      { id:"dem_6_b2", label:"O Casulo de Metamorfose Sádica", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Padrão (4 PE). Tece útero de fios negros invisíveis ao redor de si e alvo (Agarrado/Enfeitiçado/Caído). Isolados do mapa. Você cura 2d10 PV/PE e alvo perde igual por rodada. RD 10.", dx: -130, dy: -230, branchId: "cirurgia" },
      { id:"dem_6_s3", label:"Digestão de Memórias", tier:"support", cost: 10, requires:["dem_6_b2"],
        description:"Passivo: Se o alvo morrer no casulo, você absorve os Ecos Espirituais dele, adquirindo a memória mais importante das últimas 24h.", dx: -85, dy: -55, branchId: "cirurgia" },
      { id:"dem_6_s4", label:"O Renascimento do Lacaio", tier:"support", cost: 10, requires:["dem_6_b2"],
        description:"Modificador (0 PE): Se abrigar aliado no casulo, cura mutilações e concede imunidade a controle mental inimigo por resíduo de feromônios.", dx: 0, dy: -95, branchId: "cirurgia" },

      { id:"dem_6_b3", label:"Epidemia de Feromônios", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Livre ao sangrar inimigo (2 PE). Névoa rosa de 5m de raio. Inimigos na névoa ganham Condição Submisso: incapazes de usar AoE ou Ataques Focados contra você.", dx: -10, dy: -225, branchId: "cirurgia" },
      { id:"dem_6_s5", label:"Fogo Amigo Passional", tier:"support", cost: 10, requires:["dem_6_b3"],
        description:"Passivo: Se inimigo submisso tentar te atacar corpo a corpo, os outros inimigos afetados o agarram (teste de Força entre eles) por ciúmes.", dx: -85, dy: -55, branchId: "cirurgia" },
      { id:"dem_6_s6", label:"Semente Orgástica", tier:"support", cost: 10, requires:["dem_6_b3"],
        description:"Passivo (+1 EM): Implanta automaticamente a habilidade inata Semente do Pecado (Luxúria) em todos os afetados pela névoa, sem gastar ações.", dx: 0, dy: -95, branchId: "cirurgia" },

      // Ramo 2: A Tecelã de Lâminas Invisíveis
      { id:"dem_6_b4", label:"Teia de Fios Fatais", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Padrão (4 PE). Teia invisível de 10x10m de fios afiados. Inimigos atravessando ou empurrados sofrem 2d10 Cortante inesquivável e param deslocamento.", dx: 120, dy: -210, branchId: "tecela" },
      { id:"dem_6_s7", label:"Fios Sanguessugas", tier:"support", cost: 10, requires:["dem_6_b4"],
        description:"Passivo: Sangue espirrado na teia escorre para seu corpo. Todo dano causado pela Teia cura seus próprios PVs.", dx: -85, dy: -55, branchId: "tecela" },
      { id:"dem_6_s8", label:"Isolamento de Campo", tier:"support", cost: 10, requires:["dem_6_b4"],
        description:"Modificador (+1 PE): Engrossa teia. Fatia projéteis balísticos e flechas que cruzarem a teia, mudando a trajetória para errar automaticamente.", dx: 0, dy: -95, branchId: "tecela" },

      { id:"dem_6_b5", label:"Controle Corpóreo Direto", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Bônus (3 PE + 1 EM). Dispara fios nas articulações (15m). Teste disputado Destreza vs Força. Se vencer, move alvo até 5m em qualquer direção no seu turno.", dx: 220, dy: -145, branchId: "tecela" },
      { id:"dem_6_s9", label:"Escudo de Carne", tier:"support", cost: 10, requires:["dem_6_b5"],
        description:"Reação (0 PE): Ao ser alvo de ataque letal, dá puxão no fio e arrasta o inimigo capturado para sua frente para receber 100% do ataque no seu lugar.", dx: -85, dy: -55, branchId: "tecela" },
      { id:"dem_6_s10", label:"Dança da Morte", tier:"support", cost: 10, requires:["dem_6_b5"],
        description:"Modificador (+2 PE): Puxa fios e força alvo a usar Ação Padrão para desferir ataque completo contra si mesmo ou aliado mais próximo com força original.", dx: 0, dy: -95, branchId: "tecela" },

      // Ramo 3: O Cálice da Perdição
      { id:"dem_6_b6", label:"O Beijo da Demônia", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Padrão (2 PE). Toque: Drena 2d10 PE do alvo diretamente para a sua reserva de PE.", dx: 230, dy: 20, branchId: "calice" },
      { id:"dem_6_s11", label:"Submissão Química", tier:"support", cost: 10, requires:["dem_6_b6"],
        description:"Passivo: Vítima do dreno de PE testa Vontade; falha entra em colapso e fica incapaz de agir de forma agressiva por 1d3 rodadas.", dx: -85, dy: -55, branchId: "calice" },
      { id:"dem_6_s12", label:"Transmissão de Chamas Negras", tier:"support", cost: 10, requires:["dem_6_b6"],
        description:"Modificador (+1 EM): Se Chamas Negras estiverem ativas, injeta-as nos pulmões do alvo. Causa Dano Espiritual Agravado duplo e inesquivável.", dx: 0, dy: -95, branchId: "calice" },

      { id:"dem_6_b7", label:"Euforia Paralisante", tier:"base", cost: 15, requires:["dem_6_core"],
        description:"Completa (5 PE). Onda de estímulos em raio de 10m. Inimigos testam Vigor e Vontade (DT 3) ou ficam Atordoados por 1 turno por sobrecarga sensorial.", dx: 170, dy: 145, branchId: "calice" },
      { id:"dem_6_s13", label:"Vulnerabilidade Extática", tier:"support", cost: 10, requires:["dem_6_b7"],
        description:"Passivo: Inimigos atordoados perdem toda Armadura (RD e Esquiva caem a zero). Ataques contra eles são Acertos Automáticos neste turno.", dx: -85, dy: -55, branchId: "calice" },
      { id:"dem_6_s14", label:"Colheita de Malícia", tier:"support", cost: 10, requires:["dem_6_b7"],
        description:"Passivo: Absorve desordem emocional da sala, gerando 1 Eco de Malícia para cada inimigo que cair de joelhos pela Euforia Paralisante.", dx: 0, dy: -95, branchId: "calice" }
    ]
  },

  // ── SEQ 5: A DEMÔNIA DAS AFLIÇÕES ──────────────────────────────────────────────
  {
    id: "dem_5", seqNum: 5,
    label: "Demônia das Aflições",
    focus: "O Paciente Zero · A Górgona das Trevas · O Labirinto da Vaidade Negra",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"dem_5_core", label:"A Mãe das Pragas", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos (Semideus Inferior). Adquiridos automaticamente ao avançar. Custo: 0 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Paciente Zero
      { id:"dem_5_b1", label:"Patógeno Aerotransportado", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Principal (6 PE). Exala praga invisível em 30m de raio. Inimigos na área ganham 1 Marcador de Infecção por turno. Estágio 1 (-1 dado, sem Bônus), Estágio 2 (2d8 Dano Ácido/t, mov. metade), Estágio 3 (Vigor DT 4 ou morte instantânea).", dx: -220, dy: -150, branchId: "paciente" },
      { id:"dem_5_s1", label:"Incubação Acelerada", tier:"support", cost: 20, requires:["dem_5_b1"],
        description:"Modificador (+2 EM): A doença ignora o Estágio 1. Todos os inimigos na área começam diretamente no Estágio 2.", dx: -85, dy: -55, branchId: "paciente" },
      { id:"dem_5_s2", label:"Mutação do Desespero", tier:"support", cost: 20, requires:["dem_5_b1"],
        description:"Modificador (+3 PE): A praga passa a infectar e decompor Golems de Pedra, Zumbis, Espectros e Seres de Pura Magia, ignorando imunidades.", dx: 0, dy: -95, branchId: "paciente" },
      { id:"dem_5_s3", label:"Vetor Pelo Vento", tier:"support", cost: 20, requires:["dem_5_b1"],
        description:"Modificador (+1 EM): Manipula o vento e envia a nuvem invisível através de frestas a até 100 metros de distância.", dx: -70, dy: -180, branchId: "paciente" },

      { id:"dem_5_b2", label:"O Toque Pustulento", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Principal (4 PE). Toque (Ocultismo vs Vigor DT 4): Injeta Vírus Místico instantâneo. Escolha: Vírus de Atrofia (Força cai para 1) ou Cegueira Necrótica (Cego por 3 rodadas).", dx: -130, dy: -230, branchId: "paciente" },
      { id:"dem_5_s4", label:"O Beijo da Peste", tier:"support", cost: 20, requires:["dem_5_b2"],
        description:"Modificador (0 PE): Se aplicado por beijo (alvo Agarrado/Enfeitiçado), alvo falha no teste automaticamente. Incurável por magias de nível inferior a Semideus.", dx: -85, dy: -55, branchId: "paciente" },
      { id:"dem_5_s5", label:"Contágio de Sangue", tier:"support", cost: 20, requires:["dem_5_b2"],
        description:"Passivo: Se o inimigo infectado sofrer dano cortante, sangue espirra infectando inimigos adjacentes.", dx: 0, dy: -95, branchId: "paciente" },

      // Ramo 2: A Górgona das Trevas
      { id:"dem_5_b3", label:"A Coroa de Víboras", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Bônus (3 PE). Cabelos estendem-se por 10m (ganha alcance 10m). Ataques causam Perfurante e injetam Fogo Negro nas veias (Queimadura Espiritual: 1d4 PE perdido por turno).", dx: 120, dy: -210, branchId: "gorgona" },
      { id:"dem_5_s6", label:"Rigidez Cadavérica", tier:"support", cost: 20, requires:["dem_5_b3"],
        description:"Modificador (0 PE): Cabelo injeta neurotoxina. Teste Vigor Místico ou sofre Rigidez Absoluta: braço atingido impede magias, perna imobiliza deslocamento.", dx: -85, dy: -55, branchId: "gorgona" },
      { id:"dem_5_s7", label:"Agarre do Tentáculo Capilar", tier:"support", cost: 20, requires:["dem_5_b3"],
        description:"Modificador (0 PE): Ao atacar, usa cabelos para Agarrar à distância. Inimigo fica suspenso e serve como escudo contra atiradores.", dx: 0, dy: -95, branchId: "gorgona" },
      { id:"dem_5_s8", label:"Sabotagem Interna", tier:"support", cost: 20, requires:["dem_5_b3"],
        description:"Bônus (0 PE): Fios capilares entram nas vias aéreas e esmagam cordas vocais por dentro, impondo Silenciamento Absoluto por 2 turnos.", dx: 170, dy: 145, branchId: "gorgona" },

      { id:"dem_5_b4", label:"Carícias Enlouquecedoras", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Principal (5 PE). Envolve alvo com fios invisíveis. Teste Vontade Extrema (DT 4) ou perde capacidade de pensar táticas, Armadura cai a metade e DT para maldições vai a zero.", dx: 220, dy: -145, branchId: "gorgona" },
      { id:"dem_5_s9", label:"Sangria Prazerosa", tier:"support", cost: 20, requires:["dem_5_b4"],
        description:"Passivo: Alvo amarrado sofre 1d10 Dano de Sangramento Inescapável por turno e recusa-se a fugir devido ao prazer extremo na dor.", dx: -85, dy: -55, branchId: "gorgona" },
      { id:"dem_5_s10", label:"Asfixia Erotica", tier:"support", cost: 20, requires:["dem_5_b4"],
        description:"Modificador (0 PE): Concentra fios na garganta. Entra em torpor de Soro da Verdade respondendo a perguntas com sinceridade dopada.", dx: 0, dy: -95, branchId: "gorgona" },

      // Ramo 3: O Labirinto da Vaidade Negra
      { id:"dem_5_b5", label:"O Olhar da Submissão", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Bônus (4 PE). Charme ativo (30m). Teste disputado Aparência vs Vontade (DT 4). Ataques do alvo contra você rolam com Desvantagem e causam metade do dano por 3 turnos.", dx: 230, dy: 20, branchId: "vaidade" },
      { id:"dem_5_s11", label:"Rendição Voluntária", tier:"support", cost: 20, requires:["dem_5_b5"],
        description:"Passivo: Se vencer teste por margem 2+, alvo desiste de lutar, ajoelha-se e perde 2 turnos para ganhar sua aprovação.", dx: -85, dy: -55, branchId: "vaidade" },
      { id:"dem_5_s12", label:"O Veneno do Convívio", tier:"support", cost: 20, requires:["dem_5_b5"],
        description:"Modificador (0 PE): Usado em NPC por dias, reescreve a mente. Ele se apaixona doentiamente e vira lacaio devoto que trai reinos por você.", dx: 0, dy: -95, branchId: "vaidade" },

      { id:"dem_5_b6", label:"O Vodu de Vidro", tier:"base", cost: 30, requires:["dem_5_core"],
        description:"Principal (6 PE). Capta reflexo de membro específico (50m). Acende Chama Negra no vidro: membro sofre combustão (braço = desarme; perna = mov 0).", dx: 45, dy: 220, branchId: "vaidade" },
      { id:"dem_5_s13", label:"Amputação Espiritual", tier:"support", cost: 20, requires:["dem_5_b6"],
        description:"Modificador (0 PE): Mira testa/garganta do conjurador. Destrói foco arcano, impedindo magias complexas por 1d4 rodadas.", dx: -85, dy: -55, branchId: "vaidade" },
      { id:"dem_5_s14", label:"Propagação da Queimadura", tier:"support", cost: 20, requires:["dem_5_b6"],
        description:"Passivo: Se não gastar Padrão para apagar chamas, Fogo Negro se espalha causando 2d10 Dano Espiritual Agravado extra por turno.", dx: 0, dy: -95, branchId: "vaidade" }
    ]
  },

  // ── SEQ 4: A DEMÔNIA DO DESESPERO ──────────────────────────────────────────────
  {
    id: "dem_4", seqNum: 4,
    label: "Demônia do Desespero",
    focus: "A Mãe dos Miasmas · A Górgona das Trevas · A Imperatriz do Vidro",
    cx: SEQ_X[5], cy: SEQ_CY[5], // Corrigido de index 4 para index 5
    nodes: [
      { id:"dem_4_core", label:"O Despertar do Abismo", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos (Semideus). Caminhante dos Espelhos: poças/vidros são portas físicas. Entra/sai do Mundo dos Espelhos sem rituais.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Mãe dos Miasmas
      { id:"dem_4_b1", label:"A Praga da Deterioração", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Completa (8 PE). Névoa invisível se espalha em até 3km. Inimigos na área: Vigor DT 4 a cada turno ou sofrem 4d10 Ácido/Necrótico e Asfixia (sem magias vocais, mov 0).", dx: -220, dy: -150, branchId: "miasmas" },
      { id:"dem_4_s1", label:"Esterilização Mística", tier:"support", cost: 20, requires:["dem_4_b1"],
        description:"Bônus (0 PE): Usa gelo ou fogo negro para limpar instantaneamente a praga do corpo de aliados ou áreas específicas.", dx: -85, dy: -55, branchId: "miasmas" },
      { id:"dem_4_s2", label:"A Praga Antinatural", tier:"support", cost: 20, requires:["dem_4_b1"],
        description:"Modificador (+3 PE): A praga decompõe energia animadora de mortos-vivos, golens de carne e espíritos, causando dano neles.", dx: 0, dy: -95, branchId: "miasmas" },

      { id:"dem_4_b2", label:"O Miasma do Rigor e Dreno", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Principal (6 PE). A praga muda de propriedade (1 ativa por vez): cessa dano de PV, mas inimigos perdem 1d6 PE/turno e articulações travam (Destreza vai a 1, sem Reações).", dx: -130, dy: -230, branchId: "miasmas" },
      { id:"dem_4_s3", label:"Falência Cardíaca Silenciosa", tier:"support", cost: 20, requires:["dem_4_b2"],
        description:"Passivo: Se a espiritualidade (PE) de um inimigo chegar a 0 devido ao dreno, ele sofre parada cardíaca e entra em Coma (0 PV).", dx: -85, dy: -55, branchId: "miasmas" },
      { id:"dem_4_s4", label:"Vampirismo de Praga", tier:"support", cost: 20, requires:["dem_4_b2"],
        description:"Passivo: A espiritualidade drenada viaja até você, recuperando 1 PE para cada inimigo afetado na rodada.", dx: 0, dy: -95, branchId: "miasmas" },

      { id:"dem_4_b3", label:"O Laboratório do Desespero", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Ritual Longo (10 PE). Combina magia e materiais para forjar uma Praga Exclusiva (ex. Cegueira Ilusória), guardando-a para abrir no combate.", dx: -10, dy: -225, branchId: "miasmas" },
      { id:"dem_4_s5", label:"Arma Biológica de Contato", tier:"support", cost: 20, requires:["dem_4_b3"],
        description:"Modificador (0 PE): Aplica a praga customizada nas armas de aliados. Primeiro ataque bem-sucedido infecta o alvo.", dx: -85, dy: -55, branchId: "miasmas" },
      { id:"dem_4_s6", label:"Efeito Simbiótico", tier:"support", cost: 20, requires:["dem_4_b3"],
        description:"Passivo: Enquanto estiver dentro de sua própria névoa, sua regeneração de vida passiva é duplicada.", dx: 0, dy: -95, branchId: "miasmas" },

      { id:"dem_4_b4", label:"A Extorsão da Cura", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Principal/Reação (4 PE). Anula instantaneamente sua própria praga em um alvo, purificando-o. Útil para chantagem.", dx: -70, dy: -180, branchId: "miasmas" },
      { id:"dem_4_s7", label:"Choque Térmico Patogênico", tier:"support", cost: 20, requires:["dem_4_b4"],
        description:"Modificador (0 PE): A purificação súbita causa choque no corpo, infligindo 3d8 Dano Elemental e atordoando o alvo.", dx: -85, dy: -55, branchId: "miasmas" },
      { id:"dem_4_s8", label:"Chantagem de Sangue", tier:"support", cost: 20, requires:["dem_4_b4"],
        description:"Modificador (0 PE): Em vez de eliminar a praga, congela-a. Se o alvo atacar/mentir, o gelo derrete e a praga volta no estágio letal.", dx: 0, dy: -95, branchId: "miasmas" },

      // Ramo 2: A Górgona das Trevas
      { id:"dem_4_b5", label:"As Víboras de Pedra", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Principal (5 PE + 1 EM). Ataque capilar imbuído com Forma Mítica. Toque causa petrificação parcial (membro atingido vira pedra pesada).", dx: 120, dy: -210, branchId: "gorgona_trevas" },
      { id:"dem_4_s9", label:"Fio Condutor da Ruína", tier:"support", cost: 20, requires:["dem_4_b5"],
        description:"Modificador (0 PE): Canaliza magias e Fogo Negro através dos fios conectados na pedra, cozinhando o inimigo por dentro.", dx: -85, dy: -55, branchId: "gorgona_trevas" },
      { id:"dem_4_s10", label:"Estilhaçamento Maciço", tier:"support", cost: 20, requires:["dem_4_b5"],
        description:"Passivo: Ataque físico devastador em membro petrificado quebra o vidro/pedra, amputando-o permanentemente.", dx: 0, dy: -95, branchId: "gorgona_trevas" },

      { id:"dem_4_b6", label:"A Maldição Inescapável", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Completa (8 PE + 3 EM). Se mantiver linha de visão por 1 rodada, maldição funde-se à realidade dele, ignorando substitutos mágicos.", dx: 220, dy: -145, branchId: "gorgona_trevas" },
      { id:"dem_4_s11", label:"Rastreio Kármico", tier:"support", cost: 20, requires:["dem_4_b6"],
        description:"Passivo: A maldição faz curvas, contornando coberturas físicas para atingir o alvo travado.", dx: -85, dy: -55, branchId: "gorgona_trevas" },
      { id:"dem_4_s12", label:"Punição de Substituição", tier:"support", cost: 20, requires:["dem_4_b6"],
        description:"Passivo: Se alvo usar clone/substituto, o dano atinge o corpo principal e o clone é destruído.", dx: 0, dy: -95, branchId: "gorgona_trevas" },

      { id:"dem_4_b7", label:"Holocausto de Fogo Negro", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Principal (10 PE + 2 EM). Chamas irrompem de você em raio de 20m. Causa 5d10 Espiritual e aplica Estágio 1 de sua Praga ativa.", dx: 170, dy: 145, branchId: "gorgona_trevas" },
      { id:"dem_4_s13", label:"Fênix do Apocalipse", tier:"support", cost: 20, requires:["dem_4_b7"],
        description:"Passivo: O fogo negro não fere aliados; concede-lhes buff de Chama Negra Interna purificando venenos mentais.", dx: -85, dy: -55, branchId: "gorgona_trevas" },
      { id:"dem_4_s14", label:"Chão de Cinzas", tier:"support", cost: 20, requires:["dem_4_b7"],
        description:"Passivo: Terreno queimado por 3 rodadas anula qualquer magia de cura conjurada por inimigos que pisarem nele.", dx: 0, dy: -95, branchId: "gorgona_trevas" },

      { id:"dem_4_b8", label:"Fios de Adamantium", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Reação/Bônus (5 PE). Endurece cabelo como escudo (+5 Armadura) ou transforma ataques em Cortante Severo.", dx: 45, dy: 220, branchId: "gorgona_trevas" },
      { id:"dem_4_s15", label:"A Dama de Ferro", tier:"support", cost: 20, requires:["dem_4_b8"],
        description:"Modificador (0 PE): Tece fios endurecidos formando gaiola de aço farpado (Força DT 5 para romper).", dx: -85, dy: -55, branchId: "gorgona_trevas" },
      { id:"dem_4_s16", label:"Cabos de Condução Amaldiçoada", tier:"support", cost: 20, requires:["dem_4_b8"],
        description:"Passivo: Fios servem como cabos de alta tensão. Conjura maldições através deles com Acerto Automático no espetado.", dx: 0, dy: -95, branchId: "gorgona_trevas" },

      // Ramo 3: A Imperatriz do Vidro
      { id:"dem_4_b9", label:"O Exílio Convexo", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Completa (8 PE). Mira alvo próximo a reflexo (15m). Teste disputado vs Vontade Extrema: bane e prende alvo fisicamente no Mundo dos Espelhos.", dx: -80, dy: 200, branchId: "vidro" },
      { id:"dem_4_s17", label:"O Labirinto do Exílio", tier:"support", cost: 20, requires:["dem_4_b9"],
        description:"Passivo: O exilado fica preso in corredores de ilusão infinitos, incapaz de rastrear o caminho de volta sozinho.", dx: -85, dy: -55, branchId: "vidro" },
      { id:"dem_4_s18", label:"Extração Brutal", tier:"support", cost: 20, requires:["dem_4_b9"],
        description:"Padrão (0 PE): Sacode dimensão do espelho, causando 4d10 Contundente no exilado antes de cuspi-lo.", dx: 0, dy: -95, branchId: "vidro" },

      { id:"dem_4_b10", label:"A Projeção Metropolitana", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Ritual/Sustentada (6 PE). Transmite imagem/Charme através de espelhos em raio de quilômetros na cidade simulando sua presença.", dx: -180, dy: 230, branchId: "vidro" },
      { id:"dem_4_s19", label:"Rede de Espionagem", tier:"support", cost: 20, requires:["dem_4_b10"],
        description:"Passivo: Enxerga e ouve através de todos os espelhos projetados simultaneamente, agindo como vigilância absoluta.", dx: -85, dy: -55, branchId: "vidro" },
      { id:"dem_4_s20", label:"Correio Amaldiçoado", tier:"support", cost: 20, requires:["dem_4_b10"],
        description:"Reação Passiva: Se vidente tentar rastrear projeções, sofre cegueira e Dano de Fogo Negro nos olhos automaticamente.", dx: 0, dy: -95, branchId: "vidro" },

      { id:"dem_4_b11", label:"Divinação do Olho de Vidro", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Ritual Rápido/Passiva (6 PE). Mapeia reflexos em 5km. Divinação responde com imagens nítidas do presente/passado de alvos perto de espelhos.", dx: -270, dy: 180, branchId: "vidro" },
      { id:"dem_4_s21", label:"O Salto de Segurança", tier:"support", cost: 20, requires:["dem_4_b11"],
        description:"Completa (10 PE): Teleporta-se instantaneamente para qualquer espelho tocado nos últimos 30 dias, ignorando restrições de movimento.", dx: -85, dy: -55, branchId: "vidro" },
      { id:"dem_4_s22", label:"Mensagem Amaldiçoada", tier:"support", cost: 20, requires:["dem_4_b11"],
        description:"Passivo: Oculta sua rede; dificuldade de adivinhos rastrearem a origem de seu poder aumenta drasticamente.", dx: 0, dy: -95, branchId: "vidro" },

      { id:"dem_4_b12", label:"Forja de Talismãs de Gelo", tier:"base", cost: 30, requires:["dem_4_core"],
        description:"Forja Rápida (5 PE + 2 EM). Cria amuletos de gelo para aliados: ao quebrar, ganham capacidade de usar reflexos como Portais temporários.", dx: -280, dy: 50, branchId: "vidro" },
      { id:"dem_4_s23", label:"Talismã Sanguinário", tier:"support", cost: 20, requires:["dem_4_b12"],
        description:"Modificador (0 PE): Ao jogar em inimigo, detona selo de gelo aprimorado congelando seus músculos no combate.", dx: -85, dy: -55, branchId: "vidro" },
      { id:"dem_4_s24", label:"O Cofre de Gelo", tier:"support", cost: 20, requires:["dem_4_b12"],
        description:"Passivo: Permite guardar armas ou reféns temporariamente no limiar do Mundo dos Espelhos, sem peso/volume no plano físico.", dx: 0, dy: -95, branchId: "vidro" }
    ]
  },

  // ── SEQ 3: A DEMÔNIA SEM IDADE ──────────────────────────────────────────────
  {
    id: "dem_3", seqNum: 3,
    label: "Demônia Sem Idade",
    focus: "A Deusa dos Mil Reflexos · A Górgona das Pragas · A Beleza Absoluta e a Estatização do Tempo",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id: "dem_3_core", label: "O Espelho da Eternidade", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Eterna Juventude (Imortalidade Biológica): A sua consciência funde-se com as leis do Mundo dos Espelhos. O seu estado físico, celular e espiritual é \"fixado\" no seu ápice absoluto. Você não envelhece, possuindo uma vida útil de milênios. Magias de envelhecimento rápido, degradação temporal e podridão conceitual (como as Vias do Erro ou da Morte) falham automaticamente contra você.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Deusa dos Mil Reflexos
      { id: "dem_3_b1", label: "O Espelho Dormente", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Ritual Extenso (Fora de Combate) (15 PE). Se o seu Corpo Principal for destruído, ressurge instantaneamente a partir deste espelho intacto (limite de 2 por campanha; falha se sofrer Morte por Perda de Controle/Loucura Mítica).", dx: -220, dy: -150, branchId: "reflexos" },
      { id: "dem_3_s1", label: "Falso Cadáver Perfeito", tier: "support", cost: 20, requires: ["dem_3_b1"],
        description: "Passiva. Quando a sua ressurreição é acionada, deixa um cadáver mística e biologicamente perfeito no campo, enganando leituras de alma de Divindades e Videntes.", dx: -85, dy: -55, branchId: "reflexos" },
      { id: "dem_3_s2", label: "Despertar Sincronizado", tier: "support", cost: 20, requires: ["dem_3_b1"],
        description: "Padrão (4 PE). Transfere consciência temporariamente para o clone no espelho para espionar, coordenar ou conjurar maldições a quilômetros.", dx: 0, dy: -95, branchId: "reflexos" },

      { id: "dem_3_b2", label: "O Sequestro do Espelho", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Principal (6 PE). Arrasta alvo a até 15m de um reflexo para a dimensão dos espelhos. Nível Semideus/Anjo testa Vontade Extrema (DT 4) para resistir.", dx: -130, dy: -230, branchId: "reflexos" },
      { id: "dem_3_s3", label: "Emboscada Espelhada", tier: "support", cost: 20, requires: ["dem_3_b2"],
        description: "Passiva. Se no Mundo dos Espelhos, seu reflexo se desprende e luta ao seu lado com a mesma Iniciativa (ataques dobrados contra alvo).", dx: -85, dy: -55, branchId: "reflexos" },
      { id: "dem_3_s4", label: "Julgamento Focal", tier: "support", cost: 20, requires: ["dem_3_b2"],
        description: "Modificador. Puxa exclusivamente o Chefe Inimigo para o espelho, isolando-o de suportes e exército no mundo real (x1 sem fuga).", dx: 0, dy: -95, branchId: "reflexos" },

      { id: "dem_3_b3", label: "A Panóptica Metropolitana", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Passiva/Livre (3 PE). Monitora 15km de raio: espelhos, poças e janelas estendem seus olhos. Detecta teleportes, espionagem e conexões.", dx: -10, dy: -225, branchId: "reflexos" },
      { id: "dem_3_s5", label: "Artilharia Refletida", tier: "support", cost: 20, requires: ["dem_3_b3"],
        description: "Bônus. Projeta poder: atira magias de nível Semideus (Granada de Fogo Negro/Asfixia) através de qualquer espelho no raio de 15km.", dx: -85, dy: -55, branchId: "reflexos" },
      { id: "dem_3_s6", label: "O Firewall Amaldiçoado", tier: "support", cost: 20, requires: ["dem_3_b3"],
        description: "Reação. Se tentarem interceptar suas comunicações urbanas, o reflexo lança Maldição Automática de Dano Espiritual fritando as sinapses.", dx: 0, dy: -95, branchId: "reflexos" },

      { id: "dem_3_b4", label: "A Legião de Vidro", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Completa (10 PE). Estilhaça cristais e cria até 3 clones tangíveis de combate. Se você morrer, pula para um clone sem gastar Ressurreição.", dx: -70, dy: -180, branchId: "reflexos" },
      { id: "dem_3_s7", label: "Assalto Coletivo", tier: "support", cost: 20, requires: ["dem_3_b4"],
        description: "Modificador. Clones disparam Balas de Fogo Negro junto com você na mesma ação, sobrecarregando a Esquiva do inimigo.", dx: -85, dy: -55, branchId: "reflexos" },
      { id: "dem_3_s8", label: "O Sacrifício do Vidro", tier: "support", cost: 20, requires: ["dem_3_b4"],
        description: "Reação. Ao sofrer Controle Mental Absoluto ou Loucura Direta, transfere o efeito para os clones, que se estilhaçam no seu lugar.", dx: 0, dy: -95, branchId: "reflexos" },

      // Ramo 2: A Górgona das Pragas
      { id: "dem_3_b5", label: "A Praga da Petrificação", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Principal (8 PE). Exala névoa ou toca o chão (30m). Inimigos testam Vigor (DT 4) por turno: 1º erro: Deslocamento 0; 2º: Perde Padrão; 3º: Estátua permanente.", dx: 120, dy: -210, branchId: "pragas" },
      { id: "dem_3_s9", label: "Condução Pelos Fios", tier: "support", cost: 20, requires: ["dem_3_b5"],
        description: "Modificador. Funde praga aos Fios Invisíveis. Inimigos que esbarrarem nos fios sofrem petrificação instantânea no membro tocado.", dx: -85, dy: -55, branchId: "pragas" },
      { id: "dem_3_s10", label: "Estilhaçamento de Área", tier: "support", cost: 20, requires: ["dem_3_b5"],
        description: "Bônus (3 PE). Se houver pelo menos 3 alvos petrificados (ou o chão), estala dedos e explode-os causando 4d10 Dano Perfurante na sala.", dx: 0, dy: -95, branchId: "pragas" },

      { id: "dem_3_b6", label: "A Maldição da Linhagem", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Completa (10 PE + 4 Ecos). Ao olhar para o alvo, se o Dano Agravado penetrar, viaja pela linha de sangue, causando o mesmo em parentes diretos.", dx: 220, dy: -145, branchId: "pragas" },
      { id: "dem_3_s11", label: "O Veneno Transcendente", tier: "support", cost: 20, requires: ["dem_3_b6"],
        description: "Passiva. Suas maldições são Absolutas: ignoram imunidades sagradas e contornam defesas passivas de Paladinos, Santuários e Deuses Menores.", dx: -85, dy: -55, branchId: "pragas" },
      { id: "dem_3_s12", label: "Punição por Substituição", tier: "support", cost: 20, requires: ["dem_3_b6"],
        description: "Passiva. Se alvo usar substituto/clone, a maldição ignora a cópia e atinge o Corpo Principal de forma inescapável.", dx: 0, dy: -95, branchId: "pragas" },

      { id: "dem_3_b7", label: "Epidemia de 10 Quilômetros", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Ritual de 1h (12 PE). A praga cobre 10km de raio, contaminando guarnições e exércitos com necrose e morte pulmonar em massa.", dx: 170, dy: 145, branchId: "pragas" },
      { id: "dem_3_s13", label: "Vácuo Seletivo", tier: "support", cost: 20, requires: ["dem_3_b7"],
        description: "Modificador. Exclui aliados e a party dos efeitos da praga, permitindo que respirem o ar infectado sem sofrer dano.", dx: -85, dy: -55, branchId: "pragas" },
      { id: "dem_3_s14", label: "Consertar o Estrago", tier: "support", cost: 20, requires: ["dem_3_b7"],
        description: "Padrão (+3 PE). Injeta a praga em aliado para comer impurezas: cura cegueira, venenos, hemorragias e solda ossos.", dx: 0, dy: -95, branchId: "pragas" },

      { id: "dem_3_b8", label: "Olhos de Espelho Negro", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Padrão (6 PE). Não precisa de cabelo/sangue; basta enxergar o inimigo para conjurar maldições (como Fogo Negro ou Vodu) diretamente nele.", dx: 45, dy: 220, branchId: "pragas" },
      { id: "dem_3_s15", label: "Contágio Visual", tier: "support", cost: 20, requires: ["dem_3_b8"],
        description: "Modificador (+1 Eco). Se olhar para um grupo de até 3 inimigos, aplica a maldição em todos simultaneamente com a mesma ação.", dx: -85, dy: -55, branchId: "pragas" },
      { id: "dem_3_s16", label: "Imunidade a Cegueira Mística", tier: "support", cost: 20, requires: ["dem_3_b8"],
        description: "Passiva. Seus olhos de espelho o tornam imune a cegueira, clarões sagrados ou ataques às retinas. Ilusões visuais são anuladas.", dx: 0, dy: -95, branchId: "pragas" },

      // Ramo 3: A Beleza Absoluta e a Estatização do Tempo
      { id: "dem_3_b9", label: "O Paralisador de Pensamentos", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Bônus (5 PE). Ativa beleza contra alvo a até 30m. Aparência/Manipulação vs Vontade Extrema (DT 4): paralisa pensamento, alvo perde turno inteiro.", dx: -80, dy: 200, branchId: "beleza" },
      { id: "dem_3_s17", label: "O Amor do Anjo", tier: "support", cost: 20, requires: ["dem_3_b9"],
        description: "Modificador. Uso repetido no mesmo Anjo/Santo corrompe sua lealdade; ele se apaixona e te protege, traindo a facção.", dx: -85, dy: -55, branchId: "beleza" },
      { id: "dem_3_s18", label: "A Perfeição Múltipla", tier: "support", cost: 20, requires: ["dem_3_b9"],
        description: "Passiva. Sua aparência espelha o desejo mais profundo de quem a olha; ganha Vantagem Absoluta contra qualquer ser vivo.", dx: 0, dy: -95, branchId: "beleza" },

      { id: "dem_3_b10", label: "O Estado Fixo", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Principal (6 PE). Fixa estado biológico de aliado por 30 min: PV max sobe, sem fadiga; reverte danos sofridos no mesmo turno.", dx: -180, dy: 230, branchId: "beleza" },
      { id: "dem_3_s19", label: "Estase do Fim", tier: "support", cost: 20, requires: ["dem_3_b10"],
        description: "Reação (+2 Ecos). Se aliado sofrer efeito incurável ou zerar PV, congela o estado; dano para de progredir até achar cura divina.", dx: -85, dy: -55, branchId: "beleza" },
      { id: "dem_3_s20", label: "Chantagem de Juventude", tier: "support", cost: 20, requires: ["dem_3_b10"],
        description: "Livre (Fora de Combate). Fixa juventude em NPCs. Se descumprirem acordo, desliga o feitiço e envelhecem instantaneamente.", dx: 0, dy: -95, branchId: "beleza" },

      { id: "dem_3_b11", label: "A Deusa Ouve", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Ritual Livre (0 PE). Escuta orações e usa o crente a até 10km como canalizador para intervir ou responder.", dx: -270, dy: 180, branchId: "beleza" },
      { id: "dem_3_s21", label: "O Milagre da Praga", tier: "support", cost: 20, requires: ["dem_3_b11"],
        description: "Modificador (Custo da Magia). Teletransporta Névoa de Deterioração ou Praga de Petrificação para o local onde o crente ora.", dx: -85, dy: -55, branchId: "beleza" },
      { id: "dem_3_s22", label: "O Milagre do Charme (Revelação)", tier: "support", cost: 20, requires: ["dem_3_b11"],
        description: "Modificador (+1 EM). Transmite voz e Charme Paralisante pela mente do crente, paralisando os inimigos ao redor.", dx: 0, dy: -95, branchId: "beleza" },

      { id: "dem_3_b12", label: "O Atraso do Retorno", tier: "base", cost: 30, requires: ["dem_3_core"],
        description: "Reação Especial (5 PE). Ao usar Substituição por Espelho, pode ficar fora do combate por até 3 rodadas, invulnerável.", dx: -280, dy: 50, branchId: "beleza" },
      { id: "dem_3_s23", label: "Planejamento Furtivo", tier: "support", cost: 20, requires: ["dem_3_b12"],
        description: "Passiva. Durante o atraso, move-se invisível no espelho. Retorno concede Ataque Surpresa (+2 dados, Crítico 18-20).", dx: -85, dy: -55, branchId: "beleza" },
      { id: "dem_3_s24", label: "Recuperação no Éter", tier: "support", cost: 20, requires: ["dem_3_b12"],
        description: "Passiva. Cada turno ausente regenera 2d10 PV, permitindo retornar com a vida totalmente restaurada.", dx: 0, dy: -95, branchId: "beleza" }
    ]
  },

  // ── SEQ 2: A DEMÔNIA DA CATÁSTROFE ───────────────────────────────────────────
  {
    id: "dem_2", seqNum: 2,
    label: "Demônia da Catástrofe",
    focus: "A Ira do Planeta · A Arquiteta da Tragédia · A Górgona do Fim dos Tempos",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id: "dem_2_core", label: "A Fúria do Mundo", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: As Cinco Vidas de Vidro: A habilidade de Espelho Dormente (Ressurreição de Seq. 3) atinge a plenitude. Separa até 5 Mirror Persons (clones ocultos), necessitando ser morta 6 vezes para sumir da campanha.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Ira do Planeta
      { id: "dem_2_b1", label: "O Inverno da Aniquilação", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Principal (10 PE + 4 Ecos). Zera temperatura em 1km de raio: inimigos Seq 5- morrem congelados, Semideuses testam Vigor com Desvantagem ou sofrem necrose extrema.", dx: -220, dy: -150, branchId: "planeta" },
      { id: "dem_2_s1", label: "O Demônio da Seca", tier: "support", cost: 20, requires: ["dem_2_b1"],
        description: "Modificador. Seca Suprema: evapora água da região, fazendo falhar automaticamente qualquer magia de Água, Gelo, Clima ou Vento do Chefe.", dx: -85, dy: -55, branchId: "planeta" },
      { id: "dem_2_s2", label: "Tsunami de Fogo Negro", tier: "support", cost: 20, requires: ["dem_2_b1"],
        description: "Modificador (+2 Ecos). Erupção vulcânica de Chamas Negras causa tsunami corrosivo que derrete fundações de castelos/bases da arena.", dx: 0, dy: -95, branchId: "planeta" },

      { id: "dem_2_b2", label: "Tectônica da Ruína", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Completa (15 PE). Provoca terremoto nível 9 que ignora escudos e derruba tudo na masmorra, ou atrai meteorito (10d10 Dano de Cerco) criando lava.", dx: -130, dy: -230, branchId: "planeta" },
      { id: "dem_2_s3", label: "Foco Tectônico", tier: "support", cost: 20, requires: ["dem_2_b2"],
        description: "Modificador. Concentra terremoto na sola do pé do Chefe inimigo, causando Dano Crítico Esmagador isolado e quebrando suas pernas.", dx: -85, dy: -55, branchId: "planeta" },
      { id: "dem_2_s4", label: "Poeira do Cataclismo", tier: "support", cost: 20, requires: ["dem_2_b2"],
        description: "Passiva. Levanta poeira letal concedendo Cobertura Total a aliados e disseminando a Praga ativa (DT de resistência +2).", dx: 0, dy: -95, branchId: "planeta" },

      { id: "dem_2_b3", label: "O Fim do Reflexo", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Reação Especial (12 PE + 5 Ecos). Colapsa o Mundo dos Espelhos quando inimigo tenta fugir por portais/dimensões; causa Dano de Ruptura e anula a ação.", dx: -10, dy: -225, branchId: "planeta" },
      { id: "dem_2_s5", label: "Vácuo Cortante", tier: "support", cost: 20, requires: ["dem_2_b3"],
        description: "Passiva. Turbulência cria vórtices: inimigos que correrem ou investirem na área sofrem Dano de Dilaceração Severo por navalhas espaciais.", dx: -85, dy: -55, branchId: "planeta" },
      { id: "dem_2_s6", label: "Sacrifício do Substituto", tier: "support", cost: 20, requires: ["dem_2_b3"],
        description: "Modificador. Detona o próprio clone substituto criando uma singularidade que suga e esmaga os magos inimigos próximos.", dx: 0, dy: -95, branchId: "planeta" },

      // Ramo 2: A Arquiteta da Tragédia
      { id: "dem_2_b4", label: "A Lei de Murphy", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Reação Automática (5 PE). Impõe catástrofe a construtos/tecnologia/armas: pólvora explode na mão, espada racha; causa Falha Crítica Automática.", dx: 120, dy: -210, branchId: "tragedia" },
      { id: "dem_2_s7", label: "Catástrofe Social (Efeito Dominó)", tier: "support", cost: 20, requires: ["dem_2_b4"],
        description: "Modificador (+1 Eco). Ordens táticas do Chefe colapsam num mal-entendido: lacaio faz o oposto e ataca a própria formação por falha induzida.", dx: -85, dy: -55, branchId: "tragedia" },
      { id: "dem_2_s8", label: "O Gatilho de Pânico", tier: "support", cost: 20, requires: ["dem_2_b4"],
        description: "Passiva. O absurdo do acidente destrói o moral: inimigos fracos que virem entram em Pânico Histérico, atropelando aliados em debandada.", dx: 0, dy: -95, branchId: "tragedia" },

      { id: "dem_2_b5", label: "O Colapso Interno", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Principal (10 PE + 4 Ecos). Manipulação vs Autocontrole DT 4: desestabiliza poção do Chefe, fazendo-o Perder o Controle e virar monstro feral mutante.", dx: 220, dy: -145, branchId: "tragedia" },
      { id: "dem_2_s9", label: "Sobrecarga de Traumas", tier: "support", cost: 20, requires: ["dem_2_b5"],
        description: "Passiva. Se Chefe já tiver debuff (Amedrontado, Veneno, etc), Colapso ganha Vantagem (+3 dados) e Dano de Mutação é duplicado.", dx: -85, dy: -55, branchId: "tragedia" },
      { id: "dem_2_s10", label: "Extorsão da Estabilidade", tier: "support", cost: 20, requires: ["dem_2_b5"],
        description: "Passiva. Absorve estabilidade perdida pelo espírito sofrido do Chefe, restaurando sua própria Sanidade ao máximo (Imaculada).", dx: 0, dy: -95, branchId: "tragedia" },

      { id: "dem_2_b6", label: "Relíquia do Desastre", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Bônus (8 PE). Amaldiçoa objeto ou Palavra de Tabu: quem interagir ou falar sofre colapso kármico (física da sala conspira para matá-lo por 10t).", dx: 170, dy: 145, branchId: "tragedia" },
      { id: "dem_2_s11", label: "Contágio Cármico", tier: "support", cost: 20, requires: ["dem_2_b6"],
        description: "Passiva. O azar vira infecção: qualquer curandeiro ou aliado que tocar o afetado contrai a Marca da Catástrofe.", dx: -85, dy: -55, branchId: "tragedia" },
      { id: "dem_2_s12", label: "Tabu Silenciador", tier: "support", cost: 20, requires: ["dem_2_b6"],
        description: "Passiva. Se o tabu for a 'Palavra', inimigos perdem acesso a magias verbais por terror paranoico do raio catastrófico.", dx: 0, dy: -95, branchId: "tragedia" },

      // Ramo 3: A Górgona do Fim dos Tempos
      { id: "dem_2_b7", label: "A Floresta de Víboras Negras", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Completa (12 PE; requer Forma Mítica). Cobras colossais brotam do chão enclausurando inimigos (Visão = 0, sofrem Fogo Negro e Petrificação).", dx: 45, dy: 220, branchId: "fim_tempos" },
      { id: "dem_2_s13", label: "O Mar de Veneno Abissal", tier: "support", cost: 20, requires: ["dem_2_b7"],
        description: "Passiva. Chão da floresta de cobras vira ácido negro que derrete escudos divinos e invocações do Chefe instantaneamente.", dx: -85, dy: -55, branchId: "fim_tempos" },
      { id: "dem_2_s14", label: "O Estrangulamento do Titã", tier: "support", cost: 20, requires: ["dem_2_b7"],
        description: "Modificador (+2 Ecos). Cobras prendem e esmagam um Alvo Mítico Gigante (Dragão ou Forma Mítica), esmigalhando sua Defesa.", dx: 0, dy: -95, branchId: "fim_tempos" },

      { id: "dem_2_b8", label: "O Patógeno Caça-Deuses", tier: "base", cost: 30, requires: ["dem_2_core"],
        description: "Passiva/Principal (6 PE). Suas pragas e miasmas erodem e decompõem corpos divinos de Anjos/Deuses, ignorando imunidades.", dx: -80, dy: 200, branchId: "fim_tempos" },
      { id: "dem_2_s15", label: "Degradação de Divindade", tier: "support", cost: 20, requires: ["dem_2_b8"],
        description: "Passiva. No Estágio 2 da praga, o Deus/Anjo perde auras divinas passivas e buffs de comando, tornando-se vulnerável.", dx: -85, dy: -55, branchId: "fim_tempos" },
      { id: "dem_2_s16", label: "Ciclo de Incubação do Desespero", tier: "support", cost: 20, requires: ["dem_2_b8"],
        description: "Modificador. Purificação divina dura apenas 1 rodada; praga reinicia incubação no turno seguinte automaticamente.", dx: 0, dy: -95, branchId: "fim_tempos" }
    ]
  },

  // ── SEQ 1: A DEMÔNIA DO APOCALIPSE ───────────────────────────────────────────
  {
    id: "dem_1", seqNum: 1,
    label: "Demônia do Apocalipse",
    focus: "O Trono do Caos e da Terminação · A Mãe de Todas as Aflições e Êxtases · A Soberana do Espelho Invertido",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id: "dem_1_core", label: "A Encarnação da Ruína", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Palavra do Fim: Uma vez por crônica, profere 'Fim' para um ser/objeto/conceito. O alvo entra em colapso conceitual e vira cinzas sem resistência. Fardo: Sombra da Primordial. Exala entropia pesada. Alvo final de todos os Deuses.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Trono do Caos e da Terminação
      { id: "dem_1_b1", label: "O Decreto da Terminação", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Completa (15 PE + 5 Ecos). Deleta área/alvo da realidade (sem deixar cadáver). Se resistir, suas magias, armadura e invocações são apagadas.", dx: -220, dy: -150, branchId: "caos_terminacao" },
      { id: "dem_1_s1", label: "Fim da Imortalidade", tier: "support", cost: 35, requires: ["dem_1_b1"],
        description: "Passiva. A Terminação anula permanentemente retrospectivos pontos de ressurreição (Filactérias, Clones ou Vermes de Tempo) do alvo.", dx: -85, dy: -55, branchId: "caos_terminacao" },
      { id: "dem_1_s2", label: "O Vácuo Parasitário", tier: "support", cost: 35, requires: ["dem_1_b1"],
        description: "Passiva. A zona deletada permanece no campo como vácuo; impossível invocar monstros ou lançar magias de área ali.", dx: 0, dy: -95, branchId: "caos_terminacao" },

      { id: "dem_1_b2", label: "Erupção de Contradições", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Principal (12 PE). Se Chefe estiver com <50% PV ou debuff, faz sua corrupção explodir: Perde o Controle, vira monstro e ataca aliados.", dx: -130, dy: -230, branchId: "caos_terminacao" },
      { id: "dem_1_s3", label: "Fissura Kármica", tier: "support", cost: 35, requires: ["dem_1_b2"],
        description: "Passiva. Quando Chefe rasgar por contradições, estilhaços de seu Destino causam Dano de Fogo Negro em área a lacaios a até 30m.", dx: -85, dy: -55, branchId: "caos_terminacao" },
      { id: "dem_1_s4", label: "Roubo da Sanidade Eruptiva", tier: "support", cost: 35, requires: ["dem_1_b2"],
        description: "Passiva. Converte a explosão mental do inimigo em cura de Sanidade para você e aliados.", dx: 0, dy: -95, branchId: "caos_terminacao" },

      { id: "dem_1_b3", label: "Cataclismo Nacional Casual", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Ritual Rápido (1 min) (20 PE + 10 Ecos). Provoca desastre natural em escala nacional (tsunamis, terremotos, chuva de cinzas), destruindo exércitos.", dx: -10, dy: -225, branchId: "caos_terminacao" },
      { id: "dem_1_s5", label: "O Olho da Tempestade Perfeita", tier: "support", cost: 35, requires: ["dem_1_b3"],
        description: "Modificador. Esculpe zonas de segurança de 10m imaculadas no meio do cataclismo nacional para abrigar aliados/base.", dx: -85, dy: -55, branchId: "caos_terminacao" },
      { id: "dem_1_s6", label: "Colheita Continental", tier: "support", cost: 35, requires: ["dem_1_b3"],
        description: "Passiva. O terror de milhões de pessoas gera Ecos de Malícia e PE ilimitados para você por 24 horas.", dx: 0, dy: -95, branchId: "caos_terminacao" },

      // Ramo 2: A Mãe de Todas as Aflições e Êxtases
      { id: "dem_1_b4", label: "A Autoridade da Doença", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Principal (10 PE). Decreta doença conceitual (Câncer Mágico, etc) contornando qualquer imunidade: atributos caem a metade e perde 15% PV max/turno.", dx: 120, dy: -210, branchId: "aflicoes_extases" },
      { id: "dem_1_s7", label: "Contágio Cármico", tier: "support", cost: 35, requires: ["dem_1_b4"],
        description: "Passiva. Se curandeiro tentar dissipar a praga do Chefe, contrai a praga instantaneamente, infectando suportes inimigos.", dx: -85, dy: -55, branchId: "aflicoes_extases" },
      { id: "dem_1_s8", label: "Necrose de Buffs", tier: "support", cost: 35, requires: ["dem_1_b4"],
        description: "Passiva. Buffs de Armadura ou Força Mística do alvo adoecem, virando debuffs (escudo passa a ferir o usuário).", dx: 0, dy: -95, branchId: "aflicoes_extases" },

      { id: "dem_1_b5", label: "O Prazer do Apocalipse", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Bônus (8 PE). Domina e fascina alvo (mesmo Anjo): caminha até você sem se proteger sob Dano de Êxtase. Morre sorrindo (desintegra a alma).", dx: 220, dy: -145, branchId: "aflicoes_extases" },
      { id: "dem_1_s9", label: "O Vazio Consequente", tier: "support", cost: 35, requires: ["dem_1_b5"],
        description: "Passiva. Se sobreviver à sublimação, o alvo entra em depressão mística profunda com Desvantagem Absoluta em todas as rolagens.", dx: -85, dy: -55, branchId: "aflicoes_extases" },
      { id: "dem_1_s10", label: "O Escudo do Fã Fanático", tier: "support", cost: 35, requires: ["dem_1_b5"],
        description: "Passiva. Alvo fascinado luta contra os próprios amigos para proteger sua beleza, ignorando imunidades mentais de Seq 2-.", dx: 0, dy: -95, branchId: "aflicoes_extases" },

      // Ramo 3: A Soberana do Espelho Invertido
      { id: "dem_1_b6", label: "A Realidade Substituída", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Reação Especial (12 PE + 5 Ecos). Troca ataque/mágico/exército real por versões de espelho inócuas e frágeis de vidro que viram pó.", dx: 230, dy: 20, branchId: "espelho_invertido" },
      { id: "dem_1_s11", label: "O Reflexo do Dano", tier: "support", cost: 35, requires: ["dem_1_b6"],
        description: "Modificador. A versão de espelho inofensiva rebate a carga mágica original contra as costas do próprio conjurador inimigo.", dx: -85, dy: -55, branchId: "espelho_invertido" },
      { id: "dem_1_s12", label: "Prisão Permanente", tier: "support", cost: 35, requires: ["dem_1_b6"],
        description: "Modificador. Exila o alvo na dimensão de vidro permanentemente. Apenas Deuses Verdadeiros (Seq 0) podem romper as paredes.", dx: 0, dy: -95, branchId: "espelho_invertido" },

      { id: "dem_1_b7", label: "Invocação do Rei Refletido", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Principal (15 PE). Invoca entidade do espelho de Nível Anjo (Seq 2 ou 1) com ficha de combate própria que luta por você por 3 rodadas.", dx: 170, dy: 145, branchId: "espelho_invertido" },
      { id: "dem_1_s13", label: "O Clone do Nêmesis", tier: "support", cost: 35, requires: ["dem_1_b7"],
        description: "Modificador (+2 Ecos). Invoca cópia exata do Chefe inimigo com atributos voltados a puro dano para duelar contra o próprio Chefe.", dx: -85, dy: -55, branchId: "espelho_invertido" },
      { id: "dem_1_s14", label: "Sacrifício Refrativo", tier: "support", cost: 35, requires: ["dem_1_b7"],
        description: "Reação. Estilhaça invocação criando buraco negro que engole em voo todos os feitiços e ataques inimigos da rodada.", dx: 0, dy: -95, branchId: "espelho_invertido" },

      { id: "dem_1_b8", label: "A Maldição da Conexão Ínfima", tier: "base", cost: 50, requires: ["dem_1_core"],
        description: "Completa (10 PE). Amaldiçoa a partir de elo ínfimo (respirar mesmo ar, saber o nome). Dano Verdadeiro sem limite de alcance ou visão.", dx: 45, dy: 220, branchId: "espelho_invertido" },
      { id: "dem_1_s15", label: "Efeito Cascata de Redes", tier: "support", cost: 35, requires: ["dem_1_b8"],
        description: "Passiva. Amaldiçoar o Comandante inimigo espalha instantaneamente as chamas da maldição por todos os soldados sob seu comando.", dx: -85, dy: -55, branchId: "espelho_invertido" },
      { id: "dem_1_s16", label: "O Fogo do Caos", tier: "support", cost: 35, requires: ["dem_1_b8"],
        description: "Passiva. Ignora Escudos Divinos e Purificações. Apenas Magia de Autoridade Suprema (Sequência 0) consegue apagar as chamas.", dx: 0, dy: -95, branchId: "espelho_invertido" }
    ]
  }
];

export const demoniaKeystones: Keystone[] = [
  // ── KEYSTONES SEQ 9 ──────────────────────────────────────────────────
  { id: "dem_9_k1", label: "O Algoz de Plumas", cost: 20,
    requires: ["dem_9_b1", "dem_9_b2"],
    description: "Invisível no Air: Pode ativar Ocultação mesmo caindo via Pluma. Ataque vindo da queda é Crítico Automático e Defesa do alvo = 0." },
  { id: "dem_9_k2", label: "A Colheita do Terror", cost: 20,
    requires: ["dem_9_b3", "dem_9_b1_2"],
    description: "Abate Brutal: Derrubar inimigo com Golpe Devastador causa Pânico (5m) e gera 1 Eco por inimigo apavorado." },
  { id: "dem_9_k3", label: "O Fantasma Sádico", cost: 20,
    requires: ["dem_9_b2_2", "dem_9_b3_e2"],
    description: "Sussurro de Passagem: Ao usar Passo Ágil para passar colado a inimigo, usa Semear o Pecado como Ação Livre." },

  // ── KEYSTONES SEQ 8 ──────────────────────────────────────────────────
  { id: "dem_8_k1", label: "Semento em Massa", cost: 20,
    requires: ["dem_8_b1", "dem_8_b2"],
    description: "Contágio: Gaste +1 Eco ao ativar Semente: ela contamina todos os aliados do alvo em 5m." },
  { id: "dem_8_k2", label: "O Fio Sádico", cost: 20,
    requires: ["dem_8_b2_2", "dem_8_b1_2"],
    description: "Mestre de Marionetes: Semente da Ira forçada via Germinar ignora resistência e o ataque do alvo tem Vantagem." },
  { id: "dem_8_k3", label: "Reação em Cadeia", cost: 20,
    requires: ["dem_8_b2_2", "dem_8_b3"],
    description: "Catalisador de Conflito: Quando inimigo ataca outro (via Ira/Violência), use Reação (2 Ecos) para garantir Crítico." },
  { id: "dem_8_k4", label: "O Duelista Mental", cost: 20,
    requires: ["dem_8_b3", "dem_9_b3"],
    description: "Dano Psicossomático: Golpe Devastador causa Dano de Sanidade igual ao dano físico (Gasta 3 Ecos + 2 PE)." },
  { id: "dem_8_k5", label: "Escudo Humano", cost: 20,
    requires: ["dem_8_b1_2", "dem_9_b1"],
    description: "Fantasma da Discórdia: Enquanto Furtivo em local público, NPCs civis agem como escudos contra ataques por 1 turno." },
  { id: "dem_8_k6", label: "Loop de Execução", cost: 20,
    requires: ["dem_8_b3_2", "dem_8_b1"],
    description: "Colheita Final: Derrotar alvo sob Semente recupera os Ecos gastos e zera o cooldown do Golpe Devastador." },

  // ── KEYSTONES SEQ 7 ──────────────────────────────────────────────────
  { id: "dem_7_k1", label: "Incêndio Simpático", cost: 20,
    requires: ["dem_7_b1", "dem_7_b4"],
    description: "Explosão Interna: Pode detonar Granada de Fogo Negro diretamente no material biológico do alvo, ignorando distância." },
  { id: "dem_7_k2", label: "Prisão Vodu", cost: 20,
    requires: ["dem_7_b4_2", "dem_7_b2_2"],
    description: "Controle de Longo Alcance: Pode usar Selo de Gelo através da Boneca de Carne." },
  { id: "dem_7_k3", label: "Teatro da Agonia", cost: 20,
    requires: ["dem_7_b4_2", "dem_7_b3_2"],
    description: "Sádica Intocável: Enquanto tortura via Vodu, pode se esconder no reflexo para ficar imune a retaliação física." },
  { id: "dem_7_k4", label: "Rainha das Catástrofes", cost: 20,
    requires: ["dem_7_b4", "dem_7_b4_2"],
    description: "Morte Predestinada: Uma vez por sessão, sela o destino. Em 1d6 turnos, um 'acidente' catastrófico causa dano massivo." },
  { id: "dem_7_k5", label: "Vingança Estilhada", cost: 20,
    requires: ["dem_7_b3", "dem_7_b1"],
    description: "Contra-Ataque Explosivo: Ao usar Substituição, pode gastar 3 Ecos para explodir duplicata como Granada de Fogo Negro." },
  { id: "dem_7_k6", label: "Labirinto de Vidro", cost: 20,
    requires: ["dem_7_b3_2", "dem_7_b2"],
    description: "Realidade Dividida: Congela área criando espelhos caóticos. Pode usar habilidades de reflexo livremente na área." },
  { id: "dem_7_k7", label: "Duelo de Enganos", cost: 20,
    requires: ["dem_7_b2_2", "dem_7_b3_2"],
    description: "Avatar de Gelo: Cria duplicata física de gelo controlável. Pode atacar através dela enquanto corpo real fica escondido." },
  { id: "dem_7_k8", label: "Sombra e Chama", cost: 20,
    requires: ["dem_9_b1", "dem_7_b1"],
    description: "Assassina Espectral: Pode manter fogo negro sem quebrar invisibilidade. Primeiro ataque com fogo via sombra é Crítico Automático." },
  { id: "dem_7_k9", label: "Avatar de Cinzas", cost: 20,
    requires: ["dem_7_b1"],
    description: "Afinidade de Caos: Imunidade a Fogo/Espiritual. Na sombra, custo in PE das chamas -1." },
  { id: "dem_7_k10", label: "Coração do Inverno", cost: 20,
    requires: ["dem_7_b2"],
    description: "Absorção Glacial: Imunes a frio e lentidão. Ao ser alvo de gelo, usa Reação para absorver e recuperar PE." },
  { id: "dem_7_k11", label: "Prisão Espelhada", cost: 20,
    requires: ["dem_7_b2_2", "dem_7_b3_2"],
    description: "Echo de Vidro: Usa Selo de Gelo via superfícies reflexivas (30m). Criar 'eco espelhado' de inimigo preso para lutar." },
  { id: "dem_7_k12", label: "Tempestade Elemental", cost: 20,
    requires: ["dem_7_b1", "dem_7_b2"],
    description: "Gelo Negro: Tempestade em 10m causa dano Fogo e Frio simultâneos. Cura mágica é ineficaz na área." },
  { id: "dem_7_k13", label: "Beijo da Viúva", cost: 20,
    requires: ["dem_7_b2", "dem_7_b4"],
    description: "Maldição Glacial: Alvo perde permanentemente imunidade a frio e tem Desvantagem contra congelamento." },

  // ── KEYSTONES SEQ 6 ──────────────────────────────────────────────────
  { id: "dem_key14", label: "A Sinfonia do Marionetista", cost: 20,
    requires: ["dem_6_b1", "dem_8_b2_2"],
    description: "Planta Pecado da Ira no sistema de múltiplos afetados pela névoa. Usa fios para guiar ataques deles com Dano Massivo extra." },
  { id: "dem_key15", label: "O Beijo da Aranha de Vidro", cost: 20,
    requires: ["dem_6_b2", "dem_9_b1", "dem_7_b3_2"],
    description: "Ao ocultar-se, tece casulo silenciando alvo instantaneamente a partir do reflexo. Dissolve-o sem barulho; emerge com vida cheia." },
  { id: "dem_key16", label: "A Fornalha de Almas no Casulo", cost: 20,
    requires: ["dem_6_b2", "dem_7_b1"],
    description: "Gasta 5 Ecos. Banha interior do casulo com Chama Negra. Alvo sofre Combustão Espiritual Invertida (debilita sanidade, 1 ação/turno)." },
  { id: "dem_key17", label: "A Morte por Beleza", cost: 20,
    requires: ["dem_6_b3", "dem_7_b2"],
    description: "Ativa gelo em si (Escudo Absoluto) enquanto sob Névoa. Inimigos atacam estátua. Explode em Furacão de Fogo Negro em área." },

  // ── KEYSTONES SEQ 5 ──────────────────────────────────────────────────
  { id: "dem_key18", label: "O Paciente Zero do Desejo", cost: 40,
    requires: ["dem_5_b1", "dem_6_b3"],
    description: "A praga carrega a Semente da Luxúria. Inimigos infectados morrem de pneumonia arcana, mas lutam e se sacrificam felizes para te proteger." },
  { id: "dem_key19", label: "A Operação do Teatro de Cinzas", cost: 40,
    requires: ["dem_5_b6", "dem_7_b1", "dem_7_b3_2"],
    description: "Completa (10 PE + 4 EM). Explode espelhos do domínio. Vidros viram Granadas de Fogo Negro causando 6d10 Espiritual e anulando armadura/sanidade." },
  { id: "dem_key20", label: "O Assassinato Kármico na Retina", cost: 40,
    requires: ["dem_5_b6", "dem_9_b1"],
    description: "Usa umidade dos olhos do alvo como espelho. Reflete imagem interna com Fogo Negro; ignora barreiras (Atordoado e Amedrontado 2 turnos)." },
  { id: "dem_key21", label: "A Regência do Caos", cost: 40,
    requires: ["dem_5_b5", "dem_8_b2_2"],
    description: "Gasta 8 Ecos. Inimigos na área (50m) falhando Vontade atacam o próprio Líder (Chefe) até a morte por fascínio." },

  // ── KEYSTONES SEQ 4 ──────────────────────────────────────────────────
  { id: "dem_key22", label: "O Assassinato da Faixa do Reflexo", cost: 40,
    requires: ["dem_4_b6", "dem_4_b9", "dem_5_b6"],
    description: "Puxa a Alma/Reflexo do alvo para o espelho. Corpo cai in coma. Pode interrogar a alma ou destruir espelho causando morte permanente." },
  { id: "dem_key23", label: "A Pandemia de Cristal", cost: 40,
    requires: ["dem_4_b1", "dem_4_b10"],
    description: "Gasta 10 PE + 6 EM. Imagem surge em reflexos urbanos (3km). Névoa da deterioração vaza de todos os espelhos da cidade simultaneamente." },
  { id: "dem_key24", label: "A Estátua da Fêmea Cósmica", cost: 40,
    requires: ["dem_4_b5", "dem_5_b5"],
    description: "Gasta 5 Ecos. Inimigos em 30m sofrem Paralisia Mística e Aterrorizado pela beleza/pavor. Concede Acertos Críticos automáticos para aliados." },
  { id: "dem_key25", label: "A Gênese do Desespero", cost: 40,
    requires: ["dem_4_b2", "dem_6_b2"],
    description: "Ao cair a 0 PV ou Ação Completa, casulo drena vida/músculos de todo ser vivo em 50m, revivendo você com Vida Máxima e Dano Extra." },
  { id: "dem_key26", label: "A Praga do Código-Fonte", cost: 40,
    requires: ["dem_4_b3", "dem_4_b2"],
    description: "A névoa infecta PE. Habilidades saem 'doentes': perdem 50% de força, cura causa dano e fogo atinge o próprio conjurador." },
  { id: "dem_key27", label: "A Descida da Primordial", cost: 40,
    requires: ["dem_4_core", "dem_4_b6"],
    description: "Consome todo PV/PE/Ecos. Ataca com dano apocalíptico irredutível; inimigos que olharem morrem. Fim: cai a 0 PV e Loucura Permanente." },

  // ── KEYSTONES SEQ 3 ──────────────────────────────────────────────────
  { id: "dem_key28", label: "O Julgamento no Reino de Vidro", cost: 40,
    requires: ["dem_3_b2", "dem_3_s3"],
    description: "Massacre: Como ação completa (10 PE + 5 Ecos), arrasta o Chefe para o espelho. Seu reflexo surge como clone idêntico com sua ficha completa para lutarem juntos (2 Iniciativas, 2 ações)." },
  { id: "dem_key29", label: "O Fim da Árvore Genealógica", cost: 40,
    requires: ["dem_3_b6", "dem_7_b1"],
    description: "Extinção Familiar: Gastando 8 Ecos, canaliza Maldição da Linhagem com Chama Negra. Alvo queima até as cinzas e toda a linhagem de sangue direta entra em combustão espontânea pelo mundo." },
  { id: "dem_key30", label: "A Descida da Verdadeira Górgona", cost: 40,
    requires: ["dem_3_b5", "dem_4_core"],
    description: "Aniquilação Visual: Durante a duração da Forma Mítica (Medusa da Perdição), tudo e todos que suas serpentes olharem em 360 graus começam a se petrificar (Vigor Mítico DT 5 por rodada)." },
  { id: "dem_key31", label: "O Sequestro de Quarteirões", cost: 40,
    requires: ["dem_3_b2", "dem_3_b3"],
    description: "Ação Completa (10 Ecos). Recorta quarteirões inteiros da cidade para a dimensão espelhada (civis, construções, party); tem Vantagem Absoluta e corta conexão divina inimiga." },
  { id: "dem_key32", label: "A Maldição do Reflexo Apocalíptico", cost: 40,
    requires: ["dem_3_b8", "dem_3_b6"],
    description: "Nível Anjo. Maldição de Fogo Negro com o olhar drena Espiritualidade Superior e queima por 5 turnos. Sem cura de Seq 1+, alvo perde permanentemente uma Sequência da ficha." },

  // ── KEYSTONES SEQ 2 ──────────────────────────────────────────────────
  { id: "dem_key33", label: "A Era do Gelo e da Cinza", cost: 40,
    requires: ["dem_2_b1", "dem_3_b7"],
    description: "Cataclismo Continental: Ação Completa (15 Ecos). Congela e seca tudo num raio de 10km. Inimigos Seq 5- morrem e outros respiram a névoa patogênica que viaja no centro das nevascas." },
  { id: "dem_key34", label: "O Epicentro da Hecatombe Sindical", cost: 40,
    requires: ["dem_2_b5", "dem_3_b6"],
    description: "Efeito Dominó: Se o Chefe sofrer Colapso Interno ou for destruído, gasta 8 Ecos e todos os subordinados conectados por auras de fidelidade ou magia sofrem a mesma mutação simultaneamente." },
  { id: "dem_key35", label: "O Destino de Prometeu Amaldiçoado", cost: 40,
    requires: ["dem_2_b4", "dem_2_b6"],
    description: "Pararaio Cármico: Gasta 10 Ecos. Por 4 rodadas, todo acerto crítico ou sucesso de lacaios/cenário contra o grupo é convertido em dano extra direcionado contra o próprio Chefe." },
  { id: "dem_key36", label: "A Descida Estabilizada da Primordial", cost: 40,
    requires: ["dem_2_core", "dem_key27"],
    description: "Invocação Controlada: Gasta 20 PE + todos os Ecos. Assume status de Divindade Absoluta por 2 minutos. Ao fim, você não morre nem enlouquece, mas cai paralisada por Fadiga Absoluta." },

  // ── KEYSTONES SEQ 1 ──────────────────────────────────────────────────
  { id: "dem_key37", label: "O Abraço do Apocalipse e do Caos", cost: 65,
    requires: ["dem_1_b5", "dem_1_b1"],
    description: "A Morte por Êxtase Cósmico: União do Prazer do Apocalipse e Decreto da Terminação. O alvo é dominado pelo prazer absoluto e desintegrado conceitualmente em chamas de caos, apagando sua existência." },
  { id: "dem_key38", label: "A Soberana do Espelho Apocalíptico", cost: 65,
    requires: ["dem_1_b6", "dem_1_b8"],
    description: "Redirecionamento Kármico: União da Realidade Substituída e Maldição da Conexão Ínfima. Permite rebater e redirecionar qualquer dano em escala continental através de conexões conceituais indiretas." },
  { id: "dem_key39", label: "O Fim dos Tempos Místico", cost: 65,
    requires: ["dem_1_b4", "dem_1_b3"],
    description: "Combustão Epidêmica: União da Autoridade da Doença e Cataclismo Nacional. Dissemina a doença conceitual em escala nacional, infectando e debilitando reinos inteiros em minutos." }
];

export const DEMONIA_PATH: Path = {
  id: "demonio",
  label: "Caminho do Demônio",
  god: "Demônia Primordial",
  color: "#be185d", // Rosa Escuro / Magenta
  dimColor: "#701a75",
  description: "A manifestação do caos, dos desastres e da tentação. A Demônia não quebra a ordem com força; ela sussurra nos corações até que a própria realidade se desfaça em catástrofe.",
  sequences: demoniaSequences,
  keystones: demoniaKeystones,
};
