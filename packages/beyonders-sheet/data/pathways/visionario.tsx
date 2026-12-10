import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const visionarioData: PathwayData = {
    category: "God Almighty",
    pathway: "CAMINHO DO VISIONÁRIO",
    keyAttributes: "Percepção e Inteligência",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 2,
    sanidade: 8,
    description: "Para um Visionário, o mundo exterior é apenas um reflexo do universo interior. Este é o Caminho da mente, da mecânica e do sonho. Eles entendem que a realidade é uma percepção coletiva que pode ser influenciada e reescrita.",
    mecanicaUnica: {
        titulo: "A TEIA DO SUBCONSCIENTE & A CATARSE",
        recurso: {
            nome: "Fios de Influência e Corrompidos",
            descricao: "Recurso duplo psíquico. Fios de Influência (Controle) vs Fios Corrompidos (Munição de Trauma). Máximo: Percepção + Inteligência.",
            calculoMaximo: "Percepção + Inteligência"
        },
        habilidades: [
            {
                titulo: "Fios de Influência (Controle)",
                items: [
                    { nome: "Escrutínio Passivo / Semear a Mente", desc: "Ganhe Fios se focar em inimigo que falhou/errou, ou via teste disputado de INT+Empatia vs Vontade (1d3 Fios)." },
                    { nome: "A Prevenção (Vacina Psicológica)", desc: "Custo: 2 Fios. Blinda aliado contra o próximo Dano de Sanidade ou Corrupção." },
                    { nome: "A Manipulação (Cenário Subjetivo / Dissonância)", desc: "Custo: 1-4 Fios. Distorce percepção (obstáculos ilusórios) ou força ataque contra aliado." }
                ]
            },
            {
                titulo: "Fios Corrompidos (A Catarse Ofensiva)",
                items: [
                    { nome: "Sifão de Trauma (A Cura)", desc: "Ação Padrão: Cura aliado de Degradação/Condição; você recebe 1 Fio Corrompido por ponto/condição." },
                    { nome: "Injetar Pesadelo (O Ataque)", desc: "Ação Bônus: Descarrega Fio Corrompido como projétil; alvo sofre o trauma/condição drenada." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Espectador", bonus: "Sutil. Dispensa testes de Furtividade contra NPCs mundanos se não interagir.", burden: "Esquecível. Dificuldade extrema em construir reputação; pessoas esquecem conversas/você rapidamente." },
        { seq: "8", nome: "Telepata", bonus: "Ruído Mental. Percebe emoções/intenções em 5m e detecta mentiras emocionais automaticamente.", burden: "Exaustão Psíquica. -1 dado em Percepção/Raciocínio em multidões; exige esforço para se concentrar." },
        { seq: "7", nome: "Psiquiatra", bonus: "Cicatrizes Psíquicas. Vê origem de traumas e problemas mentais de um alvo automaticamente.", burden: "Compulsão Terapêutica. Forçado a dar conselhos não solicitados (Vontade DT 2 para resistir)." },
        { seq: "6", nome: "Hipnotizador", bonus: "Ressonância Subconsciente. Comandos simples (não-ameaçadores) aceitos por civis sem teste.", burden: "Aversão Instintiva. Personagens de Vontade alta (4+) sentem desconfiança automática de você." },
        { seq: "5", nome: "Andarilho dos Sonhos", bonus: "Materialização Onírica. Uma vez/cena (8 PE): Materializa item funcional mundano dos sonhos.", burden: "Área Fina. Ato atrai entidades espirituais e facilita a quebra de ilusões locais por 1h." },
        { seq: "4", nome: "Manipulador", bonus: "Ficha da Alma. Ação Movimento: Aprende Humanidade, Divindade, Vontade e INT do alvo.", burden: "Alienação. Visão analítica dificulta empatia real; +1 DT em testes para criar laços genuínos." },
        { seq: "3", nome: "Tecelão de Sonhos", bonus: "Projeção Mental. Sobrepõe paisagem mental em 30m; impõe regra emocional (Vontade DT 5 p/ resistir).", burden: "Vulnerabilidade Projetada. Dano de Sanidade sofrido é dobrado enquanto a projeção durar." },
        { seq: "2", nome: "Discernidor", bonus: "História da Alma. Aprende Âncora, trauma ou próxima ação provável de um alvo.", burden: "Sangramento Emocional. Sofre -2 dados para resistir à emoção predominante da descoberta por 1h." },
        { seq: "1", nome: "Autor", bonus: "Narrador da Realidade. Sabe quando seu Nome é dito; pode reescrever uma lei da percepção em uma cidade.", burden: "Onisciência Distrativa. -2 em Percepção mundana; reescrita custa 1 Vontade permanente e atrai rivais cósmicos." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Dragão da Mente",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Dragão majestoso com escamas de pensamentos. Asas de névoa etérea.",
        bonus: "Carisma e Manipulação (+2).",
        poderes: [
            { tipo: "Passivo", nome: "Mente Soberana (Seq. 4)", desc: "Imune a ilusões e controle mental de nível Semideus ou inferior." },
            { tipo: "Ação", nome: "Hipnose Dourada (Seq. 3 Requisito)", desc: "Fascina inimigos que fazem contato visual (Vontade DT 8)." },
            { tipo: "Reação", nome: "Vácuo Psíquico (Seq. 2)", desc: "Gaste 6 PE. Quando alvo de ataque, apaga-se da mente do agressor, forçando-o a errar." }
        ]
    },
    mythicalForm: { incomplete: { tempHpBonus: 20, attributeBoosts: { carisma: 2, manipulacao: 1 }, abilities: [] }, complete: { tempHpBonus: 40, attributeBoosts: { carisma: 4, manipulacao: 2 }, abilities: [] } },
    domain: {
      description: "A magia da Mente, da Percepção e da paisagem onírica.",
      particulas: [
        { name: "Hypnos", translation: "Sonho", type: "Objeto/Característica", conceito: "A essência dos sonhos e do subconsciente. Permite ao Visionário tratar o mundo onírico como um lugar real e tangível.", exemplo: "Et Hypnos (Controlar Sonho) — Molda a paisagem e os eventos dentro do sonho de um alvo adormecido.", uso: "Ev Hypnos Itam (Invocar Sonho Inerte) — Materializa uma criatura de pesadelo no mundo físico, vinculada a um gatilho." },
        { name: "Placidus", translation: "Placidez", type: "Função", conceito: "A antítese do caos mental. Esta Função não força, mas acalma e organiza a mente.", exemplo: "Placidus Ivi Miasma (Aplacar Pessoa com Corrupção Mental) — Estabiliza um personagem à beira da insanidade.", uso: "Placidus Pneuma (Aplacar Espírito) — Acalma um fantasma violento, permitindo comunicação pacífica." },
        { name: "Eidolon", translation: "Avatar Psíquico", type: "Objeto", conceito: "O poder de projetar a própria consciência ou manifestar pensamentos como avatares semirreais.", exemplo: "It Eidolon (Transportar Avatar Psíquico) — Permite viajar pelo mundo como um fantasma invisível, apenas observando.", uso: "Ev Eidolon Imu (Criar Avatar Psíquico da Mente) — Invoca um construto psíquico para atacar a mente dos inimigos." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Visionário) ─────────────────────────────────────────────────────────

export const visionarySequences: Sequence[] = [
  // ── SEQ 9: O ESPECTADOR ────────────────────────────────────────────────────────────────
  {
    id: "viz_9", seqNum: 9,
    label: "O Espectador",
    focus: "Observação · Percepção · Início da Teia",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"viz_9_core", label:"A Mente Desperta", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. O mundo é um palco, e eu sou o único na plateia. Permite gerar Fios de Influência e Corrompidos.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Perfilador Psíquico
      { id:"viz_9_b1", label:"Análise Corporal", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Principal (1 PE). Disseca intenções e prende Fios de Influência. Descobre estado emocional e se mente.", dx: -220, dy: -150, branchId: "perfilador" },
      { id:"viz_9_s1", label:"Leitura de Gatilhos", tier:"support", cost: 10, requires:["viz_9_b1"],
        description:"Descobre o maior medo ou insegurança (Gatilho). +2 Dados em Intimidação/Lábia.", dx: -85, dy: -55, branchId: "perfilador" },
      { id:"viz_9_s2", label:"Análise de Combate", tier:"support", cost: 10, requires:["viz_9_b1"],
        description:"Preve movimentos milissegundos antes. +1 na Defesa contra o alvo enquanto houver Fio preso.", dx: 0, dy: -95, branchId: "perfilador" },

      { id:"viz_9_b2", label:"Perfil de Base", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Ritual 5min (3 PE). Prende 1d3 Fios e prevê reações exatas sem precisar rolar persuasão.", dx: -130, dy: -230, branchId: "perfilador" },
      { id:"viz_9_s3", label:"Foco Rápido", tier:"support", cost: 10, requires:["viz_9_b2"],
        description:"Reduz tempo do Perfil para 1 Ação Completa. Perfeito para combates ou negociações.", dx: -85, dy: -55, branchId: "perfilador" },
      { id:"viz_9_s4", label:"Identificar Padrões", tier:"support", cost: 10, requires:["viz_9_b2"],
        description:"Escava subconsciente para descobrir fobias/vices/traumas. Manipulações cruéis e infalíveis.", dx: 0, dy: -95, branchId: "perfilador" },

      // Ramo 2: O Manipulador de Percepções
      { id:"viz_9_b3", label:"Ilusão Auditiva", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Bônus (1 Fio). Insere som específico no córtex do alvo. Falha em Vontade gasta Reação.", dx: -10, dy: -225, branchId: "manipulador" },
      { id:"viz_9_s5", label:"Voz da Consciência", tier:"support", cost: 10, requires:["viz_9_b3"],
        description:"Imita vozes familiares com peso emocional. Alvo rola Vontade com Desvantagem.", dx: -85, dy: -55, branchId: "manipulador" },
      { id:"viz_9_s6", label:"Pânico Súbito", tier:"support", cost: 10, requires:["viz_9_b3"],
        description:"Falha crítica causa Medo e Pânico por 1 rodada (perde ação principal e foge).", dx: 0, dy: -95, branchId: "manipulador" },

      { id:"viz_9_b4", label:"Ponto Cego Perceptual", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Bônus (1 Fio). 'Apaga' detalhe da percepção (adaga, porta, veneno) por 1 rodada.", dx: 120, dy: -210, branchId: "manipulador" },
      { id:"viz_9_s7", label:"Vácuo de Presença", tier:"support", cost: 10, requires:["viz_9_b4"],
        description:"Expande ponto cego para engolir pessoa inteira. Alvo ignora sua existência por 1 rodada.", dx: -85, dy: -55, branchId: "manipulador" },
      { id:"viz_9_s8", label:"Falha na Realidade", tier:"support", cost: 10, requires:["viz_9_b4"],
        description:"Zera memória muscular imediata. Inimigo perde Ação (Movimento ou Bônus) por gafe.", dx: 0, dy: -95, branchId: "manipulador" },

      // Ramo 3: O Curandeiro Relutante
      { id:"viz_9_b5", label:"Socorro Psicológico", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Principal (0 PE). Ancora mentes em pânico. Remove Amedrontado/Confuso (mundano).", dx: 220, dy: -145, branchId: "curandeiro" },
      { id:"viz_9_s9", label:"Diagnóstico Rápido", tier:"support", cost: 10, requires:["viz_9_b5"],
        description:"Após acalmar, faz pergunta Sim/Não ao mestre sobre a fonte ou natureza do pânico.", dx: -85, dy: -55, branchId: "curandeiro" },
      { id:"viz_9_s10", label:"Estabilização Profunda", tier:"support", cost: 10, requires:["viz_9_b5"],
        description:"Alvo calmo ganha +2 Dados no próximo teste de Vontade durante a mesma cena.", dx: 0, dy: -95, branchId: "curandeiro" },

      { id:"viz_9_b6", label:"Sifão de Trauma", tier:"base", cost: 15, requires:["viz_9_core"],
        description:"Principal (1 PE). Drena condição mágica do aliado e ganha 1 Fio Corrompido.", dx: 230, dy: 20, branchId: "curandeiro" },
      { id:"viz_9_s11", label:"Extração de Sanidade", tier:"support", cost: 10, requires:["viz_9_b6"],
        description:"Cura 1 Nível de Degradação de Sanidade temporária. Ganha 2 Fios Corrompidos.", dx: -85, dy: -55, branchId: "curandeiro" },
      { id:"viz_9_s12", label:"Catarse Ofensiva", tier:"support", cost: 10, requires:["viz_9_b6"],
        description:"Após usar Sifão, pode conjurar Injetar Pesadelo como Ação Livre gratuita.", dx: 0, dy: -95, branchId: "curandeiro" }
    ],
  },
  // ── SEQ 8: O TELEPATA ────────────────────────────────────────────────────────────────
  {
    id: "viz_8", seqNum: 8,
    label: "O Telepata",
    focus: "Mente Aberta · Rede Psíquica · Controle Interno",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"viz_8_core", label:"Mente Aberta", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Ouve ruídos emocionais em 5m. Detecta mentiras sobre o estado emocional.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Invasor de Mentes
      { id:"viz_8_b1", label:"Sonda Mental", tier:"base", cost: 15, requires:["viz_8_core"],
        description:"Padrão (3 PE). Lê pensamentos superficiais imediatos via teste disputado.", dx: -220, dy: -150, branchId: "invasor" },
      { id:"viz_8_s1", label:"Trajetória Cognitiva", tier:"support", cost: 10, requires:["viz_8_b1"],
        description:"Simula cérebro do alvo. Descobre Habilidade/Magia/Movimento que será usado no próximo turno.", dx: -85, dy: -55, branchId: "invasor" },
      { id:"viz_8_s2", label:"Intrusão Cirúrgica", tier:"support", cost: 10, requires:["viz_8_b1"],
        description:"Em caso de falha na Sonda Mental, o alvo não é alertado. Invisibilidade absoluta.", dx: 0, dy: -95, branchId: "invasor" },

      { id:"viz_8_b2", label:"Induzir Pensamento", tier:"base", cost: 15, requires:["viz_8_core"],
        description:"Padrão (3 PE). Planta pensamento neutro por toque. Alvo acredita ser ideia original.", dx: -130, dy: -230, branchId: "invasor" },
      { id:"viz_8_s3", label:"Indução à Distância", tier:"support", cost: 10, requires:["viz_8_b2"],
        description:"Pode induzir pensamento em alvos a até 10m de distância (custo 4 PE).", dx: -85, dy: -55, branchId: "invasor" },
      { id:"viz_8_s4", label:"Gatilho de Hesitação", tier:"support", cost: 10, requires:["viz_8_b2"],
        description:"Planta dúvida profunda. Alvo perde Reação ou Movimento; DT de ataque aumenta em 2.", dx: 0, dy: -95, branchId: "invasor" },

      // Ramo 2: A Rede Psíquica
      { id:"viz_8_b3", label:"Sussurro Mental", tier:"base", cost: 15, requires:["viz_8_core"],
        description:"Livre/Reação (2 PE). Envia mensagem telepática (10 palavras) para alvo em vista.", dx: -10, dy: -225, branchId: "rede" },
      { id:"viz_8_s5", label:"Eco Desorientador", tier:"support", cost: 10, requires:["viz_8_b3"],
        description:"Grito telepático / Grito de Interferência. Atordoa por 1 turno; causa Surdo e Abalado.", dx: -85, dy: -55, branchId: "rede" },
      { id:"viz_8_s6", label:"Rede Tática", tier:"support", cost: 10, requires:["viz_8_b3"],
        description:"Transmite mensagem do Sussurro para até 4 aliados simultaneamente pelo mesmo custo.", dx: 0, dy: -95, branchId: "rede" },

      { id:"viz_8_b4", label:"Escudo Mental", tier:"base", cost: 15, requires:["viz_8_core"],
        description:"Reação (1 PE). Barreira de vidro psíquico. +3 Dados na Vontade contra ataques psíquicos.", dx: 120, dy: -210, branchId: "rede" },
      { id:"viz_8_s7", label:"Bastião da Equipe", tier:"support", cost: 10, requires:["viz_8_b4"],
        description:"Reação (2 PE). Conjura Escudo Mental diretamente em um aliado a até 5m.", dx: -85, dy: -55, branchId: "rede" },
      { id:"viz_8_s8", label:"Reflexo Estilhaçado", tier:"support", cost: 10, requires:["viz_8_b4"],
        description:"Sucesso crítico causa feedback de 1d6 Sanidade no inimigo; feitiço 'rebate' no atacante.", dx: 0, dy: -95, branchId: "rede" },

      // Ramo 3: O Controle Interno
      { id:"viz_8_b5", label:"Mimetismo Emocional", tier:"base", cost: 15, requires:["viz_8_core"],
        description:"Bônus (2 PE). Domínio total da biologia (batimentos, suor, pupilas). Desliga emoções reais.", dx: 220, dy: -145, branchId: "controle" },
      { id:"viz_8_s9", label:"O Ator Absoluto", tier:"support", cost: 10, requires:["viz_8_b5"],
        description:"Impossível detectar mentiras via biologia ou sondagem S8-. Vantagem em Enganação/Lábia.", dx: -85, dy: -55, branchId: "controle" },
    ],
  },
  // ── SEQ 7: O PSIQUIATRA ────────────────────────────────────────────────────────────────
  {
    id: "viz_7", seqNum: 7,
    label: "Psiquiatra",
    focus: "Mente Clínica · Cirurgia Cognitiva · Dominação Predatória",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"viz_7_core", label:"Psiquiatra", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Vê cicatrizes na psique alheia. Compulsão por dar conselhos psicológicos não solicitados.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Farmácia da Alma
      { id:"viz_7_b1", label:"Aplacar", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (4 PE). Injeta tranquilidade química. Remove Pânico/Fúria/Medo ou quebra ilusões.", dx: -220, dy: -150, branchId: "farmacia" },
      { id:"viz_7_s1", label:"Supressão da Besta", tier:"support", cost: 10, requires:["viz_7_b1"],
        description:"Reação. Concede nova rolagem de Vontade para aliado evitar mutação/perda de controle.", dx: -85, dy: -55, branchId: "farmacia" },
      { id:"viz_7_s2", label:"Foco Clínico Frio", tier:"support", cost: 10, requires:["viz_7_b1"],
        description:"+2 Dados em testes Mentais/Precisão, mas perde empatia (falha em interação social).", dx: 0, dy: -95, branchId: "farmacia" },

      { id:"viz_7_b2", label:"Frenesi Induzido", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (4 PE). Estimula cérebro reptiliano. Inimigo ataca criatura mais próxima por 1d3 rodadas.", dx: -130, dy: -230, branchId: "farmacia" },
      { id:"viz_7_s3", label:"Fúria Direcionada", tier:"support", cost: 10, requires:["viz_7_b2"],
        description:"+2 Força/Dano. Ignora dor, mas não pode recuar ou conjurar magias complexas.", dx: -85, dy: -55, branchId: "farmacia" },
      { id:"viz_7_s4", label:"Epidemia de Ira", tier:"support", cost: 10, requires:["viz_7_b2"],
        description:"Fúria se espalha para alvo a até 3m se o inicial falhar criticamente na resistência.", dx: 0, dy: -95, branchId: "farmacia" },

      // Ramo 2: A Cirurgia Cognitiva
      { id:"viz_7_b3", label:"Quebra de Memória", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (4 PE). Lapso temporal instantâneo: alvo 'esquece' os últimos 15 segundos.", dx: -10, dy: -225, branchId: "cirurgia" },
      { id:"viz_7_s5", label:"Amnésia Tática", tier:"support", cost: 10, requires:["viz_7_b3"],
        description:"Alvo esquece o que estava fazendo ou um conceito (faz perder Ação Principal).", dx: -85, dy: -55, branchId: "cirurgia" },
      { id:"viz_7_s6", label:"Omissão de Autoria", tier:"support", cost: 10, requires:["viz_7_b3"],
        description:"Reação (2 PE). Apaga memória do impacto após ataque furtivo. Mantém equipe oculta.", dx: 0, dy: -95, branchId: "cirurgia" },

      { id:"viz_7_b4", label:"Cegueira Psicológica", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (5 PE). Cérebro do alvo recusa-se a registrar existência de objeto/pessoa/porta.", dx: 120, dy: -210, branchId: "cirurgia" },
      { id:"viz_7_s7", label:"Fantasma de Um Homem", tier:"support", cost: 10, requires:["viz_7_b4"],
        description:"Torna-se invisível para o alvo específico (Fantasma de Um Homem Só). Vantagem em ataques.", dx: -85, dy: -55, branchId: "cirurgia" },
      { id:"viz_7_s8", label:"Ignorar Ferimentos", tier:"support", cost: 10, requires:["viz_7_b4"],
        description:"Força cérebro a ignorar dor. Imune a Caído/Atordoado; luta com 0 HP por 2 rodadas.", dx: 0, dy: -95, branchId: "cirurgia" },

      // Ramo 3: O Despertar do Dragão
      { id:"viz_7_b5", label:"Vontade Dracônica", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Movimento (4 PE). Pressão espiritual em cone 5m. Inimigos ficam Amedrontados (-2 Dados).", dx: 220, dy: -145, branchId: "dragao" },
      { id:"viz_7_s9", label:"Perfurar Consciência", tier:"support", cost: 10, requires:["viz_7_b5"],
        description:"Dano físico e controle: Alvo fica Atordoado e sofre 1d6 Dano Letal (sangra por orifícios).", dx: -85, dy: -55, branchId: "dragao" },
      { id:"viz_7_s10", label:"Aura de Submissão", tier:"support", cost: 10, requires:["viz_7_b5"],
        description:"Vontade Dracônica torna-se aura constante de 3m ao redor de você por toda a cena.", dx: 0, dy: -95, branchId: "dragao" },

      { id:"viz_7_b6", label:"Sobrecarga Sensorial", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (5 PE). Golpe mental de martelo. 2d10 Dano Psíquico (ignora armaduras).", dx: 230, dy: 20, branchId: "dragao" },
      { id:"viz_7_s11", label:"Ruptura de Concentração", tier:"support", cost: 10, requires:["viz_7_b6"],
        description:"Oblitera pensamento. Cancela automaticamente preparações de magias ou rituais.", dx: -85, dy: -55, branchId: "dragao" },
      { id:"viz_7_s12", label:"Labirinto de Ecos", tier:"support", cost: 10, requires:["viz_7_b6"],
        description:"Debuff Sensorial: Alvo fica Cego e Surdo para além de 2m por 1 rodada inteira.", dx: 0, dy: -95, branchId: "dragao" },

      // Ramo 4: Explorador do Subconsciente
      { id:"viz_7_b7", label:"Terapia Onírica", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Ritual 10min (3 PE). Hipnose Menor. Cura Sanidade ou extrai memórias reprimidas.", dx: 170, dy: 145, branchId: "explorador" },
      { id:"viz_7_s13", label:"Hipnose Gatilho", tier:"support", cost: 10, requires:["viz_7_b7"],
        description:"Implanta comando hipnótico atrelado a um gatilho. Ativação automática após dias.", dx: -85, dy: -55, branchId: "explorador" },
      { id:"viz_7_s14", label:"Extração de Trauma", tier:"support", cost: 10, requires:["viz_7_b7"],
        description:"Cura trauma e ganha 'Projétil de Trauma' (1d10 Dano Psíquico automático).", dx: 0, dy: -95, branchId: "explorador" },

      { id:"viz_7_b8", label:"Ancoragem Psicológica", tier:"base", cost: 15, requires:["viz_7_core"],
        description:"Principal (4 PE). Condicionamento acelerado entre estímulo mundano e emoção extrema.", dx: 45, dy: 220, branchId: "explorador" },
      { id:"viz_7_s15", label:"Resposta Autonômica", tier:"support", cost: 10, requires:["viz_7_b8"],
        description:"Gatilho causa choque físico (Imobilizado) ou sono profundo (Inconsciente).", dx: -85, dy: -55, branchId: "explorador" },
      { id:"viz_7_s16", label:"Síndrome Sintética", tier:"support", cost: 10, requires:["viz_7_b8"],
        description:"Âncora 'Segurança' à sua imagem. Alvo incapaz de atos hostis; justifica agressão sua.", dx: 0, dy: -95, branchId: "explorador" }
    ]
  },
  // ── SEQ 6: O HIPNOTIZADOR ──────────────────────────────────────────────────────────
  {
    id: "viz_6", seqNum: 6,
    label: "O Hipnotizador",
    focus: "Invisibilidade Psicológica · Hipnose de Batalha · Auto-Hipnose",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"viz_6_core", label:"O Olho que Reescreve a Alma", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Regra de Ouro: O jogador escolhe UM Nodo Base gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Fantasma Cognitivo
      { id:"viz_6_b1", label:"Invisibilidade Psicológica", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Principal (3 PE + 1 Fio de Influência). Teste de Manipulação + Furtividade vs. Vontade: 'deletado' da mente dos alvos. O efeito dura até você realizar uma interação agressiva.", dx: -220, dy: -150, branchId: "fantasma_cognitivo" },
      { id:"viz_6_s1", label:"Extensão de Ponto Cego", tier:"support", cost: 10, requires:["viz_6_b1"],
        description:"Modificador (Nenhum). A invisibilidade se estende aos seus itens e armas grandes, ou ao puxar um pequeno aliado pela mão.", dx: -85, dy: -55, branchId: "fantasma_cognitivo" },
      { id:"viz_6_s2", label:"Assassinato sem Memória", tier:"support", cost: 10, requires:["viz_6_b1"],
        description:"Modificador (Nenhum). Ataque a partir da invisibilidade ganha Surpresa Perfeita (+3 Dados). Vítima fica Atordoada por 1 rodada.", dx: 0, dy: -95, branchId: "fantasma_cognitivo" },

      { id:"viz_6_b2", label:"Ocultação de Ameaça", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Reação (2 PE). Teste disputado de Razão + Lábia vs. Vontade: o ataque do alvo erra automaticamente, pois o cérebro acha que você está 1m mais à esquerda.", dx: -130, dy: -230, branchId: "fantasma_cognitivo" },
      { id:"viz_6_s3", label:"Foco Deslocado", tier:"support", cost: 10, requires:["viz_6_b2"],
        description:"Modificador (Nenhum). O ataque do inimigo é redirecionado para atingir parede, objeto do cenário ou escudo de aliado próximo.", dx: -85, dy: -55, branchId: "fantasma_cognitivo" },
      { id:"viz_6_s4", label:"Amnésia de Impacto", tier:"support", cost: 10, requires:["viz_6_b2"],
        description:"Modificador (+1 Fio Corrompido). Quando inimigo erra, sofre pane mental, esquece por que atacou e perde Movimento/Reação por 1 rodada.", dx: 0, dy: -95, branchId: "fantasma_cognitivo" },

      // Ramo 2: O Mestre do Palco
      { id:"viz_6_b3", label:"Hipnose de Batalha", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Principal (4 PE). Teste disputado de Razão + Lábia vs. Vontade: assume controle do próximo turno do alvo, ditando sua Ação Principal e Movimento (não-suicídio).", dx: -10, dy: -225, branchId: "mestre_palco" },
      { id:"viz_6_s5", label:"Sugestão Violenta", tier:"support", cost: 10, requires:["viz_6_b3"],
        description:"Modificador (Nenhum). Comando de atacar aliados com fúria cega ganha +2 Dados de Dano; inimigo ignora segurança provocando Ataque de Oportunidade.", dx: -85, dy: -55, branchId: "mestre_palco" },
      { id:"viz_6_s6", label:"Torpor Pós-Hipnótico", tier:"support", cost: 10, requires:["viz_6_b3"],
        description:"Modificador (Nenhum). Quando o inimigo acorda, a mente fica exausta; adquire a condição Lento e não recupera Reação na próxima rodada.", dx: 0, dy: -95, branchId: "mestre_palco" },

      { id:"viz_6_b4", label:"Transe Profundo", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Ritual 1min (3 PE). Fora de combate: apaga memórias, altera sentimentos ou cura traumas (recupera até 2 Níveis de Sanidade de um aliado).", dx: 120, dy: -210, branchId: "mestre_palco" },
      { id:"viz_6_s7", label:"O Candidato Adormecido", tier:"support", cost: 10, requires:["viz_6_b4"],
        description:"Modificador (Nenhum). Implanta comando atrelado a um gatilho para ser ativado dias/semanas depois; teste de Vontade sob Desvantagem.", dx: -85, dy: -55, branchId: "mestre_palco" },
      { id:"viz_6_s8", label:"Drenagem de Personalidade", tier:"support", cost: 10, requires:["viz_6_b4"],
        description:"Modificador (+1 Fio Corrompido). Ao alterar memórias, rouba uma proficiência ou perícia mundana do alvo por 24 horas.", dx: 0, dy: -95, branchId: "mestre_palco" },

      // Ramo 3: O Dragão Desperta
      { id:"viz_6_b5", label:"Escamas de Dragão", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Reação ou Bônus (3 PE). Escamas dracônicas acinzentadas cobrem a pele por 1 cena. Ganha Armadura 4 e resistência a dano cortante e perfurante.", dx: 220, dy: -145, branchId: "dragao_desperta" },
      { id:"viz_6_s9", label:"Couraça Defletora", tier:"support", cost: 10, requires:["viz_6_b5"],
        description:"Modificador (Nenhum). Ataque desarmado ou erro corpo a corpo inimigo contra sua Armadura causa 1d4 Dano Letal (Corte) de retaliação.", dx: -85, dy: -55, branchId: "dragao_desperta" },
      { id:"viz_6_s10", label:"Casca Mental", tier:"support", cost: 10, requires:["viz_6_b5"],
        description:"Modificador (Nenhum). Ganha +2 Dados em testes para resistir a magias elementais (Fogo, Raio, Gelo) enquanto escamas estiverem ativas.", dx: 0, dy: -95, branchId: "dragao_desperta" },

      { id:"viz_6_b6", label:"Auto-Hipnose", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Livre (2 PE). Comando interno: Ignorar Limites (ignora penalidades de ferimento e ganha +2 Dados Força 2t) OU Mente Intocável (imune a Medo/Pânico/Sedução 1 cena).", dx: 230, dy: 20, branchId: "dragao_desperta" },
      { id:"viz_6_s11", label:"Reprogramação de Cura", tier:"support", cost: 10, requires:["viz_6_b6"],
        description:"Modificador (Nenhum). Regenera 1d6 PV no início do seu turno enquanto a Auto-Hipnose estiver ativa.", dx: -85, dy: -55, branchId: "dragao_desperta" },
      { id:"viz_6_s12", label:"O Reflexo Congelado", tier:"support", cost: 10, requires:["viz_6_b6"],
        description:"Modificador (Nenhum). Na próxima rodada, seus ataques com armas ou lâminas rolam com Vantagem (+2 Dados).", dx: 0, dy: -95, branchId: "dragao_desperta" },

      // Ramo 4: O Engenheiro do Subconsciente
      { id:"viz_6_b7", label:"Leitura do Corpo Etérico", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Principal (2 PE). Enxerga aura de alvo, revelando Saúde (PV), poções/venenos e Artefatos Selados escondidos.", dx: 170, dy: 145, branchId: "engenheiro_subconsciente" },
      { id:"viz_6_s13", label:"Fio Condutor", tier:"support", cost: 10, requires:["viz_6_b7"],
        description:"Modificador (Nenhum). Enxerga conexões emocionais recentes; ganha +2 Dados em Investigação para deduzir conversas/lealdade.", dx: -85, dy: -55, branchId: "engenheiro_subconsciente" },
      { id:"viz_6_s14", label:"Diagnóstico de Combate", tier:"support", cost: 10, requires:["viz_6_b7"],
        description:"Modificador (+1 PE). Ao ler corpo etérico no combate, descobre ponto de fluxo de magia; próximo feitiço mental contra o alvo ganha +2 dados.", dx: 0, dy: -95, branchId: "engenheiro_subconsciente" },

      { id:"viz_6_b8", label:"Gatilho Psicológico", tier:"base", cost: 15, requires:["viz_6_core"],
        description:"Bônus (1 PE). Estímulo ambiental planta sugestão no subconsciente fora de combate (Vontade DT 3) para induzir comportamento.", dx: 45, dy: 220, branchId: "engenheiro_subconsciente" },
      { id:"viz_6_s15", label:"Sugestão de Multidão", tier:"support", cost: 10, requires:["viz_6_b8"],
        description:"Modificador (Nenhum). Afeta multidão (até 20 pessoas), induzindo sentimento coletivo de Apatia ou Pânico.", dx: -85, dy: -55, branchId: "engenheiro_subconsciente" },
      { id:"viz_6_s16", label:"Eco Corrompido", tier:"support", cost: 10, requires:["viz_6_b8"],
        description:"Modificador (+1 Fio Corrompido). Gatilho causa crise de estresse de 1d6 Dano Psíquico e incapacidade de focar por 1h.", dx: 0, dy: -95, branchId: "engenheiro_subconsciente" }
    ]
  },
  // ── SEQ 5: O ANDARILHO DOS SONHOS ──────────────────────────────────────────────────
  {
    id: "viz_5", seqNum: 5,
    label: "O Andarilho dos Sonhos",
    focus: "Travessia dos Sonhos · Salto de Consciências · Cirurgia de Mitos",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"viz_5_core", label:"A Consciência Desdobrada", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Nodos Base custam 15 PA, Evoluções custam 10 PA, e Keystones custam 20 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Fantasma Onírico
      { id:"viz_5_b1", label:"Travessia dos Sonhos", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Movimento (4 PE). Entra incorpóreo no sonho de criatura inteligente adormecida/hipnotizada; imune a ataques físicos.", dx: -220, dy: -150, branchId: "fantasma_onirico" },
      { id:"viz_5_s1", label:"Refúgio Intangível", tier:"support", cost: 20, requires:["viz_5_b1"],
        description:"Modificador (Nenhum). Travessia pode ser usada como Reação ao ser atacado, pulando para sonho de aliado/inimigo adormecido próximo, anulando o dano.", dx: -85, dy: -55, branchId: "fantasma_onirico" },
      { id:"viz_5_s2", label:"Parasita Subconsciente", tier:"support", cost: 20, requires:["viz_5_b1"],
        description:"Modificador (Nenhum). A cada rodada no sonho do alvo, drena silenciosamente e recupera 1d6 PE ou PV.", dx: 0, dy: -95, branchId: "fantasma_onirico" },

      { id:"viz_5_b2", label:"Salto de Consciências", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Principal (5 PE). Enquanto em sonho, salta diretamente para o sonho de outra criatura dormindo a até 500m.", dx: -130, dy: -230, branchId: "fantasma_onirico" },
      { id:"viz_5_s3", label:"Despertar Violento", tier:"support", cost: 20, requires:["viz_5_b2"],
        description:"Modificador (Nenhum). Ao sair do sonho p/ plano físico, causa 2d8 Dano Psíquico e deixa inimigo Atordoado no primeiro turno.", dx: -85, dy: -55, branchId: "fantasma_onirico" },
      { id:"viz_5_s4", label:"Contrabando Onírico", tier:"support", cost: 20, requires:["viz_5_b2"],
        description:"Modificador (+2 PE). Leva objetos físicos ou aliado voluntário consigo para dentro do sonho e através de saltos.", dx: 0, dy: -95, branchId: "fantasma_onirico" },

      // Ramo 2: O Arquiteto da Vontade
      { id:"viz_5_b3", label:"Alteração Subconsciente", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Ritual 1min (6 PE + 2 Fios de Influência). Planta ideia, desejo ou emoção falsa no âmago do alvo (Vontade DT 5).", dx: -10, dy: -225, branchId: "arquiteto_vontade" },
      { id:"viz_5_s5", label:"Dissonância Punitiva", tier:"support", cost: 20, requires:["viz_5_b3"],
        description:"Modificador (Nenhum). Se alvo agir contra a Alteração, sofre colapso mental de 2d10 Dano Psíquico instantâneo.", dx: -85, dy: -55, branchId: "arquiteto_vontade" },
      { id:"viz_5_s6", label:"Gatilho de Fidelidade", tier:"support", cost: 20, requires:["viz_5_b3"],
        description:"Modificador (Nenhum). Planta ideia 'Eu sou seu mestre' em combate; alvo vira Aliado Leal usando todas suas habilidades contra inimigos.", dx: 0, dy: -95, branchId: "arquiteto_vontade" },

      { id:"viz_5_b4", label:"Guiar a Mente", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Principal (3 PE). Altera cenário do sonho para interrogar alvo; disputa Razão+Oc vs Vontade revela segredos/senhas.", dx: 120, dy: -210, branchId: "arquiteto_vontade" },
      { id:"viz_5_s7", label:"Extração de Fios", tier:"support", cost: 20, requires:["viz_5_b4"],
        description:"Modificador (Nenhum). Sucesso no Guidance prende automaticamente 3 Fios de Influência permanentes na mente do alvo.", dx: -85, dy: -55, branchId: "arquiteto_vontade" },
      { id:"viz_5_s8", label:"Labirinto Espelhado", tier:"support", cost: 20, requires:["viz_5_b4"],
        description:"Modificador (+2 PE). Tranca alvo no sonho em um pesadelo: sofre 1d8 Dano Psíquico/turno até passar em Vontade Extrema.", dx: 0, dy: -95, branchId: "arquiteto_vontade" },

      // Ramo 3: O Cirurgião de Mitos
      { id:"viz_5_b5", label:"Psicanálise de Risco", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Principal (5 PE). Cura 3 Sanidade de aliado ou reverte Perda de Controle/Forma Mítica se mente for aberta voluntariamente.", dx: 220, dy: -145, branchId: "cirurgiao_mitos" },
      { id:"viz_5_s9", label:"Tratamento Fracionado", tier:"support", cost: 20, requires:["viz_5_b5"],
        description:"Modificador (Nenhum). Aplica cura ao longo de 3 rodadas; concede +3 Dados na próxima rolagem de Vontade do aliado.", dx: -85, dy: -55, branchId: "cirurgiao_mitos" },
      { id:"viz_5_s10", label:"Sutura Rápida", tier:"support", cost: 20, requires:["viz_5_b5"],
        description:"Modificador (Nenhum). Cura Sanidade como Ação Bônus em emergência; aliado fica Exausto por 1 rodada.", dx: 0, dy: -95, branchId: "cirurgiao_mitos" },

      { id:"viz_5_b6", label:"Absorção de Mácula", tier:"base", cost: 30, requires:["viz_5_core"],
        description:"Principal (3 PE). Puxa Perda de Controle do alvo para si; exige Vontade DT 5 ou absorve loucura/mutação 1 rodada.", dx: 230, dy: 20, branchId: "cirurgiao_mitos" },
      { id:"viz_5_s11", label:"Filtro Etérico", tier:"support", cost: 20, requires:["viz_5_b6"],
        description:"Modificador (Nenhum). Reduz qualquer Dano Psíquico recebido pela Absorção de Mácula pela metade.", dx: -85, dy: -55, branchId: "cirurgiao_mitos" },
      { id:"viz_5_s12", label:"Colheita de Trauma", tier:"support", cost: 20, requires:["viz_5_b6"],
        description:"Modificador (Nenhum). Suga loucura com sucesso e ganha instantaneamente 2 Fios Corrompidos prontos para uso.", dx: 0, dy: -95, branchId: "cirurgiao_mitos" }
    ]
  },
  // ── SEQ 4: O MANIPULADOR ───────────────────────────────────────────────────────────
  {
    id: "viz_4", seqNum: 4,
    label: "O Manipulador",
    focus: "Persona Virtual · Instilar Praga Mental · Garras Psíquicas",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"viz_4_core", label:"O Soberano da Psique", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. O jogador escolhe UM Nodo Base gratuitamente ao entrar na Sequência. Os demais custam 15 PA, e as Evoluções 10 PA.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Exército de um Homem Só
      { id:"viz_4_b1", label:"Criar Persona Virtual", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Bônus (2 PE por Persona). Fragmenta consciência (max 13 clones). Fios Mentais igual à Razão; gasta 1 p/ anular ataque mental/ilusão ou manter concentração.", dx: -220, dy: -150, branchId: "exercito_um_homem" },
      { id:"viz_4_s1", label:"Persona Ofensiva", tier:"support", cost: 20, requires:["viz_4_b1"],
        description:"Modificador (1 Fio Mental). Projeta clone mental: causa 2d8 Dano Psíquico e deixa inimigo Confuso.", dx: -85, dy: -55, branchId: "exercito_um_homem" },
      { id:"viz_4_s2", label:"Regeneração Cognitiva", tier:"support", cost: 20, requires:["viz_4_b1"],
        description:"Modificador (Nenhum). No início de cada turno, se estiver com zero Fios Mentais, gera 1 Fio Mental gratuitamente.", dx: 0, dy: -95, branchId: "exercito_um_homem" },

      { id:"viz_4_b2", label:"Passeio na Consciência", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Movimento (3 PE). Desfaz corpo e ressurge a até 500m de distância via subconsciente coletivo; teleporte indetectável.", dx: -130, dy: -230, branchId: "exercito_um_homem" },
      { id:"viz_4_s3", label:"Viagem em Grupo", tier:"support", cost: 20, requires:["viz_4_b2"],
        description:"Modificador (+2 PE por aliado). Engloba grupo e leva-os fisicamente com você no Passeio na Consciência.", dx: -85, dy: -55, branchId: "exercito_um_homem" },
      { id:"viz_4_s4", label:"Invasão da Ilha Mental", tier:"support", cost: 20, requires:["viz_4_b2"],
        description:"Modificador (Nenhum). Invale Ilha Mental do inimigo (ambos inertes por 1 rodada). Teste disputado extrai segredo/código.", dx: 0, dy: -95, branchId: "exercito_um_homem" },

      // Ramo 2: A Pandemia da Loucura
      { id:"viz_4_b3", label:"Instilar Praga Mental", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Principal (4 PE). Infecta com doença psíquica; causa 1d6 Dano Psíquico/rodada e é contagiosa a até 3m (Vontade DT 5).", dx: -10, dy: -225, branchId: "pandemia_loucura" },
      { id:"viz_4_s5", label:"Sintomas Físicos", tier:"support", cost: 20, requires:["viz_4_b3"],
        description:"Modificador (Nenhum). Afeta corpo psicossomaticamente: infectados adquirem a condição Envenenado (-1 testes físicos).", dx: -85, dy: -55, branchId: "pandemia_loucura" },
      { id:"viz_4_s6", label:"Peste Explosiva", tier:"support", cost: 20, requires:["viz_4_b3"],
        description:"Modificador (Nenhum). Se infectado morrer, cérebro explode causando 2d10 Dano Psíquico em área a até 5 metros.", dx: 0, dy: -95, branchId: "pandemia_loucura" },

      { id:"viz_4_b4", label:"Tempestade Mental", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Completa (5 PE). Libera furacão em 15m. Causa 3d8 Dano Psíquico e quebra barreiras mentais de nível 5-.", dx: 120, dy: -210, branchId: "pandemia_loucura" },
      { id:"viz_4_s7", label:"Foco Seletivo", tier:"support", cost: 20, requires:["viz_4_b4"],
        description:"Modificador (+1 PE). Escolhe aliados dentro da área de efeito para serem completamente imunes à Tempestade.", dx: -85, dy: -55, branchId: "pandemia_loucura" },
      { id:"viz_4_s8", label:"Colheita de Loucura", tier:"support", cost: 20, requires:["viz_4_b4"],
        description:"Modificador (Nenhum). Cada inimigo que sofrer dano total ou parcial da Tempestade Mental gera 1 Fio Corrompido.", dx: 0, dy: -95, branchId: "pandemia_loucura" },

      { id:"viz_4_b5", label:"Toque do Psiquiatra", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Principal (4 PE). Cura 3d10 Dano Psíquico ou remove maldições/posses/Degradação de nível 5-.", dx: 220, dy: -145, branchId: "pandemia_loucura" },
      { id:"viz_4_s9", label:"Cirurgia da Alma", tier:"support", cost: 20, requires:["viz_4_b5"],
        description:"Modificador (+2 PE). Amputa emoção específica (ex: Medo do aliado, ou Raiva do inimigo) por toda a cena.", dx: -85, dy: -55, branchId: "pandemia_loucura" },
      { id:"viz_4_s10", label:"Catarse Reversa", tier:"support", cost: 20, requires:["viz_4_b5"],
        description:"Modificador (Nenhum). No próximo turno (Ação Bônus), injeta o trauma curado como Dano Psíquico em um inimigo.", dx: 0, dy: -95, branchId: "pandemia_loucura" },

      // Ramo 3: O Avatar do Dragão
      { id:"viz_4_b6", label:"Sopro do Dragão Mental", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Principal (4 PE). Cone 10m: 3d6 Dano Psíquico e Vontade (DT 5) ou Atordoado 1t. Forma Mítica: 0 PE Ação Bônus.", dx: 230, dy: 20, branchId: "avatar_dragao" },
      { id:"viz_4_s11", label:"Sopro Congelante", tier:"support", cost: 20, requires:["viz_4_b6"],
        description:"Modificador (Nenhum). Em vez de Atordoar, congela sinapses: alvos adquirem a condição Lento por 2 rodadas.", dx: -85, dy: -55, branchId: "avatar_dragao" },
      { id:"viz_4_s12", label:"Foco Devastador", tier:"support", cost: 20, requires:["viz_4_b6"],
        description:"Modificador (Nenhum). Cone vira linha 20m, dano sobe para 5d6 e ignora quaisquer resistências/armaduras mentais.", dx: 0, dy: -95, branchId: "avatar_dragao" },

      { id:"viz_4_b7", label:"Privação Mental", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Principal (5 PE). Pavor dracônico 20m. Vontade (DT 5) ou colapso cognitivo (1d4: 1. Paralisado, 2. Inconsciente, 3. Amedrontado, 4. Adoração).", dx: 170, dy: 145, branchId: "avatar_dragao" },
      { id:"viz_4_s13", label:"Vácuo de Ação", tier:"support", cost: 20, requires:["viz_4_b7"],
        description:"Modificador (Nenhum). Inimigos que falharem na Privação Mental perdem a Ação Principal no próximo turno.", dx: -85, dy: -55, branchId: "avatar_dragao" },
      { id:"viz_4_s14", label:"Colheita de Adoradores", tier:"support", cost: 20, requires:["viz_4_b7"],
        description:"Modificador (Nenhum). Cada inimigo que virar adorador fanático gera 1 Fio de Influência.", dx: 0, dy: -95, branchId: "avatar_dragao" },

      { id:"viz_4_b8", label:"Garras Psíquicas", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Bônus (2 PE). Garras etéreas por 3 turnos: Ignora Armadura; metade do dano vai para PV e metade para Sanidade.", dx: 45, dy: 220, branchId: "avatar_dragao" },
      { id:"viz_4_s15", label:"Agarrão Mental", tier:"support", cost: 20, requires:["viz_4_b8"],
        description:"Modificador (Nenhum). Ao acertar com as garras, gasta 1 PE e obriga teste de Vontade ou deixa alvo Imobilizado.", dx: -85, dy: -55, branchId: "avatar_dragao" },
      { id:"viz_4_s16", label:"Rasgar o Véu", tier:"support", cost: 20, requires:["viz_4_b8"],
        description:"Modificador (Nenhum). Seus ataques com Garras Psíquicas atingem criaturas no Mundo Espiritual, em sonhos ou incorpóreas.", dx: 0, dy: -95, branchId: "avatar_dragao" },

      // Ramo 4: O Arquiteto do Subconsciente
      { id:"viz_4_b9", label:"Alteração Subconsciente", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Ritual 1min (6 PE + 2 Fios). Planta ideia, desejo ou emoção falsa no alvo (Vontade DT 6). Ele agirá por semanas acreditando ser ideia sua.", dx: 110, dy: 300, branchId: "arquiteto_subconsciente" },
      { id:"viz_4_s17", label:"Dissonância Punitiva", tier:"support", cost: 20, requires:["viz_4_b9"],
        description:"Modificador (Nenhum). Se o alvo lutar contra a Alteração, sofre colapso mental de 2d10 Dano Psíquico paralisante.", dx: -85, dy: -55, branchId: "arquiteto_subconsciente" },
      { id:"viz_4_s18", label:"Gatilho de Fidelidade", tier:"support", cost: 20, requires:["viz_4_b9"],
        description:"Modificador (Nenhum). Planta 'Eu sou seu verdadeiro mestre' em combate; alvo vira Aliado Leal contra os antigos companheiros.", dx: 0, dy: -95, branchId: "arquiteto_subconsciente" },

      { id:"viz_4_b10", label:"Guiar a Mente", tier:"base", cost: 30, requires:["viz_4_core"],
        description:"Principal (3 PE). Altera cenário do sonho/mente para interrogar alvo; disputa Razão + Oc/Lábia vs Vontade revela segredos.", dx: 0, dy: 380, branchId: "arquiteto_subconsciente" },
      { id:"viz_4_s19", label:"Extração de Fios", tier:"support", cost: 20, requires:["viz_4_b10"],
        description:"Modificador (Nenhum). Sucesso no Guidance prende automaticamente 3 Fios de Influência permanentes na mente do alvo.", dx: -85, dy: -55, branchId: "arquiteto_subconsciente" },
      { id:"viz_4_s20", label:"Labirinto Espelhado", tier:"support", cost: 20, requires:["viz_4_b10"],
        description:"Modificador (+2 PE). Tranca portal do sonho; alvo fica preso sofrendo 1d6 Dano Psíquico/rodada até passar em Vontade Divina DT 6.", dx: 0, dy: -95, branchId: "arquiteto_subconsciente" }
    ]
  },
  // ── SEQ 3: O TECELÃO DE SONHOS ──────────────────────────────────────────────────────
  {
    id: "viz_3", seqNum: 3,
    label: "O Tecelão de Sonhos",
    focus: "Ilusões Letais · Mitos Coletivos · Praga Cósmica",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"viz_3_core", label:"A Mente Criadora", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. (0 PA). O seu subconsciente agora é um cinzel capaz de esculpir realidades.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Arquiteto do Real
      { id:"viz_3_b1", label:"Tecelagem de Sonhos (Dream Weaving)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Principal (6 PE + 2 Fios). Raio de 20m. Alvos rolam Razão+Autocontrole (DT 5). Se falharem, são sugados para a ilusão e controlados geograficamente.", dx: -220, dy: -150, branchId: "arquiteto_real" },
      { id:"viz_3_s1", label:"Aceitação Inconsciente [Entrada Silenciosa]", tier:"support", cost: 20, requires:["viz_3_b1"],
        description:"Passiva. Sem aviso mágico ao entrar no sonho; alvos racionalizam todos os absurdos ocorridos.", dx: -85, dy: -55, branchId: "arquiteto_real" },
      { id:"viz_3_s2", label:"Pesadelo do Labirinto [Perda de Foco]", tier:"support", cost: 20, requires:["viz_3_b1"],
        description:"Modificador (+3 PE). Alvos no sonho sofrem Desvantagem Absoluta em ataques de longa distância.", dx: 0, dy: -95, branchId: "arquiteto_real" },

      { id:"viz_3_b2", label:"Projeções de Lendas (Legendary Projections)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Bônus (4 PE). Dentro da Tecelagem, conjura monstros ou heróis. Alvo gasta ações e sofre 3d8 Dano Psíquico ao atacar a projeção.", dx: -130, dy: -230, branchId: "arquiteto_real" },
      { id:"viz_3_s3", label:"Erosão de Defesas [Fadiga Psicológica]", tier:"support", cost: 20, requires:["viz_3_b2"],
        description:"Passiva. Defesa e Defesa Mental do alvo sofrem redutor permanente de -1 a cada turno de Dano Psíquico da Projeção.", dx: -85, dy: -55, branchId: "arquiteto_real" },
      { id:"viz_3_s4", label:"Mimetismo de Habilidade [Ataque de Mentira]", tier:"support", cost: 20, requires:["viz_3_b2"],
        description:"Modificador (+4 PE). Projeções imitam habilidades supremas e causam dano puramente neurológico que ignora 100% de armaduras.", dx: 0, dy: -95, branchId: "arquiteto_real" },

      { id:"viz_3_b3", label:"Morte Biológica por Pavor", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Passiva Absoluta. Se o Dano Psíquico de Projeções/sonhos reduzir os PVs do alvo a zero, ele sofre Morte Imediata por colapso nervoso.", dx: -10, dy: -225, branchId: "arquiteto_real" },
      { id:"viz_3_s5", label:"Choque Fantasma [Dano Psicossomático]", tier:"support", cost: 20, requires:["viz_3_b3"],
        description:"Modificador (Nenhum). Ao simular amputação sem matar, alvo fica Atordoado ou Imobilizado por 1d4 rodadas por comando neurológico.", dx: -85, dy: -55, branchId: "arquiteto_real" },
      { id:"viz_3_s6", label:"Parada Cardíaca Tática [Limiar do Abismo]", tier:"support", cost: 20, requires:["viz_3_b3"],
        description:"Reação (+1 Fio de Influência). Se o alvo estiver com <20% PV, nova Projeção força teste de Vontade (DT 5) ou morte instantânea.", dx: 0, dy: -95, branchId: "arquiteto_real" },

      { id:"viz_3_b4", label:"Vazamento Subconsciente", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Passiva. Clima emocional (Tristeza/Pavor/Raiva) asfixia mentes de inimigos no sonho, enfraquecendo sua combatividade.", dx: 120, dy: -210, branchId: "arquiteto_real" },
      { id:"viz_3_s7", label:"Corrupção Ambiental [O Ar Tóxico]", tier:"support", cost: 20, requires:["viz_3_b4"],
        description:"Passiva. Inimigos que cruzarem o espaço do sonho ganham 1 ponto de Corrupção Mítica a cada rodada.", dx: -85, dy: -55, branchId: "arquiteto_real" },
      { id:"viz_3_s8", label:"Sintonia de Personalidade [Lavagem Cerebral Passiva]", tier:"support", cost: 20, requires:["viz_3_b4"],
        description:"Modificador (+3 PE). Sentimento de lealdade cega faz inimigos de apoio mudarem de lado após 2 rodadas na névoa.", dx: 0, dy: -95, branchId: "arquiteto_real" },

      // Ramo 2: O Leviatã do Mar e da Identidade
      { id:"viz_3_b5", label:"O Caminho do Éter (True Stroll)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Movimento (4 PE). Mergulha no Subconsciente Coletivo e emerge na mente de qualquer criatura a até 1 km, transpassando barreiras.", dx: 220, dy: -145, branchId: "leviata_identidade" },
      { id:"viz_3_s9", label:"Infiltração em Legião [Contrabando]", tier:"support", cost: 20, requires:["viz_3_b5"],
        description:"Modificador (+3 PE por aliado). Permite arrastar os corpos de sua equipe inteira através do Mar Coletivo.", dx: -85, dy: -55, branchId: "leviata_identidade" },
      { id:"viz_3_s10", label:"Evasão Subconsciente [Mergulho Defensivo]", tier:"support", cost: 20, requires:["viz_3_b5"],
        description:"Reação (+2 PE). Mergulha no subconsciente de lacaio no milésimo anterior a golpe fatal, anulando o dano.", dx: 0, dy: -95, branchId: "leviata_identidade" },

      { id:"viz_3_b6", label:"Encarnação Autônoma (Living Personas)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Ritual 10min (10 PE). Transmuta personas virtuais em entidades de carne no mundo real. Morte da persona não causa feedback.", dx: 230, dy: 20, branchId: "leviata_identidade" },
      { id:"viz_3_s11", label:"Sincronização Senciente [Espionagem]", tier:"support", cost: 20, requires:["viz_3_b6"],
        description:"Passiva. Compartilha visão, audição e telepatia constante com todas as Personas Vivas simultaneamente.", dx: -85, dy: -55, branchId: "leviata_identidade" },
      { id:"viz_3_s12", label:"O Ladrão de Histórias [Mimetismo]", tier:"support", cost: 20, requires:["viz_3_b6"],
        description:"Modificador (+4 PE). Arranca memórias e a identidade passada do alvo, criando persona idêntica para infiltração.", dx: 0, dy: -95, branchId: "leviata_identidade" },

      { id:"viz_3_b7", label:"Ascensão das Marionetes (Evolution)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Passiva. Personas Vivas podem consumir poções e herdar habilidades do Visionário (Seq. 9 a 5) autonomamente.", dx: 170, dy: 145, branchId: "leviata_identidade" },
      { id:"viz_3_s13", label:"Herança Muscular [Maestria Instantânea]", tier:"support", cost: 20, requires:["viz_3_b7"],
        description:"Passiva. Personas herdam todas as suas proficiências acadêmicas, de combate e de resistência automaticamente.", dx: -85, dy: -55, branchId: "leviata_identidade" },
      { id:"viz_3_s14", label:"Escudo Ablativo de Alma [Ressurreição]", tier:"support", cost: 20, requires:["viz_3_b7"],
        description:"Passiva Absoluta. Ao ser desintegrado fisicamente, sua consciência toma o corpo de sua persona de nível mais alto.", dx: 0, dy: -95, branchId: "leviata_identidade" },

      { id:"viz_3_b8", label:"Abdução Subconsciente (Abduction)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Principal (8 PE). Alvo falha em Vontade (DT 5) e é tragado ao Mar Coletivo por 1d3 rodadas. Retorna sofrendo 4d10 Dano Psíquico.", dx: 45, dy: 220, branchId: "leviata_identidade" },
      { id:"viz_3_s15", label:"O Descarte Tático [Remoção Espacial]", tier:"support", cost: 20, requires:["viz_3_b8"],
        description:"Modificador (+2 PE). Ejeta o inimigo abduzido a até 1 km de distância do combate, isolando-o de sua equipe.", dx: -85, dy: -55, branchId: "leviata_identidade" },
      { id:"viz_3_s16", label:"Cofre de Sombras [Proteção]", tier:"support", cost: 20, requires:["viz_3_b8"],
        description:"Modificador (Nenhum). Abduz e oculta artefatos ou aliados no Mar Coletivo; apenas você sabe a coordenada mental.", dx: 0, dy: -95, branchId: "leviata_identidade" },

      // Ramo 3: A Praga Cósmica e a Reescrita da Alma
      { id:"viz_3_b9", label:"Tempestade da Praga (Plague Storm)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Completa (10 PE). Raio de 30m. Causa 5d10 Dano Psíquico e concede passivamente 1d4 Corrupção aos alvos engolfados.", dx: 110, dy: 300, branchId: "praga_reescrita" },
      { id:"viz_3_s17", label:"O Terror dos Anjos [Fadiga Divina]", tier:"support", cost: 20, requires:["viz_3_b9"],
        description:"Modificador (+3 PE). Alvos Semideuses/Anjos perdem 2d6 PE/rodada para conter mutação e defendem sob Desvantagem.", dx: -85, dy: -55, branchId: "praga_reescrita" },
      { id:"viz_3_s18", label:"Erosão Tangível [Dano Material Irreal]", tier:"support", cost: 20, requires:["viz_3_b9"],
        description:"Modificador (+4 PE). Tempestade causa 3d8 Dano Físico (Ácido) derretendo armaduras, espadas e estruturas.", dx: 0, dy: -95, branchId: "praga_reescrita" },

      { id:"viz_3_b10", label:"Invisibilidade Psicológica Absoluta", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Bônus (5 PE). Ocultação cega radares e intuições de perigo divinas. Alvos não conseguem registrar seu nome ou local.", dx: 0, dy: 380, branchId: "praga_reescrita" },
      { id:"viz_3_s19", label:"O Corte no Vazio [Ponto Cego]", tier:"support", cost: 20, requires:["viz_3_b10"],
        description:"Passiva. Ataque inicial da invisibilidade acerta automaticamente com +4d10 de Dano Psíquico ou Físico.", dx: -85, dy: -55, branchId: "praga_reescrita" },
      { id:"viz_3_s20", label:"A Miragem Residual [Falsa Presença]", tier:"support", cost: 20, requires:["viz_3_b10"],
        description:"Modificador (+2 PE). Deixa cópia cognitiva fantasma ao sumir; inimigos gastam ataques contra a miragem.", dx: 0, dy: -95, branchId: "praga_reescrita" },

      { id:"viz_3_b11", label:"Interferência de Psique", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Reação (6 PE). Alvo falha em Vontade (DT 5) e tem comando motor de magia ou ataque desviado contra o próprio aliado.", dx: -100, dy: 290, branchId: "praga_reescrita" },
      { id:"viz_3_s21", label:"O Fio da Guilhotina [Paradoxo]", tier:"support", cost: 20, requires:["viz_3_b11"],
        description:"Modificador (Nenhum). Se alvo resistir, sofre 4d8 Dano Psíquico Verdadeiro pelo atrito dos fios na alma.", dx: -85, dy: -55, branchId: "praga_reescrita" },
      { id:"viz_3_s22", label:"Hackeamento de Marionetes", tier:"support", cost: 20, requires:["viz_3_b11"],
        description:"Modificador (+3 PE). Toma o controle de todas as invocações (esqueletos, elementais) do mago alvo por 1 cena.", dx: 0, dy: -95, branchId: "praga_reescrita" },

      { id:"viz_3_b12", label:"Pesadelo Feito Carne (Flesh-Woven)", tier:"base", cost: 30, requires:["viz_3_core"],
        description:"Principal (8 PE + 2 Fios). Materializa no mundo físico o medo mais profundo do alvo como criatura de elite.", dx: -200, dy: 200, branchId: "praga_reescrita" },
      { id:"viz_3_s23", label:"O Trauma Amplificado [Pavor]", tier:"support", cost: 20, requires:["viz_3_b12"],
        description:"Passiva. Pesadelo físico inflige o dobro do dano total contra o hospedeiro que o idealizou.", dx: -85, dy: -55, branchId: "praga_reescrita" },
      { id:"viz_3_s24", label:"Dissolução Explosiva [Onda]", tier:"support", cost: 20, requires:["viz_3_b12"],
        description:"Passiva. Ao morrer, pesadelo explode em raio de 10m causando 3d10 Dano Psíquico nas mentes inimigas.", dx: 0, dy: -95, branchId: "praga_reescrita" }
    ]
  },
  // ── SEQ 2: O DISCERNIDOR ────────────────────────────────────────────────────────────
  {
    id: "viz_2", seqNum: 2,
    label: "O Discernidor",
    focus: "Causalidade · Idealismo Puro · Labirintos Geométricos",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"viz_2_core", label:"O Discernidor", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. (0 PA). Permite Metamorfose Conceitual (assumir Forma Mítica alheia e conjurar suas Magias Supremas com d6+d10).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Tribunal da Causalidade e do Destino
      { id:"viz_2_b1", label:"Discernimento Absoluto (Discernment)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Livre (6 PE). Revela identidade, vulnerabilidade e destino de alvo, ignorando invisibilidade, ocultações ou imunidades.", dx: -220, dy: -150, branchId: "tribunal_causalidade" },
      { id:"viz_2_s1", label:"Compartilhamento de Fraqueza [Mira]", tier:"support", cost: 20, requires:["viz_2_b1"],
        description:"Modificador (Nenhum). Próximos 3 turnos: grupo ganha +3 Sucessos Fixos em acertos/danos contra a vulnerabilidade do alvo.", dx: -85, dy: -55, branchId: "tribunal_causalidade" },
      { id:"viz_2_s2", label:"Quebra de Domínio [Anulação]", tier:"support", cost: 20, requires:["viz_2_b1"],
        description:"Modificador (+4 PE). Domínios, dimensões de bolso e labirintos de ilusão inimigos são trincados e desfeitos.", dx: 0, dy: -95, branchId: "tribunal_causalidade" },

      { id:"viz_2_b2", label:"Julgamento do Medo Primordial", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Principal (8 PE). Injeta a fobia cósmica no córtex. Causa 7d10 Dano Psíquico Agravado e ignora escudos/armaduras.", dx: -130, dy: -230, branchId: "tribunal_causalidade" },
      { id:"viz_2_s3", label:"Colapso do Córtex [Choque]", tier:"support", cost: 20, requires:["viz_2_b2"],
        description:"Modificador (Nenhum). Se arrancar mais de 40 PV do alvo, ele fica com a Condição Paralisado por 1 rodada.", dx: -85, dy: -55, branchId: "tribunal_causalidade" },
      { id:"viz_2_s4", label:"Eco de Terror [Doença Traumática]", tier:"support", cost: 20, requires:["viz_2_b2"],
        description:"Passiva (+3 PE). Alvo infectado sofre 2d10 Dano Psíquico Contínuo no início de cada turno subsequente.", dx: 0, dy: -95, branchId: "tribunal_causalidade" },

      { id:"viz_2_b3", label:"Interceptação Causal (Interception)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Reação (10 PE). Enxerga causa e efeito; reescreve ataque letal a Dano Zero e contra-ataca com 4d12 Dano Psíquico.", dx: -10, dy: -225, branchId: "tribunal_causalidade" },
      { id:"viz_2_s5", label:"Espelhamento Causal [Fogo Amigo]", tier:"support", cost: 20, requires:["viz_2_b3"],
        description:"Modificador (+3 PE). Redireciona o ataque Ultimate do Chefe para atingir as próprias fileiras inimigas.", dx: -85, dy: -55, branchId: "tribunal_causalidade" },
      { id:"viz_2_s6", label:"O Passo que Nunca Ocorreu", tier:"support", cost: 20, requires:["viz_2_b3"],
        description:"Modificador (Nenhum). Inverte movimento: repele teleporte/investida inimiga de volta à origem e aplica Imobilizado.", dx: 0, dy: -95, branchId: "tribunal_causalidade" },

      { id:"viz_2_b4", label:"Destruição do Engano Absoluto", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Completa (12 PE). Raio de 100m: todas as ilusões, clones, ocultações e invisibilidades mágicas são desintegradas.", dx: 120, dy: -210, branchId: "tribunal_causalidade" },
      { id:"viz_2_s7", label:"Punição aos Cegos [Dano por Mentir]", tier:"support", cost: 20, requires:["viz_2_b4"],
        description:"Modificador (Nenhum). Cada fraude destruída causa 4d10 Dano Verdadeiro na alma do conjurador responsável.", dx: -85, dy: -55, branchId: "tribunal_causalidade" },
      { id:"viz_2_s8", label:"Clarividência Coletiva [Bênção]", tier:"support", cost: 20, requires:["viz_2_b4"],
        description:"Modificador (+2 PE). Grupo ganha Imunidade a Surpresas e ignora penalidades de cegueira/breu por 3 rodadas.", dx: 0, dy: -95, branchId: "tribunal_causalidade" },

      // Ramo 2: O Idealismo Puro (A Autoridade do Ego)
      { id:"viz_2_b5", label:"Autoridade do Idealismo Puro (Idealism)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Bônus (8 PE + 1 Corrupção opcional). Ignora penalidades físicas/mutilações; dobra For/Int/Def; ataques causam 6d10 Dano.", dx: 220, dy: -145, branchId: "idealismo_puro" },
      { id:"viz_2_s9", label:"O Gigante Conceitual [A Montanha]", tier:"support", cost: 20, requires:["viz_2_b5"],
        description:"Modificador (+3 PE). Seus golpes corpo a corpo ganham Área de Efeito de 10m de raio.", dx: -85, dy: -55, branchId: "idealismo_puro" },
      { id:"viz_2_s10", label:"Imunidade a Metamorfose [A Lei]", tier:"support", cost: 20, requires:["viz_2_b5"],
        description:"Passiva. Blinda sua pele contra petrificação, transfiguração ou pestes hostis, que falham ao toque.", dx: 0, dy: -95, branchId: "idealismo_puro" },

      { id:"viz_2_b6", label:"Elevação de Hierarquia (False Ascension)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Completa (15 PE). Mimetiza Seq. 1; ganha +5 Sucessos Fixos e +4d12 Dano por 2 rodadas. Fardo: gera 1d4+1 Corrupção.", dx: 230, dy: 20, branchId: "idealismo_puro" },
      { id:"viz_2_s11", label:"O Milagre de Um Golpe [Seguro]", tier:"support", cost: 20, requires:["viz_2_b6"],
        description:"Modificador (Nenhum). Ao desativar postura após desferir apenas um Ultimate, a Corrupção gerada cai pela metade.", dx: -85, dy: -55, branchId: "idealismo_puro" },
      { id:"viz_2_s12", label:"Puxar do Exterior (Outer Deity) [Tabu]", tier:"support", cost: 20, requires:["viz_2_b6"],
        description:"Modificador (Nenhum). Seus ataques varam defesas e cúpulas. Preço: inflige 5d12 Dano Irredutível em sua barra de Vida.", dx: 0, dy: -95, branchId: "idealismo_puro" },

      { id:"viz_2_b7", label:"Materialização de Conceito", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Reação (6 PE). Adquire Imunidade Absoluta contra o tipo de dano sofrido (Fogo, Corte, etc.) até o fim do turno.", dx: 170, dy: 145, branchId: "idealismo_puro" },
      { id:"viz_2_s13", label:"Escudo de Fé Coletiva [Expansão]", tier:"support", cost: 20, requires:["viz_2_b7"],
        description:"Modificador (+4 PE). Expande a imunidade do tipo de dano para toda a Party in um domo de 10 metros.", dx: -85, dy: -55, branchId: "idealismo_puro" },
      { id:"viz_2_s14", label:"Densidade de Anã Branca [Contra-Ataque]", tier:"support", cost: 20, requires:["viz_2_b7"],
        description:"Modificador (Nenhum). Negar ataque físico corporal faz colisão repelir 4d10 Dano de Contusão no agressor.", dx: 0, dy: -95, branchId: "idealismo_puro" },

      { id:"viz_2_b8", label:"Supressão da Própria Morte (Rejection)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Passiva (10 PE + 1 Sanidade). Revoga morte: levanta de ferida fatal com 40% PV. Limitado a 1 vez por cena.", dx: 45, dy: 220, branchId: "idealismo_puro" },
      { id:"viz_2_s15", label:"O Despertar da Ira [Segundo Fôlego]", tier:"support", cost: 20, requires:["viz_2_b8"],
        description:"Passiva. Na rodada após ressurgir, o custo de todas as suas habilidades arcanas e Ultimates é 0 PE.", dx: -85, dy: -55, branchId: "idealismo_puro" },
      { id:"viz_2_s16", label:"O Vazio na Ficha Inimiga", tier:"support", cost: 20, requires:["viz_2_b8"],
        description:"Modificador (Nenhum). Inimigo que tentou matá-lo perde 20% do PE e ataca sob Desvantagem Absoluta.", dx: 0, dy: -95, branchId: "idealismo_puro" },

      // Ramo 3: O Arquiteto do Vazio e do Labirinto Mental
      { id:"viz_2_b9", label:"O Labirinto de Sonhos (Dream Maze)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Completa (12 PE + 4 Fios). Raio de 50m. Causa 5d10 Dano Psíquico e une mentes. Corrupção de um gera 1 Corrupção em todos.", dx: 110, dy: 300, branchId: "arquiteto_vazio" },
      { id:"viz_2_s17", label:"A Porta dos Segredos [Interrogatório]", tier:"support", cost: 20, requires:["viz_2_b9"],
        description:"Livre. Permite extrair senha, tática ou fraqueza de alvos presos no labirinto sem rolagens.", dx: -85, dy: -55, branchId: "arquiteto_vazio" },
      { id:"viz_2_s18", label:"Distorção Espacial [Fogo Amigo]", tier:"support", cost: 20, requires:["viz_2_b9"],
        description:"Modificador (+3 PE). Projéteis/alvos únicos contra a party curvam espaço e atingem capanga inimigo (DT 5).", dx: 0, dy: -95, branchId: "arquiteto_vazio" },

      { id:"viz_2_b10", label:"Tecelagem de Realidade (Reality Weaving)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Principal (10 PE). Sonho vira realidade física. Cataclismos causam 6d12 Dano Conceitual. Clarividências não percebem farsa.", dx: 0, dy: 380, branchId: "arquiteto_vazio" },
      { id:"viz_2_s19", label:"Mutação Forçada [Reescrita Biológica]", tier:"support", cost: 20, requires:["viz_2_b10"],
        description:"Passiva. Se alvo perder >50% PV sob a Tecelagem, vira Monstro de Sonho escravizado para sua party.", dx: -85, dy: -55, branchId: "arquiteto_vazio" },
      { id:"viz_2_s20", label:"Cenário Indestrutível [Muralha]", tier:"support", cost: 20, requires:["viz_2_b10"],
        description:"Modificador (Nenhum). Constructos criados adquirem dureza de Titânio Divino e não podem ser dissipados.", dx: 0, dy: -95, branchId: "arquiteto_vazio" },

      { id:"viz_2_b11", label:"Percepção Profunda", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Passiva. Raio de 1 km. Mapeia posições e impede emboscadas/surpresas. Reduz rolagens ofensivas inimigas.", dx: -100, dy: 290, branchId: "arquiteto_vazio" },
      { id:"viz_2_s21", label:"Impressão Residual [Rastreio]", tier:"support", cost: 20, requires:["viz_2_b11"],
        description:"Modificador (Nenhum). Enxerga pegadas e dados de Semideuses/Deuses que cruzaram o local nas últimas 48h.", dx: -85, dy: -55, branchId: "arquiteto_vazio" },
      { id:"viz_2_s22", label:"Afogamento no Subconsciente", tier:"support", cost: 20, requires:["viz_2_b11"],
        description:"Bônus (+5 PE). Envia mente do espreitador para as profundezas do Mar; sofre 4d10 Dano Psíquico/rodada (DT 5).", dx: 0, dy: -95, branchId: "arquiteto_vazio" },

      { id:"viz_2_b12", label:"Supressão da Ilha Mental (Mind Island)", tier:"base", cost: 30, requires:["viz_2_core"],
        description:"Principal (8 PE + 2 Fios). Capa ego do líder, tirando suas ações extras, bônus e reações. Divide economia por 2.", dx: -200, dy: 200, branchId: "arquiteto_vazio" },
      { id:"viz_2_s23", label:"Sobrecarga Cognitiva [Dano Punitivo]", tier:"support", cost: 20, requires:["viz_2_b12"],
        description:"Modificador (Nenhum). Se o alvo tentar forçar mágicas ou invocações na supressão, sofre 5d10 Dano Psíquico.", dx: -85, dy: -55, branchId: "arquiteto_vazio" },
      { id:"viz_2_s24", label:"Isolamento Físico e Espiritual", tier:"support", cost: 20, requires:["viz_2_b12"],
        description:"Passiva. Impossibilita o líder alvo de receber curas, buffs ou teleportes defensivos de seus suportes.", dx: 0, dy: -95, branchId: "arquiteto_vazio" }
    ]
  },
  // ── SEQ 1: O AUTOR ──────────────────────────────────────────────────────────────────
  {
    id: "viz_1", seqNum: 1,
    label: "O Autor",
    focus: "Narrativa Divina · Coincidências · Livre-Arbítrio Absoluto",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"viz_1_core", label:"O Autor", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. (0 PA). O escritor da crônica. A realidade segue o roteiro do seu manuscrito.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: A Autoridade da Narrativa (A Pena da Realidade)
      { id:"viz_1_b1", label:"A Pena da Realidade (Envisioning)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Completa (12 PE). Escala de Metrópole. Reescreve evento causador racional. Causa 8d12 Dano Conceitual e impede esquivas.", dx: -220, dy: -150, branchId: "autoridade_narrativa" },
      { id:"viz_1_s1", label:"Narrativa Irracional [Ruptura Cósmica]", tier:"support", cost: 35, requires:["viz_1_b1"],
        description:"Modificador (+1 Corrupção). Escreve paradoxo físico (ex: sangue vira chumbo). Causa 12d12 Dano Verdadeiro.", dx: -85, dy: -55, branchId: "autoridade_narrativa" },
      { id:"viz_1_s2", label:"Roteiro Acelerado [Edição Dinâmica]", tier:"support", cost: 35, requires:["viz_1_b1"],
        description:"Modificador (+4 PE). Dita palavra-chave de destruição com Ação Bônus sem gastar ação principal.", dx: 0, dy: -95, branchId: "autoridade_narrativa" },

      { id:"viz_1_b2", label:"A Lei da Coincidência (Coincidence)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Reação (10 PE). Torce o acaso; ataque letal falha e atinge o próprio conjurador ou aliado causando 6d10 Dano.", dx: -130, dy: -230, branchId: "autoridade_narrativa" },
      { id:"viz_1_s3", label:"O Evento de Extinção (Meteor Strike)", tier:"support", cost: 35, requires:["viz_1_b2"],
        description:"Principal (+6 PE). Chuva de meteoros em 100m inflige 10d10 Dano de Fogo e Impacto.", dx: -85, dy: -55, branchId: "autoridade_narrativa" },
      { id:"viz_1_s4", label:"O Efeito Borboleta [Cadeia Fatal]", tier:"support", cost: 35, requires:["viz_1_b2"],
        description:"Modificador (+3 PE). Coincidência encadeia reações e atinge até 4 inimigos adicionais consecutivamente.", dx: 0, dy: -95, branchId: "autoridade_narrativa" },

      { id:"viz_1_b3", label:"O Sonho de Realidade (Dream of Reality)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Ritual (20 PE). Raio de 1 km. Funde plano de sonhos e matéria. Equipe não envelhece/cansa; inimigos defendem com Desvantagem.", dx: -10, dy: -225, branchId: "autoridade_narrativa" },
      { id:"viz_1_s5", label:"Manifestação de Bestialidade", tier:"support", cost: 35, requires:["viz_1_b3"],
        description:"Bônus (+4 PE). Materializa o Ódio/Pavor inimigo como monstros reais; causam 4d12 Dano Psíquico Contínuo.", dx: -85, dy: -55, branchId: "autoridade_narrativa" },
      { id:"viz_1_s6", label:"Máscaras da Personalidade [Artefatos]", tier:"support", cost: 35, requires:["viz_1_b3"],
        description:"Principal (+5 PE). Solidifica emoções em artefatos; aliados ganham +4 Dados de Vantagem nos atributos.", dx: 0, dy: -95, branchId: "autoridade_narrativa" },

      { id:"viz_1_b4", label:"Reescrita de Cenário (Plot Twist)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Reação (12 PE). Desfaz retroativamente evento letal/TPK ou morte de aliado, recuando narrativa ao turno anterior.", dx: 120, dy: -210, branchId: "autoridade_narrativa" },
      { id:"viz_1_s7", label:"Roubo de Protagonismo [Roubo]", tier:"support", cost: 35, requires:["viz_1_b4"],
        description:"Modificador (+5 PE). Toma o controle do Ultimate do inimigo no acerto crítico e o dispara contra ele.", dx: -85, dy: -55, branchId: "autoridade_narrativa" },
      { id:"viz_1_s8", label:"Epílogo Forçado [O Fim do Capítulo]", tier:"support", cost: 35, requires:["viz_1_b4"],
        description:"Principal (+4 PE). Executa inimigo de elite com <50% PV, deletando-o como poeira literária (Morte Imediata).", dx: 0, dy: -95, branchId: "autoridade_narrativa" },

      // Ramo 2: A Onisciência do Nome e o Conhecimento
      { id:"viz_1_b5", label:"O Roteiro da Alma (The Soul's Script)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Bônus (10 PE). Revela 3 próximos movimentos, fraqueza mecânica e trauma oculto do alvo no Mar Coletivo.", dx: 220, dy: -145, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s9", label:"Edição de Prólogo [Dano Biográfico]", tier:"support", cost: 35, requires:["viz_1_b5"],
        description:"Modificador (+4 PE). Reescreve memória antiga incluindo terror; causa 8d12 Dano Psíquico Verdadeiro.", dx: -85, dy: -55, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s10", label:"Antecipação Perfeita [Leitor Dinâmico]", tier:"support", cost: 35, requires:["viz_1_b5"],
        description:"Passiva. Seu próximo ataque ou defesa contra o alvo tem Sucesso Automático e Crítico Garantido.", dx: 0, dy: -95, branchId: "onisciencia_conhecimento" },

      { id:"viz_1_b6", label:"A Teia de Conhecimento", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Passiva. Download automático dos segredos de qualquer divindade que tente investigar ou rastrear seu passado.", dx: 230, dy: 20, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s11", label:"Sequestro de Destino [Familiaridade]", tier:"support", cost: 35, requires:["viz_1_b6"],
        description:"Modificador (Nenhum). Seus feitiços contra quem já ouviu seu nome ganham +4 Sucessos Fixos.", dx: -85, dy: -55, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s12", label:"Apagamento de Registros [Censura]", tier:"support", cost: 35, requires:["viz_1_b6"],
        description:"Livre (+5 PE). Apaga segredo descoberto por espiões, causando feedback de 3d8 Dano Psíquico na rede.", dx: 0, dy: -95, branchId: "onisciencia_conhecimento" },

      { id:"viz_1_b7", label:"Personagens do Meu Conto (Drafting)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Principal (12 PE). Transforma inimigo em personagem secundário; força-o a realizar ação que beneficie sua party.", dx: 170, dy: 145, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s13", label:"Protagonismo Falso (Jornada do Herói)", tier:"support", cost: 35, requires:["viz_1_b7"],
        description:"Modificador (+2 Tensão). Dobra atributos de general inimigo e o força a atacar as próprias fileiras sob delírio.", dx: -85, dy: -55, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s14", label:"O Papel de Sacrifício [Escudo Vivo]", tier:"support", cost: 35, requires:["viz_1_b7"],
        description:"Reação (+3 PE). Arrasta conselheiro inimigo para a trajetória de ataque letal para defender sua vida.", dx: 0, dy: -95, branchId: "onisciencia_conhecimento" },

      { id:"viz_1_b8", label:"Manipulação Causal de Destinos", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Bônus (8 PE). Sela destinos de 2 alvos por 3 turnos. Dano sofrido por um reflete 100% no outro.", dx: 45, dy: 220, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s15", label:"O Voodoo do Autor [Dano Escalonado]", tier:"support", cost: 35, requires:["viz_1_b8"],
        description:"Modificador (Nenhum). Vincula ilusão a inimigo; atacar a ilusão causa 6d12 Dano Perfurante/Elemental no alvo.", dx: -85, dy: -55, branchId: "onisciencia_conhecimento" },
      { id:"viz_1_s16", label:"Compartilhamento de Bênçãos [Rima]", tier:"support", cost: 35, requires:["viz_1_b8"],
        description:"Modificador (+4 PE). Qualquer poção, regeneração ou armadura em você é espelhado em 100% para toda a equipe.", dx: 0, dy: -95, branchId: "onisciencia_conhecimento" },

      // Ramo 3: O Maestro da Psique
      { id:"viz_1_b9", label:"O Ditame do Livre-Arbítrio", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Principal (14 PE). Alvo falha em Vontade (DT 5) e obedece ordens suicidas jurando ser ato de sua própria vontade.", dx: 110, dy: 300, branchId: "maestro_psique" },
      { id:"viz_1_s17", label:"Racionalização Genial [O Advogado]", tier:"support", cost: 35, requires:["viz_1_b9"],
        description:"Modificador (Nenhum). Alvo controlado usa sua lábia para convencer as próprias tropas de que seu ato faz sentido.", dx: -85, dy: -55, branchId: "maestro_psique" },
      { id:"viz_1_s18", label:"Lealdade Suicida [O Fim]", tier:"support", cost: 35, requires:["viz_1_b9"],
        description:"Modificador (+2 PE). Comando letal (suicídio) faz alvo defender com Desvantagem Absoluta.", dx: 0, dy: -95, branchId: "maestro_psique" },

      { id:"viz_1_b10", label:"Atmosfera de Pensamento Global", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Ritual (20 PE). Escala metropolitana. Dita emoção/desejo para toda a população (deserção/revolução) por meses.", dx: 0, dy: 380, branchId: "maestro_psique" },
      { id:"viz_1_s19", label:"Apatia Bélica [Desarme em Massa]", tier:"support", cost: 35, requires:["viz_1_b10"],
        description:"Completa (+15 PE). Inimigos Semideuses (Seq. 4) ou inferiores perdem hostilidade e largam armas.", dx: -85, dy: -55, branchId: "maestro_psique" },
      { id:"viz_1_s20", label:"A Ira do Povo [Sedição Focada]", tier:"support", cost: 35, requires:["viz_1_b10"],
        description:"Modificador (+4 PE). Infunde ódio cego pelo líder na guarnição inimiga, fazendo-os atacá-lo com fúria.", dx: 0, dy: -95, branchId: "maestro_psique" },

      { id:"viz_1_b11", label:"A Ilusão da Autonomia (Gaslighting)", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Reação (12 PE). Alvo muda de ideia e erra ataque de propósito alegando ter agido de forma tática. Defesa automática.", dx: -100, dy: 290, branchId: "maestro_psique" },
      { id:"viz_1_s21", label:"O Arrependimento Letal [Dano Punitivo]", tier:"support", cost: 35, requires:["viz_1_b11"],
        description:"Modificador (Nenhum). Após errar, alvo sofre 5d12 Dano Psíquico Verdadeiro por culpa e paranoia.", dx: -85, dy: -55, branchId: "maestro_psique" },
      { id:"viz_1_s22", label:"O Antigo Mestre [Troca]", tier:"support", cost: 35, requires:["viz_1_b11"],
        description:"Modificador (+5 PE). Alvo descobre que você era seu mestre ancestral e adere à sua party.", dx: 0, dy: -95, branchId: "maestro_psique" },

      { id:"viz_1_b12", label:"Parasitismo do Mar Coletivo", tier:"base", cost: 50, requires:["viz_1_core"],
        description:"Principal (10 PE). Dilui todo dano mental/sanidade sofrido distribuindo em centenas de cidadãos (derrame).", dx: -200, dy: 200, branchId: "maestro_psique" },
      { id:"viz_1_s23", label:"Bateria de Almas [Sifão Infinito]", tier:"support", cost: 35, requires:["viz_1_b12"],
        description:"Passiva. Drena subconsciente coletivo e recupera 3d10 PE por turno.", dx: -85, dy: -55, branchId: "maestro_psique" },
      { id:"viz_1_s24", label:"Overclock Cerebral [Ações Extras]", tier:"support", cost: 35, requires:["viz_1_b12"],
        description:"Passiva (+2 Corrupção). Concentra em infinitas magias simultâneas e ganha +1 Ação Principal de magia/rodada.", dx: 0, dy: -95, branchId: "maestro_psique" }
    ]
  }
];

// ── KEYSTONES VISIONÁRIO ────────────────────
export const visionaryKeystones: Keystone[] = [
  // SEQ 9
  { id: "viz_key1", label: "A Teia do Controle", cost: 20,
    requires: ["viz_9_b1", "viz_9_b4"],
    description: "Mestre dos Fios: Mantém Fios em até 3 alvos. Ganha Fio mesmo em ataques bloqueados/absorvidos." },
  { id: "viz_key2", label: "O Teatro da Mente", cost: 20,
    requires: ["viz_9_b2", "viz_9_b3"],
    description: "Mestre da Sabotagem: Gastando 3 Fios, induz Dissonância e obriga alvo a atacar o próprio aliado." },
  { id: "viz_key3", label: "A Catarse Reversa", cost: 20,
    requires: ["viz_9_b5", "viz_9_b6"],
    description: "Curandeiro Sádico: Rouba buff místico positivo do inimigo e transfere para aliado. Gera 1 Corrompido." },

  // SEQ 8
  { id: "viz_key4", label: "A Origem da Ideia", cost: 20,
    requires: ["viz_8_b1", "viz_8_b2"],
    description: "Inception: Alvo trata ideia induzida como epifania absoluta e age de forma drástica e violenta." },
  { id: "viz_key5", label: "A Mente Colmeia Menor", cost: 20,
    requires: ["viz_8_b3", "viz_9_core"],
    description: "Compartilha visão tática com aliado. Imunidade a Flanqueado e Ataque Surpresa por toda a cena." },
  { id: "viz_key6", label: "O Diretor Fantasma", cost: 20,
    requires: ["viz_9_core", "viz_8_b2"],
    description: "Sugestões e induções não quebram disfarce ou furtividade enquanto estiver em Observação Passiva." },
  { id: "viz_key7", label: "Análise Preditiva", cost: 20,
    requires: ["viz_9_s2", "viz_8_s1"],
    description: "Cálculo de intenções do Boss por 3 turnos. Todo o grupo ganha +2 Defesa e ignora surpresas dele." },

  // SEQ 7 Superiores
  { id: "viz_key8", label: "A Lobotomia Verbal", cost: 20,
    requires: ["viz_7_b6", "viz_8_b1"],
    description: "Bisturi Psíquico: Deleta memória procedimental. Inimigo perde capacidade de usar magia/arma específica." },
  { id: "viz_key9", label: "O Ladrão de Epifanias", cost: 20,
    requires: ["viz_7_b3", "viz_8_s1"],
    description: "Contra-Feitiço Absoluto: Lê intenção e apaga comando motor. Cancela ação inimiga instantaneamente." },
  { id: "viz_key10", label: "Criação de Sub-Persona", cost: 20,
    requires: ["viz_7_b2", "viz_8_b2", "viz_9_b2"],
    description: "A Persona Dividida: Cria personalidade latente leal. Assume o controle ao dizer palavra-gatilho." },
  { id: "viz_key11", label: "O Pacificador Absoluto", cost: 20,
    requires: ["viz_7_b1", "viz_8_b5"],
    description: "Aura de Placidez (30m): Trégua forçada. Ninguém pode atacar; mentir causa asfixia automática." },
  { id: "viz_key12", label: "Empatia Reversa", cost: 20,
    requires: ["viz_7_b1", "viz_8_b5"],
    description: "Gaslighting Extremo: Convence cérebro de mentira física (inimigo se vê em 1 PV, aliado ferido luta a 100%)." },

  // SEQ 6
  { id: "viz_key13", label: "O Inimigo Imaginário", cost: 20,
    requires: ["viz_6_b1", "viz_6_b3"],
    description: "A Ilusão Múltipla: Torna-se invisível para o alvo e o hipnotiza para lutar contra um monstro ilusório de seus medos por até 3 rodadas (gasta 5 PE)." },
  { id: "viz_key14", label: "O Vírus do Pensamento", cost: 20,
    requires: ["viz_6_b3", "viz_8_b2"],
    description: "O Controle em Cadeia: Ao comandar alvo hipnotizado a atacar aliado, outros que virem testam Vontade (DT 3) ou contraem compulsão de repetir a ordem." },
  { id: "viz_key15", label: "A Escama de Fios Corrompidos", cost: 20,
    requires: ["viz_6_b5", "viz_9_b6"],
    description: "A Defesa Ofensiva: Sempre que a Armadura de Escamas de Dragão absorver ataque, gaste 1 Fio Corrompido para explodir em pulso psíquico de 3m causando 1d10 Dano Psíquico." },
  { id: "viz_key16", label: "O Maestro do Delírio", cost: 20,
    requires: ["viz_6_b1", "viz_6_b8"],
    description: "A Manipulação Mestra: Invisibilidade Psicológica aumenta em +2 a DT para resistir a Gatilho Psicológico ou Hipnose de Batalha contra o alvo." },

  // SEQ 5
  { id: "viz_key17", label: "Onipresença Subconsciente", cost: 40,
    requires: ["viz_5_b1", "viz_5_b2"],
    description: "A Mobilidade Suprema: Permite usar Travessia dos Sonhos e Salto de Consciências em inimigos acordados com pelo menos 1 Fio de Influência preso." },
  { id: "viz_key18", label: "A Origem da Ideia (S5)", cost: 40,
    requires: ["viz_5_b3", "viz_5_b4"],
    description: "A Inception Absoluta: Alteração Subconsciente torna-se permanente, virando traço de personalidade irremovível (curável apenas por Semideus do Visionário/Sol)." },
  { id: "viz_key19", label: "O Divã do Abismo (S5)", cost: 40,
    requires: ["viz_5_b6", "viz_5_b5"],
    description: "O Ataque Psíquico Supremo: Após absorver mácula de aliado, canaliza a corrupção em um grito que causa Dano Psíquico Agravado no inimigo igual ao dano mitigado." },

  // SEQ 4
  { id: "viz_key20", label: "A Origem da Ideia (S4)", cost: 40,
    requires: ["viz_4_b9", "viz_4_b10"],
    description: "A Inception Absoluta: A manipulação se funde à alma do alvo. Alteração Subconsciente torna-se permanente e irremovível (exceto por Semideus/Anjo do Visionário/Sol)." },
  { id: "viz_key21", label: "O Invasor Silencioso", cost: 40,
    requires: ["viz_4_b2", "viz_6_b1"],
    description: "O Assalto Astral: Passeio na Consciência vira Ação Bônus e, ao emergir, você entra automaticamente in Invisibilidade Psicológica sem custo de PE." },
  { id: "viz_key22", label: "Peste Dracônica", cost: 40,
    requires: ["viz_4_b6", "viz_4_b3"],
    description: "A Arma Biológica Mítica: Em Forma Mítica, Sopro do Dragão Mental causa 4d10 de dano e infecta os alvos atingidos com a Praga Mental sem custo extra." },
  { id: "viz_key23", label: "O Inconsciente Armado", cost: 40,
    requires: ["viz_4_b10", "viz_4_b1"],
    description: "O Construtor de Pesadelos: Ao descobrir fobia com Guiar a Mente, gasta 5 PE e 3 Fios Mentais (Personas) para manifestar o pesadelo como criatura física por 1d4 rodadas." },
  { id: "viz_key24", label: "Mente Onipresente", cost: 40,
    requires: ["viz_4_b1", "viz_4_b2"],
    description: "A Singularidade Cognitiva: Limite de Fios Mentais (Personas) dobra (2x Razão). Permite usar Persona Ofensiva em dois inimigos sob uma única Ação Principal." },
  { id: "viz_key25", label: "Paciente Zero", cost: 40,
    requires: ["viz_4_b3", "viz_4_b4"],
    description: "A Pandemia Inevitável: Custo de Instilar Praga reduzido para 2 PE. Pode gastar 1 Fio Mental para forçar a Praga a manifestar sintoma de Pecado Capital (Ira/Luxúria/Avareza)." },
  { id: "viz_key26", label: "O Divã do Abismo (S4)", cost: 40,
    requires: ["viz_4_b5", "viz_5_b6"],
    description: "O Retorno da Loucura: Ao curar a loucura de um aliado, armazena o trauma e, no próximo turno, causa Dano Psíquico Agravado irredutível ao inimigo igual ao valor curado." },

  // SEQ 3
  { id: "viz_key27", label: "O Assassinato de Schrödinger", cost: 40,
    requires: ["viz_3_b10", "viz_3_b1"],
    description: "A Falha da Realidade: Se sofrer dano fatal/crítico, gaste 10 PE em Reação. O ataque atingiu apenas projeção de sonho. Surge a até 20m invisível e intocável, com 0 dano recebido." },
  { id: "viz_key28", label: "A Rede da Pandemia", cost: 40,
    requires: ["viz_3_b9", "viz_3_b6", "viz_8_b3"],
    description: "O Evangelho do Vírus: Ao lançar Tempestade da Praga (12 PE), todas as suas Personas Vivas no continente tornam-se repetidores do feitiço, afetando raio de 10m de cada uma." },
  { id: "viz_key29", label: "O Domínio da Catedral de Vidro", cost: 40,
    requires: ["viz_3_b1", "viz_3_b2", "viz_4_b9"],
    description: "A Troca Equivalente: Ação Completa (20 PE). Sobrepõe Sonho Absoluto por toda a cena. Dita nova Lei (Ex: 'aço é inútil' zera Defesa; 'curar sangra' causa dano). Resistir causa 6d12 Dano físico/rodada." },
  { id: "viz_key30", label: "Soberania sobre a Carne", cost: 40,
    requires: ["viz_3_b11", "viz_3_b5", "viz_9_b6"],
    description: "A Alquimia da Loucura: Ação Principal (12 PE). Cura 100% da vida e traumas do aliado; transfere o flagelo/doença para o Mar do Subconsciente, dissipando o mal." },
  { id: "viz_key31", label: "Diretor da Peça Macabra", cost: 40,
    requires: ["viz_3_b6", "viz_3_b7"],
    description: "O Colecionador de Chefes: Ritual de 1h (15 PE) sobre carcaça de Chefe/Herói recém-morto. Cria Persona Viva com feições dele, retendo 80% dos atributos e magias dele." },
  { id: "viz_key32", label: "A Coroa do Dragão de Cristal", cost: 40,
    requires: ["viz_3_core", "viz_3_b10", "viz_4_b8"],
    description: "A Ruptura do Caos: Bônus (15 PE). Condensa Invisibilidade Absoluta na Forma Mítica de Dragão. Seus ataques com Garras Psíquicas causam 8d12 Dano e não revelam sua presença." },

  // SEQ 2
  { id: "viz_key33", label: "A Rede Onisciente", cost: 40,
    requires: ["viz_2_b11", "viz_3_b6", "viz_8_b3"],
    description: "O Deus na Máquina: Compartilha radar de 1 km com todas as Personas Vivas. Permite canalizar qualquer feitiço a partir de um clone sem limite de distância e sem sofrer feedback se ele morrer." },
  { id: "viz_key34", label: "O Paradoxo da Loucura", cost: 40,
    requires: ["viz_2_b3", "viz_3_b11", "viz_7_b3"],
    description: "O Apagamento do Conhecimento: Reação Mítica (15 PE) após interceptação causal bem-sucedida. Deleta permanentemente a fórmula do feitiço da mente do Boss, causando feedback de 6d10 Dano Psíquico." },
  { id: "viz_key35", label: "A Morte do Ego", cost: 40,
    requires: ["viz_2_b12", "viz_2_b1", "viz_4_b9"],
    description: "O Blecaute Divino: Ação Completa (20 PE + 2 Fios Corrompidos). Impõe amnésia existencial ao Boss por 2 rodadas: ele perde atributos extras, defesas e magias, reduzido a zero dados extras." },
  { id: "viz_key36", label: "A Colisão de Mundos", cost: 40,
    requires: ["viz_2_b9", "viz_2_b10", "viz_3_b9"],
    description: "A Tempestade de Vidro: Ritual Acelerado (30 PE) cria Domínio de 1 km. Qualquer movimento inimigo na área causa 4d12 Dano Psíquico; alvos na área ganham 1 Corrupção por rodada." },
  { id: "viz_key37", label: "A Supremacia do Dragão de Cristal", cost: 40,
    requires: ["viz_2_b5", "viz_3_core", "viz_4_b8"],
    description: "O Avatar da Convicção: Passiva. Reduz a zero o custo de sanidade/vida de usar Idealismo Puro na Forma Mítica de Dragão. Permite Metamorfose Conceitual livre de PE e garras causam 8d12 Dano." },
  { id: "viz_key38", label: "A Troca de Destino", cost: 40,
    requires: ["viz_2_b1", "viz_2_b3", "viz_5_b6"],
    description: "O Xeque-Mate Causal: Reação Extrema (10 PE + 1 Fio Corrompido) a ataque do Boss. O ataque atinge com acerto automático o aliado do Boss mais leal a ele. Boss sofre 6d10 Corrupção." },

  // SEQ 1
  { id: "viz_key39", label: "O Manuscrito 0-08", cost: 65,
    requires: ["viz_1_b1", "viz_1_b2", "viz_3_b5"],
    description: "A Pena Sangrenta: Custo em PE de Pena da Realidade e Lei da Coincidência cai a zero. Dano contra alvo sob fiação causal toma dano máximo (sem rolar). Gera 1 Corrupção irremovível por cena." },
  { id: "viz_key40", label: "A Profecia do Jardim do Éden", cost: 65,
    requires: ["viz_1_b3", "viz_4_b9", "viz_4_b1"],
    description: "O Paraíso Hostil: Ritual (30 PE). Inimigos no Sonho de Realidade perdem estabilidade mítica; seus Ultimates são desativados e ataques contra você causam 10d10 Corrupção neles mesmos." },
  { id: "viz_key41", label: "O Plot Twist Supremo", cost: 65,
    requires: ["viz_1_b4", "viz_1_b11", "viz_key35"],
    description: "O Apagamento do Retcon: Reação (20 PE + 1 Sanidade base) ao TPK ou desastre. Narrativa retrocede ao início do turno; equipe cura 100% e grupo antecipa movimentos inimigos com Vantagem." },
  { id: "viz_key42", label: "A Pandemia da Tinta Negra", cost: 65,
    requires: ["viz_1_b7", "viz_3_b9", "viz_4_b3"],
    description: "O Vírus de Personagens: Ação Completa (15 PE). Alvos infectados que falharem em Vontade têm a mente reescrita e viram Marionetes Literárias, defendendo a party e matando antigos oficiais." },
  { id: "viz_key43", label: "A Onipresença do Autor", cost: 65,
    requires: ["viz_1_core", "viz_1_b12", "viz_2_b11"],
    description: "Eu Sou o Livro: Passiva. Se pelo menos uma pessoa no planeta ou Persona viva lembrar do seu nome ou manuscrito, seu corpo se reconstrói no dia seguinte se morrer. Imortalidade conceitual." },
  { id: "viz_key44", label: "A Metamorfose do Deus Exterior", cost: 65,
    requires: ["viz_1_b6", "viz_3_core", "viz_2_b5"],
    description: "A Ascensão Blasfema: Custo 30 PE + 2 Sanidade permanente. Entra na jurisdição de Seq. 0 por 3 rodadas. Críticos automáticos e suas magias causam 20d12 Dano Conceitual Absoluto." }
];

export const VISIONARY_PATH: Path = {
  id: "visionary",
  label: "O Visionário",
  god: "Deus Todo-Poderoso (O Onisciente)",
  color: "#a5b4fc", // Roxo cintilante psíquico
  dimColor: "#4f46e5",
  description: "A magia da Mente, da Percepção e do Subconsciente Coletivo. A realidade é subjetiva; quem controla o observador, controla o mundo.",
  sequences: visionarySequences,
  keystones: visionaryKeystones,
};
