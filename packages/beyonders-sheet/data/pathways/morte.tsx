import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const morteData: PathwayData = {
    category: "Eternal Darkness",
    pathway: "CAMINHO DA MORTE",
    keyAttributes: "Inteligência e Espiritualidade",
    pvBase: 15,
    pvPorAvanço: 5,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 1,
    sanidade: 7,
    mecanicaUnica: {
        titulo: "A Pulsação da Entropia",
        recurso: {
            nome: "Cargas Necróticas",
            descricao: "Recurso central da Morte, representando a energia da entropia. Concentre o fim para acelerar o decaimento dos vivos ou comandar os mortos através de posturas táticas."
        },
        habilidades: [
            {
                titulo: "As Duas Posturas do Ceifador",
                items: [
                    {
                        nome: "Postura 1: O Acelerador do Fim",
                        desc: "Seu foco é acelerar o fim inevitável de seus inimigos. Use Cargas para aplicar Entropia Direta."
                    },
                    {
                        nome: "Postura 2: O General do Submundo",
                        desc: "Você se torna o general de uma legião que cresce a cada inimigo caído, erguendo servos."
                    }
                ]
            },
            {
                titulo: "Habilidades: Acelerador do Fim",
                items: [
                    {
                        nome: "Ação Padrão: Toque da Entropia",
                        desc: "Custo: 1 Carga Necrótica. Toca um alvo (sem dano). Ele ganha 'Envelhecido 1' (acumulativo). Cada nível causa -1 dado em todos testes de Atributos Físicos."
                    },
                    {
                        nome: "Ação Padrão: Sopro do Túmulo",
                        desc: "Custo: 3 Cargas Necróticas. Exala decomposição em cone de 5m. Inimigos testam Vigor (Dificuldade 2) ou ganham Envelhecido 1 e a condição Lento por um turno."
                    }
                ]
            },
            {
                titulo: "Habilidades: General do Submundo",
                items: [
                    {
                        nome: "Ação Bônus: Erguer Servo",
                        desc: "Custo: 2 Cargas Necróticas. Levanta um cadáver recente a 10m com Atributos Físicos originais, sob seu controle. Servos máximos = seu nível de Sequência. Pode ser usado em Aliado morto como Reciclagem."
                    },
                    {
                        nome: "Ação Padrão: Aprimorar Legião",
                        desc: "Gasta Cargas para buffar servos na cena. Armas de Osso (1 Carga): +1 dano. Carapaça Pútrida (2 Cargas): +2 Armadura. Detonação (3 Cargas): Morrem causando 2d6 de Corrupção em área."
                    }
                ]
            },
            {
                titulo: "A Caixa de Ferramentas da Finalidade",
                items: [
                    {
                        nome: "Reação: Negação da Vida",
                        desc: "Custo: 3 Cargas Necróticas. Gatilho: Inimigo a 10m seria curado. Efeito: Você levanta a mão e anula completamente o poder da cura e da vida."
                    }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Colecionador de Cadáveres", bonus: "Estômago de Ferro. Imunidade a náuseas por podridão ou visões macabras.", burden: "Conforto Fúnebre. Comida quente e calor humano causam mal-estar físico." },
        { seq: "8", nome: "Coveiro", bonus: "Leitura de Túmulo. Identifica causa da morte e rastros ao tocar um cadáver.", burden: "Compulsão de Repouso. Necessidade de enterrar corpos insepultos, mesmo com pressa." },
        { seq: "7", nome: "Médium Espiritual", bonus: "Rádio de Almas. Conversa fluida com espectros, independente do idioma.", burden: "Estática Fantasma. Perda de concentração em locais amaldiçoados por ruído espiritual." },
        { seq: "6", nome: "Guia Espiritual", bonus: "Autoridade Necrótica. Mortos-vivos (Seq 7-) hesitam em atacar e obedecem ordens.", burden: "Frio Exógeno. Água congela ao seu toque; animais entram em pânico absoluto." },
        { seq: "5", nome: "Porteiro", bonus: "Barriga de Bronze. Pode conter espíritos dentro do próprio corpo sem esforço.", burden: "Legião Interna. Seu corpo distorce em espelhos; exige rituais de expulsão de almas." },
        { seq: "4", nome: "Imortal", bonus: "Reconstituição. Se morto, seu corpo se reconstrói lentamente no submundo.", burden: "Apodrecimento do Prazer. Cada ressurreição apaga um pedaço de sua humanidade." },
        { seq: "3", nome: "Barqueiro", bonus: "Fluxo Estígio. Aura que drena vitalidade e buffs de inimigos próximos.", burden: "Pedágio Cósmico. Dano de Sanidade se ajudar aliados sem cobrar pagamento." },
        { seq: "2", nome: "Cônsul da Morte", bonus: "Sentença de Poeira. Pode anular feitiços ou regeneração com um decreto.", burden: "Anátema Biológico. Magias de cura agem como ácido; corações batendo o irritam." },
        { seq: "1", nome: "Imperador Pálido", bonus: "Decaimento Absoluto. Ataques ignoram qualquer forma de cura divina inferior.", burden: "Truno Silencioso. Perda total de personalidade; sua mente se torna uma espera fria." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é reduzido permanentemente pela metade." }
    ],
    formaMitica: {
        nome: "Serpente Emplumada do Abismo",
        disponivel: "(Habilidade disponível a partir da Sequência 4)",
        ativacao: "Requer uma ação completa e causa Degradação de Sanidade e acumula Pontos de Corrupção Mítica, conforme as regras do sistema.",
        descricao: "Seu corpo se transforma em uma serpente alada colossal, coberta não de escamas, mas de penas brancas e âmbar com uma textura cerosa que repele sangue e magia. Seus olhos são como dois buracos negros, sugando a luz ao redor. De suas asas, emana um zumbido ancestral que silencia até mesmo o medo. Sua cauda é uma espiral de ossos cósmicos, e seu sopro libera uma névoa que acelera a decomposição da matéria.",
        bonus: "Sua Inteligência e sua Espiritualidade aumentam em +2.",
        poderes: [
            { tipo: "Passivo", nome: "Penhasco da Carne - Seq. 4", desc: "Você ganha RD 15 (Redução de Dano) contra dano físico e é imune a efeitos de sangramento. Sua essência não está mais contida em sua carne." },
            { tipo: "Ação", nome: "Cortejo Fúnebre - Seq. 4 Requisito", desc: "Gaste 10 PE. Você invoca 4 cavaleiros espectrais em corcéis de sombra. Eles atacam seus inimigos, causando dano espiritual e arrastando-os com correntes de alma. (1d8 de dano por cavaleiro)" },
            { tipo: "Ação", nome: "Veredito do Silêncio - Seq. 3", desc: "Custo 8 PE. Ataca com uma foice de entropia pura. Teste: Espiritualidade + Armas Brancas. Dano: 2d8 + Sucessos de dano [Profano] e aplica a condição 'Silêncio Mágico' (alvo não pode usar poderes Beyonder) por 2 rodadas." },
            { tipo: "Reação", nome: "Dança das Sombras - Seq. 2", desc: "Ao ser alvo de um ataque, gaste 5 PE para se teleportar através do Mundo Espiritual, deixando um rastro de decadência para trás. Inimigos no rastro sofrem dano e penalidades." }
        ]
    },
    mythicalForm: {
      incomplete: {
        tempHpBonus: 40,
        attributeBoosts: { inteligencia: 2, espiritualidade: 2 },
        sanityCostPerTurn: "1",
        abilities: [
          { name: "Aura de Decadência", desc: "Matéria orgânica não-viva (madeira, papel, comida) envelhece e se desfaz rapidamente ao seu redor. Inimigos em contato físico sofrem 1 de dano degenerativo por turno." },
          { name: "Comando Menor dos Mortos", desc: "Você pode dar comandos simples a até 3 mortos-vivos de baixo nível (zumbis, esqueletos) que não estejam sob o controle de outro ser." }
        ]
      },
      complete: {
        tempHpBonus: 80,
        attributeBoosts: { inteligencia: 4, espiritualidade: 4 },
        abilities: [
          { name: "Ceifador de Almas", desc: "Seus ataques corpo a corpo podem, com um gasto de 5 PE, atacar diretamente a alma do alvo, ignorando armadura e causando dano de Vontade." },
          { name: "Portão do Submundo", desc: "Uma vez por transformação, você pode gastar 15 PE para abrir um portal para o rio das almas, puxando inimigos próximos para dentro e causando dano massivo de sanidade." }
        ]
      }
    },
    domain: {
        description: "A magia da Finalidade, do fim inevitável e do silêncio eterno. Um servo da Morte não é um assassino cruel, mas um ceifador sereno, o guardião que garante que todo ciclo chegue à sua conclusão natural e pacífica.",
        particulas: [
            { name: "Thanatos", translation: "Morte", type: "Característica", conceito: "A essência da entropia e do fim. Imbui a magia com o power de encerrar processos. Não causa necessariamente dano, mas impõe um estado de finalidade.", exemplo: "Im Phys Thanatos (Atacar Corpo com Morte) — Um toque que não causa ferimento, mas inflige uma ferida necrótica que não pode ser curada por meios convencionais.", uso: "As Fatum Thanatos (Destruir Destino com Morte) — Aplica a um alvo um estado de 'fim conceitual'. Sua próxima grande ação está fadada ao fracasso." },
            { name: "Telos", translation: "Finalidade", type: "Função", conceito: "O poder de 'decretar um fim'. É uma Função que não destrói violentamente, mas simplesmente faz algo parar de existir ou funcionar.", exemplo: "Telos Ig (Finalidade no Fogo) — Extingue uma chama, não importa o quão grande ou mágica.", uso: "Telos Bhas (Finalidade na Emoção) — Remove completamente uma emoção de um alvo (medo, raiva, amor) por um período." },
            { name: "Styx", translation: "Rio das Almas", type: "Objeto", conceito: "Representa a fronteira entre a vida e a morte, o caminho que as almas percorrem. Permite interagir com esse caminho e seus viajantes.", exemplo: "Ev Styx (Invocar o Rio das Almas) — Cria uma barreira de névoa fantasmagórica que apenas os mortos ou intangíveis podem atravessar.", uso: "Ar Ani Styx (Aprisionar Alma no Rio) — 'Atrasa' a jornada de uma alma recém-partida, aprisionando-a em seu cadáver por tempo suficiente para um último interrogatório." }
        ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Morte) ───────────────────────────────────────────────────────

export const morteSequences: Sequence[] = [
  // ── SEQ 9: O COLECIONADOR DE CADÁVERES ─────────────────────────────────────────────────
  {
    id: "mor_9", seqNum: 9,
    label: "Colecionador de Cadáveres",
    focus: "Legista Sobrenatural · Manipulador de Restos · Espiritualista",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"mor_9_core", label:"Toque da Tumba", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. O silêncio da morte é o estado natural. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Legista Sobrenatural
      { id:"mor_9_b1", label:"Visão Necrópsia", tier:"base", cost: 15, requires:["mor_9_core"],
        description:"Padrão (1 PE/rodada). Vê cicatrizes espirituais. +3 dados em Medicina p/ necrópsias. Identifica arma/poder do assassino.", dx: -220, dy: -150, branchId: "legista" },
      { id:"mor_9_s1", label:"Falar c/ Carne", tier:"support", cost: 10, requires:["mor_9_b1"],
        description:"+2 PE na necrópsia. Vivencia visão fantasmagórica do último minuto de vida do cadáver pelo ponto de vista dele.", dx: -85, dy: -55, branchId: "legista" },
      { id:"mor_9_s2", label:"Colheita Entrópica", tier:"support", cost: 10, requires:["mor_9_b1"],
        description: "Sinergia: Descobrir causa da morte com sucesso concede 1 Carga Necrótica instantaneamente.", dx: 0, dy: -95, branchId: "legista" },

      { id:"mor_9_b2", label:"Preservar Receptáculo", tier:"base", cost: 15, requires:["mor_9_core"],
        description:"Padrão (2 PE). Interrompe decomposição por 24h. Corpo em stasis p/ interrogatórios ou uso posterior.", dx: -130, dy: -230, branchId: "legista" },
      { id:"mor_9_s3", label:"Toque Entrópico", tier:"support", cost: 10, requires:["mor_9_b2"],
        description: "Ofensivo: Toque força teste Vigor (DT 3). Falha impõe -1 dado em testes de cura por 1 hora.", dx: -85, dy: -55, branchId: "legista" },
      { id:"mor_9_s4", label:"Armadilha da Alma", tier:"support", cost: 10, requires:["mor_9_b2"],
        description: "Controle: Se usado in até 1min da morte, prende alma ao corpo, facilitando interrogatórios futuros.", dx: 0, dy: -95, branchId: "legista" },

      // Ramo 2: O Manipulador de Restos
      { id:"mor_9_b3", label:"Animação Rudimentar", tier:"base", cost: 15, requires:["mor_9_core"],
        description:"Ritual 1min (3 PE). Anima Cadáver Trôpego (10 PV, lento). Segue comandos simples. Desfaz em 1h ou dano.", dx: -10, dy: -225, branchId: "manipulador" },
      { id:"mor_9_s5", label:"Servo Duradouro", tier:"support", cost: 10, requires:["mor_9_b3"],
        description: "Potência: Cadáver Trôpego dura indefinidamente. Dano desarmado aumenta p/ 1d6 Letal.", dx: -85, dy: -55, branchId: "manipulador" },
      { id:"mor_9_s6", label:"Elo da Morte", tier:"support", cost: 10, requires:["mor_9_b3"],
        description: "Sinergia: Ação Bônus p/ ordens complexas. Se destruído, você ganha 2 Cargas Necróticas.", dx: 0, dy: -95, branchId: "manipulador" },

      { id:"mor_9_b4", label:"Lâmina do Sepulcro", tier:"base", cost: 15, requires:["mor_9_core"],
        description:"Bônus (1 Carga). Imbui arma por cena. Ataques causam +1d4 Dano Necrótico adicional.", dx: 120, dy: -210, branchId: "manipulador" },
      { id:"mor_9_s7", label:"Toque da Peste", tier:"support", cost: 10, requires:["mor_9_b4"],
        description: "Debuff: Inimigo ferido testa Vigor (DT 3). Falha causa Envenenado (-1 dado em testes físicos) por 2 rodadas.", dx: -85, dy: -55, branchId: "manipulador" },
      { id:"mor_9_s8", label:"Ceifador Vitalidade", tier:"support", cost: 10, requires:["mor_9_b4"],
        description: "Potência: Dano Necrótico extra ignora Armadura de Absorção não-mágica.", dx: 0, dy: -95, branchId: "manipulador" },

      // Ramo 3: O Espiritualista
      { id:"mor_9_b5", label:"Comunicação Espíritos", tier:"base", cost: 15, requires:["mor_9_core"],
        description:"Padrão (2 PE). Conversa direta com fantasmas ou resíduos espirituais durante uma cena.", dx: 220, dy: -145, branchId: "espiritualista" },
      { id:"mor_9_s9", label:"Pacificar Inquieto", tier:"support", cost: 10, requires:["mor_9_b5"],
        description: "Utilidade: Ritual 1min (+2 PE) guia espírito p/ descanso verdadeiro. Dissipa assombrações menores.", dx: -85, dy: -55, branchId: "espiritualista" },
      { id:"mor_9_s10", label:"Barganha Espiritual", tier:"support", cost: 10, requires:["mor_9_b5"],
        description: "Tático: Pede favor (abrir porta, barulho). Teste Inteligência+Ocultismo. Espírito exige promessa.", dx: 0, dy: -95, branchId: "espiritualista" }
    ],
  },
  // ── SEQ 8: O COVEIRO ───────────────────────────────────────────────────────────────────
  {
    id: "mor_8", seqNum: 8,
    label: "O Coveiro",
    focus: "Olho da Entropia · General Silencioso · Anatomia do Cemitério",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"mor_8_core", label:"Chave do Sepulcro", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A terra é acolhedora p/ quem sabe cavar. Escolha um Nodo Base gratuito.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Olho da Entropia
      { id:"mor_8_b1", label:"Olho da Morte", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Bônus (2 PE). Enxerga fraquezas/vulnerabilidades de mortos-vivos/espíritos/demônios automaticamente.", dx: -220, dy: -150, branchId: "entropia" },
      { id:"mor_8_s1", label:"Fissura Anímica", tier:"support", cost: 10, requires:["mor_8_b1"],
        description: "Debuff: Ataques explorando fraqueza identificada rolam com Vantagem.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor_8_s2", label:"Colheita Conhecimento", tier:"support", cost: 10, requires:["mor_8_b1"],
        description: "Recurso: Identificar fraqueza pela 1ª vez na cena concede 1 Carga Necrótica.", dx: 0, dy: -95, branchId: "entropia" },

      { id:"mor_8_b2", label:"Olhar Gélido", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Padrão (3 PE). Alvo (10m) testa Vigor (DT 4). Falha causa 1d8 Frio e Lento por 1 rodada.", dx: -130, dy: -230, branchId: "entropia" },
      { id:"mor_8_s3", label:"Paralisia do Medo", tier:"support", cost: 10, requires:["mor_8_b2"],
        description: "Controle: Falha por margem 2+ causa Paralisado por 1 rodada.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor_8_s4", label:"Espelho da Morte", tier:"support", cost: 10, requires:["mor_8_b2"],
        description: "Debuff: Alvo Lento sofre -1 dado em ataques físicos pela duração.", dx: 0, dy: -95, branchId: "entropia" },

      // Ramo 2: O General Silencioso
      { id:"mor_8_b3", label:"Telecomunicação Espíritos", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Livre (1 PE). Conversas telepáticas com espíritos (15m). Usa-os como câmeras/sentinelas.", dx: -10, dy: -225, branchId: "general" },
      { id:"mor_8_s5", label:"Comando Interferência", tier:"support", cost: 10, requires:["mor_8_b3"],
        description: "Ambiental: Gasta 1 Carga p/ espírito interferir (derrubar objeto, abrir porta, barulho).", dx: -85, dy: -55, branchId: "general" },
      { id:"mor_8_s6", label:"Assombração Direcionada", tier:"support", cost: 10, requires:["mor_8_b3"],
        description: "Debuff: Alvo sofre -2 dados em Vontade/Percepção por distrações espirituais.", dx: 0, dy: -95, branchId: "general" },

      { id:"mor_8_b4", label:"Agarrão Submundo", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Padrão (2 Cargas). Mãos espectrais em área 3m. Teste Instinto/Força (DT 2) ou Imobilizado.", dx: 120, dy: -210, branchId: "general" },
      { id:"mor_8_s7", label:"Solo Fétido", tier:"support", cost: 10, requires:["mor_8_b4"],
        description: "Área: Imobilizados sofrem 1d6 Corrosão no início de cada um de seus turnos.", dx: -85, dy: -55, branchId: "general" },
      { id:"mor_8_s8", label:"Enterro Prematuro", tier:"support", cost: 10, requires:["mor_8_b4"],
        description: "Potência: Falha margem 1+ enterra alvo até cintura (Imobilizado, Cego e Sufocando).", dx: 0, dy: -95, branchId: "general" },

      // Ramo 3: A Anatomia do Cemitério
      { id:"mor_8_b5", label:"Passo da Pá", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Movimento (1 PE). Move-se sem provocar Oportunidade. Ignora Terreno Difícil não-mágico.", dx: 220, dy: -145, branchId: "anatomia" },
      { id:"mor_8_s9", label:"Emboscada Cova", tier:"support", cost: 10, requires:["mor_8_b5"],
        description: "Ofensivo: Ao terminar adjacente a inimigo que não o atacou, 1º ataque ganha +2 dados.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"mor_8_s10", label:"Fuga para Terra", tier:"support", cost: 10, requires:["mor_8_b5"],
        description: "Defensivo: Reação (2 PE) a ataque à distância, joga-se p/ cobertura ganhando bônus de defesa.", dx: 0, dy: -95, branchId: "anatomia" },

      { id:"mor_8_b6", label:"Golpe de Exumação", tier:"base", cost: 15, requires:["mor_8_core"],
        description:"Padrão (0 PE). Ataque com ferramenta pesada. Teste Destreza/Força (DT 3) ou Caído.", dx: 230, dy: 20, branchId: "anatomia" },
      { id:"mor_8_s11", label:"Fratura Exposta", tier:"support", cost: 10, requires:["mor_8_b6"],
        description: "Dano: Ação Bônus (1 Carga) causa +1d10 Contusão extra se alvo for derrubado.", dx: -85, dy: -55, branchId: "anatomia" },
      { id:"mor_8_s12", label:"Proficiência Coveiro", tier:"support", cost: 10, requires:["mor_8_b6"],
        description: "Passivo: Pás/picaretas são Armas Mágicas contra Mortos-Vivos/Espíritos/Construtos.", dx: 0, dy: -95, branchId: "anatomia" }
    ],
  },
  // ── SEQ 7: O MÉDIUM ESPIRITUAL ──────────────────────────────────────────────────────────
  {
    id: "mor_7", seqNum: 7,
    label: "Médium Espiritual",
    focus: "Inquisidor do Véu · Comandante de Fenômenos · Caminhante da Tumba · Teia de Sussurros",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"mor_7_core", label:"Ponte entre Mundos", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A morte não apaga segredos. Escolha um Nodo Base gratuito ao entrar na sequência.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Inquisidor do Véu
      { id:"mor_7_b1", label:"Canalizar Recém-Caído", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (2 PE). Extrai última memória ou resposta real de cadáver (< 24h). Alvo não pode mentir.", dx: -220, dy: -150, branchId: "inquisidor" },
      { id:"mor_7_s1", label:"Rede Informantes", tier:"support", cost: 10, requires:["mor_7_b1"],
        description: "Investigação: Gasta 1 PE p/ saber se há armadilhas/emboscadas na área via espíritos locais.", dx: -85, dy: -55, branchId: "inquisidor" },
      { id:"mor_7_s2", label:"Extração Profunda", tier:"support", cost: 10, requires:["mor_7_b1"],
        description: "Roubo: Gasta 1 Carga p/ ganhar acesso total a uma Perícia Geral do morto por 1 hora.", dx: 0, dy: -95, branchId: "inquisidor" },

      { id:"mor_7_b2", label:"Canalizar o Vivo", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (4 PE). Transe disputado (Esp vs Vont). Força verdade telepática. Alvo fica imobilizado.", dx: -130, dy: -230, branchId: "inquisidor" },
      { id:"mor_7_s3", label:"Soro Verdade Místico", tier:"support", cost: 10, requires:["mor_7_b2"],
        description: "Utilidade: Uso de calmantes concede Vantagem na rolagem disputada, reduzindo riscos.", dx: -85, dy: -55, branchId: "inquisidor" },
      { id:"mor_7_s4", label:"Quebra de Vontade", tier:"support", cost: 10, requires:["mor_7_b2"],
        description: "Ofensivo: Ao vencer transe em combate, 'espreme' alma causando Confuso e Envelhecido 1.", dx: 0, dy: -95, branchId: "inquisidor" },

      // Ramo 2: O Comandante de Fenômenos
      { id:"mor_7_b3", label:"Sombra de Gelo", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (3 PE). Armadura osso (+4 RD) e Foice de Gelo (+Manip/Esp) por 3 rodadas. Dano 1d10 Frio.", dx: -10, dy: -225, branchId: "comandante" },
      { id:"mor_7_s5", label:"Domínio Congelado", tier:"support", cost: 10, requires:["mor_7_b3"],
        description: "Área: Aura 5m causa 1d4 Frio contínuo e Lento em inimigos.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor_7_s6", label:"Ceifar Essência", tier:"support", cost: 10, requires:["mor_7_b3"],
        description: "Potência: Gasta 1 Carga p/ ignorar Armadura física e impedir curas no próximo turno.", dx: 0, dy: -95, branchId: "comandante" },

      { id:"mor_7_b4", label:"Fantasma da Terra", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (2 PE + 1 Carga). Transforma solo em pântano a 15m. Teste Destreza (DT 4) ou Enterrado.", dx: 120, dy: -210, branchId: "comandante" },
      { id:"mor_7_s7", label:"Sepultura Coletiva", tier:"support", cost: 10, requires:["mor_7_b4"],
        description: "Debuff: Área 3x3 vira Terreno Difícil; inimigos nela rolam Defesa com Desvantagem.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor_7_s8", label:"Esmagamento Tectônico", tier:"support", cost: 10, requires:["mor_7_b4"],
        description: "Finalização: Ação Bônus causa Crítico automático de esmagamento em alvo já enterrado/imobilizado.", dx: 0, dy: -95, branchId: "comandante" },

      // Ramo 3: O Caminhante da Tumba
      { id:"mor_7_b5", label:"Disfarce de Zumbi", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (2 PE). Torna-se biologicamente 'zumbi'. Imune a venenos/gases e invisível p/ mortos-vivos.", dx: 220, dy: -145, branchId: "caminhante" },
      { id:"mor_7_s9", label:"Rigor Mortis Tático", tier:"support", cost: 10, requires:["mor_7_b5"],
        description: "Defesa: Ignora penalidades de ferimentos e ganha +2 RD (Armadura Natural) enquanto ativo.", dx: -85, dy: -55, branchId: "caminhante" },
      { id:"mor_7_s10", label:"Miasma Cadavérico", tier:"support", cost: 10, requires:["mor_7_b5"],
        description: "Repulsa: Adjacentes testam Vigor (DT 3) ou ficam Enjoados (penalidade testes físicos/iniciativa).", dx: 0, dy: -95, branchId: "caminhante" },

      { id:"mor_7_b6", label:"Entropia Acelerada", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (2 Cargas). Toque envelhece/apodrece objetos mundanos instantaneamente (celas, armas).", dx: 230, dy: 20, branchId: "caminhante" },
      { id:"mor_7_s11", label:"Contágio da Idade", tier:"support", cost: 10, requires:["mor_7_b6"],
        description: "Área: Decadência se espalha p/ objetos conectados do mesmo material (toda uma parede ou bote).", dx: -85, dy: -55, branchId: "caminhante" },
      { id:"mor_7_s12", label:"Sifão Decadência", tier:"support", cost: 10, requires:["mor_7_b6"],
        description: "Recurso: Ao destruir objeto significativo, recupera 1 PE e 1 PV.", dx: 0, dy: -95, branchId: "caminhante" },

      // Ramo 4: A Teia de Sussurros
      { id:"mor_7_b7", label:"Sentinelas Espectrais", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Ritual 1min (3 PE). Designa 3 espíritos p/ vigiar local por 24h. Alerta mental se invadido.", dx: 170, dy: 145, branchId: "sussurros" },
      { id:"mor_7_s13", label:"Olhos do Além", tier:"support", cost: 10, requires:["mor_7_b7"],
        description: "Espionagem: Movimento (1 PE) p/ ver/ouvir através de sentinela por 1 minuto remotamente.", dx: -85, dy: -55, branchId: "sussurros" },
      { id:"mor_7_s14", label:"Alarme Específico", tier:"support", cost: 10, requires:["mor_7_b7"],
        description: "Utilidade: Define condições (avisar só se fardados entrarem, ou após meia-noite).", dx: 0, dy: -95, branchId: "sussurros" },

      { id:"mor_7_b8", label:"Interferência Espiritual", tier:"base", cost: 15, requires:["mor_7_core"],
        description:"Padrão (2 PE). Cria ruído branco místico em 10m. Anula adivinhações/telepatia na área.", dx: 45, dy: 220, branchId: "sussurros" },
      { id:"mor_7_s15", label:"Distração Fantasma", tier:"support", cost: 10, requires:["mor_7_b8"],
        description: "Debuff: Inimigos na área sofrem -1 dado em testes de Percepção e Concentração.", dx: -85, dy: -55, branchId: "sussurros" },
      { id:"mor_7_s16", label:"Barreira Ectoplasma", tier:"support", cost: 10, requires:["mor_7_b8"],
        description: "Defesa: Gasta +2 PE p/ névoa espessa que bloqueia totalmente a linha de visão nos dois sentidos.", dx: 0, dy: -95, branchId: "sussurros" }
    ],
  },
  // ── SEQ 6: O GUIA ESPIRITUAL ──────────────────────────────────────────────────────────
  {
    id: "mor_6", seqNum: 6,
    label: "Guia Espiritual",
    focus: "O Juiz das Almas · O Arquiteto de Ossos · O Contratualista do Além · O Tecelão do Espaço",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"mor_6_core", label:"O General da Legião", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos. A vida é desordenada; a morte é uma burocracia absoluta. Não sou mais um ouvinte dos mortos. Sou o general de suas fileiras, o tradutor de suas leis.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Juiz das Almas
      { id:"mor_6_b1", label:"Expulsão Anímica", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Padrão (3 PE + 1 Carga). Alvo (15m) Vontade DT 3 ou sofre 2d10 Dano Espiritual/Necrótico (ignora Armadura física) e perde Ação Movimento próximo turno.", dx: -220, dy: -150, branchId: "juiz" },
      { id:"mor_6_s1", label:"Fissura Prolongada", tier:"support", cost: 10, requires:["mor_6_b1"],
        description:"O inimigo afetado sofre 1d6 de Dano Espiritual contínuo no início de seus próximos 2 turnos.", dx: -85, dy: -55, branchId: "juiz" },
      { id:"mor_6_s2", label:"Dissonância Tática", tier:"support", cost: 10, requires:["mor_6_b1"],
        description:"Qualquer ataque aliado contra o alvo até o fim do seu próximo turno rola com Vantagem.", dx: 0, dy: -95, branchId: "juiz" },

      { id:"mor_6_b2", label:"Usurpador de Cordões", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Bônus (2 Cargas). Alvo Marionete/Zumbi/Invocação (20m). Esp disputado vs Mestre: se vencer, controla criatura por 1 turno.", dx: -130, dy: -230, branchId: "juiz" },
      { id:"mor_6_s3", label:"Ruptura de Linha", tier:"support", cost: 10, requires:["mor_6_b2"],
        description:"Ao vencer o hack, o Mestre da invocação sofre 1d6 de Dano Psíquico (Sanidade) pelo tranco.", dx: -85, dy: -55, branchId: "juiz" },
      { id:"mor_6_s4", label:"Opressão de Espectros", tier:"support", cost: 10, requires:["mor_6_b2"],
        description:"Suas magias baseadas em palavras causam Dano Dobrado contra espíritos livres.", dx: 0, dy: -95, branchId: "juiz" },

      // Ramo 2: O Arquiteto de Ossos
      { id:"mor_6_b3", label:"Ressurreição Sombria Direcionada", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Completa/Ritual (3 Cargas por corpo). Transmuta até 5 cadáveres em Esqueleto Ágil (Destreza, Atk Cortante) ou Zumbi Pesado (Vigor, Agarrar).", dx: -10, dy: -225, branchId: "arquiteto" },
      { id:"mor_6_s5", label:"Táticas de Vanguarda", tier:"support", cost: 10, requires:["mor_6_b3"],
        description:"Antes do combate, gaste Cargas bônus em servos: Turno 1, o primeiro ataque ganha Surpresa (+3 Dados).", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"mor_6_s6", label:"Amálgama de Carne", tier:"support", cost: 10, requires:["mor_6_b3"],
        description:"Sacrifica 3+ corpos e 5 Cargas: costura Golem Gigante de Carne com Vida/Dano triplicados e Atk Brutal em Área.", dx: 0, dy: -95, branchId: "arquiteto" },

      { id:"mor_6_b4", label:"O Peso da Multidão", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Bônus (2 PE). Se 3+ servos engajarem mesmo alvo: alvo ganha Imobilizado e sofre 1d6 Dano Contusão por turno (Força DT 3 + 1/zumbi p/ soltar).", dx: 120, dy: -210, branchId: "arquiteto" },
      { id:"mor_6_s7", label:"Detonação de Medula", tier:"support", cost: 10, requires:["mor_6_b4"],
        description:"Reação: Quando servo for destruído, explode causando 1d8 Dano Perfurante em área (raio 3m).", dx: -85, dy: -55, branchId: "arquiteto" },
      { id:"mor_6_s8", label:"Infusão Venenosa", tier:"support", cost: 10, requires:["mor_6_b4"],
        description:"Qualquer ataque dos seus zumbis força teste Vigor ou causa Envenenado (-1 Dado) por 1 turno.", dx: 0, dy: -95, branchId: "arquiteto" },

      // Ramo 3: O Contratualista do Além
      { id:"mor_6_b5", label:"O Manto de Almas", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Ritual 1min (4 PE). Guarda legião de espíritos/servos invisíveis na sombra ou anel fúnebre, sem exalar maldição.", dx: 220, dy: -145, branchId: "contratualista" },
      { id:"mor_6_s9", label:"Despertar Abrupto", tier:"support", cost: 10, requires:["mor_6_b5"],
        description:"Livre no combate: Invoca a legião forçando alvos a até 10m a testar Vontade DT 3 ou ficarem Surpresos.", dx: -85, dy: -55, branchId: "contratualista" },
      { id:"mor_6_s10", label:"Absorção de Resíduos", tier:"support", cost: 10, requires:["mor_6_b5"],
        description:"Almas filtram entropia: você ganha 1 Carga Necrótica automaticamente ao final de cada cena de combate/tensão.", dx: 0, dy: -95, branchId: "contratualista" },

      { id:"mor_6_b6", label:"O Pacto do Mundo Espiritual", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Padrão (4 PE + 2 Cargas). Puxa criatura do Mundo Espiritual (Cão Sombrio/Poltergeist) que obedece por 1 cena.", dx: 230, dy: 20, branchId: "contratualista" },
      { id:"mor_6_s11", label:"Olhos do Além", tier:"support", cost: 10, requires:["mor_6_b6"],
        description:"Permite enxergar em tempo real através dos olhos do espírito convocado enquanto ele viaja/atravessa paredes.", dx: -85, dy: -55, branchId: "contratualista" },
      { id:"mor_6_s12", label:"Possessão Auxiliar", tier:"support", cost: 10, requires:["mor_6_b6"],
        description:"Ordena possessão em si/aliado por 3 turnos: concede característica do espírito (ex: Voo, Atravessar sólidos).", dx: 0, dy: -95, branchId: "contratualista" },

      // Ramo 4: O Tecelão do Espaço
      { id:"mor_6_b7", label:"O Chamado das Sombras", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Movimento (2 PE). Foca em servo a até 20m e troca instantaneamente de posição com ele em flash de escuridão.", dx: 170, dy: 145, branchId: "tecelao_espaco" },
      { id:"mor_6_s13", label:"Assalto Deslizante", tier:"support", cost: 10, requires:["mor_6_b7"],
        description:"Ao trocar de lugar com servo engajado, seu próximo ataque contra o inimigo rola com Vantagem.", dx: -85, dy: -55, branchId: "tecelao_espaco" },
      { id:"mor_6_s14", label:"Colapso do Fio", tier:"support", cost: 10, requires:["mor_6_b7"],
        description:"O vácuo da troca gera choque térmico: inimigos a até 1.5m da posição original do servo sofrem 1d8 Dano Frio.", dx: 0, dy: -95, branchId: "tecelao_espaco" },

      { id:"mor_6_b8", label:"Édito de Subjugação de Massa", tier:"base", cost: 15, requires:["mor_6_core"],
        description:"Bônus (3 Cargas). Grita ordem em cone de 10m: zumbis/espíritos neutros ou invocações de seq menor obedecem por 1min.", dx: 45, dy: 220, branchId: "tecelao_espaco" },
      { id:"mor_6_s15", label:"Ordem Autodestrutiva", tier:"support", cost: 10, requires:["mor_6_b8"],
        description:"Ordena autodestruição: invocação usurpada explode imediatamente causando 2d6 Dano Necrótico em área.", dx: -85, dy: -55, branchId: "tecelao_espaco" }
    ]
  },
  // ── SEQ 5: O PORTEIRO ──────────────────────────────────────────────────────────────
  {
    id: "mor_5", seqNum: 5,
    label: "O Porteiro",
    focus: "A Boca do Abismo · O Carcereiro do Estige · O Selador do Véu",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"mor_5_core", label:"O Cárcere Encarnado", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos (Semideus Menor). Eu decido quem entra na escuridão, e o que sai dela.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Boca do Abismo
      { id:"mor_5_b1", label:"A Porta do Submundo", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Padrão (4 PE + 2 Cargas). Fenda a até 10m dura 2 turnos. Alvo principal: Vigor/Força DT 4 ou puxado, Imobilizado e sofre 2d10 Necrótico e Corrosão. Área 5m vira Terreno Difícil extremo.", dx: -220, dy: -150, branchId: "boca" },
      { id:"mor_5_s1", label:"Ventilação Macabra", tier:"support", cost: 20, requires:["mor_5_b1"],
        description:"Bônus: Dissipa imediatamente gases venenosos, fumaça e névoas ilusórias em área.", dx: -85, dy: -55, branchId: "boca" },
      { id:"mor_5_s2", label:"Execução no Estige", tier:"support", cost: 20, requires:["mor_5_b1"],
        description:"Adicional: 2 Cargas. Se alvo for a 0 PV preso na Porta, é arrastado pro submundo; ressurreição falha.", dx: 0, dy: -95, branchId: "boca" },

      { id:"mor_5_b2", label:"O Estigma de Caronte", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Padrão (3 PE). Toque (Int+Briga/Ocultismo): Vigor DT 3 ou sofre exaustão (-2 dados em ataques físicos) e perde 1d4 PE. Você cura esses PE/PV ou ganha 1 Carga.", dx: -130, dy: -230, branchId: "boca" },
      { id:"mor_5_s3", label:"Lançamento de Tentáculos", tier:"support", cost: 20, requires:["mor_5_b2"],
        description:"Dispara chicotes espectrais a até 6m para agarrar, puxar inimigo para adjacente e Imobilizar.", dx: -85, dy: -55, branchId: "boca" },

      { id:"mor_5_b3", label:"A Maré de Mãos", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Padrão (3 PE + 1 Carga). Cone 10m vira lodo: inimigos têm mov reduzido a 1m e sofrem 1d6 Contusão e Corrosão/turno.", dx: -10, dy: -225, branchId: "boca" },
      { id:"mor_5_s4", label:"Fome Alastradora", tier:"support", cost: 20, requires:["mor_5_b3"],
        description:"Adicional: 1 Carga. A área se expande passivamente 1m em todas direções no início de cada turno.", dx: -85, dy: -55, branchId: "boca" },
      { id:"mor_5_s5", label:"Solo Profano", tier:"support", cost: 20, requires:["mor_5_b3"],
        description:"Inimigos Caídos na maré sofrem Desvantagem em testes de Vontade ou Vigor.", dx: 0, dy: -95, branchId: "boca" },

      { id:"mor_5_b4", label:"Vácuo Purificador", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Bônus (2 PE). Abre fenda e anula magias de ar (gases, névoa, insetos) em raio de 15m.", dx: 120, dy: -210, branchId: "boca" },
      { id:"mor_5_s6", label:"Reciclagem Tóxica", tier:"support", cost: 20, requires:["mor_5_b4"],
        description:"Ao sugar fumaça/magia corrosiva inimiga, ganha 1d4+1 PE temporários para próxima conjuração.", dx: -85, dy: -55, branchId: "boca" },
      { id:"mor_5_s7", label:"Engolir Projeteis", tier:"support", cost: 20, requires:["mor_5_b4"],
        description:"Adicional: 1 Carga. Até seu próximo turno, ataques à distância que cruzarem o vácuo têm 50% chance de sumir.", dx: 0, dy: -95, branchId: "boca" },

      // Ramo 2: O Carcereiro do Estige
      { id:"mor_5_b5", label:"O Canto do Emissário", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Padrão (3 PE + 1 Carga). Alvo (15m) Vontade DT 4 ou ganha Drenagem Vital (perde 1d8 PV/turno, mov. metade, sem Reações). Ignora escudos e barreiras.", dx: 220, dy: -145, branchId: "carcereiro" },
      { id:"mor_5_s8", label:"Frio Paralisante", tier:"support", cost: 20, requires:["mor_5_b5"],
        description:"Se falhar no teste de Vontade por margem de 2 ou mais, fica com a Condição Paralisado por 1 rodada.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"mor_5_s9", label:"O Lamento Silencioso", tier:"support", cost: 20, requires:["mor_5_b5"],
        description:"Adicional: 1 Carga. Som ouvido apenas pela vítima, permitindo assassinatos em silêncio absoluto.", dx: 0, dy: -95, branchId: "carcereiro" },

      { id:"mor_5_b6", label:"O Hospedeiro Perfeito", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Reação Mágica (2 PE). Ao ver magia espiritual/possessão/mental a até 10m, você a atrai e anula. Risco: sofrer 1d6 Dano Psíquico se for Semideus+.", dx: 230, dy: 20, branchId: "carcereiro" },
      { id:"mor_5_s10", label:"Fornalha de Almas", tier:"support", cost: 20, requires:["mor_5_b6"],
        description:"Ao anular com sucesso, converte o feitiço em 2 Cargas Necróticas e 1d4 PE instantaneamente.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"mor_5_s11", label:"Mutação do Rebanho", tier:"support", cost: 20, requires:["mor_5_b6"],
        description:"O próximo servo invocado nasce imbuído com a essência da magia absorvida (ex: dano de elemento extra).", dx: 0, dy: -95, branchId: "carcereiro" },

      { id:"mor_5_b7", label:"Projeção do Cárcere", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Completa (5 PE + 2 Cargas). Projeta seu Submundo em raio de 10m por 3 turnos. Servos atacam das sombras sem invocação. Inimigos sofrem 1d6 Necrótico/turno.", dx: 170, dy: 145, branchId: "carcereiro" },
      { id:"mor_5_s12", label:"A Inversão da Vida", tier:"support", cost: 20, requires:["mor_5_b7"],
        description:"Toda magia de cura inimiga conjurada na área é invertida, causando Dano Sagrado ao alvo.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"mor_5_s13", label:"Gravidade do Estige", tier:"support", cost: 20, requires:["mor_5_b7"],
        description:"Inimigos tentando sair da área devem testar Força DT 3 ou são derrubados (Caído) e puxados 2m.", dx: 0, dy: -95, branchId: "carcereiro" },

      { id:"mor_5_b8", label:"Digestão Macabra", tier:"base", cost: 30, requires:["mor_5_core"],
        description:"Bônus (1 Carga). Engole cadáver a até 5m para o submundo interno. Cura um debuff seu e impede reanimação inimiga.", dx: 45, dy: 220, branchId: "carcereiro" },
      { id:"mor_5_s14", label:"Extração de Memória Fria", tier:"support", cost: 20, requires:["mor_5_b8"],
        description:"O Mestre revela a última imagem vista pelo morto ou o rosto de quem lhe deu as ordens.", dx: -85, dy: -55, branchId: "carcereiro" },
      { id:"mor_5_s15", label:"Estilhaços de Osso Ejetados", tier:"support", cost: 20, requires:["mor_5_b8"],
        description:"Ejeta fragmentos de osso como escopeta: inimigo a até 5m sofre 2d8 Dano Perfurante.", dx: 0, dy: -95, branchId: "carcereiro" }
    ]
  },
  // ── SEQ 4: O IMORTAL ───────────────────────────────────────────────────────────────
  {
    id: "mor_4", seqNum: 4,
    label: "O Imortal",
    focus: "A Linguagem do Fim · O Soberano da Fronteira · O Caminhante do Véu",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"mor_4_core", label:"O Chassi Divino", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos (Semideus). A mortalidade é uma piada de mau gosto contada pelo cosmos. Eu parei de rir há muito tempo.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Linguagem do Fim
      { id:"mor_4_b1", label:"Sopro do Fenecimento", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Padrão (3 PE). Sopra brisa fria em cone de 10m. Detona barreiras/armas/itens mundanos. Inimigos: Vigor DT 4 ou 2d10 Necrótico e Envelhecido 1 (-1 dado nos testes físicos).", dx: -220, dy: -150, branchId: "linguagem" },
      { id:"mor_4_s1", label:"Frio Esmagador", tier:"support", cost: 20, requires:["mor_4_b1"],
        description:"Adicional: 2 Cargas. Inimigos que falharem no teste ficam com Deslocamento 0 (congelados) no próximo turno.", dx: -85, dy: -55, branchId: "linguagem" },
      { id:"mor_4_s2", label:"Decadência Persistente", tier:"support", cost: 20, requires:["mor_4_b1"],
        description:"Inimigos atingidos sofrem 1d6 Dano Necrótico no início dos próximos 3 turnos (até purificados).", dx: 0, dy: -95, branchId: "linguagem" },

      { id:"mor_4_b2", label:"Édito de Subserviência", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Padrão (4 PE + 2 Cargas). Alvo (15m). Inteligência+Ocultismo vs Vontade: se vencer, domina mente do alvo por 1 turno.", dx: -130, dy: -230, branchId: "linguagem" },
      { id:"mor_4_s3", label:"Obediência Cega", tier:"support", cost: 20, requires:["mor_4_b2"],
        description:"Adicional: 1 Carga. Alvo não ganha teste no final do turno se não for ordenado ato diretamente autodestrutivo.", dx: -85, dy: -55, branchId: "linguagem" },
      { id:"mor_4_s4", label:"Drenagem de Comando", tier:"support", cost: 20, requires:["mor_4_b2"],
        description:"Ao terminar a escravização, a mente do alvo sofre 2d8 Dano Psíquico e fica Atordoada no próximo turno.", dx: 0, dy: -95, branchId: "linguagem" },

      { id:"mor_4_b3", label:"Palavra da Decomposição", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Bônus (3 PE). Alvo ferido (20m): Vigor DT 4 ou ferimento necrosa. Sofre Sangramento Severo (1d10 PV/turno); cura sofre +2 DT.", dx: -10, dy: -225, branchId: "linguagem" },
      { id:"mor_4_s5", label:"Fome Alastradora", tier:"support", cost: 20, requires:["mor_4_b3"],
        description:"Se curarem a ferida com magia inimiga, a cura é infectada: curandeiro sofre metade da cura como Dano Corrupção.", dx: -85, dy: -55, branchId: "linguagem" },
      { id:"mor_4_s6", label:"Gangrena Instantânea", tier:"support", cost: 20, requires:["mor_4_b3"],
        description:"Adicional: 2 Cargas. Se falhar, ganha Condição Doente (perde Reação e Ação Bônus por 2 turnos).", dx: 0, dy: -95, branchId: "linguagem" },

      { id:"mor_4_b4", label:"Veredito de Reanimação", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Reação (4 PE + 3 Cargas). Quando alvo morre a até 15m, levanta-o como Zumbi Fresco (metade dos PVs, ataques intactos) sob seu controle.", dx: 120, dy: -210, branchId: "linguagem" },
      { id:"mor_4_s7", label:"Bomba de Miúdos", tier:"support", cost: 20, requires:["mor_4_b4"],
        description:"Livre: Comanda o zumbi a correr e explodir. Causa 3d8 Dano Corrosão e Necrótico em raio de 3m.", dx: -85, dy: -55, branchId: "linguagem" },
      { id:"mor_4_s8", label:"Marionete Perfeita", tier:"support", cost: 20, requires:["mor_4_b4"],
        description:"Se o alvo morto tinha Caminho físico (Guerreiro/Caçador/Marinheiro), mantém uma passiva ou ataque básico dele.", dx: 0, dy: -95, branchId: "linguagem" },

      // Ramo 2: O Soberano da Fronteira
      { id:"mor_4_b5", label:"O Campo de Batalha do Submundo", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Completa (6 PE + 4 Cargas). Submundo sobrepõe em raio de 30m por 3 turnos. Inimigos: Vontade DT 4 no turno ou sofrem 1d6 Dano Psíquico. A cada turno surgem 1d4 Wraiths.", dx: 220, dy: -145, branchId: "soberano" },
      { id:"mor_4_s9", label:"Favor do Submundo", tier:"support", cost: 20, requires:["mor_4_b5"],
        description:"Adicional: 2 Cargas. Em vez de wraiths aleatórios, invoca Cavaleiro Sem Cabeça/Besta de Osso focada em um alvo.", dx: -85, dy: -55, branchId: "soberano" },
      { id:"mor_4_s10", label:"Gravidade do Estige", tier:"support", cost: 20, requires:["mor_4_b5"],
        description:"Bloqueia fuga: tentativas de usar teleporte, voo ou velocidade extrema para sair da área de 30m falham.", dx: 0, dy: -95, branchId: "soberano" },

      { id:"mor_4_b6", label:"Viagem do Mundo Espiritual", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Padrão/Ritual (4 PE). Entra no Mundo Espiritual e viaja centenas de km com Inteligência aliados em minutos. Teste Inteligência+Ocultismo.", dx: 230, dy: 20, branchId: "soberano" },
      { id:"mor_4_s11", label:"Caronte Pessoal", tier:"support", cost: 20, requires:["mor_4_b6"],
        description:"Adicional: 2 Cargas. Durante a viagem, nenhuma entidade (Seq 3-) detecta a passagem do grupo.", dx: -85, dy: -55, branchId: "soberano" },
      { id:"mor_4_s12", label:"Rastro Falso", tier:"support", cost: 20, requires:["mor_4_b6"],
        description:"Ao viajar, deixa clone ilusório por 1 turno que absorve 1 ataque inimigo antes de sumir.", dx: 0, dy: -95, branchId: "soberano" },

      { id:"mor_4_b7", label:"Selo de Opressão do Submundo", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Padrão (3 PE + 1 Carga). Suprime maldições de item Grau 2 por 1 hora, ou toca inimigo selando feitiço usado por 2 turnos.", dx: 170, dy: 145, branchId: "soberano" },
      { id:"mor_4_s13", label:"Caixa de Pandora", tier:"support", cost: 20, requires:["mor_4_b7"],
        description:"Se selou maldição, após 1h ela explode em quem segurar o item, causando Dano Agravado.", dx: -85, dy: -55, branchId: "soberano" },
      { id:"mor_4_s14", label:"Cadeados de Osso", tier:"support", cost: 20, requires:["mor_4_b7"],
        description:"Lança à distância (10m): alvo testa Força DT 4 ou fica Imobilizado e incapaz de usar Artefatos Selados.", dx: 0, dy: -95, branchId: "soberano" },

      { id:"mor_4_b8", label:"Vácuo Purificador", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Bônus (2 Cargas). Muro de Silêncio Mortal em raio de 3m por 1 turno. Cura a você/área vira zero. Magias de vida murcham.", dx: 45, dy: 220, branchId: "soberano" },
      { id:"mor_4_s15", label:"Absorção da Esperança", tier:"support", cost: 20, requires:["mor_4_b8"],
        description:"Toda vez que anula uma cura inimiga com o vácuo, ganha +2 Cargas Necróticas instantaneamente.", dx: -85, dy: -55, branchId: "soberano" },
      { id:"mor_4_s16", label:"Expansão do Vazio", tier:"support", cost: 20, requires:["mor_4_b8"],
        description:"Adicional: 2 PE. O raio do vácuo aumenta para 10 metros.", dx: 0, dy: -95, branchId: "soberano" },

      // Ramo 3: O Caminhante do Véu
      { id:"mor_4_b9", label:"Passo Incorpóreo", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Movimento (2 PE). Move-se intangível, atravessa paredes (<1m) e ignora reações/ataques de oportunidade. Parar em sólido causa 2d10 Contusão.", dx: -80, dy: 200, branchId: "caminhante_veu" },
      { id:"mor_4_s17", label:"Arrepio do Túmulo", tier:"support", cost: 20, requires:["mor_4_b9"],
        description:"Qualquer inimigo atravessado ou a até 1.5m sofre 1d6 Dano Frio e ganha a Condição Lento por 1 turno.", dx: -85, dy: -55, branchId: "caminhante_veu" },
      { id:"mor_4_s18", label:"Resgate Espectral", tier:"support", cost: 20, requires:["mor_4_b9"],
        description:"Adicional: 1 Carga. Pode levar um aliado voluntário junto com você na sua forma intangível.", dx: 0, dy: -95, branchId: "caminhante_veu" },

      { id:"mor_4_b10", label:"O Peso da Alma", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Padrão (3 PE). Alvo (15m): teste disputado Esp+Ocultismo vs Força. Se vencer, alvo ganha Caído e não pode levantar no próximo turno.", dx: -180, dy: 230, branchId: "caminhante_veu" },
      { id:"mor_4_s19", label:"Correntes Visíveis", tier:"support", cost: 20, requires:["mor_4_b10"],
        description:"Adicional: 1 Carga. Brotam correntes: alvo fica Imobilizado e tentar escapar (DT 4) causa 1d6 Dano Perfurante/turno.", dx: -85, dy: -55, branchId: "caminhante_veu" },
      { id:"mor_4_s20", label:"Drenagem Gravitacional", tier:"support", cost: 20, requires:["mor_4_b10"],
        description:"Enquanto alvo sofre Peso da Alma, você ganha Vantagem em testes para resistir a ser empurrado/derrubado.", dx: 0, dy: -95, branchId: "caminhante_veu" },

      { id:"mor_4_b11", label:"Possessão Cadavérica", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Completa (4 PE + 2 Cargas). Projeta corpo esp em cadáver (10m). Seu corpo original fica em coma (10 PV Temp). Controla cadáver com atributos físicos dele e suas magias.", dx: -270, dy: 180, branchId: "caminhante_veu" },
      { id:"mor_4_s21", label:"Detonação do Hospedeiro", tier:"support", cost: 20, requires:["mor_4_b11"],
        description:"Ao abandonar/morrer, o cadáver explode causando 3d8 Dano Necrótico e Corrosão em raio de 3m.", dx: -85, dy: -55, branchId: "caminhante_veu" },
      { id:"mor_4_s22", label:"Assédio Espectral", tier:"support", cost: 20, requires:["mor_4_b11"],
        description:"Adicional: 2 PE. Possui inimigo vivo: Esp vs Vontade. Se vencer, alvo fica Confuso e você vê pelos olhos dele por 1 turno.", dx: 0, dy: -95, branchId: "caminhante_veu" },

      { id:"mor_4_b12", label:"O Chamado das Profundezas", tier:"base", cost: 30, requires:["mor_4_core"],
        description:"Ritual 10min (6 PE + 3 Cargas). Convoca Espectro Maior/Cão Submundo (Semideus). Exige pagamento em 24h ou ele ataca o grupo.", dx: -280, dy: 50, branchId: "caminhante_veu" },
      { id:"mor_4_s23", label:"Amarra de Domínio", tier:"support", cost: 20, requires:["mor_4_b12"],
        description:"Adicional: 2 Cargas. Marca com Selo: obedece cego até fim do combate sem pagamento, some depois.", dx: -85, dy: -55, branchId: "caminhante_veu" },
      { id:"mor_4_s24", label:"Materialização Acelerada", tier:"support", cost: 20, requires:["mor_4_b12"],
        description:"Adicional: 2 PE. Conjura no combate com Ação Completa.", dx: 0, dy: -95, branchId: "caminhante_veu" }
    ]
  },

  // ── SEQ 3: O BARQUEIRO ───────────────────────────────────────────────────
  {
    id: "mor_3", seqNum: 3,
    label: "O Barqueiro",
    focus: "As Águas do Submundo · A Balança do Ceifador · O Comandante do Silêncio",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"mor3_core", label:"O Barqueiro", tier:"core", cost: 0, requires:[], description:"Chassi Divino: O Retorno Consciente (Espectro ao morrer) e a Lei do Pedágio. Nodos base 30 PA, Evoluções 20 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: As Águas do Submundo
      { id:"mor3_b1", label:"Foz da Escuridão Eterna", tier:"base", cost: 30, requires:["mor3_core"], description:"Completa (8 PE + 2 Cargas, 30m). Terreno vira Rio do Submundo: submerge Boss e subtrai 2 Sucessos de auras/escudos dele.", dx: -220, dy: -150, branchId: "aguas" },
      { id:"mor3_s1", label:"Erosão de Vitalidade", tier:"support", cost: 20, requires:["mor3_b1"], description:"Passiva. Inimigos na água sofrem 3d12 Necrótico; cada Sucesso reduz 5 PVs do valor de Vida Máxima do Boss.", dx: -85, dy: -55, branchId: "aguas" },
      { id:"mor3_s2", label:"Afogamento de Magia", tier:"support", cost: 20, requires:["mor3_b1"], description:"Passiva. Qualquer magia conjurada por inimigo dentro da água custa o DOBRO de PE.", dx: 0, dy: -95, branchId: "aguas" },
      { id:"mor3_b2", label:"Travessia do Barqueiro", tier:"base", cost: 30, requires:["mor3_core"], description:"Movimento (6 PE, 30m). Balsa espiritual transporta grupo ignorando barreiras mágicas, fogo ou prisões.", dx: -130, dy: -230, branchId: "aguas" },
      { id:"mor3_s3", label:"Pagamento da Moeda", tier:"support", cost: 20, requires:["mor3_b2"], description:"Modificador (+1 Corrupção no aliado). Limpa todas as condições e cura 100% PV do aliado no desembarque.", dx: -85, dy: -55, branchId: "aguas" },
      { id:"mor3_s4", label:"Passageiro Clandestino", tier:"support", cost: 20, requires:["mor3_b2"], description:"Modificador. Suga lacaio de elite e o cospe isolado na retaguarda da Party para abate.", dx: 0, dy: -95, branchId: "aguas" },
      { id: "mor3_b3", label:"Toque do Rio Eterno", tier:"base", cost: 30, requires:["mor3_core"], description:"Reação (8 PE + 3 Cargas). Mergulha no Rio Eterno ao sofrer Ultimate: Intangibilidade e Imunidade 100% a Dano por 1 rd.", dx: -10, dy: -225, branchId: "aguas" },
      { id:"mor3_s5", label:"Respingos da Eternidade", tier:"support", cost: 20, requires:["mor3_b3"], description:"Modificador. Ao emergir, espirra água no agressor: aplica Envelhecido 3 (-3 Dados físicos/mágicos).", dx: -85, dy: -55, branchId: "aguas" },
      { id:"mor3_s6", label:"Vácuo Sombrio", tier: "support", cost: 20, requires:["mor3_b3"], description:"Modificador. Ressurge no Ponto Cego das costas do Boss com +3 Sucessos Automáticos no ataque.", dx: 0, dy: -95, branchId: "aguas" },
      { id:"mor3_b4", label:"Lavar a História", tier:"base", cost: 30, requires:["mor3_core"], description:"Principal (6 PE + 1 Carga). Dispel absoluto: envelhece o prazo de feitiço contínuo do Boss, fazendo-o expirar no ato.", dx: 120, dy: -210, branchId: "aguas" },
      { id:"mor3_s7", label:"Batismo Fúnebre", tier:"support", cost: 20, requires:["mor3_b4"], description:"Modificador. Lavar aliado expurga todos os [C], mas cria poça tóxica no chão (2d10 Necrótico).", dx: -85, dy: -55, branchId: "aguas" },
      { id:"mor3_s8", label:"Amnésia do Estige", tier:"support", cost: 20, requires:["mor3_b4"], description:"Modificador (+2 PE). Bloqueia a habilidade destruída na mente do Boss por 1d4 rodadas.", dx: 0, dy: -95, branchId: "aguas" },

      // Ramo 2: A Balança do Ceifador
      { id:"mor3_b5", label:"Olhar da Mortalidade", tier:"base", cost: 30, requires:["mor3_core"], description:"Principal Cone 20m (10 PE + 3 Cargas). Insta-kill em lacaios de Seq 4 ou menor. Em Bosses: 6d12 Dano Entrópico Verdadeiro.", dx: 220, dy: -145, branchId: "balanca" },
      { id:"mor3_s9", label:"Fim Inevitável", tier:"support", cost: 20, requires:["mor3_b5"], description: "Passiva. Boss que desviar dos olhos perde 2d8 PVs Máximos no início de cada um dos seus turnos.", dx: -85, dy: -55, branchId: "balanca" },
      { id:"mor3_s10", label:"Armadilha Psíquica", tier:"support", cost: 20, requires:["mor3_b5"], description: "Retaliação. Se o Boss tentar ler sua mente ou telepatia, engole 6d12 Dano Entrópico Verdadeiro direto.", dx: 0, dy: -95, branchId: "balanca" },
      { id:"mor3_b6", label:"A Mão Esquerda", tier:"base", cost: 30, requires:["mor3_core"], description:"Modificador Ataque (4 PE + 1 Carga). Ferida vira Singularidade de Morte: anula regeneração e curas do Boss.", dx: 230, dy: 20, branchId: "balanca" },
      { id:"mor3_s11", label:"Necrose Contagiosa", tier:"support", cost: 20, requires:["mor3_b6"], description:"Passiva. Se curandeiro do Boss tentar curá-lo, o curandeiro sofre 3d10 Dano de Corrupção.", dx: -85, dy: -55, branchId: "balanca" },
      { id:"mor3_s12", label:"Quebra de Fases", tier:"support", cost: 20, requires:["mor3_b6"], description:"Modificador. Se matar o Boss com este golpe, impede o Mestre de engatilhar a Segunda Fase dele.", dx: 0, dy: -95, branchId: "balanca" },
      { id:"mor3_b7", label:"A Mão Direita", tier:"base", cost: 30, requires:["mor3_core"], description:"Padrão Toque (8 PE + 3 Cargas). Reergue aliado a 0 PV com 100% de HP (obedece Lei do Pedágio).", dx: 170, dy: 145, branchId: "balanca" },
      { id:"mor3_s13", label:"Ressurreição Falsa", tier:"support", cost: 20, requires:["mor3_b7"], description:"Modificador (+2 PE). Reanima Sub-Boss morto pelo grupo como seu Lacaio Absoluto por 1 hora.", dx: -85, dy: -55, branchId: "balanca" },
      { id:"mor3_s14", label:"Regressão de Feridas", tier:"support", cost: 20, requires:["mor3_b7"], description:"Modificador. Rebobina a biologia do aliado 3 rodadas para o passado, removendo venenos e amputações.", dx: 0, dy: -95, branchId: "balanca" },
      { id:"mor3_b8", label:"Acelerador de Entropia", tier:"base", cost: 30, requires:["mor3_core"], description:"Principal (6 PE + 1 Carga). Envelhece golems e invocações do Boss: reduz Força, Destreza e Dano em 50%.", dx: 45, dy: 220, branchId: "balanca" },
      { id:"mor3_s15", label:"Ferrugem de Artefatos", tier:"support", cost: 20, requires:["mor3_b8"], description:"Modificador (+2 PE). Envelhece e desliga Artefato Selado do Boss por todo o combate.", dx: -85, dy: -55, branchId: "balanca" },
      { id:"mor3_s16", label:"Debuff Acumulativo", tier:"support", cost: 20, requires:["mor3_b8"], description:"Passiva. Inimigo sob entropia perde -1 Sucesso Fixo por rodada em todas as rolagens.", dx: 0, dy: -95, branchId: "balanca" },

      // Ramo 3: O Comandante do Silêncio
      { id:"mor3_b9", label:"Recrutamento de Elite", tier:"base", cost: 30, requires:["mor3_core"], description:"Bônus (4 PE + 2 Cargas). Ergue cadáver de Sub-Boss com 50% HP e 1 Habilidade Especial original.", dx: -80, dy: 200, branchId: "comandante" },
      { id:"mor3_s17", label:"Vínculo de Sangue", tier:"support", cost: 20, requires:["mor3_b9"], description:"Reação. Servidor de elite absorve 100% de dano de magia letal direcionada a você e explode.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor3_s18", label:"Absorção de Pólvora", tier:"support", cost: 20, requires:["mor3_b9"], description:"Modificador. Explode servidor ao descartar: 4d10 Profano em 5m e gera +2 Cargas Necróticas.", dx: 0, dy: -95, branchId: "comandante" },
      { id:"mor3_b10", label:"Édito de Supressão", tier:"base", cost: 30, requires:["mor3_core"], description:"Reação (6 PE + 1 Carga). Usurpa invocação de Seq 4 ou menor do Boss: passa o controle do lacaio para você.", dx: -180, dy: 230, branchId: "comandante" },
      { id:"mor3_s19", label:"Dissolução Implacável", tier:"support", cost: 20, requires:["mor3_b10"], description:"Modificador. Se a invocação for nuvem/enxame, vaporiza-a no ar e concede 1 Carga Necrótica.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor3_s20", label:"A Tração Focada", tier:"support", cost: 20, requires:["mor3_b10"], description:"Passiva. Entidades roubadas ganham +2 Sucessos de Potência ao atacar seu ex-mestre.", dx: 0, dy: -95, branchId: "comandante" },
      { id:"mor3_b11", label:"Âncora do Caronte", tier:"base", cost: 30, requires:["mor3_core"], description:"Principal (8 PE, 20m). Âncora na alma do Boss: tentar mover >5m traciona a alma (5d12 Dano e Caído).", dx: -270, dy: 180, branchId: "comandante" },
      { id:"mor3_s21", label:"Fardo do Peso", tier:"support", cost: 20, requires:["mor3_b11"], description:"Passiva. Boss ancorado sofre Desvantagem Absoluta em todos os ataques Corpo-a-Corpo.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor3_s22", label:"Pedágio da Ruptura", tier:"support", cost: 20, requires:["mor3_b11"], description:"Modificador. Romper a âncora com magia/artefato injeta 3 [C] inevitáveis na ficha do Boss.", dx: 0, dy: -95, branchId: "comandante" },
      { id:"mor3_b12", label:"Manto da Apatia Divina", tier:"base", cost: 30, requires:["mor3_core"], description:"Bônus (4 PE + 2 Cargas, 30m). Desativa auras de fúria, fênix e motivação da facção inimiga.", dx: -280, dy: 50, branchId: "comandante" },
      { id:"mor3_s23", label:"Silêncio das Curas", tier:"support", cost: 20, requires:["mor3_b12"], description:"Passiva. Magias de cura inimigas na área sofrem corte de 50% na eficácia de Sucessos.", dx: -85, dy: -55, branchId: "comandante" },
      { id:"mor3_s24", label:"Lâmina Sem Emoção", tier:"support", cost: 20, requires:["mor3_b12"], description:"Passiva. Sua Party ignora e resiste automaticamente a terror, charme e intimidação inimiga.", dx: 0, dy: -95, branchId: "comandante" }
    ]
  },

  // ── SEQ 2: O CÔNSUL DA MORTE ─────────────────────────────────────────────
  {
    id: "mor_2", seqNum: 2,
    label: "O Cônsul da Morte",
    focus: "A Morte Conceitual · O Alquimista do Estige · O Soberano da Nação Pálida",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"mor2_core", label:"O Cônsul da Morte", tier:"core", cost: 0, requires:[], description:"Chassi Divino: Retorno Consciente Espectral e Burocracia do Submundo. Nodos base 40 PA, Evoluções 25 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Morte Conceitual e Absoluta
      { id:"mor2_b1", label:"A Morte Absoluta", tier:"base", cost: 40, requires:["mor2_core"], description:"Reação (6 PE + 2 Cargas). Mata a substituição por cópia/clone: transmite 100% do Dano ao corpo verdadeiro do Boss.", dx: -220, dy: -150, branchId: "conceitual" },
      { id:"mor2_s1", label:"Necrose do Vínculo", tier:"support", cost: 25, requires:["mor2_b1"], description:"Modificador. O feitiço transmitido causa +15 + 3d12 Dano Necrótico adicional ao Boss original.", dx: -85, dy: -55, branchId: "conceitual" },
      { id:"mor2_s2", label:"Veto da Segunda Fase", tier:"support", cost: 25, requires:["mor2_b1"], description:"Modificador. Impede o Mestre de reviver o Boss ou ativar a Segunda Barra de Vida dele.", dx: 0, dy: -95, branchId: "conceitual" },
      { id:"mor2_b2", label:"Decretar o Fim", tier:"base", cost: 40, requires:["mor2_core"], description:"Reação (8 PE + 3 Cargas). Aplica status de 'Falecido' a feitiços de área/contínuos: deleta a magia do tabuleiro.", dx: -130, dy: -230, branchId: "conceitual" },
      { id:"mor2_s3", label:"Assassinar Furtividade", tier:"support", cost: 25, requires:["mor2_b2"], description:"Livre (+2 PE). Decreta a morte da furtividade: expõe invisíveis e ignora a Armadura/RD deles.", dx: -85, dy: -55, branchId: "conceitual" },
      { id:"mor2_s4", label:"Fantasma da Ação", tier:"support", cost: 25, requires:["mor2_b2"], description:"Passiva. Recicla o feitiço deletado: concede 2 Cargas Necróticas e restaura 4 PE.", dx: 0, dy: -95, branchId: "conceitual" },
      { id:"mor2_b3", label:"Chama Branco-Pálida", tier:"base", cost: 40, requires:["mor2_core"], description:"Principal Cone 20m (10 PE). Fogo da Serpente Emplumada: 20 + 6d10 Entrópico e cada Sucesso drena 1 RD do Boss.", dx: -10, dy: -225, branchId: "conceitual" },
      { id:"mor2_s5", label:"Morte Espaço-Tempo", tier:"support", cost: 25, requires:["mor2_b3"], description:"Modificador. Proíbe inimigos atingidos de usar teleporte, blinks ou aceleração de tempo por 2 rds.", dx: -85, dy: -55, branchId: "conceitual" },
      { id:"mor2_s6", label:"Expansão Tumular", tier:"support", cost: 25, requires:["mor2_b3"], description:"Modificador (+2 Cargas). Viras névoa rasteira em 30m que causa 15 Dano Necrótico contínuo.", dx: 0, dy: -95, branchId: "conceitual" },
      { id:"mor2_b4", label:"Supressão Monárquica", tier:"base", cost: 40, requires:["mor2_core"], description:"Passiva Suprema (0 PE). Mortos-vivos e invocações de Seq 4- que tentarem te atacar falham e desmancham.", dx: 120, dy: -210, branchId: "conceitual" },
      { id:"mor2_s7", label:"Escravização Abismo", tier:"support", cost: 25, requires:["mor2_b4"], description:"Bônus (+4 PE). Assume o controle total da ficha das invocações de mortos-vivos do Boss.", dx: -85, dy: -55, branchId: "conceitual" },
      { id:"mor2_s8", label:"Repulsão aos Vivos", tier:"support", cost: 25, requires:["mor2_b4"], description:"Passiva. Inimigos vivos sofrem +2 na DT para acertar ataques corporais contra você.", dx: 0, dy: -95, branchId: "conceitual" },

      // Ramo 2: O Alquimista do Estige
      { id:"mor2_b5", label:"O Coma Samaritano", tier:"base", cost: 40, requires:["mor2_core"], description:"Principal (8 PE + 3 Cargas). Esfera de água do Estige: Vontade DT 5 ou Coma Místico Imediato.", dx: 220, dy: -145, branchId: "alquimista" },
      { id:"mor2_s9", label:"Infecção Onírica", tier:"support", cost: 25, requires:["mor2_b5"], description:"Passiva (+2 PE/rd). Boss em coma sofre 20 + 4d10 Psíquico Agravado por turno sem acordar.", dx: -85, dy: -55, branchId: "alquimista" },
      { id:"mor2_s10", label:"Gota Persistente", tier:"support", cost: 25, requires:["mor2_b5"], description:"Modificador. Se resistir ao coma, sofre Lento Supremo (age por último e perde movimento por 2 rds).", dx: 0, dy: -95, branchId: "alquimista" },
      { id:"mor2_b6", label:"O Reparo Anímico", tier:"base", cost: 40, requires:["mor2_core"], description:"Bônus (4 PE + 1 Carga). Cimento de sanidade: zera todos os [C] do aliado e purga pânico/confusão.", dx: 230, dy: 20, branchId: "alquimista" },
      { id:"mor2_s11", label:"Paz de Cristal", tier:"support", cost: 25, requires:["mor2_b6"], description:"Modificador (+2 PE). Aliado ganha Imunidade Total a novos [C] ou dano mental por 1 rodada.", dx: -85, dy: -55, branchId: "alquimista" },
      { id:"mor2_s12", label:"Reflexo da Loucura", tier:"support", cost: 25, requires:["mor2_b6"], description:"Reação. Expurgo dispara dardo psíquico no Mestre: 1d12 de Dano Psíquico por cada [C] limpo.", dx: 0, dy: -95, branchId: "alquimista" },
      { id:"mor2_b7", label:"Sonho Lúcido Burocrático", tier:"base", cost: 40, requires:["mor2_core"], description:"Ritual 3 rds (12 PE + 4 Cargas). Arraste geral p/ Dimensão Onírica: RD e Força do Boss viram 0.", dx: 170, dy: 145, branchId: "alquimista" },
      { id:"mor2_s13", label:"Ditador dos Sonhos", tier:"support", cost: 25, requires:["mor2_b7"], description:"Passiva. Sua Party ganha +2 Sucessos Automáticos em todas as rolagens na dimensão onírica.", dx: -85, dy: -55, branchId: "alquimista" },
      { id:"mor2_s14", label:"Prisão Inconsciente", tier:"support", cost: 25, requires:["mor2_b7"], description:"Livre (+3 PE). Ao acordar o grupo, mente do Boss fica presa no coma por +1 rodada.", dx: 0, dy: -95, branchId: "alquimista" },
      { id:"mor2_b8", label:"Extração Samaritana", tier:"base", cost: 40, requires:["mor2_core"], description:"Exploração (5 PE). Banha armas do grupo: trava regeneração de HP e ganho de PE do Boss por 3 rds.", dx: 45, dy: 220, branchId: "alquimista" },
      { id:"mor2_s15", label:"Granadas do Lete", tier:"support", cost: 25, requires:["mor2_b8"], description:"Bônus (Arremesso 10m). Gás de 5m proíbe inimigos de ativar Artefatos que cobrem sangue/sanidade.", dx: -85, dy: -55, branchId: "alquimista" },
      { id:"mor2_s16", label:"Reversão Absoluta", tier:"support", cost: 25, requires:["mor2_b8"], description:"Reação (+4 PE). Derrama água oposta: cancela feitiços atmosféricos de veneno ou controle mental no mapa.", dx: 0, dy: -95, branchId: "alquimista" },

      // Ramo 3: O Soberano da Nação Pálida
      { id:"mor2_b9", label:"Nação dos Mortos", tier:"base", cost: 40, requires:["mor2_core"], description:"Domínio 1km (12 PE + 4 Cargas). Lacaios fracos morrem e viram servos; Boss perde 4d10 HP por turno.", dx: -80, dy: 200, branchId: "nação" },
      { id:"mor2_s17", label:"Fim do Metabolismo", tier:"support", cost: 25, requires:["mor2_b9"], description:"Passiva. Anula 100% da eficácia de poções de cura e regeneração racial do Boss na área.", dx: -85, dy: -55, branchId: "nação" },
      { id:"mor2_s18", label:"Recrutamento Automático", tier:"support", cost: 25, requires:["mor2_b9"], description:"Passiva. Capanga ou Boss morto no domínio reergue-se instantaneamente como seu servo de elite.", dx: 0, dy: -95, branchId: "nação" },
      { id:"mor2_b10", label:"Édito do Soberano", tier:"base", cost: 40, requires:["mor2_core"], description:"Reação (6 PE). Usurpa invocações mortas-vivas de Seq 2 do Mestre sem rolagens, tomando o controle.", dx: -180, dy: 230, branchId: "nação" },
      { id:"mor2_s19", label:"Interrogatório Escravidão", tier:"support", cost: 25, requires:["mor2_b10"], description:"Livre. Extrai log de dados do espectro: obriga o Narrador a confessar táticas e segredos do Boss.", dx: -85, dy: -55, branchId: "nação" },
      { id:"mor2_s20", label:"Execução por Traição", tier:"support", cost: 25, requires:["mor2_b10"], description:"Modificador (+1 Carga). Explode a invocação roubada no peito do criador: 5d12 Necrótico.", dx: 0, dy: -95, branchId: "nação" },
      { id: "mor2_b11", label: "Submundo Interno", tier: "base", cost: 40, requires: ["mor2_core"], description: "Bônus (4 PE + 1 Carga). Rasga o tórax: engole magias hostis (Yin) e vomita seu exército de almas (Yang).", dx: -270, dy: 180, branchId: "nação" },
      { id:"mor2_s21", label:"Estômago Cósmico", tier:"support", cost: 25, requires:["mor2_b11"], description:"Modificador. Engolir magias do Mestre evapora a letalidade e te recarrega com 3 Cargas Necróticas.", dx: -85, dy: -55, branchId: "nação" },
      { id:"mor2_s22", label:"O Rio Vaza", tier:"support", cost: 25, requires:["mor2_b11"], description:"Modificador (+2 PE). Lodo do Estige transborda a 10m: aplica Lento e Silenciado aos inimigos.", dx: 0, dy: -95, branchId: "nação" },
      { id:"mor2_b12", label:"Julgamento dos Mortos", tier:"base", cost: 40, requires:["mor2_core"], description:"Passiva Absoluta (0 PE). Ataques contra necromantes, liches e vampiros ignoram 100% de RD/Armadura.", dx: -280, dy: 50, branchId: "nação" },
      { id:"mor2_s23", label:"Exorcismo Direto", tier:"support", cost: 25, requires:["mor2_b12"], description:"Passiva. Golpear o alvo julgado estilhaça escudos divinos e miragens ativas dele no ar.", dx: -85, dy: -55, branchId: "nação" },
      { id:"mor2_s24", label:"Veredito de Pó", tier:"support", cost: 25, requires:["mor2_b12"], description:"Modificador. Matar o alvo julgado deleta filactérias e clones de última hora: morte definitiva.", dx: 0, dy: -95, branchId: "nação" }
    ]
  },

  // ── SEQ 1: O IMPERADOR PÁLIDO ────────────────────────────────────────────
  {
    id: "mor_1", seqNum: 1,
    label: "O Imperador Pálido",
    focus: "A Entropia das Cores · O Soberano Mecanicista · O Mentor do Mundo Astral",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"mor1_core", label:"O Imperador Pálido", tier:"core", cost: 0, requires:[], description:"Chassi Supremo: A Serpente Pálida e a Entropia das Cores. Nodos base 50 PA, Evoluções 30 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Entropia das Cores
      { id:"mor1_b1", label:"Domínio Incolor", tier:"base", cost: 50, requires:["mor1_core"], description:"Completa Aura 100m (10 PE + 2 Cargas). Desbota cores: Dano de magias elementais do Mestre cai para ZERO.", dx: -220, dy: -150, branchId: "entropia" },
      { id:"mor1_s1", label:"Supressão Subluna", tier:"support", cost: 30, requires:["mor1_b1"], description:"Passiva. Ilusões e Domínios Astrais sobrepostos pelo Mestre colapsam na sua presença.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor1_s2", label:"A Fome Cinzenta", tier:"support", cost: 30, requires:["mor1_b1"], description:"Passiva. Cada feitiço anulado pelo mundo pálido gera +2 Cargas Necróticas na sua reserva.", dx: 0, dy: -95, branchId: "entropia" },
      { id:"mor1_b2", label:"O Fóssil de Penas", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal (8 PE). Envelhece milênios na arma do Boss: dissolve em penas e óleo, deletando o item da ficha.", dx: -130, dy: -230, branchId: "entropia" },
      { id:"mor1_s3", label:"Desgaste Conceitos", tier:"support", cost: 30, requires:["mor1_b2"], description:"Modificador. Transmuta Auras Divinas e Imunidades do Boss em penas, suprimindo as proteções.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor1_s4", label:"O Óleo Cáustico", tier:"support", cost: 30, requires:["mor1_b2"], description:"Passiva. Pisar no óleo restante da arma causa 5d12 Dano Corrosivo Mítico direto no Boss.", dx: 0, dy: -95, branchId: "entropia" },
      { id:"mor1_b3", label:"Negação do Fim", tier:"base", cost: 50, requires:["mor1_core"], description:"Reação Passiva (6 PE + 1 Carga). Refaz feitiço destruído do Mestre como Aura Etérea e devolve em 4d10 Dano.", dx: -10, dy: -225, branchId: "entropia" },
      { id:"mor1_s5", label:"Fantasmas de Escudos", tier:"support", cost: 30, requires:["mor1_b3"], description:"Modificador. Se a magia destruída era escudo, concede +5 Armadura Mística para a Party.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor1_s6", label:"O Peso do Etéreo", tier:"support", cost: 30, requires:["mor1_b3"], description:"Modificador. Espectro assombra o Boss original, impondo Desvantagem Absoluta nos ataques.", dx: 0, dy: -95, branchId: "entropia" },
      { id:"mor1_b4", label:"Selo de Quetzalcóatl", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal (10 PE + 4 Cargas). Selo funde na alma do Boss: 6d12 Entrópico/rd e paralisa se HP < 50%.", dx: 120, dy: -210, branchId: "entropia" },
      { id:"mor1_s7", label:"Rastro do Eclipse", tier:"support", cost: 30, requires:["mor1_b4"], description:"Passiva. Rastro do selo envelhece obstáculos e tropas a 5m, destruindo a guarda frontal.", dx: -85, dy: -55, branchId: "entropia" },
      { id:"mor1_s8", label:"Escuridão Crescente", tier:"support", cost: 30, requires:["mor1_b4"], description:"Modificador. Absorve a luz dos olhos do Boss: deixa-o Cego de forma inquebrável.", dx: 0, dy: -95, branchId: "entropia" },

      // Ramo 2: O Soberano Mecanicista
      { id:"mor1_b5", label:"Aristocracia do Vazio", tier:"base", cost: 50, requires:["mor1_core"], description:"Passiva Absoluta 30m (0 PE). Vontade do Boss sofre Desvantagem Extrema; lacaios viram servos em 2 rds.", dx: 220, dy: -145, branchId: "mecanicista" },
      { id:"mor1_s9", label:"Fim das Reações", tier:"support", cost: 30, requires:["mor1_b5"], description:"Passiva. Boss perde acesso a esquivas passivas, aparos e reações defensivas.", dx: -85, dy: -55, branchId: "mecanicista" },
      { id:"mor1_s10", label:"Vontade Drenada", tier:"support", cost: 30, requires:["mor1_b5"], description:"Passiva. Cada inimigo sob letargia concede +2 Cargas Necróticas no início do seu turno.", dx: 0, dy: -95, branchId: "mecanicista" },
      { id:"mor1_b6", label:"Divórcio Carnal", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal (10 PE + 4 Cargas). Ejeta a alma do Boss: você passa a controlar o Corpo Físico dele contra a alma.", dx: 230, dy: 20, branchId: "mecanicista" },
      { id:"mor1_s11", label:"Dano Vácuo Cerebral", tier:"support", cost: 30, requires:["mor1_b6"], description:"Modificador. Se a abdução falhar, estilhaça a mente causando 4d10 Sanidade e -10% HP Máximo.", dx: -85, dy: -55, branchId: "mecanicista" },
      { id:"mor1_s12", label:"Marionete de Escudo", tier:"support", cost: 30, requires:["mor1_b6"], description:"Passiva. Ataques direcionados a você são absorvidos 100% pelo corpo do Boss que você controla.", dx: 0, dy: -95, branchId: "mecanicista" },
      { id:"mor1_b7", label:"Decreto Mecânico", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal Cone (12 PE + 4 Cargas). Insta-kill em lacaios na linha; em Bosses causa 15d12 Entrópico Verdadeiro.", dx: 170, dy: 145, branchId: "mecanicista" },
      { id:"mor1_s13", label:"Penetração do Olhar", tier:"support", cost: 30, requires:["mor1_b7"], description:"Modificador. Muros de gelo e escudos mágicos não bloqueiam o raio; varre a transparência.", dx: -85, dy: -55, branchId: "mecanicista" },
      { id:"mor1_s14", label:"Queima Eterna Dedo", tier:"support", cost: 30, requires:["mor1_b7"], description:"Modificador. Membro apontado apodrece: magias/ataques com ele sofrem +2 na DT para sempre.", dx: 0, dy: -95, branchId: "mecanicista" },
      { id:"mor1_b8", label:"Autoridade Escravidão", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal 1 rd (8 PE + 2 Cargas). Assume o controle do Movimento do Boss e o força a se posicionar no grid.", dx: 45, dy: 220, branchId: "mecanicista" },
      { id:"mor1_s15", label:"Guarda-Costas Involuntário", tier:"support", cost: 30, requires:["mor1_b8"], description:"Modificador. Planta o Boss na frente do seu mago: o corpo dele atua como Cobertura Total.", dx: -85, dy: -55, branchId: "mecanicista" },
      { id:"mor1_s16", label:"Punição por Resistir", tier:"support", cost: 30, requires:["mor1_b8"], description:"Passiva. Tentar quebrar a escravização geográfica inflige 6d12 Psíquico e 2 [C] no Boss.", dx: 0, dy: -95, branchId: "mecanicista" },

      // Ramo 3: O Mentor do Mundo Astral
      { id:"mor1_b9", label:"Redefinição Unilateral", tier:"base", cost: 50, requires:["mor1_core"], description:"Reação (8 PE + 2 Bugs). Hackea magia inimiga no ar: cancela-a e causa 10 + 3d12 + [S] Psíquico no Mestre.", dx: -80, dy: 200, branchId: "astral" },
      { id:"mor1_s17", label:"Conversão de Vantagem", tier:"support", cost: 30, requires:["mor1_b9"], description:"Modificador. Sucessos rolados pelo Mestre no ataque anulado concedem Cargas Necróticas.", dx: -85, dy: -55, branchId: "astral" },
      { id:"mor1_s18", label:"Erro de Sintaxe", tier:"support", cost: 30, requires:["mor1_b9"], description:"Modificador. Magia hackeada implode na mão do Boss: 6d12 Dano Psíquico Irredutível.", dx: 0, dy: -95, branchId: "astral" },
      { id:"mor1_b10", label:"Paradoxo Astral", tier:"base", cost: 50, requires:["mor1_core"], description:"Principal (10 PE + 2 Cargas). Erro 404 na ação do Boss: cancela o turno, queima PE e aplica 3 [C].", dx: -180, dy: 230, branchId: "astral" },
      { id:"mor1_s19", label:"Loop de Falhas", tier:"support", cost: 30, requires:["mor1_b10"], description:"Passiva. A habilidade que sofreu o Erro 404 é banida permanentemente do combate.", dx: -85, dy: -55, branchId: "astral" },
      { id:"mor1_s20", label:"Efeito Chicote", tier:"support", cost: 30, requires:["mor1_b10"], description:"Modificador. Impacto físico derruba e empurra o Boss 10m com 4d10 Dano de Contusão.", dx: 0, dy: -95, branchId: "astral" },
      { id:"mor1_b11", label:"Lupa do Mundo Astral", tier:"base", cost: 50, requires:["mor1_core"], description:"Bônus (6 PE + 1 Carga). Eleva debuffs de aliados ao nível Divino (Sangramento drena HP Max; Lento vira Stun).", dx: -270, dy: 180, branchId: "astral" },
      { id:"mor1_s21", label:"Potência Amplificada", tier:"support", cost: 30, requires:["mor1_b11"], description:"Modificador. Se ataque aliado for limpo de [C], multiplica os Sucessos Líquidos dele por 2.", dx: -85, dy: -55, branchId: "astral" },
      { id:"mor1_s22", label:"Expansão Contagiosa", tier:"support", cost: 30, requires:["mor1_b11"], description:"Passiva (+2 PE). Copia o debuff/dano sofrido pelo Boss para todos os lacaios da arena.", dx: 0, dy: -95, branchId: "astral" },
      { id:"mor1_b12", label:"Reboot do Destino", tier:"base", cost: 50, requires:["mor1_core"], description:"Completa (12 PE + 4 Cargas). Rebobina 3 rodadas no tempo: apaga todos os ferimentos e [C] da sua ficha.", dx: -280, dy: 50, branchId: "astral" },
      { id:"mor1_s23", label:"Reboot Cármico", tier:"support", cost: 30, requires:["mor1_b12"], description:"Completa (+3 PE). Força o Boss a retroceder 1 rodada: perde curas e ressurreição ativada.", dx: -85, dy: -55, branchId: "astral" },
      { id:"mor1_s24", label:"Exclusão de Turnos", tier:"support", cost: 30, requires:["mor1_b12"], description:"Modificador. Apaga todos os buffs e escudos que o esquadrão inimigo ativou nas últimas 2 rodadas.", dx: 0, dy: -95, branchId: "astral" }
    ]
  }
];

// ── KEYSTONES MORTE ─────────────────────
export const morteKeystones: Keystone[] = [
  // SEQ 9
  { id: "mor_key1", label: "O Eco da Última Palavra", cost: 20,
    requires: ["mor_9_b1", "mor_9_s1"],
    description: "Sessão (2 Cargas): Força cadáver a responder uma pergunta objetiva e verdadeira com último fôlego." },
  { id: "mor_key2", label: "A Marionete de Carne", cost: 20,
    requires: ["mor_9_b3", "mor_9_b4"],
    description: "Bônus: Imbui servo com Lâmina do Sepulcro. Se servo matar, você ganha 1 Carga Necrótica." },
  { id: "mor_key3", label: "O Véu entre Mundos", cost: 20,
    requires: ["mor_9_b5", "mor_9_core"],
    description: "Grito (3 Cargas): Raio 10m. Vivos temem (Amedrontado); Espíritos obedecem comando simples por 1t." },

  // SEQ 8
  { id: "mor_key4", label: "O Interrogador de Almas", cost: 20,
    requires: ["mor_8_b1", "mor_8_b3"],
    description: "Cena (Livre, 2 Cargas): Revela PVs atuais, fraquezas e se alvo tem magias espelhadas ou de fuga." },
  { id: "mor_key5", label: "A Dança da Pá e do Osso", cost: 20,
    requires: ["mor_8_b6", "mor_9_b3"],
    description: "Reação: Se matar com Golpe de Exumação, reanima alvo como Cadáver Trôpego agindo no mesmo turno." },
  { id: "mor_key6", label: "O Túmulo de Gelo", cost: 20,
    requires: ["mor_8_b2", "mor_8_b4"],
    description: "Prisão: Agarrão contra alvos Lentos tem DT +1. Se prender, causa Congelado e anula gestos somáticos." },

  // SEQ 7
  { id: "mor_key7", label: "O Árbitro do Além", cost: 20,
    requires: ["mor_7_b1", "mor_8_b1"],
    description: "Passiva: Interrogatório bem-sucedido gera 1 Carga. Reação: Reflete magia espiritual/possessão ao agressor." },
  { id: "mor_key8", label: "O Exército de Um Homem Só", cost: 20,
    requires: ["mor_7_b3", "mor_7_b4"],
    description: "Passiva: Mantém 2 espíritos ativos. Invocação de combate (Ramo 2) passa a ser Ação Bônus." },
  { id: "mor_key9", label: "A Coroa de Ossos", cost: 20,
    requires: ["mor_7_b5", "mor_9_b3"],
    description: "Passiva: Animação de servos não custa PE/Cargas. Servos herdam bônus RD e imunidades do seu Disfarce." },
  { id: "mor_key10", label: "O Fantasma na Rede", cost: 20,
    requires: ["mor_7_b7", "mor_8_b3"],
    description: "Passiva: Se corpo físico for paralisado/dormir, consciência salta p/ sentinela ativa permitindo agir." },
  { id: "mor_key11", label: "O Ceifador Gélido", cost: 20,
    requires: ["mor_7_b3", "mor_8_b1"],
    description: "Crítico (19-20): Foice herda Olho da Morte; causa Envelhecido 1 permanente e ganha 1 Carga bônus." },

  // SEQ 6
  { id: "mor_key12", label: "O Comando do Imperador Pálido", cost: 20,
    requires: ["mor_6_b2", "mor_6_b8"],
    description: "Mortos-vivos atacam apenas se passarem em Vontade extrema. Reação (4 Cargas): Anula feitiço inimigo de controle/invocação de mortos e toma os servos permanentemente." },
  { id: "mor_key13", label: "O Círculo do Rei de Ossos", cost: 20,
    requires: ["mor_6_b3", "mor_6_b5"],
    description: "Padrão (5 Cargas). Servos formam Barricada Cilíndrica com PVs combinados, dando Cobertura Total Absoluta. Atacar a barricada causa dano cortante nos agressores." },
  { id: "mor_key14", label: "A Necrópole Invisível", cost: 20,
    requires: ["mor_6_b5", "mor_6_b7"],
    description: "Bônus (6 PE). Cria Tumba de Bolso (raio 20m) no Mundo Espiritual. Braços espectrais atacam, tornando a área Terreno Difícil severo e causando 1d6 Dano Frio/Necrótico/turno." },
  { id: "mor_key15", label: "O Divórcio da Carne", cost: 20,
    requires: ["mor_6_b1", "mor_6_b6"],
    description: "Completa (8 PE + 5 Cargas). Alvo testa Vontade com Desvantagem ou alma é ejetada por 1 turno. Invocações devoram a alma, transferindo todo dano ao corpo físico." },

  // SEQ 5
  { id: "mor_key16", label: "O Pedágio de Caronte", cost: 40,
    requires: ["mor_5_b6", "mor_6_b2"],
    description: "Reação (6 PE + 3 Cargas). Abre Porta do Submundo no epicentro de magia de área inimiga, engolindo-a e anulando-a. Sofre 1d6 Dano Psíquico e perde próxima Ação de Movimento." },
  { id: "mor_key17", label: "A Prisão Viva", cost: 40,
    requires: ["mor_5_b6", "mor_5_b7"],
    description: "Tranca Espectro/Maldição/Boss derrotado na testa. Completa (8 PE + 5 Cargas) liberta-o por 2 turnos. No fim, falhar na contenção (Vontade) faz o Boss te atacar." },
  { id: "mor_key18", label: "A Gravidade do Estige", cost: 40,
    requires: ["mor_5_b1", "mor_8_b4"],
    description: "Completa (8 PE + 4 Cargas). Portal ergue inimigos (15m raio) a 5m no ar. Ao fechar, desabam sofrendo 4d8 Dano Impacto e Condição Caído." },
  { id: "mor_key19", label: "A Corte do Submundo", cost: 40,
    requires: ["mor_5_b8", "mor_6_b5"],
    description: "Passivo: Com 3+ almas presas, fica imune a Controle Mental, Medo e Ilusão. Ativo: Se for a 0 PV, consome metade dos espíritos para curar 50% do PV máximo." },

  // SEQ 4
  { id: "mor_key20", label: "O Truque do Mártir", cost: 40,
    requires: ["mor_6_s7", "mor_5_b7"],
    description: "Livre: Suicida-se explodindo em área (4d10 Necrótico). Ressurge no próximo turno a até 15m com 50% PV livre de debuffs. Preço: Perda permanente de uma memória/âncora." },
  { id: "mor_key21", label: "O Rei das Cinzas", cost: 40,
    requires: ["mor_4_b5", "mor_6_b5"],
    description: "Dentro do Campo de Batalha do Submundo, você e aliados não caem a 0 PV por atks comuns (ficam com 1 PV). Sopro do Fenecimento e Édito afetam +1 alvo grátis." },
  { id: "mor_key22", label: "O Silêncio do Fim", cost: 40,
    requires: ["mor_4_b3", "mor_9_s3"],
    description: "Completa (8 PE + 5 Cargas). Toca inimigo (Int vs Vontade): toda cura recebida por ele vira Dano Agravado por 3 turnos. Se morrer, consome alma impedindo ressurreição." },
  { id: "mor_key23", label: "A Última Lei do Cárcere", cost: 40,
    requires: ["mor_4_b11", "mor_7_b5"],
    description: "Ao possuir cadáver, seu corpo físico viaja junto intangível. Rasga o hospedeiro para ressurgir causando 4d10 Dano Necrótico em área de 3m." },
  { id: "mor_key24", label: "O Abraço Frio", cost: 40,
    requires: ["mor_5_b2", "mor_8_b6"],
    description: "Se acertar inimigo com Estigma de Caronte, gaste +2 Cargas para ativar a Porta do Submundo do peito. Alvo sofre 20 Dano Necrótico (sem esquiva) e ganha Apavorado." },

  // SEQ 3: O BARQUEIRO
  { id: "mor_key25", label: "PEDÁGIO ABSOLUTO DE CARONTE", cost: 40,
    requires: ["mor3_b3", "mor3_b7"],
    description: "Reação (10 PE + 4 Cargas). Submerge perante AoE inimiga: Boss é forçado a sacrificar 25% PV Máximo e 2 [C] para conjurar a magia ou ela é afogada e anulada." },
  { id: "mor_key26", label: "RELÓGIO DE AREIA NEGRA", cost: 40,
    requires: ["mor3_b8", "mor3_b5"],
    description: "Principal (12 PE + 3 Cargas). Marca Boss com ampulheta por 3 turnos: no fim da 3ª rodada, descarrega 15d12 Dano Entrópico Verdadeiro irredutível." },
  { id: "mor_key27", label: "A BALSA DO SUBMUNDO", cost: 40,
    requires: ["mor3_b1", "mor3_b2"],
    description: "Completa (15 PE). Suga a Party e o Boss para arena isolada de 20m no vazio: corta teleportes, ajuda externa e reforços inimigos." },
  { id: "mor_key28", label: "PANDEMIA DE ENTROPIA", cost: 40,
    requires: ["mor3_b6", "mor_4_b1"],
    description: "Passiva Suprema (2 Cargas). Tentar curar alvo ferido pela Mão Esquerda causa epidemia em 30m: todos os inimigos ganham Envelhecido 3 e -50% Dano." },
  { id: "mor_key29", label: "EXÉRCITO DO FIM DOS TEMPOS", cost: 40,
    requires: ["mor3_b9", "mor_4_b4"],
    description: "Ritual 1x/campanha (Todo PE + Todas Cargas). Ressuscita as sombras físicas dos 3 maiores Chefes mortos pelo grupo para lutarem por 2 rodadas com a ficha original." },
  { id: "mor_key30", label: "EQUAÇÃO DE OUROBOROS", cost: 40,
    requires: ["mor3_core", "mor3_b7"],
    description: "Reação TPK 1x/campanha (5 Cargas). Reverte a aniquilação do grupo: Party ressurge no mesmo milissegundo com 50% HP e Forma Espectral incorpórea." },

  // SEQ 2: O CÔNSUL DA MORTE
  { id: "mor_key31", label: "O VETO DO CÔNSUL", cost: 50,
    requires: ["mor2_b1", "mor2_b2"],
    description: "Reação (10 PE + Todas Cargas). Diante de 0 PV do Boss, trava o ritual de ressurreição: Segunda Fase não se materializa e o combate encerra no ato." },
  { id: "mor_key32", label: "O COMA ONTOLÓGICO", cost: 50,
    requires: ["mor2_b5", "mor3_b12"],
    description: "Principal (15 PE + 4 Cargas). Induz coma na habilidade temática principal do Boss: a magia fica banida sem conjurações por 3 rodadas." },
  { id: "mor_key33", label: "O FUNERAL DO MUNDO", cost: 50,
    requires: ["mor2_b8", "mor2_b3"],
    description: "Completa (20 PE). Aponta para Boss sob maldições e hemorragias: todas as rodadas futuras de dano acumulado condensam e implodem em 1 milissegundo." },
  { id: "mor_key34", label: "BUROCRACIA DO ESTIGE", cost: 50,
    requires: ["mor3_core", "mor2_b1"],
    description: "Passiva. Para conjurar Ultimate, o Boss deve pagar Pedágio: sofre 15 Dano Verdadeiro e engole 1 [C] inevitável ou a magia expira sem efeito." },
  { id: "mor_key35", label: "HOSPEDEIRO DO APOCALIPSE", cost: 50,
    requires: ["mor2_b11", "mor3_core"],
    description: "Reação TPK 1x/campanha (Todo PE). No 0 PV, fenda torácica traga o Boss agressor para o limbo interno por 2 rds enquanto você se reconstrói com vida cheia." },
  { id: "mor_key36", label: "TRONO DE GELO E OSSOS", cost: 50,
    requires: ["mor2_b10", "mor2_b9"],
    description: "Principal (12 PE + 5 Cargas). Submete o Boss em HP crítico: escraviza a mente da Deidade por 1 rodada, fazendo-o atirar Ultimates nos próprios aliados." },

  // SEQ 1: O IMPERADOR PÁLIDO
  { id: "mor_key37", label: "DECRETO DE TÁNATOS", cost: 50,
    requires: ["mor1_b4", "mor2_b4"],
    description: "Execução (15 PE + 6 Cargas). Se Boss tiver <= 40% HP, decreta Morte Súbita Imediata (Insta-Kill): o Boss vira pó sem direito a testes." },
  { id: "mor_key38", label: "SEPARAÇÃO ESPIRITUAL", cost: 50,
    requires: ["mor1_b6", "mor3_b5"],
    description: "Principal (10 PE + 4 Cargas). Ejeta a alma do Boss para fora do corpo por 2 rds: a alma fica vulnerável (Defesa 0) enquanto o corpo deforma inerte." },
  { id: "mor_key39", label: "CHUVA DE PENAS BRANCAS", cost: 50,
    requires: ["mor1_b1", "mor1_b2"],
    description: "Passiva de Domínio. Artefatos Selados de Grau 1, 2 ou 3 equipados pelo Boss no Domínio envelhecem 3.000 anos e viram penas e óleo, sendo deletados." },
  { id: "mor_key40", label: "JULGAMENTO DO RIO ETERNO", cost: 50,
    requires: ["mor3_b3", "mor1_b9"],
    description: "Reação TPK (15 PE). Afoga a magia apocalíptica do Boss (0 Dano no grupo) e faz o Mestre engolir 100% da própria letalidade em suicídio burocrático." },
  { id: "mor_key41", label: "ARISTOCRACIA DO SILÊNCIO", cost: 50,
    requires: ["mor1_b1", "mor1_b10"],
    description: "Ritual (Todo PE + 5 Cargas). Inimigos na visão perdem o livre-arbítrio por 3 rds: proibidos de declarar ações ofensivas contra você." },
  { id: "mor_key42", label: "A TESE DE TÁNATOS", cost: 50,
    requires: ["mor2_b1", "mor1_b10"],
    description: "Principal (12 PE + 4 Cargas). Decreta que o Boss é um Cadáver: curas causam dano nele, luz dá Dano Duplo e seus golpes passam direto como fantasma." }
];

export const MORTE_PATH: Path = {
  id: "morte",
  label: "A Morte",
  god: "Eternal Darkness",
  color: "#94a3b8", // Cinza pálido / ossos
  dimColor: "#475569",
  description: "O silêncio inevitável que aguarda toda a criação. O servo da Morte não é um fim violento, mas a aceitação da entropia e o comando sobre as almas perdidas.",
  sequences: morteSequences,
  keystones: morteKeystones,
};
