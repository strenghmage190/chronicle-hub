import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const erroData: PathwayData = {
    category: "Lord of Mysteries",
    pathway: "CAMINHO DO ERRO",
    keyAttributes: "Destreza e Inteligência",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 0,
    sanidade: 6,
    description: "O Caminho do Erro começa com o simples ato de pegar o que não é seu. Seus seguidores são ladrões, vigaristas e criptógrafos, mestres em enganar sentidos e sistemas. Um Erro de alto nível é um paradoxo ambulante, uma anomalia viva que manipula a causalidade.",
    mecanicaUnica: {
        titulo: "LOGS DE ERRO E EXPLOITS DA REALIDADE",
        recurso: {
            nome: "Bugs de Realidade (BR)",
            descricao: "Manipulação de falhas de lógica. Reserva Máxima: Destreza + Inteligência. Ganhe 1 Bug por Esquiva Crítica, Sucesso em Lábia/Manha ou Roubo de Resultado (Reação).",
            calculoMaximo: "Destreza + Inteligência"
        },
        habilidades: [
            {
                titulo: "Exploits (Trapaças Matemáticas)",
                items: [
                    { nome: "Buffer de Ação (Custo 2 BR)", desc: "Reação: 'Grava' uma ação a 15m. Pelos próximos 3 turnos, pode usar Ação Padrão para replicá-la." },
                    { nome: "Roubo de Probabilidade (Custo 2 BR)", desc: "Ação Livre (1x rodada): Transforma Sucesso inimigo em Falha; seu próximo teste ganha Sucesso Automático." },
                    { nome: "Parasita de Tempo (Custo 3 BR)", desc: "Ação Bônus: Rouba turno de inimigo 'lento' (pula vez); ganha Ação Padrão extra para si ou aliado." }
                ]
            },
            {
                titulo: "O Glitch (Física como Código)",
                items: [
                    { nome: "Deletar Espaço (1 BR)", desc: "Ação Movimento: 'Aparece' a 10m sem deixar rastros ou provocar Ataques de Oportunidade." },
                    { nome: "Corromper Objeto (1-2 BR)", desc: "Ação Padrão: Toca objeto e inverte função. 2 BR: Inverte arma (dano sai pela culatra no atirador)." }
                ]
            },
            {
                titulo: "O Ápice do Maroto (Semideus+)",
                items: [
                    { nome: "Roubo do Destino (5+ BR + 1 Vontade)", desc: "Ação Completa: Rouba destino letal de aliado e entrega a inimigo na sala; aliado sai ileso." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Maroto", bonus: "Ladrão de Superfícies. Sucesso automático em furtividade de mãos e pequenos furtos sem dados.", burden: "Fome Cleptomaníaca. Ansiedade se não roubar algo (mesmo inútil) de locais visitados; gera suspeitas mundanas." },
        { seq: "8", nome: "Vigarista", bonus: "Mentira Inquestionável. Mentiras mundanas plausíveis são aceitas como fatos pelo universo no primeiro momento.", burden: "Paradoxo da Verdade. Incapaz de contar a verdade completa; forçado a inserir meia-verdades ou omissões." },
        { seq: "7", nome: "Criptologista", bonus: "Porta dos Fundos. Enxerga soluções neon para sistemas mecânicos, labirintos ou patrulhas sem teste.", burden: "Prisão do Padrão. Mentalmente distraído tentando descriptografar ruídos naturais (chuva, pássaros)." },
        { seq: "6", nome: "Prometheus", bonus: "Roubo de Proficiência. Toma perícia de alvo próximo por uma cena (ele esquece); usa com perfeição.", burden: "Amnésia Equivalente. Perde acesso a uma perícia ou memória fundamental (ex: próprio nome) enquanto rouba outra." },
        { seq: "5", nome: "Ladrão de Sonhos", bonus: "Furto da Intenção. Reação Livre: Cancela ação de alvo (Seq 5-) e ganha bônus igual ao poder do ataque.", burden: "Síndrome do Impostor. Risco de adotar pensamento/objetivo inimigo como seu após o roubo mental." },
        { seq: "4", nome: "Parasita", bonus: "Verme Espiritual. Pode se abrigar em hospedeiro; imune a danos enquanto ele for sua armadura absoluta.", burden: "Simbiose Corruptiva. Sente vícios/dores do hospedeiro; dependência psicológica de 'viver' em outros corpos." },
        { seq: "3", nome: "Mentor do Engano", bonus: "Mentira Verdadeira. Uma vez por cena, declara mentira física (ex: 'fogo é frio') e o universo acata por 1 turno.", burden: "Falha Ambulante. Presença ofende a realidade; relógios invertem e espelhos negam reflexo; impossível vida social normal." },
        { seq: "2", nome: "Cavalo de Troia do Destino", bonus: "Usurpação do Alvo. Reação (10 PE): Troca de lugar com alvo (Seq 3-) que recebe o ataque letal no seu lugar.", burden: "Karma Roubado. Sofre Desvantagem em testes de Sorte por 24h e atrai inimigos naturais da vítima." },
        { seq: "1", nome: "Verme do Tempo", bonus: "Roubar o Tempo do Feitiço. Reação: Anula feitiço (Seq 1-), ganha Turno Extra e ele pula a vez.", burden: "Loop Eterno. Percebe passado/presente/futuro simultaneamente; incapaz de viver o 'agora' racionalmente." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder é permanentemente reduzido pela metade." }
    ],
    formaMitica: {
        nome: "Relógio do Verme do Tempo",
        disponivel: "(Sequência 4)",
        ativacao: "Requer uma ação completa.",
        descricao: "Seu corpo não se transforma, ele falha. Você se torna uma figura humanoide composta de inúmeros 'Vermes do Tempo' iridescentes.",
        bonus: "Destreza e Inteligência aumentam em +2.",
        poderes: [
            { tipo: "Ação", nome: "Parasitismo em Massa (Seq. 4)", desc: "Expele vermes espirituais para parasitar múltiplos alvos mundanos próximos simultaneamente." },
            { tipo: "Reação", nome: "Glitch Temporal (Seq. 3 Requisito)", desc: "Gaste 8 PE. Desfaz uma ação inteira que ocorreu na última rodada como se nunca tivesse acontecido." },
            { tipo: "Passivo", nome: "Anomalia (Seq. 2)", desc: "Você existe como um erro nos registros do destino. Imune a ataques de 'Acerto Automático'." }
        ]
    },
    mythicalForm: { incomplete: { tempHpBonus: 20, attributeBoosts: { destreza: 2, inteligencia: 1 }, abilities: [] }, complete: { tempHpBonus: 45, attributeBoosts: { destreza: 4, inteligencia: 2 }, abilities: [] } },
    domain: {
      description: "A magia da Falha, do Paradoxo e do poder encontrado nas brechas da realidade.",
      particulas: [
        { name: "Paradoxon", translation: "Paradoxo", type: "Característica", conceito: "A essência da contradição lógica, forçando estados opostos a coexistirem.", exemplo: "Am Locus Paradoxon (Proteger Lugar com Paradoxo) — Uma porta simultaneamente aberta e trancada.", uso: "An Ivi Paradoxon (Restaurar Pessoa com Paradoxo) — Cura corpo enquanto fere a sanidade com lógica impossível." },
        { name: "Klepsýdra", translation: "Roubo Temporal", type: "Função", conceito: "Rouba um conceito de um alvo e o adiciona ao conjurador por um breve período.", exemplo: "Klepsýdra [Habilidade] — Rouba perícia mundana ou poder simples de outro alvo.", uso: "Klepsýdra Kronos (Roubar o Tempo) — Rouba segundos do futuro imediato e congela o alvo temporariamente." },
        { name: "Nihil", translation: "Vazio/Lacuna", type: "Objeto", conceito: "A representação das lacunas da realidade, o nada entre as coisas.", exemplo: "It Nihil (Transportar através do Vazio) — Atalho por uma brecha conceitual.", uso: "Ev Nihil (Invocar o Vazio) — Cria uma bolha onde um conceito deixa de existir por um instante." }
      ]
    },
    sequences: {}
};

// ─── REGRAS ESTRUTURAIS GEOMÉTRICAS (Erro) ─────────────────────────────────────────────────────────

export const errorSequences: Sequence[] = [
  // ── SEQ 9: MAROTO ──────────────────────────────────────────────────────────────────
  {
    id: "err_9", seqNum: 9,
    label: "Maroto",
    focus: "Mãos do Fantasma · Sabotagem Intelectual · Oportunismo",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id:"err_9_core", label:"As Mãos do Fantasma", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A propriedade é uma ilusão. O cadeado é apenas um convite. Permite roubar a inércia e manipular BRs.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Punhal do Batedor de Carteiras
      { id:"err_9_b1", label:"O Corte Oculto", tier:"base", cost: 15, requires:["err_9_core"],
        description:"Padrão (0 PE). Afinidade com armas curtas. +1 Dado de Acerto se agir antes ou for ignorado pelo alvo.", dx: -220, dy: -150, branchId: "batedor" },
      { id:"err_9_s1", label:"Fio da Enganação", tier:"support", cost: 10, requires:["err_9_b1"],
        description:"Acerto Crítico no Corte Oculto rouba a inércia do inimigo: ganha 1 Bug de Realidade (BR) instantaneamente.", dx: -85, dy: -55, branchId: "batedor" },
      { id:"err_9_s2", label:"Retirada de Rapina", tier:"support", cost: 10, requires:["err_9_b1"],
        description:"Ação Livre após acerto: move-se 1,5m para trás sem provocar Ataques de Oportunidade (Desengajar).", dx: 0, dy: -95, branchId: "batedor" },

      { id:"err_9_b2", label:"Roubo de Oportunidade", tier:"base", cost: 15, requires:["err_9_core"],
        description:"Bônus (1 PE). Roubo em combate via teste disputado. Pode subtrair itens não empunhados (poções, chaves).", dx: -130, dy: -230, branchId: "batedor" },
      { id:"err_9_s3", label:"Roubo Desarmante", tier:"support", cost: 10, requires:["err_9_b2"],
        description:"Margem de 2+ sucessos permite roubar armas reserva ou munição do inimigo.", dx: -85, dy: -55, branchId: "batedor" },
      { id:"err_9_s4", label:"Furto Provocador", tier:"support", cost: 10, requires:["err_9_b2"],
        description:"Alvo roubado em combate sofre -1 na Defesa no próximo turno (distração).", dx: 0, dy: -95, branchId: "batedor" },

      // Ramo 2: O Burlador de Sistemas
      { id:"err_9_b3", label:"Encontrar a Brecha", tier:"base", cost: 15, requires:["err_9_core"],
        description:"Movimento (1 PE). Raio 10m. Encontra falha estrutural (tábua que range, tranca solta). +3 dados em sabotagem.", dx: -10, dy: -225, branchId: "burlador" },
      { id:"err_9_s5", label:"Diagnóstico de Armadilha", tier:"support", cost: 10, requires:["err_9_b3"],
        description:"Armadilhas de Seq 8- 'brilham' na mente. Descobre o gatilho exato (runas, placas de pressão).", dx: -85, dy: -55, branchId: "burlador" },
      { id:"err_9_s6", label:"A Senha Oculta", tier:"support", cost: 10, requires:["err_9_b3"],
        description:"A primeira quebra de sistema bem-sucedida na cena gera 1 Bug de Realidade (BR).", dx: 0, dy: -95, branchId: "burlador" },

      { id:"err_9_b4", label:"Toque da Falha", tier:"base", cost: 15, requires:["err_9_core"],
        description:"Padrão (2 PE). Induz falha microscópica em mecanismo mundano. Objeto quebra ou abre no próximo uso.", dx: 120, dy: -210, branchId: "burlador" },
      { id:"err_9_s7", label:"Sabotagem Retardada", tier:"support", cost: 10, requires:["err_9_b4"],
        description:"Define gatilho de tempo para a falha (ex: ceder em 5min). Ideal para fugas sincronizadas.", dx: -85, dy: -55, branchId: "burlador" },
      { id:"err_9_s8", label:"Desarmamento Cômico", tier:"support", cost: 10, requires:["err_9_b4"],
        description:"Usa no coldre/bainha do inimigo. Arma emperra no saque, custando ação padrão/movimento.", dx: 0, dy: -95, branchId: "burlador" }
    ],
  },
  // ── SEQ 8: VIGARISTA ───────────────────────────────────────────────────────────────
  {
    id: "err_8", seqNum: 8,
    label: "Vigarista",
    focus: "Manto da Fraude · Engenharia Social · Furto do Éter",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id:"err_8_core", label:"O Manto da Fraude", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. Por que roubar a bolsa se pode roubar a confiança? Mentiras simples aceitas como fatos pelo universo.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Engenheiro Social
      { id:"err_8_b1", label:"Eloquência Hipnótica", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Padrão (2 PE). Tece mentira espiritual. Aceita como razoável por 1 turno se vencer Vontade.", dx: -220, dy: -150, branchId: "social" },
      { id:"err_8_s1", label:"Falsa Sinceridade", tier:"support", cost: 10, requires:["err_8_b1"],
        description:"Testes mágicos (Sonda Mental/Verdade) sofrem -2 dados de penalidade contra você.", dx: -85, dy: -55, branchId: "social" },
      { id:"err_8_s2", label:"O Bode Expiatório", tier:"support", cost: 10, requires:["err_8_b1"],
        description:"Reação (2 PE). Transfere hostilidade de crime flagrante para um transeunte por 1 turno.", dx: 0, dy: -95, branchId: "social" },

      { id:"err_8_b2", label:"Desorientação de Pensamento", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Padrão (3 PE). Injeta premissa falsa (15m). Alvo gasta movimento reagindo a alucinação tática.", dx: -130, dy: -230, branchId: "social" },
      { id:"err_8_s3", label:"Loop Cognitivo", tier:"support", cost: 10, requires:["err_8_b2"],
        description:"Falha crítica faz alvo perder Ação Padrão e Movimento preso na ilusão.", dx: -85, dy: -55, branchId: "social" },
      { id:"err_8_s4", label:"Gaslighting de Combate", tier:"support", cost: 10, requires:["err_8_b2"],
        description:"Quebra lógica em combate gera 1 Bug de Realidade (BR) para o Vigarista.", dx: 0, dy: -95, branchId: "social" },

      // Ramo 2: O Batedor de Carteiras do Éter
      { id:"err_8_b3", label:"Furto Espiritual", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Padrão (3 PE). Rouba item Pequeno a 5m via Mundo Espiritual. Ignora barreiras finas.", dx: -10, dy: -225, branchId: "eter" },
      { id:"err_8_s5", label:"Extração Subterrânea", tier:"support", cost: 10, requires:["err_8_b3"],
        description:"Rouba itens enterrados ou dentro de cofres (até 2m de barreira).", dx: -85, dy: -55, branchId: "eter" },
      { id:"err_8_s6", label:"Furto de Oportunidade", tier:"support", cost: 10, requires:["err_8_b3"],
        description:"O Furto Espiritual passa a ser Ação Bônus em combate (custo sobe para 4 PE).", dx: 0, dy: -95, branchId: "eter" },

      { id:"err_8_b4", label:"Empréstimo de Propriedade", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Movimento (2 BR). Rouba um Buff do inimigo por 1 turno. Você 'vigarizou' o feitiço dele.", dx: 120, dy: -210, branchId: "eter" },
      { id:"err_8_s7", label:"Roubo de Alcance", tier:"support", cost: 10, requires:["err_8_b4"],
        description:"Pega emprestado o Alcance de arma inimiga. Seu golpe ganha alcance enquanto o dele encurta.", dx: -85, dy: -55, branchId: "eter" },
      { id:"err_8_s8", label:"Troco em Moeda Falsa", tier:"support", cost: 10, requires:["err_8_b4"],
        description:"Quando buff retorna, 'contrato' expira violentamente: Inimigo sofre 1d6 Dano Corrupção.", dx: 0, dy: -95, branchId: "eter" },

      // Ramo 3: O Maestro das Ilusões
      { id:"err_8_b5", label:"Disrupção Mental", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Padrão (3 PE). Alucinação sensorial contínua (15m). Dificuldade de rolagens do alvo aumenta em +1.", dx: 220, dy: -145, branchId: "maestro" },
      { id:"err_8_s9", label:"Espelhamento de Medo", tier:"support", cost: 10, requires:["err_8_b5"],
        description:"Ilusão toma forma do medo do alvo. Resistência com Desvantagem e dura 3 turnos.", dx: -85, dy: -55, branchId: "maestro" },
      { id:"err_8_s10", label:"Som e Fúria", tier:"support", cost: 10, requires:["err_8_b5"],
        description:"Imita explosão massiva atrás do alvo, forçando Reação para se jogar ao chão (Caído).", dx: 0, dy: -95, branchId: "maestro" },

      { id:"err_8_b6", label:"O Falso Fim", tier:"base", cost: 15, requires:["err_8_core"],
        description:"Reação (1 BR). Convence atacante de que acertou. Alvo vê você morto e encerra o turno sorridente.", dx: 230, dy: 20, branchId: "maestro" },
      { id:"err_8_s11", label:"Abertura Sádica", tier:"support", cost: 10, requires:["err_8_b6"],
        description:"Inimigo sob ilusão do Falso Fim perde Defesa; seu próximo ataque é Ataque Surpresa (+2 dados).", dx: -85, dy: -55, branchId: "maestro" },
      { id:"err_8_s12", label:"Troca de Atores", tier:"support", cost: 10, requires:["err_8_b6"],
        description:"Ao ativar Falso Fim, move-se 3m furtivamente enquanto a ilusão do cadáver permanece.", dx: 0, dy: -95, branchId: "maestro" }
    ],
  },
  // ── SEQ 7: CRIPTOLOGISTA ───────────────────────────────────────────────────────────
  {
    id: "err_7", seqNum: 7,
    label: "Criptologista",
    focus: "Hacker Arcano · Burlador do Destino · Hacker Ambiental",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id:"err_7_core", label:"Hacker Arcano", tier:"core", cost: 0, requires:[],
        description:"Poder Inato. A ignorância é uma parede; a magia uma porta trancada. Molho de chaves infinito para códigos e backdoors.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Desmontador de Mistérios
      { id:"err_7_b1", label:"Descriptografar Segredos", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Principal (2 PE). Analisa Artefatos ou magias. Deduz ativação, efeitos e maldições do item.", dx: -220, dy: -150, branchId: "desmontador" },
      { id:"err_7_s1", label:"Hackear Simbolismo", tier:"support", cost: 10, requires:["err_7_b1"],
        description:"Aplica em sonhos/ilusões. Revela mensagem base e reduz DT de aliados para resistir em -3.", dx: -85, dy: -55, branchId: "desmontador" },
      { id:"err_7_s2", label:"O Atalho Perigoso", tier:"support", cost: 10, requires:["err_7_b1"],
        description:"A primeira dedução bem-sucedida de Artefatos ou armadilhas na cena gera 1 Bug de Realidade (BR).", dx: 0, dy: -95, branchId: "desmontador" },

      { id:"err_7_b2", label:"Decifrar Nomes", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Ritual 1h (5 PE). Tenta deduzir Nome Honorífico de Entidade. Falha pode atrair hostilidade divina.", dx: -130, dy: -230, branchId: "desmontador" },
      { id:"err_7_s3", label:"Conexão Fragmentada", tier:"support", cost: 10, requires:["err_7_b2"],
        description:"Firewall mental impede falha catastrófica no ritual; deduz apenas 'conceito seguro' da entidade.", dx: -85, dy: -55, branchId: "desmontador" },
      { id:"err_7_s4", label:"Invocar o Desvio", tier:"support", cost: 10, requires:["err_7_b2"],
        description:"Bônus (2 PE). Sussurro herege do nome impõe Desvantagem em magias de clérigos daquela entidade.", dx: 0, dy: -95, branchId: "desmontador" },

      { id:"err_7_b3", label:"Engenharia Reversa", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Reação (2 PE + 1 BR). Ataca o código de Buff/Construto mágico inimigo. Reduz 1 de Potência do efeito.", dx: -10, dy: -225, branchId: "desmontador" },
      { id:"err_7_s5", label:"Falha Estrutural Crítica", tier:"support", cost: 10, requires:["err_7_b3"],
        description:"Margem 2+ sucessos dissipa o feitiço inimigo e causa 1d4 Dano de Força ao conjurador.", dx: -85, dy: -55, branchId: "desmontador" },
      { id:"err_7_s6", label:"Extração de Dados", tier:"support", cost: 10, requires:["err_7_b3"],
        description:"Sempre que enfraquecer/dissipar feitiço com Engenharia Reversa, gera 1 Bug de Realidade (BR).", dx: 0, dy: -95, branchId: "desmontador" },

      // Ramo 2: O Burlador do Destino
      { id:"err_7_b4", label:"Dedução Preditiva", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Livre (2 PE). Com 2 pistas contextuais, obriga Mestre a revelar tática mais provável do inimigo.", dx: 120, dy: -210, branchId: "destino" },
      { id:"err_7_s7", label:"Antecipação Física", tier:"support", cost: 10, requires:["err_7_b4"],
        description:"Dedução bem-sucedida aumenta em +2 a DT de acerto do primeiro ataque inimigo contra você.", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_7_s8", label:"O Falso Padrão", tier:"support", cost: 10, requires:["err_7_b4"],
        description:"Margem 3+ na Dedução concede +1 Dado no acerto para o próximo aliado que atacar o inimigo.", dx: 0, dy: -95, branchId: "destino" },

      { id:"err_7_b5", label:"Extrair Intenção", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Reação (1 PE). Lê entrelinhas algorítmicas de frase de NPC. Descobre intenção ou segredo oculto.", dx: 220, dy: -145, branchId: "destino" },
      { id:"err_7_s9", label:"Eco Decifrado", tier:"support", cost: 10, requires:["err_7_b5"],
        description:"Funciona sem compreender o idioma. Decodifica emoção e frequência sintática pura das palavras.", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_7_s10", label:"A Mentira Devolvida", tier:"support", cost: 10, requires:["err_7_b5"],
        description:"Expor intenção de NPC na mesma rodada social impõe -2 Dados no próximo teste dele.", dx: 0, dy: -95, branchId: "destino" },

      { id:"err_7_b6", label:"Reconhecimento Tático", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Livre (1 PE). Analisa loop de combate. Se inimigo repetiu ação por 2 turnos, ganha Vantagem contra ele.", dx: 230, dy: 20, branchId: "destino" },
      { id:"err_7_s11", label:"Previsão Punitiva", tier:"support", cost: 10, requires:["err_7_b6"],
        description:"Se inimigo repete ação pela 3ª vez como alvo, o ataque falha automaticamente (esquiva preditiva).", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_7_s12", label:"Quebra de Rotina", tier:"support", cost: 10, requires:["err_7_b6"],
        description:"Causar dano com Vantagem aumenta DT de uso da ação repetida do inimigo em +2 no próximo turno.", dx: 0, dy: -95, branchId: "destino" },

      // Ramo 3: O Hacker Ambiental
      { id:"err_7_b7", label:"Corromper Objeto", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Principal (1-2 BR). Inverte função lógica (1 BR: porta abre puxando; 2 BR: arma atira p/ trás).", dx: 170, dy: 145, branchId: "ambiental" },
      { id:"err_7_s13", label:"Falha à Distância", tier:"support", cost: 10, requires:["err_7_b7"],
        description:"Permite usar Corromper Objeto a uma distância de até 5 metros (focando rodas, lustres, etc).", dx: -85, dy: -55, branchId: "ambiental" },
      { id:"err_7_s14", label:"Glitch em Cadeia", tier:"support", cost: 10, requires:["err_7_b7"],
        description:"Gasto de 3 BR faz corrupção viralizar em objetos do mesmo modelo em inimigos adjacentes.", dx: 0, dy: -95, branchId: "ambiental" },

      { id:"err_7_b8", label:"Desabilitar Ferramenta", tier:"base", cost: 15, requires:["err_7_core"],
        description:"Principal (2 PE + 1 BR). Insere erro fatal em item mundano (arma, motor). Inutilizável por 1d4 rodadas.", dx: 45, dy: 220, branchId: "ambiental" },
      { id:"err_7_s15", label:"Curto-Circuito", tier:"support", cost: 10, requires:["err_7_b8"],
        description:"Falha de item empunhado causa choque: Alvo fica Surdo/Cego (1 rodada) e solta o objeto.", dx: -85, dy: -55, branchId: "ambiental" },
      { id:"err_7_s16", label:"O Bug Prolongado", tier:"support", cost: 10, requires:["err_7_b8"],
        description:"Uso em 5min fora combate torna inutilização permanente até conserto físico desafiador.", dx: 0, dy: -95, branchId: "ambiental" }
    ],
  },
  // ── SEQ 6: O PROMETHEUS ────────────────────────────────────────────────────────────
  {
    id: "err_6", seqNum: 6,
    label: "O Prometheus",
    focus: "Usurpação de Magia · Cleptomania Elemental · Radar da Ganância",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id:"err_6_core", label:"O Bug do Universo", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: O Buffer de Ação (inventário conceitual de feitiços roubados).", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Hacker do Éter
      { id:"err_6_b1", label:"O Furto de Código-Fonte", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Ação Principal (3 PE + 1 BR). Destreza+Ocultismo vs Vontade DT 3: rouba Habilidade Mágica do alvo por 10min; alvo perde acesso por 12h.", dx: -220, dy: -150, branchId: "hacker" },
      { id:"err_6_s1", label:"Foco Descriptografado", tier:"support", cost: 10, requires:["err_6_b1"],
        description:"Modificador (Nenhum). Se conhecer bem a Via, escolhe exatamente qual habilidade/Ultimate quer arrancar.", dx: -85, dy: -55, branchId: "hacker" },
      { id:"err_6_s2", label:"O Assalto Ambicioso", tier:"support", cost: 10, requires:["err_6_b1"],
        description:"Modificador (+1 BR). Tenta roubar de inimigos de Sequências maiores (Semideuses); DT sobe para 5.", dx: 0, dy: -95, branchId: "hacker" },

      { id:"err_6_b2", label:"O Furto da Corrupção", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Ação Principal (3 PE). Rouba efeito severo de Controle Mental, Degradação, Alucinação ou Medo de aliado, curando-o.", dx: -130, dy: -230, branchId: "hacker" },
      { id:"err_6_s3", label:"Entrega da Peste", tier:"support", cost: 10, requires:["err_6_b2"],
        description:"Ação Bônus (Nenhum). No turno seguinte, arremessa loucura roubada na mente de inimigo a 50m.", dx: -85, dy: -55, branchId: "hacker" },
      { id:"err_6_s4", label:"Armazenar o Trauma", tier:"support", cost: 10, requires:["err_6_b2"],
        description:"Modificador (+1 BR). Engarrafa loucura em pedra/vidro como granada de Dano Psíquico durável por 24h.", dx: 0, dy: -95, branchId: "hacker" },

      { id:"err_6_b3", label:"Roubo do Feitiço Ativo", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Reação Especial (3 PE). Toma Controle Absoluto de magia estrutural ativa (Muro de Gelo, Escudo) a até 50m.", dx: -10, dy: -225, branchId: "hacker" },
      { id:"err_6_s5", label:"Manutenção Gratuita", tier:"support", cost: 10, requires:["err_6_b3"],
        description:"Passiva (Nenhum). Construto ou magia roubada se sustenta sozinha pelo resto da cena sem consumir PE.", dx: -85, dy: -55, branchId: "hacker" },
      { id:"err_6_s6", label:"Redirecionamento Súbito", tier:"support", cost: 10, requires:["err_6_b3"],
        description:"Passiva (Nenhum). Se feitiço for de projéteis persistentes, vira-os contra o conjurador no mesmo milissegundo.", dx: 0, dy: -95, branchId: "hacker" },

      // Ramo 2: O Cleptomaníaco Elemental e Físico
      { id:"err_6_b4", label:"Confisco de Fenômenos", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Reação Especial (2 PE). Condensa fenômeno letal (Incêndio, Gás, Raio) a até 50m em esfera; arremessa como granada.", dx: 120, dy: -210, branchId: "cleptomano" },
      { id:"err_6_s7", label:"Forja Elemental", tier:"support", cost: 10, requires:["err_6_b4"],
        description:"Modificador (Nenhum). Esmaga esfera em arma; ganha +1d8 Dano daquele Elemento (Fogo, Raio, Ácido) por 3 rodadas.", dx: -85, dy: -55, branchId: "cleptomano" },
      { id:"err_6_s8", label:"Combustão Concentrada", tier:"support", cost: 10, requires:["err_6_b4"],
        description:"Modificador (+1 BR). Condensa desastre: alcance do arremesso dobra e ignora resistências elementais básicas.", dx: 0, dy: -95, branchId: "cleptomano" },

      { id:"err_6_b5", label:"O Carteirista Reverso", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Ação Bônus (2 PE). Planta item à mão no bolso/mochila de inimigo a até 50m sem que ele note.", dx: 220, dy: -145, branchId: "cleptomano" },
      { id:"err_6_s9", label:"Entrega Explosiva", tier:"support", cost: 10, requires:["err_6_b5"],
        description:"Modificador (Nenhum). Ativa explosivo/ácido e planta no alvo; detona no turno dele com Acerto Automático ignorando Defesa.", dx: -85, dy: -55, branchId: "cleptomano" },
      { id:"err_6_s10", label:"A Troca Equivalente", tier:"support", cost: 10, requires:["err_6_b5"],
        description:"Passiva (Nenhum). Ao plantar item, rouba no mesmo instante o item de maior valor do bolso do alvo.", dx: 0, dy: -95, branchId: "cleptomano" },

      { id:"err_6_b6", label:"Desarme Extremo", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Ação Principal (3 PE). Disputa Destreza vs Força a até 50m; arranca arma empunhada do inimigo direto para sua mão.", dx: 230, dy: 20, branchId: "cleptomano" },
      { id:"err_6_s11", label:"Furto de Munição", tier:"support", cost: 10, requires:["err_6_b6"],
        description:"Modificador (Nenhum). Rouba cilindro, munição ou carga de feitiço sendo preparado; inimigo falha na ação.", dx: -85, dy: -55, branchId: "cleptomano" },
      { id:"err_6_s12", label:"O Chão é Meu", tier:"support", cost: 10, requires:["err_6_b6"],
        description:"Passiva Automática (Nenhum). Quando inimigo é desarmado por crítico do seu grupo, arma voa direto para suas mãos.", dx: 0, dy: -95, branchId: "cleptomano" },

      // Ramo 3: O Radar da Ganância
      { id:"err_6_b7", label:"O Olho de Avaliador", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Ação Livre (0 PE). Passiva: Vê aura de valor de itens em 50m. Ativa: Revela item que concede os maiores buffs ao Chefe.", dx: 170, dy: 145, branchId: "radar" },
      { id:"err_6_s13", label:"Avaliador Tático", tier:"support", cost: 10, requires:["err_6_b7"],
        description:"Passiva (Nenhum). Testes de Furto de Código-Fonte ou Desarme direcionados a esse item recebem +2 dados.", dx: -85, dy: -55, branchId: "radar" },
      { id:"err_6_s14", label:"Cegar a Ocultação", tier:"support", cost: 10, requires:["err_6_b7"],
        description:"Passiva (Nenhum). Brilho místico de itens carregados revela inimigos invisíveis; ignora sua Furtividade.", dx: 0, dy: -95, branchId: "radar" },

      { id:"err_6_b8", label:"Muralha Cognitiva", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Reação/Passiva (2 PE). Ao sofrer leitura mental/Sonda, tranca a mente: causa 1d6 Dano Psíquico e falha no invasor.", dx: 45, dy: 220, branchId: "radar" },
      { id:"err_6_s15", label:"O Cofre Falso", tier:"support", cost: 10, requires:["err_6_b8"],
        description:"Modificador (Nenhum). Fornece pensamentos/planos falsos ao leitor mental sem que ele sabendo que foi manipulado.", dx: -85, dy: -55, branchId: "radar" },
      { id:"err_6_s16", label:"Reflexão de Encanto", tier:"support", cost: 10, requires:["err_6_b8"],
        description:"Passiva (Nenhum). Ao resistir a Dominar Pessoa, Confusão ou Sedução Mística, reflete o feitiço de volta ao conjurador.", dx: 0, dy: -95, branchId: "radar" },

      { id:"err_6_b9", label:"Leitura de Luzes Cármicas", tier:"base", cost: 15, requires:["err_6_core"],
        description:"Reação Especial (2 PE + 1 BR). Quando alvo de ataque, revela seu Tipo de Dano; ganha Resistência (Metade do Dano).", dx: 110, dy: 300, branchId: "radar" },
      { id:"err_6_s17", label:"Blefe de Luz", tier:"support", cost: 10, requires:["err_6_b9"],
        description:"Passiva (Nenhum). Projeta luzes aleatórias; aumenta Dificuldade (DT) de inimigos usando Instinto Arcano em +1.", dx: -85, dy: -55, branchId: "radar" },
      { id:"err_6_s18", label:"O Ponto Cego da Luz", tier:"support", cost: 10, requires:["err_6_b9"],
        description:"Modificador (Nenhum). Próximo ataque contra o inimigo ganha +1 dado e ignora proteções baseadas na cor da luz decifrada.", dx: 0, dy: -95, branchId: "radar" }
    ]
  },
  // ── SEQ 5: O LADRÃO DE SONHOS ──────────────────────────────────────────────────────
  {
    id: "err_5", seqNum: 5,
    label: "O Ladrão de Sonhos",
    focus: "Extirpação Imaterial · Transferência Onírica · Disfarce Herege",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id:"err_5_core", label:"Hacker do Intangível", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: Extração Imaterial (interage com conceitos abstratos). Maldição da Usurpação: obrigado a executar ação roubada. Limiar de Distância: alcance de 80m na linha de visão.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Cirurgião do Intangível
      { id:"err_5_b1", label:"Extirpação Intracorpórea", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ação Principal (8 PE + 2 BR). Rouba item engolido, veneno ou órgão vital a até 80m; causa 3d10 Dano Agravado e Enfraquecido em chefes.", dx: -220, dy: -150, branchId: "cirurgiao" },
      { id:"err_5_s1", label:"Cirurgia Perfeita", tier:"support", cost: 20, requires:["err_5_b1"],
        description:"Passiva (Nenhum). Extração mística não deixa incisão ou cicatrizes; morte limpa ou sem rastro de sangue.", dx: -85, dy: -55, branchId: "cirurgiao" },
      { id:"err_5_s2", label:"Roubar a Vitalidade", tier:"support", cost: 20, requires:["err_5_b1"],
        description:"Modificador (Nenhum). Ao extrair, recupera PVs iguais à metade do dano total causado ao alvo.", dx: 0, dy: -95, branchId: "cirurgiao" },

      { id:"err_5_b2", label:"Roubo de Biblioteca Mental", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ação Principal (5 PE). Arranca memória específica, senha ou segredo de alvo a até 80m (Vontade DT 3); ele esquece.", dx: -130, dy: -230, branchId: "cirurgiao" },
      { id:"err_5_s3", label:"Apagar Aliado (Amnésia Tática)", tier:"support", cost: 20, requires:["err_5_b2"],
        description:"Modificador (+1 BR). Faz alvo esquecer companheiro; vê curandeiro/guardião como invasor hostil por paranoia.", dx: -85, dy: -55, branchId: "cirurgiao" },
      { id:"err_5_s4", label:"O Conhecimento é Poder", tier:"support", cost: 20, requires:["err_5_b2"],
        description:"Passiva (Nenhum). Roubar conhecimento técnico garante Vantagem Absoluta (+3 dados) em testes relacionados na missão.", dx: 0, dy: -95, branchId: "cirurgiao" },

      { id:"err_5_b3", label:"Roubo de Ideal", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ação Completa (6 PE + 1 BR). Disputa Manip vs Vontade Extrema: rouba motivo de luta; alvo ganha Depressivo por 3 rodadas.", dx: -10, dy: -225, branchId: "cirurgiao" },
      { id:"err_5_s5", label:"Transferência de Motivação", tier:"support", cost: 20, requires:["err_5_b3"],
        description:"Modificador (Nenhum). Bônus de moral, fúria ou fé divina do Chefe são transferidos para aliado seu.", dx: -85, dy: -55, branchId: "cirurgiao" },
      { id:"err_5_s6", label:"O Colapso do Sentido", tier:"support", cost: 20, requires:["err_5_b3"],
        description:"Passiva (Nenhum). Niilismo espiritual: alvo sob Depressivo sofre 1d10 Dano Psíquico no início de cada turno.", dx: 0, dy: -95, branchId: "cirurgiao" },

      // Ramo 2: O Diretor de Inception
      { id:"err_5_b4", label:"Transferência Onírica", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ação Principal (5 PE). Injeta cena de sonho/devaneio no subconsciente; gera Alucinação Profética controlada.", dx: 120, dy: -210, branchId: "inception" },
      { id:"err_5_s7", label:"O Cavalo de Troia da Adivinhação", tier:"support", cost: 20, requires:["err_5_b4"],
        description:"Reação Passiva (Nenhum). Hackeia previsões de videntes rivais; mestre deve fornecer informação falsa inventada por você.", dx: -85, dy: -55, branchId: "inception" },
      { id:"err_5_s8", label:"Sonambulismo de Batalha", tier:"support", cost: 20, requires:["err_5_b4"],
        description:"Modificador (+2 BR). Cena onírica sobrepõe-se à realidade; alvo fica cego e luta contra ilusões por 1d3 turnos.", dx: 0, dy: -95, branchId: "inception" },

      { id:"err_5_b5", label:"Descriptografia Absoluta", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Passiva Automática (0 PE). Imunidade permanente a ilusões visuais de nível Semideus ou inferior; vê códigos da magia.", dx: 220, dy: -145, branchId: "inception" },
      { id:"err_5_s9", label:"O Despertador Cognitivo", tier:"support", cost: 20, requires:["err_5_b5"],
        description:"Ação Bônus (2 PE). Toca aliado sob transe/ilusão e o liberta instantaneamente sem testes de Vontade.", dx: -85, dy: -55, branchId: "inception" },
      { id:"err_5_s10", label:"Feedback Destrutivo", tier:"support", cost: 20, requires:["err_5_b5"],
        description:"Passiva (Nenhum). Descriptografar passivamente ilusão inimiga causa 1d8 Dano Psíquico automático ao ilusionista.", dx: 0, dy: -95, branchId: "inception" },

      { id:"err_5_b6", label:"Extirpar Pesadelos", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ritual Rápido (5 PE). Retira traumas e estresse pós-traumático de aliado dormindo; ele ganha +1 dado em Vontade.", dx: 230, dy: 20, branchId: "inception" },
      { id:"err_5_s11", label:"Pesadelo Engarrafado", tier:"support", cost: 20, requires:["err_5_b6"],
        description:"Modificador (+1 BR). Condensa pesadelos em frasco; arremessar em combate causa Aterrorizado (Vont DT 4) em área.", dx: -85, dy: -55, branchId: "inception" },
      { id:"err_5_s12", label:"Roubar Inspiração", tier:"support", cost: 20, requires:["err_5_b6"],
        description:"Modificador (Nenhum). Rouba epifania de NPC dormindo a 80m; revela resposta para enigma ou ponto fraco de monstro.", dx: 0, dy: -95, branchId: "inception" },

      // Ramo 3: O Blasfemador de Segredos Celestiais
      { id:"err_5_b7", label:"Disfarce Herege", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Ação Bônus (4 PE + 1 BR). Cobre alma com dogmas de Deus rival; defesas não o atacam e auras de cura o beneficiam.", dx: 170, dy: 145, branchId: "blasfemador" },
      { id:"err_5_s13", label:"O Interceptador de Preces", tier:"support", cost: 20, requires:["err_5_b7"],
        description:"Reação (Nenhum). Clérigo inimigo pede milagre/cura; você intercepta a resposta divina e se beneficia dela.", dx: -85, dy: -55, branchId: "blasfemador" },
      { id:"err_5_s14", label:"O Falso Sacerdote", tier:"support", cost: 20, requires:["err_5_b7"],
        description:"Ritual (10 PE). Acessa domínio do Deus rival e fabrica Amuletos Místicos com feitiços daquela via (ex: Sol).", dx: 0, dy: -95, branchId: "blasfemador" },

      { id:"err_5_b8", label:"Confisco Balístico", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Reação Especial (5 PE + 2 BR). Anula e consome ataque iminente (físico ou mágico); sofre fardo colateral se houver.", dx: 45, dy: 220, branchId: "blasfemador" },
      { id:"err_5_s15", label:"Reciclagem Causal", tier:"support", cost: 20, requires:["err_5_b8"],
        description:"Ação Bônus (Nenhum). Guarda ataque em Esfera de Falha por 1t; arremessar devolve 100% do dano ao agressor.", dx: -85, dy: -55, branchId: "blasfemador" },
      { id:"err_5_s16", label:"Salvar o Aliado", tier:"support", cost: 20, requires:["err_5_b8"],
        description:"Modificador (+1 BR). Confisca ataque contra aliado a até 80m de distância; raio ou golpe some no seu bolso.", dx: 0, dy: -95, branchId: "blasfemador" },

      { id:"err_5_b9", label:"Usurpação Prolongada", tier:"base", cost: 30, requires:["err_5_core"],
        description:"Passiva (0 PE). Sinergia: Habilidades roubadas via Furto de Código-Fonte duram até 1 semana na sua mente.", dx: 110, dy: 300, branchId: "blasfemador" },
      { id:"err_5_s17", label:"O Luto do Inimigo", tier:"support", cost: 20, requires:["err_5_b9"],
        description:"Passiva (Nenhum). Inimigo despojado da habilidade fica incapacitado de usá-la por 7 dias se sobreviver.", dx: -85, dy: -55, branchId: "blasfemador" },
      { id:"err_5_s18", label:"O Empréstimo Divino", tier:"support", cost: 20, requires:["err_5_b9"],
        description:"Modificador (+2 BR). Infunde magia roubada em aliado temporariamente; ele a conjura como se fosse sua.", dx: 0, dy: -95, branchId: "blasfemador" }
    ]
  },
  // ── SEQ 4: O PARASITA ──────────────────────────────────────────────────────────────
  {
    id: "err_4", seqNum: 4,
    label: "O Parasita",
    focus: "Vermes do Tempo · Domínio Parasítico · Clones Avatares",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id:"err_4_core", label:"Anatomia do Verme do Tempo", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos: 50 Vermes do Tempo (sofre Dano Sanidade p/ forjar amuletos). Invasão Acelerada: Parasitismo Inicial (1 Ação Bônus) e Profundo (3 rodadas). Clones Avatares: até 3 ativos no mundo.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Hacker Conceitual
      { id:"err_4_b1", label:"O Furto Espacial", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Reação/Ação Livre (5 PE + 2 BR). Rouba coordenadas em 500m: transpõe distância (colide face a face) ou posição (troca com lacaio).", dx: -220, dy: -150, branchId: "hacker_conceitual" },
      { id:"err_4_s1", label:"Roubo de Trajetória", tier:"support", cost: 20, requires:["err_4_b1"],
        description:"Modificador (Nenhum). Desvia projétil/raio iminente que ia acertar aliado e redireciona contra inimigo.", dx: -85, dy: -55, branchId: "hacker_conceitual" },
      { id:"err_4_s2", label:"Sequestro Coletivo", tier:"support", cost: 20, requires:["err_4_b1"],
        description:"Modificador (+3 BR). Rouba distância de todos em 50m; teleporta e amontoa inimigos na frente do grupo.", dx: 0, dy: -95, branchId: "hacker_conceitual" },

      { id:"err_4_b2", label:"Usurpação Silenciosa", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Reação Especial (4 PE). Rouba intenção de ataque/magia; inimigo perde o turno e você descarta a ação sem custos.", dx: -130, dy: -230, branchId: "hacker_conceitual" },
      { id:"err_4_s3", label:"Furto Epidêmico", tier:"support", cost: 20, requires:["err_4_b2"],
        description:"Modificador (+1 BR). Alvos menores de 50m esquecem habilidade básica (ex: usar pernas), caindo Caídos.", dx: -85, dy: -55, branchId: "hacker_conceitual" },
      { id:"err_4_s4", label:"O Colecionador de Arsenal", tier:"support", cost: 20, requires:["err_4_b2"],
        description:"Passiva (Nenhum). Limite de buffer expande: guarda até 3 magias roubadas simultaneamente por 2 horas.", dx: 0, dy: -95, branchId: "hacker_conceitual" },

      { id:"err_4_b3", label:"O Armazém Causal", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Ação Livre (3 PE). Define gatilho temporal para ataque/item roubado; materializa e ativa de forma autônoma.", dx: -10, dy: -225, branchId: "hacker_conceitual" },
      { id:"err_4_s5", label:"Campo Minado Causal", tier:"support", cost: 20, requires:["err_4_b3"],
        description:"Modificador (Nenhum). Armazena até 3 ataques no Vazio, detonando simultaneamente se pisarem na coordenada.", dx: -85, dy: -55, branchId: "hacker_conceitual" },
      { id:"err_4_s6", label:"Aparecimento Interno", tier:"support", cost: 20, requires:["err_4_b3"],
        description:"Modificador (+2 BR). Altera coordenadas do ataque/veneno para surgir direto dentro do corpo/armadura do alvo.", dx: 0, dy: -95, branchId: "hacker_conceitual" },

      { id:"err_4_b4", label:"Criptografia de Rastreio", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Ação Principal (3 PE). Descriptografa rota de teleporte/fuga; ignora anti-adivinhação de Semideuses.", dx: 120, dy: -210, branchId: "hacker_conceitual" },
      { id:"err_4_s7", label:"Rastreio Vetorial", tier:"support", cost: 20, requires:["err_4_b4"],
        description:"Passiva (Nenhum). Ganha Vantagem Absoluta em testes e habilidades de movimento ao perseguir alvo rastreado.", dx: -85, dy: -55, branchId: "hacker_conceitual" },
      { id:"err_4_s8", label:"Bloqueio de Divinação", tier:"support", cost: 20, requires:["err_4_b4"],
        description:"Modificador (Nenhum). Cria falsos rastros temporais; tentativas inimigas de rastreá-lo apontam para covil de monstros.", dx: 0, dy: -95, branchId: "hacker_conceitual" },

      // Ramo 2: A Biologia Viral
      { id:"err_4_b5", label:"Escudo de Destino", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Reação Especial (4 PE). Redireciona 100% de dano/maldição fatal direcionada a você para seu hospedeiro.", dx: 220, dy: -145, branchId: "biologia_viral" },
      { id:"err_4_s9", label:"O Suborno do Sonho", tier:"support", cost: 20, requires:["err_4_b5"],
        description:"Modificador (Nenhum). Ao redirecionar a aliado, faz ele crer em teste divino; ganha +1 dado em moral.", dx: -85, dy: -55, branchId: "biologia_viral" },
      { id:"err_4_s10", label:"Filtro de Purificação", tier:"support", cost: 20, requires:["err_4_b5"],
        description:"Passiva (Nenhum). O hospedeiro age como filtro: maldição que duraria 4 turnos é limpa/expirada em 1 rodada.", dx: 0, dy: -95, branchId: "biologia_viral" },

      { id:"err_4_b6", label:"Mutação do Hospedeiro", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Ação Bônus (3 PE, Parasitismo Profundo). Dá +2 dados em Força/Destreza e dobra Deslocamento do hospedeiro pilotado.", dx: 230, dy: 20, branchId: "biologia_viral" },
      { id:"err_4_s11", label:"Co-Piloto Acelerado", tier:"support", cost: 20, requires:["err_4_b6"],
        description:"Passiva (Nenhum). No Parasitismo Inicial, conjura magias próprias pelas mãos do hospedeiro furtivamente.", dx: -85, dy: -55, branchId: "biologia_viral" },
      { id:"err_4_s12", label:"Suicídio Simbiótico", tier:"support", cost: 20, requires:["err_4_b6"],
        description:"Modificador (+1 BR). Obriga hospedeiro a automutilação ou a se jogar na frente de feitiços letais inimigos.", dx: 0, dy: -95, branchId: "biologia_viral" },

      { id:"err_4_b7", label:"A Extorsão de Saída", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Ação Livre (2 PE, ao sair). Rouba automaticamente 1 habilidade Beyonder, memória ou item do hospedeiro sem rolar dados.", dx: 170, dy: 145, branchId: "biologia_viral" },
      { id:"err_4_s13", label:"O Rompimento do Espírito", tier:"support", cost: 20, requires:["err_4_b7"],
        description:"Passiva (Nenhum). Extração causa 3d8 Dano Psíquico e deixa ex-hospedeiro com a condição Vulnerável.", dx: -85, dy: -55, branchId: "biologia_viral" },
      { id:"err_4_s14", label:"Roubo de Pensamento Residual", tier:"support", cost: 20, requires:["err_4_b7"],
        description:"Modificador (Nenhum). Rouba últimos 10min de memória; alvo não sabe que foi parasitado ou quem o atacou.", dx: 0, dy: -95, branchId: "biologia_viral" },

      { id:"err_4_b8", label:"Invasão Feral", tier:"base", cost: 30, requires:["err_4_core"],
        description:"Ação Principal (4 PE). Parasita monstro de combate ou Golem; entra direto em controle Profundo em 1 turno.", dx: 45, dy: 220, branchId: "biologia_viral" },
      { id:"err_4_s15", label:"Filtro de Preces", tier:"support", cost: 20, requires:["err_4_b8"],
        description:"Reação (+1 BR). Bloqueia oração de exorcismo do hospedeiro; corta sinal celestial impedindo purificação.", dx: -85, dy: -55, branchId: "biologia_viral" },
      { id:"err_4_s16", label:"Substituição de Risco", tier:"support", cost: 20, requires:["err_4_b8"],
        description:"Reação Especial (+3 BR). Se hospedeiro for destruído, absorve dano; emerge intacto com +5 Iniciativa.", dx: 0, dy: -95, branchId: "biologia_viral" }
    ]
  },
  // ── SEQ 3: O MENTOR DO ENGANO ──────────────────────────────────────────────────────
  {
    id: "err_3", seqNum: 3,
    label: "O Mentor do Engano",
    focus: "O Engano da Conexão · O Paradoxo Biológico · Saque de Identidade",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id:"err_3_core", label:"O Bug Encarnado", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos. Adquiridos automaticamente ao avançar para a Seq. 3.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Diretor do Destino
      { id:"err_3_b1", label:"O Engano da Conexão", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Reação Especial (6 PE + 2 BR). Ataca cordão mágico de cópia/invocação; todo dano/debuff é transmitido integral e instantaneamente ao Corpo Principal, ignorando distância.", dx: -220, dy: -150, branchId: "destino" },
      { id:"err_3_s1", label:"Estender a Morte", tier:"support", cost: 20, requires:["err_3_b1"],
        description:"Modificador (Nenhum). Se cópia/invocação for destruída sob o Engano, Corpo Principal deve passar em Vigor Extremo (DT 4) ou sofre Dano de Morte Simpática (perde 30% da Vida Máxima).", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_3_s2", label:"Enganar a Autoria", tier:"support", cost: 20, requires:["err_3_b1"],
        description:"Reação (+1 BR). Se invocação conjurar magia, ela acredita que foi conjurada pelo Corpo Principal contra a própria cópia; destrói o próprio demônio/lacaio.", dx: 0, dy: -95, branchId: "destino" },

      { id:"err_3_b2", label:"Enganar a Bússola", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Reação (5 PE). Quando inimigo usa Movimentação Mágica, escolhe novas coordenadas de destino para ele dentro do alcance original da magia.", dx: -130, dy: -230, branchId: "destino" },
      { id:"err_3_s3", label:"Colisão Enganosa", tier:"support", cost: 20, requires:["err_3_b2"],
        description:"Modificador (Nenhum). Altera o destino do teleporte/corrida para dentro de parede sólida ou abismo, causando Dano de Esmagamento Extremo ou Queda.", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_3_s4", label:"Assalto de Trajetória", tier:"support", cost: 20, requires:["err_3_b2"],
        description:"Passiva (Nenhum). Ao surgir desorientado perto de você, a confusão gera brecha; ganha Ataque de Oportunidade ou Tentativa de Roubo Livre no milissegundo em que ele se materializa.", dx: 0, dy: -95, branchId: "destino" },

      { id:"err_3_b3", label:"O Paradoxo Biológico", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Ação Principal (6 PE + 1 BR). Convence corpo do alvo a até 80m de Falso Estado (Manipulação vs Vontade), como braço amputado/inerte (derruba armas) ou exaustão (perde bônus/reação).", dx: -10, dy: -225, branchId: "destino" },
      { id:"err_3_s5", label:"Dor Fantasma Letal", tier:"support", cost: 20, requires:["err_3_b3"],
        description:"Modificador (Nenhum). Alvo recebe 2d8 Dano Verdadeiro (Psicossomático) a cada rodada até passar em teste de Vontade para perceber farsa.", dx: -85, dy: -55, branchId: "destino" },
      { id:"err_3_s6", label:"A Paz do Moribundo", tier:"support", cost: 20, requires:["err_3_b3"],
        description:"Modificador (+2 BR). Convence corpo de que está com 100% de Vida; cérebro bloqueia ativamente magias de cura na própria biologia, deixando-o sangrar pacificamente.", dx: 0, dy: -95, branchId: "destino" },

      // Ramo 2: O Assaltante da Trindade
      { id:"err_3_b4", label:"O Assalto do Histórico", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Ação Principal (10 PE + 4 BR). Rouba as últimas 3 Habilidades/Magias Beyonder que o alvo utilizou; ele perde acesso e você as adquire prontas para disparar.", dx: 120, dy: -210, branchId: "trindade" },
      { id:"err_3_s7", label:"Despejo Sincronizado", tier:"support", cost: 20, requires:["err_3_b4"],
        description:"Modificador (Nenhum). Se possuir Avatares ativos, Corpo Principal e 2 Avatares disparam imediatamente as 3 magias roubadas de volta contra o Chefe sem consumir ações adicionais.", dx: -85, dy: -55, branchId: "trindade" },
      { id:"err_3_s8", label:"O Saque do Futuro Falso", tier:"support", cost: 20, requires:["err_3_b4"],
        description:"Passiva (Nenhum). Se o alvo não usou 3 magias, rouba as que ele pretendia usar; mestre revela a Ficha para você escolher os 3 melhores feitiços.", dx: 0, dy: -95, branchId: "trindade" },

      { id:"err_3_b5", label:"Usurpar as Nuvens", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Ação Principal (8 PE). Sussurra um cântico antigo e rouba o Efeito de Domínio ou Clima Divino do Chefe; seu grupo passa a receber a cura ou imunidade de terreno.", dx: 220, dy: -145, branchId: "trindade" },
      { id:"err_3_s9", label:"O Furo do Deus Idiota", tier:"support", cost: 20, requires:["err_3_b5"],
        description:"Passiva (Nenhum). Se alvo for Monstro Feral, Cultista ou sofrer de Insanidade, custo em PE cai pela metade e ganha Vantagem Extrema (+3 dados) no roubo de bênçãos.", dx: -85, dy: -55, branchId: "trindade" },
      { id:"err_3_s10", label:"Punição por Blasfêmia", tier:"support", cost: 20, requires:["err_3_b5"],
        description:"Modificador (+2 BR). Deus acha que o Chefe rival perdeu a fé; ex-detentor do Domínio perde permanentemente 2 pontos de Armadura Física e Mágica até o fim da cena.", dx: 0, dy: -95, branchId: "trindade" },

      { id:"err_3_b6", label:"O Roubo Qualitativo", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Ação Principal (8 PE + 2 BR). Rouba cargo, fama ou patente a até 80m; se roubar Status de Líder, os guardas dele o atacam e buffs de liderança falham.", dx: 230, dy: 20, branchId: "trindade" },
      { id:"err_3_s11", label:"Usurpar a Autoria", tier:"support", cost: 20, requires:["err_3_b6"],
        description:"Passiva (Nenhum). Rouba autoria de armadilha mágica/masmorra; feitiço não ativa para você, mas ativa agressivamente quando o próprio Chefe pisa nele.", dx: -85, dy: -55, branchId: "trindade" },
      { id:"err_3_s12", label:"O Assalto Inconcebível", tier:"support", cost: 20, requires:["err_3_b6"],
        description:"Modificador (+1 BR). Aplica Roubo Qualitativo na Marionete/Avatar do inimigo para roubar Identidade da mente do Chefe verdadeiro; causa 3d10 Dano de Sanidade.", dx: 0, dy: -95, branchId: "trindade" },

      // Ramo 3: A Mente do Mentiroso
      { id:"err_3_b7", label:"Observação Suprema", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Passiva/Livre (0 PE). Deduz ponto fraco absoluto pela mera observação; primeiro ataque em cada turno ignora Armadura Física (RD) e Escudos Mágicos.", dx: 170, dy: 145, branchId: "mentiroso" },
      { id:"err_3_s13", label:"Engenharia da Ruína Mental", tier:"support", cost: 20, requires:["err_3_b7"],
        description:"Passiva (Nenhum). Deduz maior medo/insegurança do alvo; qualquer teste contra ele ganha Vantagem Extrema e ele fica Abalado (-1 nos ataques).", dx: -85, dy: -55, branchId: "mentiroso" },
      { id:"err_3_s14", label:"Compartilhar o Ponto Cego", tier:"support", cost: 20, requires:["err_3_b7"],
        description:"Ação Bônus (2 PE). Grita falha estrutural do Chefe; até fim do próximo turno, todos os aliados ignoram proteções física/mágica dele no primeiro ataque.", dx: 0, dy: -95, branchId: "mentiroso" },

      { id:"err_3_b8", label:"A Voz da Falsa Razão", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Ação Padrão (5 PE). Fala algo absurdo; alvo faz teste Disputado contra Lábia ou abaixa guarda e concorda por 1d3 rodadas, esquecendo a razão do combate.", dx: 45, dy: 220, branchId: "mentiroso" },
      { id:"err_3_s15", label:"Amnésia de Circunstância", tier:"support", cost: 20, requires:["err_3_b8"],
        description:"Passiva (Nenhum). Alvo perde hostilidade residual; após rodadas de concordância, fica Confuso por mais 1 turno tentando lembrar por que lutava.", dx: -85, dy: -55, branchId: "mentiroso" },
      { id:"err_3_s16", label:"Comando Suicida Razoável", tier:"support", cost: 20, requires:["err_3_b8"],
        description:"Modificador (+3 BR). Convence inimigo de ato letal (ex: pular no ácido); ele executa sem direito a testes de sobrevivência automáticos.", dx: 0, dy: -95, branchId: "mentiroso" },

      { id:"err_3_b9", label:"Cegueira ao Óbvio", tier:"base", cost: 30, requires:["err_3_core"],
        description:"Reação (4 PE). Quando realiza ação perigosa, inimigos que falharem em Autocontrole (DT 4) ignoram a ação e não esquivam ou atacam.", dx: 110, dy: 300, branchId: "mentiroso" },
      { id:"err_3_s17", label:"O Parasita Ignorado", tier:"support", cost: 20, requires:["err_3_b9"],
        description:"Passiva (Nenhum). Se abandonar hospedeiro ou roubar item do bolso dele na cara do dono, ele justifica com desculpas mundanas, sem notar o roubo.", dx: -85, dy: -55, branchId: "mentiroso" },
      { id:"err_3_s18", label:"Enganar a Dor", tier:"support", cost: 20, requires:["err_3_b9"],
        description:"Modificador (+2 BR). Se aplicar Dano Letal por ataque furtivo, alvo ignora ferimento; continua lutando sem se curar até os PVs zerarem e ele cair morto.", dx: 0, dy: -95, branchId: "mentiroso" }
    ]
  },
  // ── SEQ 2: O CAVALO DE TROIA DO DESTINO ────────────────────────────────────────────
  {
    id: "err_2", seqNum: 2,
    label: "O Cavalo de Troia do Destino",
    focus: "Acesso Restrito · Sifão de Sorte · Ladrão de Fios",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id:"err_2_core", label:"O Vírus do Panteão", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos. A Troca Equivalente do Karma: penalidade divina atrelada ao usurpar posição (Karma Roubado por 24h). O Sentido do Destino (Beacon of Destiny): impossível de ser surpreendido. Avatares Angelicais: Avatares agem como anjos autossustentáveis que quebram/comem artefatos.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Hacker do Código Fonte
      { id:"err_2_b1", label:"Acesso Restrito", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Livre (10 PE + 4 BR). Torna seu grupo 'Fantasmas da Regra'; ignora e atravessa barreiras absolutas de nível Anjo ou restrições de domínios inimigos.", dx: -220, dy: -150, branchId: "codigo" },
      { id:"err_2_s1", label:"Hackear Construto Mágico", tier:"support", cost: 20, requires:["err_2_b1"],
        description:"Modificador (Nenhum). Se inimigo fugir por teleporte espacial irrastreável, viaja pelo rastro cósmico dele, invadindo a rota de fuga.", dx: -85, dy: -55, branchId: "codigo" },
      { id:"err_2_s2", label:"O Bug do Consumível", tier:"support", cost: 20, requires:["err_2_b1"],
        description:"Passiva (Nenhum). Consome poções ou ativa relíquias de outras vias sem loucura ou morte; reduz dano mental/físico da Maldição em 80%.", dx: 0, dy: -95, branchId: "codigo" },

      { id:"err_2_b2", label:"O Loophole da Expiração", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Reação (8 PE; ser engolido ou preso). Acelera tempo e finge pertencer ao feitiço inimigo; quando ele expira/desliga, surge ileso do lado de fora.", dx: -130, dy: -230, branchId: "codigo" },
      { id:"err_2_s3", label:"Falsa Vulnerabilidade", tier:"support", cost: 20, requires:["err_2_b2"],
        description:"Passiva (Nenhum). Magia que o prendeu emite feedback falso de sucesso absoluto de sua morte, fazendo o Chefe baixar a guarda.", dx: -85, dy: -55, branchId: "codigo" },
      { id:"err_2_s4", label:"O Custo da Fuga", tier:"support", cost: 20, requires:["err_2_b2"],
        description:"Modificador (+1 BR). Anula Dano ao Longo do Tempo (DoT) no seu corpo, fazendo a magia expirar sofrendo apenas o dano basal mínimo.", dx: 0, dy: -95, branchId: "codigo" },

      // Ramo 2: O Saqueador de Almas e Karma
      { id:"err_2_b3", label:"O Sifão de Sorte", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Principal (12 PE + 2 BR). Enxerta (Graft) destinos de Chefe e capanga por 3 rodadas; buffs e críticos do Chefe vão pro capanga, erros/maldições do capanga vão pro Chefe.", dx: -10, dy: -225, branchId: "karma" },
      { id:"err_2_s5", label:"Transferência Curta", tier:"support", cost: 20, requires:["err_2_b3"],
        description:"Reação (Nenhum). Transfere efeito negativo letal/massivo seu para inimigo, e qualquer barreira defensiva dele pula para você.", dx: -85, dy: -55, branchId: "karma" },
      { id:"err_2_s6", label:"Roubo de Vínculo", tier:"support", cost: 20, requires:["err_2_b3"],
        description:"Modificador (+1 BR). Corta elo místico que o Chefe possui com Relíquia Divina (Grau 0/1) ou deuses por 1d4 rodadas.", dx: 0, dy: -95, branchId: "karma" },

      { id:"err_2_b4", label:"O Ladrão de Identidade", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Completa (15 PE + 5 BR). Apaga o Eu do alvo; você ganha memórias, face e fluxo de destino dele. Ataques mirados na sua antiga identidade falham.", dx: 120, dy: -210, branchId: "karma" },
      { id:"err_2_s7", label:"O Escudo da Vida Alheia", tier:"support", cost: 20, requires:["err_2_b4"],
        description:"Passiva (Nenhum). Por 24h, defesas ou clérigos da facção do inimigo usurpado não o atacam, tratando-o como líder.", dx: -85, dy: -55, branchId: "karma" },
      { id:"err_2_s8", label:"A Digestão da Alma", tier:"support", cost: 20, requires:["err_2_b4"],
        description:"Passiva (Nenhum). Converte trauma do alvo morto existencialmente in +10 PE Extrapolados (além do limite máximo).", dx: 0, dy: -95, branchId: "karma" },

      { id:"err_2_b5", label:"O Roubo Sêxtuplo", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Principal (12 PE + 4 BR). Arranca de alvo único 6 Habilidades Beyonder diferentes de uma vez; duram 1 semana no seu cofre.", dx: 220, dy: -145, branchId: "karma" },
      { id:"err_2_s9", label:"O Ladrão Impaciente", tier:"support", cost: 20, requires:["err_2_b5"],
        description:"Passiva (Nenhum). Sucesso Crítico rebaixa alvo Seq 4- a combatente básico, desativando traços mágicos.", dx: -85, dy: -55, branchId: "karma" },
      { id:"err_2_s10", label:"O Cofre Multiplicado", tier:"support", cost: 20, requires:["err_2_b5"],
        description:"Passiva (Nenhum). Cada um dos seus Avatares ativos herda simultaneamente o direito de usar as 6 magias arrancadas.", dx: 0, dy: -95, branchId: "karma" },

      // Ramo 3: O Vírus do Éter e da Essência
      { id:"err_2_b6", label:"Parasitar Artefato Vivo", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Principal (10 PE + 2 BR). Invade estrutura de Artefato Selado (Grau 1 ou 0) com vontade própria; zerando efeitos colaterais/maldições para você.", dx: 230, dy: 20, branchId: "virus" },
      { id:"err_2_s11", label:"Automação Arcana", tier:"support", cost: 20, requires:["err_2_b6"],
        description:"Modificador (Nenhum). O Artefato flutua passivamente, ativando habilidades e atacando sem gastar suas Ações.", dx: -85, dy: -55, branchId: "virus" },
      { id:"err_2_s12", label:"Sabotagem Interna", tier:"support", cost: 20, requires:["err_2_b6"],
        description:"Modificador (Nenhum). Infecta arma mítica do Chefe; quando ele ataca, vermes travam a lâmina e atiram magia contra peito dele.", dx: 0, dy: -95, branchId: "virus" },

      { id:"err_2_b7", label:"O Ladrão de Fios", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Reação Especial (8 PE). Se tentarem controlar mente/corpo, rouba o Fio; a magia atinge lacaio/rato e você permanece livre.", dx: 170, dy: 145, branchId: "virus" },
      { id:"err_2_s13", label:"Puxar a Cordinha", tier:"support", cost: 20, requires:["err_2_b7"],
        description:"Modificador (+1 BR). Inverte polaridade do controle; passa a controlar movimentos/foco do Chefe que tentou hipnotizá-lo.", dx: -85, dy: -55, branchId: "virus" },
      { id:"err_2_s14", label:"O Assalto à Invocação", tier:"support", cost: 20, requires:["err_2_b7"],
        description:"Passiva (Nenhum). Corta conexão de Necromante/Invocador com exércitos, ganhando a posse das invocações.", dx: 0, dy: -95, branchId: "virus" },

      { id:"err_2_b8", label:"Roubar Característica", tier:"base", cost: 30, requires:["err_2_core"],
        description:"Ação Completa (15 PE + 8 BR). Arranca natureza mítica do alvo (Anjo ou menor); Chefe é permanentemente Rebaixado de Nível, perdendo 50% dos PVs máximos e Ultimates.", dx: 45, dy: 220, branchId: "virus" },
      { id:"err_2_s15", label:"Roubo Facilitado", tier:"support", cost: 20, requires:["err_2_b8"],
        description:"Modificador (Nenhum). Se usou Ladrão de Identidade ou usurpou destino antes, DT de roubo de característica cai para 3.", dx: -85, dy: -55, branchId: "virus" },
      { id:"err_2_s16", label:"Absorção de Avatares", tier:"support", cost: 20, requires:["err_2_b8"],
        description:"Modificador (Nenhum). Lança essência arrancada para Avatar, que evolui instantaneamente para o Nível do inimigo digerido (Seq 3 ou 2).", dx: 0, dy: -95, branchId: "virus" }
    ]
  },
  // ── SEQ 1: O VERME DO TEMPO ────────────────────────────────────────────────────────
  {
    id: "err_1", seqNum: 1,
    label: "O Verme do Tempo",
    focus: "O Relógio do Fim · Roubo da Convergência · O Rei dos Avatares",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id:"err_1_core", label:"Anatomia do Erro Cósmico", tier:"core", cost: 0, requires:[],
        description:"Poderes Inatos e Mecânicas de Rei dos Anjos. Imunidade Temporal: descola da seta do tempo; imune a magias de envelhecimento, letargia e adivinhações do futuro.", dx: 0, dy: 0, branchId: "core" },

      // Ramo 1: O Senhor do Relógio de Pedra
      { id:"err_1_b1", label:"O Relógio do Fim", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Principal (15 PE + 5 BR). Desacelera fluxo temporal em 100m. Dificuldade de esquiva/defesa dos inimigos cai para zero; perdem Ações Bônus/Reações; feitiços congelam no ar.", dx: -220, dy: -150, branchId: "relogio" },
      { id:"err_1_s1", label:"Imunidade de Fogo Amigo", tier:"support", cost: 35, requires:["err_1_b1"],
        description:"Passiva (Nenhum). O Relógio exime sua equipe. Enquanto inimigos estão lentos, aliados atacam em velocidade normal.", dx: -85, dy: -55, branchId: "relogio" },
      { id:"err_1_s2", label:"O Halt Absoluto", tier:"support", cost: 35, requires:["err_1_b1"],
        description:"Modificador (+5 BR). O tempo para completamente. Inimigos não rolam defesas; aliados ganham rodada extra de Críticos Automáticos.", dx: 0, dy: -95, branchId: "relogio" },

      { id:"err_1_b2", label:"Aceleração Causal", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Reação Especial (10 PE). Rouba a 'Duração' de habilidades/passivas do Chefe, fazendo-as expirar instantaneamente.", dx: -130, dy: -230, branchId: "relogio" },
      { id:"err_1_s3", label:"Desgaste Terminal", tier:"support", cost: 35, requires:["err_1_b2"],
        description:"Modificador (Nenhum). Condensa e aplica todo o DoT (veneno, sangramento) de 1 minuto em um único estouro massivo no peito do alvo.", dx: -85, dy: -55, branchId: "relogio" },
      { id:"err_1_s4", label:"O Bug da Inevitabilidade", tier:"support", cost: 35, requires:["err_1_b2"],
        description:"Modificador (+2 BR). Estica turnos de feitiços de morte certa/inevitabilidade para a eternidade, anulando-os.", dx: 0, dy: -95, branchId: "relogio" },

      { id:"err_1_b3", label:"Dilatação do Processo", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Reação Especial (12 PE). Rouba a velocidade de canalização do inimigo; feitiços de 1 turno levam 3 turnos, deixando-o preso.", dx: -10, dy: -225, branchId: "relogio" },
      { id:"err_1_s5", label:"O Abismo da Convergência", tier:"support", cost: 35, requires:["err_1_b3"],
        description:"Passiva (Nenhum). Canalização perde estabilidade e cancela sozinha, causando falha crítica e perda de PE no conjurador.", dx: -85, dy: -55, branchId: "relogio" },
      { id:"err_1_s6", label:"A Morte Adiada", tier:"support", cost: 35, requires:["err_1_b3"],
        description:"Modificador (Nenhum). Usado em aliados; se sofrer dano letal, adia sua morte por 4 rodadas de vida plena.", dx: 0, dy: -95, branchId: "relogio" },

      { id:"err_1_b4", label:"Reverter a Engrenagem", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Livre (15 PE + 4 BR). Recua estado biológico e espacial de um alvo em exata 1 rodada. Dano letal sofrido é anulado; membros voltam.", dx: 120, dy: -210, branchId: "relogio" },
      { id:"err_1_s7", label:"O Presente Envenenado", tier:"support", cost: 35, requires:["err_1_b4"],
        description:"Modificador (Nenhum). Devolve erro ao inimigo quando ele tenta atacar novamente, explodindo a magia nova na própria mente.", dx: -85, dy: -55, branchId: "relogio" },
      { id:"err_1_s8", label:"Reversão Kármica Limitada", tier:"support", cost: 35, requires:["err_1_b4"],
        description:"Modificador (+2 BR). Se aliado foi morto no turno exatamente anterior, a reversão o ressuscita sumariamente.", dx: 0, dy: -95, branchId: "relogio" },

      // Ramo 2: O Cleptomaníaco de Divindades
      { id:"err_1_b5", label:"Roubar o Tempo de Vida", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Principal (12 PE + 4 BR). Envelhece alvo horrivelmente; perde -3 dados em atributos físicos e 30% da Vida Máxima. Estende sua juventude e PV.", dx: 220, dy: -145, branchId: "clepto" },
      { id:"err_1_s9", label:"A Fraqueza dos Antigos", tier:"support", cost: 35, requires:["err_1_b5"],
        description:"Passiva (Nenhum). O envelhecimento quebra proteções inatas de dragões e entidades, reduzindo sua Armadura Base a ZERO.", dx: -85, dy: -55, branchId: "clepto" },
      { id:"err_1_s10", label:"Compartilhar a Juventude", tier:"support", cost: 35, requires:["err_1_b5"],
        description:"Modificador (Nenhum). Ejeta tempo retirado em aliado, curando cansaço/velhice e purificando debuffs temporais.", dx: 0, dy: -95, branchId: "clepto" },

      { id:"err_1_b6", label:"Roubo da Convergência", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Principal (15 PE + 4 BR). Cria atração mística: puxa itens caídos, artefatos empunhados e lacaios voadores em 200m violenta e ineludivelmente.", dx: 230, dy: 20, branchId: "clepto" },
      { id:"err_1_s11", label:"A Isca Perfeita", tier:"support", cost: 35, requires:["err_1_b6"],
        description:"Modificador (Nenhum). Concentra atração em item e arremessa; Chefe inimigo sente impulso de abandonar luta para pegá-lo.", dx: -85, dy: -55, branchId: "clepto" },
      { id:"err_1_s12", label:"Convergência Destrutiva", tier:"support", cost: 35, requires:["err_1_b6"],
        description:"Passiva (Nenhum). Inimigos que tentarem resistir colidem recebendo Dano de Força Extremo (Impacto Espacial).", dx: 0, dy: -95, branchId: "clepto" },

      { id:"err_1_b7", label:"O Furto da Sanidade", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Completa (20 PE + 8 BR). Arranca e rouba as âncoras (preces/seguidores) do Chefe/Anjo, causando mutação e perda de controle instantânea.", dx: 170, dy: 145, branchId: "clepto" },
      { id:"err_1_s13", label:"Sabotagem de Ascensão", tier:"support", cost: 35, requires:["err_1_b7"],
        description:"Modificador (Nenhum). Se usado durante ritual ou canalização celestial, garante Falha Crítica Explosiva e dano de corrupção.", dx: -85, dy: -55, branchId: "clepto" },
      { id:"err_1_s14", label:"O Falso Deus Reverenciado", tier:"support", cost: 35, requires:["err_1_b7"],
        description:"Passiva (Nenhum). Liga âncoras roubadas a você, zerando instantaneamente toda a sua degradação de Sanidade.", dx: 0, dy: -95, branchId: "clepto" },

      { id:"err_1_b8", label:"Roubar Autoridade Absoluta", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Principal (15 PE + 5 BR). Rouba mecânica primária do Caminho do oponente por 1 rodada; ganha acesso à magia dele.", dx: 45, dy: 220, branchId: "clepto" },
      { id:"err_1_s15", label:"Confisco de Domínio", tier:"support", cost: 35, requires:["err_1_b8"],
        description:"Modificador (Nenhum). Rouba efeitos cosméticos e auras divinas do inimigo; ele perde os buffs de terreno e majestade visual.", dx: -85, dy: -55, branchId: "clepto" },
      { id:"err_1_s16", label:"Supressão da Unicidade", tier:"support", cost: 35, requires:["err_1_b8"],
        description:"Passiva (Nenhum). Se usou Ladrão de Identidade no inimigo, o roubo de autoridade não exige testes e tem sucesso garantido.", dx: 0, dy: -95, branchId: "clepto" },

      // Ramo 3: O Hacker da História e Avatares
      { id:"err_1_b9", label:"A Cortina da Névoa Histórica", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Reação/Ação Livre (5 PE). Materializa névoa que projeta eventos recentes na área, revelando furtividade, invisibilidade e armadilhas.", dx: 110, dy: 300, branchId: "historia" },
      { id:"err_1_s17", label:"Descriptografia do Símbolo Absoluto", tier:"support", cost: 35, requires:["err_1_b9"],
        description:"Passiva (Nenhum). Descriptografa senhas, enigmas ou profecias divinas no mesmo instante sem rolar testes.", dx: -85, dy: -55, branchId: "historia" },
      { id:"err_1_s18", label:"Desacelerar Projeção Histórica", tier:"support", cost: 35, requires:["err_1_b9"],
        description:"Reação (+2 BR). Acha loophole no teleporte/invocação inimiga; faz projeções sumirem em fumaça antes do ataque.", dx: 0, dy: -95, branchId: "historia" },

      { id:"err_1_b10", label:"O Rei dos Avatares", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ritual Contínuo/Passiva (0 PE). Seus Avatares (da Seq. 4 e 2) evoluem livremente sem perigo de rebelião. A Imortalidade Suprema: Se o seu Corpo Principal for aniquilado ou tiver a alma apagada da existência, um Avatar de nível Anjo (Seq. 2) é ativado automaticamente em outro continente. Ele usa a magia inata para Roubar o Destino, Identidade e Consciência do seu cadáver deletado, tornando-se o NOVO Corpo Principal sem perder Nível, PA ou atributos.", dx: 0, dy: 380, branchId: "historia" },
      { id:"err_1_s19", label:"Rebaixamento Tático", tier:"support", cost: 35, requires:["err_1_b10"],
        description:"Modificador (Nenhum). Você pode roubar o excesso das suas próprias características divinas, rebaixando seu Corpo Principal temporariamente para as Sequências 4 ou 3. Isso burla radares e portões dimensionais de deuses.", dx: -85, dy: -55, branchId: "historia" },
      { id:"err_1_s20", label:"Fusão Canibal", tier:"support", cost: 35, requires:["err_1_b10"],
        description:"Ação Bônus (Nenhum). Se a situação estiver terrível no combate, você convoca o seu melhor Avatar e o devora de volta. Seu Corpo Principal é curado para 100% de PV e PE instantaneamente.", dx: 0, dy: -95, branchId: "historia" },

      { id:"err_1_b11", label:"Hackear a Inevitabilidade", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Reação Especial (20 PE + 6 BR). Se um inimigo ou Deus invocar um poder de Destino Absoluto, Acerto Garantido (Sure-Hit) ou Morte Inevitável, você acha a rachadura lógica e o feitiço falha com erro '404', zerando o dano.", dx: 120, dy: -210, branchId: "historia" },
      { id:"err_1_s21", label:"Furo no Destino Compartilhado", tier:"support", cost: 35, requires:["err_1_b11"],
        description:"Modificador (Nenhum). Você pode hackear a Inevitabilidade de um ataque de Apocalipse direcionado à sua Party inteira, salvando o grupo do Game Over garantido.", dx: -85, dy: -55, branchId: "historia" },
      { id:"err_1_s22", label:"O Bug do Destino Espelhado", tier:"support", cost: 35, requires:["err_1_b11"],
        description:"Modificador (+4 BR). Você não apenas cancela o feitiço inevitável; você o devolve. O Deus Exterior ou o Chefe sofre o impacto do seu próprio ataque de Acerto Garantido.", dx: 0, dy: -95, branchId: "historia" },

      { id:"err_1_b12", label:"O Exploit Histórico", tier:"base", cost: 50, requires:["err_1_core"],
        description:"Ação Bônus (8 PE). Toda invocação fantasma tem um tempo limite; você desliga o relógio de expiração dela, tornando a invocação permanente pela duração da batalha.", dx: 220, dy: -145, branchId: "historia" },
      { id:"err_1_s23", label:"Fantasmas Materializados", tier:"support", cost: 35, requires:["err_1_b12"],
        description:"Modificador (Nenhum). A projeção bugada perde a fragilidade; uma Ilusão ou Fragmento Histórico é infundido com a Realidade, passando a causar Dano Físico Real.", dx: -85, dy: -55, branchId: "historia" }
    ]
  }
];

// ── KEYSTONES ERRO ──────────────────────────
export const errorKeystones: Keystone[] = [
  // SEQ 9
  { id: "err_key1", label: "O Bug no Ponto Cego", cost: 20,
    requires: ["err_9_b1", "err_9_b3"],
    description: "Reação Livre (1 BR): Inimigo erra ataque corpo a corpo letal automaticamente e larga a arma." },
  { id: "err_key2", label: "A Mão de Veludo", cost: 20,
    requires: ["err_9_b2", "err_9_b1"],
    description: "Principal (3 PE / 2 Vont). Teletransporta item das mãos do alvo a 5m para as suas sem ele notar." },
  { id: "err_key3", label: "O Exploit Código Aberto", cost: 20,
    requires: ["err_9_b4", "err_9_b3"],
    description: "Sessão (5 PE). Cria 'Bug' em barreira mágica Seq 8-: Aliados podem atravessá-la como se não existisse." },

  // SEQ 8
  { id: "err_key4", label: "Esquema de Ponzi de Tempo", cost: 20,
    requires: ["err_8_b4", "err_8_b3"], // Roubo + Furto Espiritual
    description: "Combate (4 BR). Rouba turno do inimigo e transfere para um Aliado, que age duas vezes seguidas." },
  { id: "err_key5", label: "Venda Viciada", cost: 20,
    requires: ["err_8_b1", "err_8_b3"],
    description: "Completa (5 PE / 2 BR). Alvo acredita que sua arma é uma bomba e a arremessa para longe em pânico." },
  { id: "err_key6", label: "Mágica da Carteira Vazia", cost: 20,
    requires: ["err_8_b3", "err_8_b2"],
    description: "Reação (4 PE / 1 BR). Quando inimigo usa item consumível, ele aparece na sua mão antes de ser usado." },

  // SEQ 7 Superiores
  { id: "err_key7", label: "O Patch da Realidade", cost: 20,
    requires: ["err_7_b1", "err_8_core"],
    description: "Reação (4 PE / 2 BR). Re-codifica magia Seq 7- do inimigo, alterando o alvo para qualquer outro ponto." },
  { id: "err_key8", label: "A Senha de Administração", cost: 20,
    requires: ["err_7_b7", "err_8_b4"],
    description: "Completa (5 PE / 2 BR). Desativa colisão por 3 rodadas: Aliados atravessam muros e escudos como fumaça." },
  { id: "err_key9", label: "Código-Fonte do Medo", cost: 20,
    requires: ["err_7_b5", "err_8_core"],
    description: "Consome 3 BR. Sussurro cósmico causa 2d8 Dano Psíquico e Atordoado, bloqueando magias do alvo." },
  { id: "err_key10", label: "Backdoor do Artefato", cost: 20,
    requires: ["err_7_b1", "err_8_b3"],
    description: "Bônus (3 PE / 2 BR). Transfere o Fardo/Maldição do seu Artefato Selado decifrado para um inimigo a 5m." },
  { id: "err_key11", label: "O Vazio da Lógica", cost: 20,
    requires: ["err_7_b7", "err_7_b3"],
    description: "Completa (6 PE / 4 BR). Campo Anti-Magia 10x10m por 2 rodadas. Toda magia Seq 7- e armas complexas falham." },

  // SEQ 6
  { id: "err_key12", label: "A PIRA DE PROMETHEUS", cost: 20,
    requires: ["err_6_b1", "err_6_b4"],
    description: "Quando um Chefe conjurar sua Magia Suprema Contínua ou Ultimate em Área, você não apenas a cancela; você rouba o código do espaço-tempo. (Custo: 5 PE + 3 BR). Você comprime o Ultimate inteiro numa esfera brilhante. O Chefe perde a capacidade de invocar o feitiço. Por ter roubado a 'raiz', você o aloca no seu Buffer de Ação, ignorando limites de tempo. Horas ou até dias depois, você pode abrir as mãos e desatar o Apocalipse do Chefe inimigo em favor da sua equipe." },
  { id: "err_key13", label: "O PARADOXO DO PRESENTE GREGO", cost: 20,
    requires: ["err_6_b5", "err_6_b2"],
    description: "O Cavalo de Troia Biológico. Quando um Aliado estiver sofrendo de Degradação de Sanidade ou Controle Mental, você rouba essa corrupção. Imediatamente, sem gastar Ações, você usa a Infiltração de Bolso para plantar essa essência pura de loucura diretamente dentro da bolsa de poções ou Foco Arcano do Chefe inimigo (até 50m). Quando o Chefe usar o item no próprio turno, a loucura entra na corrente sanguínea dele de uma vez só, contornando todas as resistências mentais da classe dele." },
  { id: "err_key14", label: "O ARSENAL FANTASMA", cost: 20,
    requires: ["err_6_b6", "err_6_s12"],
    description: "Gastando 4 Bugs de Realidade (BR), por 3 rodadas, você automatiza a regra de 'Objetos Sem Dono' em uma área de 50 metros. Todas as armas caídas, pedras de escombros e escudos derrubados começam a levitar ao seu redor. Como Ação Bônus em seus turnos, você atira dezenas de espadas voadoras contra o Chefe simultaneamente, causando 3d8 de Dano Perfurante Mágico em Área, usando as armas roubadas do próprio exército inimigo." },
  { id: "err_key15", label: "O ASSALTO À OCULTAÇÃO", cost: 20,
    requires: ["err_6_b7", "err_6_s14"],
    description: "A divindade da invasão. Como uma Ação Completa (Custo: 5 PE + 3 BR), você analisa as proteções passivas de um grupo inimigo formidável (Ex: Escudo Passivo de Luz ou Runa de Silêncio). Você Rouba o Conceito do Escudo. Os inimigos ficam nus (seus escudos caem, suas invisibilidades desativam). Essa proteção confiscada é imediatamente 'esticada' por você, cobrindo o seu personagem e todos os seus Aliados a até 10 metros, entregando o Buff defensivo de Elite dos inimigos diretamente para o seu grupo." },

  // SEQ 5
  { id: "err_key16", label: "A CIRURGIA DO FALSO MORTO", cost: 40,
    requires: ["err_5_b1", "err_8_b6"],
    description: "Você une o roubo de órgãos à ilusão da sua falsa morte. Quando um Chefe ataca você, você usa a Reação O Falso Fim para fingir que morreu. O corpo cai. O Chefe relaxa e zera a própria guarda. É nesse milissegundo de falsa vitória do oponente que você ativa a Extirpação Intracorpórea de forma furtiva. Como o inimigo está com a guarda baixada acreditando estar seguro, o seu teste de Roubo de Órgão ganha Acerto Crítico Automático. Você arranca o coração ou o núcleo vital do Chefe à distância enquanto ele ainda está comemorando a sua morte ilusória." },
  { id: "err_key17", label: "INCEPTION KÁRMICO", cost: 40,
    requires: ["err_5_b4", "err_8_b1"],
    description: "A manipulação absoluta antes da luta sequer começar. Gastando 10 PE e 4 Bugs de Realidade (BR) como Ação de Preparo, você mistura leitura tática e injeção de sonhos. Você rouba um 'Sonho de Traição Profunda' e o implanta na mente do Tenente do Chefe inimigo. Ao mesmo tempo, você planta a 'Intenção de Matar o Tenente' na mente do próprio Chefe. Você reescreve a lealdade do exército rival em um milissegundo. O combate se inicia e a Facção Inimiga entra em Guerra Civil instantânea. Eles usam seus melhores ataques e curas uns contra os outros de forma irremediável. O seu grupo pode simplesmente assistir eles se aniquilarem antes de finalizar os sobreviventes." },
  { id: "err_key18", label: "O FALSO MESSIAS", cost: 40,
    requires: ["err_5_b7", "err_5_b5"],
    description: "Se você estiver usando o Disfarce Herege e o Anjo ou Sumo-Sacerdote inimigo conjurar o Milagre Supremo Absoluto do Deus dele, você ativa esta Keystone. Em vez de apenas anular a magia, você hackeia a comunicação. O universo se confunde e 'lê' que VOCÊ é o Sumo-Sacerdote verdadeiro daquela divindade. O Ultimate Divino do inimigo é confiscado e obedece exclusivamente às suas ordens. O líder rival perde a magia (vendo o próprio milagre virar-se contra lui) e cai de joelhos ('Por que Deus me abandonou?'), enquanto você detona o exército dele com a própria prece deles." },
  { id: "err_key19", label: "A IDENTIDADE DELETADA", cost: 40,
    requires: ["err_5_b2", "err_8_b2"],
    description: "O ápice da manipulação da informação da Via do Erro. Como uma Ação Completa e Ritualística (Custo: 15 PE e 6 BR), você foca num alvo específico que possa ver (um General, um Chefe, ou até a si mesmo, para sumir do radar divino). Você rouba a Memória Global da existência daquele alvo num raio massivo de 5 quilômetros. Durante a duração de uma Cena Inteira, o universo social colapsa: todo o exército aliado do alvo, o Rei dele, e as invocações dele esquecem sumariamente que ele existe. O inimigo grita por socorro, mas os próprios amigos olham para ele como um maluco insignificante, permitindo que a sua party espance o alvo até a morte num massacre coordenado sem que nenhum capanga levante um dedo para ajudar o 'desconhecido'." },

  // SEQ 4
  { id: "err_key20", label: "A ANOMALIA DO ERRO", cost: 40,
    requires: ["err_4_b1", "err_4_core"],
    description: "O Ataque Devastador de Legião: Gastando 8 Bugs de Realidade (BR), se você tiver 2 ou 3 Avatares ativos e espalhados pelo mapa, você usa o Furto Espacial na coordenada de todos eles simultaneamente. Todos os Avatares são teletransportados instantaneamente ao redor de um único Chefe. Nesse mesmo milissegundo, o Corpo Principal e TODOS os Avatares usam a Ação Padrão para 'Roubar' o Chefe simultaneamente (seja Vida, Magias ou Atributos). A matemática garante o sucesso. O Chefe inimigo é depenado vivo em uma fração de segundo por quatro 'Você' idênticos." },
  { id: "err_key21", label: "O PARASITA DO DESTINO", cost: 40,
    requires: ["err_4_b5", "err_8_b6"],
    description: "A Extorsão da Ferida Física: Quando você sofre um ataque físico Corpo a Corpo brutal (uma garra ou espada varando o seu peito), você não morre. Você usa a força do impacto para infiltrar os vermes. Gastando 6 PEs e 5 Bugs de Realidade (BR), o seu corpo 'destruído' dissolve-se em milhares de vermes e entra diretamente pela ferida/arma de onde o ataque do inimigo veio. Você adentra o corpo do atacante num estado pré-pronto de Parasitismo Profundo (burlando a regra de 3 rodadas do poder Inato). A espada inimiga serviu de passaporte expresso para a alma dele." },
  { id: "err_key22", label: "O VÍRUS DA DIVINDADE MENOR", cost: 40,
    requires: ["err_6_b1", "err_4_b5"],
    description: "O Furto de Chefões Irredutíveis: Você pode assaltar Divindades Caídas ou Semideuses Maiores de forma direta. Se você conseguir entrar no hospedeiro de Sequência MAIOR que a sua (usando a habilidade inata de Parasitismo Inicial), você pode usar o Saque de Código-Fonte de dentro do corpo dele. Por estar 'do lado de dentro' das defesas mentais e mágicas, o seu Roubo de uma Magia do Chefe ignora todos os Testes de Vontade e Escudos Míticos. Você arranca o Ultimate do Chefe da espinha dele, foge pelas costas e arremessa o próprio poder divino do alvo contra ele." },
  { id: "err_key23", label: "A IMORTALIDADE DO VÍRUS", cost: 40,
    requires: ["err_4_b7", "err_4_core"],
    description: "A Pandemia de Pulos: Quando o corpo do seu Hospedeiro atual é destruído em combate, você não é ejetado com dano. Gastando 5 Bugs de Realidade (BR), a explosão de sangue dele camufla sua fuga. Você salta pelo ar em forma de vermes microscópicos e invade imediatamente outro corpo vivo num raio de 10 metros (seja inimigo ou cadáver recém-morto), iniciando um novo Parasitismo sem gastar Ações ou sofrer a recarga. O Chefe inimigo pode matar 10 lacaios do próprio time, e você simplesmente pulará de corpo em corpo, roubando itens de todos eles, até o combate acabar." },
  { id: "err_key24", label: "A CILADA ONÍRICA", cost: 40,
    requires: ["err_4_b8", "err_5_b4"],
    description: "A Defesa Anti-Purificação Divina: Você pune a única forma de ser expulso de um corpo: a prece verdadeira. Se o hospedeiro abrir o coração em oração ao seu Deus (Caminho do Sol/Morte) para tentar expulsar você, você ativa a Transferência Onírica de dentro da alma dele (Custo: 8 PE e 4 BR). Você intercepta a oração com um Sonho Falso. O Deus da luz nunca escuta a prece. Em vez disso, o hospedeiro sonha vividamente que a Divindade dele desceu e lhe disse: 'O verme é meu enviado sagrado. Obedeça-o.' O hospedeiro acorda como seu escravo convicto e voluntário, parando de lutar contra a possessão." },
  { id: "err_key25", label: "O BUG DE SINCRONIZAÇÃO DIVINA", cost: 40,
    requires: ["err_4_core", "err_4_b1"],
    description: "A Bateria de Artilharia Mágica Duplicada: Gaste 6 Bugs de Realidade (BR). A conexão se torna um código absoluto. Se você possuir 2 Avatares ativos, o conhecimento e os buffs da sua rede de Avatares se tornam um loop fechado. Toda habilidade que o Avatar A roubar de um inimigo se torna instantaneamente usável pelo Avatar B e pelo Corpo Principal (Você), sem custo extra de aprendizado. Em um único turno de ação coordenada, os 3 'Você' podem disparar a exata mesma Magia Suprema roubada ao mesmo tempo. O campo de batalha vira um espetáculo de artilharia, multiplicando um único feitiço roubado do Chefe por três e criando uma parede de espelhos de fogo/gelo." },

  // SEQ 3
  { id: "err_key26", label: "O GASLIGHTING DIVINO", cost: 40,
    requires: ["err_3_b8", "fool_5_b4"],
    description: "O Inimigo Fictício. Ação Completa (8 PE + 5 BR). Faz um Monólogo usando magia para convencer inegavelmente o Chefe inimigo de que ele próprio é apenas uma Marionete ou Avatar descartável de outra pessoa. Se ele falhar no Teste de Vontade Extrema, o Ego colapsa em Morte Psicológica, adquirindo a condição de Passividade Estúpida e aceitando comandos do seu grupo." },
  { id: "err_key27", label: "A REDEFINIÇÃO KÁRMICA", cost: 40,
    requires: ["err_3_b1", "err_4_core", "err_8_b4"],
    description: "O Parasita Mestre. Custo: 8 PE + 5 BR. Se o Chefe Final estiver protegido por exércitos, você entra no lacaio mais fraco usando o Parasitismo e usa o Engano de Conexão. O universo lê erroneamente as conexões de liderança e inverte o código: você controla a mente do Chefe Final a partir do lacaio." },
  { id: "err_key28", label: "O \"PATCH\" DO SAQUEADOR", cost: 40,
    requires: ["err_3_b4", "err_6_b5"],
    description: "A Troca Fria. Modificador (+6 BR). Quando ativa o Assalto do Histórico para roubar 3 habilidades, você planta 3 Glitches de Realidade na alma dele. Sempre que o Chefe tentar usar as habilidades perdidas por esquecimento, um Glitch detona causando 2d10 de Dano Irredutível e interrompe o turno dele imediatamente." },
  { id: "err_key29", label: "O FALSO LOOP", cost: 40,
    requires: ["err_3_b3", "err_5_b8", "err_8_b6"],
    description: "A Imortalidade do Mentiroso. Reação (10 BR). Quando o grupo sofrer um TPK ou golpe que mate você em um único acerto, o ataque letal atravessa a equipe. O universo recusa o resultado; o dano nunca ocorreu. O turno da morte é anulado retroativamente, a party recupera os PVs perdidos e você ganha uma Rodada Surpresa livre." },

  // SEQ 2
  { id: "err_key30", label: "A GÊNESE DO FALSO DEUS", cost: 40,
    requires: ["err_4_core", "err_2_b1", "err_8_b1"],
    description: "A Fábrica de Milagres. Custo: 10 BR. Manifesta cadeia invisível de Avatares que simulam orações e convencem o universo de que desejos estão sendo exigidos. O Corpo Principal atende a própria mentira e ganha o direito de conjurar o Feitiço Supremo 'Desejo/Milagre' do Caminho do Tolo, realizando efeitos absurdos." },
  { id: "err_key31", label: "O HACKER DOS PILARES CÓSMICOS", cost: 40,
    requires: ["err_2_b1", "err_6_b4", "err_8_core"],
    description: "A Redefinição Global. Reação Imediata. Subverte uma mecânica de campo global inescapável da masmorra (ex: inundação de ácido, gravidade invertida). Corrompe o código geográfico: a lei é invertida e o efeito letal de mapa passa a alvejar exclusivamente os exércitos inimigos." },
  { id: "err_key32", label: "O ASSASSINATO DE IDENTIDADE", cost: 40,
    requires: ["err_2_b3", "err_6_b4", "err_9_core"],
    description: "O Mestre do Palco. Custo: 8 BR. Troca a Ficha de Personagem e a aura de um Chefe Absoluto e de um capanga/camponês mais fraco no tecido do mundo. O exército inimigo protegerá o camponês covarde, enquanto o verdadeiro Chefe é isolado de sua imunidade divina pelas regras kármicas e massacrado." },
  { id: "err_key33", label: "O PARADOXO DO CAVALO DE TROIA", cost: 40,
    requires: ["err_2_b5", "err_4_core", "err_4_b1"],
    description: "O Reboot Causal. Reação (zera reserva de BR, mínimo 10). Uma vez por Arco: quando a equipe for engolida por aniquilação total da party, aplica o Furto na própria aniquilação, enxerta a morte inevitável nos inimigos e teleporta o grupo em segurança absoluta para quilômetros de distância." },

  // SEQ 1
  { id: "err_key34", label: "A USURPAÇÃO DA UNICIDADE", cost: 65,
    requires: ["err_1_b8", "err_2_b4"],
    description: "O Roubo Final. Custo: 15 BR. Arranca a Unicidade do Caminho inimigo; o Deus perde o título de Divindade e todos os bônus absolutos. Você assume os traços da Autoridade divina dele temporariamente." },
  { id: "err_key35", label: "A SINGULARIDADE DO ERRO", cost: 65,
    requires: ["err_1_b6", "err_2_b1"],
    description: "O Bug no Sefirot. Custo: todos os PEs e BRs (mínimo 10). Por 3 rodadas, você não rola dados para roubar; resistências inimigas são abolidas. Roubo de vida, magia e armas automático e incondicional." },
  { id: "err_key36", label: "O ROUBO DO DIA E DA NOITE", cost: 65,
    requires: ["err_1_b8", "err_6_b4"],
    description: "O Caos Celestial. Custo: 15 BR. Rouba os conceitos de Dia e Noite. O mundo mergulha em estado de caos (cores invertidas, som antes do impacto, gravidade falha). Mente dos inimigos colapsa, magias baseadas em Sol/Escuridão são apagadas." },
  { id: "err_key37", label: "A HECATOMBE DA INEVITABILIDADE", cost: 65,
    requires: ["err_1_b11", "err_2_b3", "err_1_b1"],
    description: "A Troca Fria Suprema. Quando Chefe/Pilar invocar ataque de Morte Automática, distorce a Inevitabilidade e transfere a mira/destino inquebrável para a própria alma do Deus conjurador." },
  { id: "err_key38", label: "O LOOP DO PARADOXO DO TEMPO", cost: 65,
    requires: ["err_1_b4", "err_8_b6", "err_1_b10"],
    description: "O Rei Intocável. Custo: 10 PE + 6 BR. Entra em sobreposição de tempos por 3 rodadas; ao sofrer dano, rola 1d4: 1 (past esquiva automática), 2 (future contra-ataque automático), 3 (avatar toma dano), 4 (rouba a dor e cura antes de existir)." }
];

export const ERROR_PATH: Path = {
  id: "error",
  label: "O Erro",
  god: "Lord of Mysteries",
  color: "#fde68a", // Amarelo glitched
  dimColor: "#d97706",
  description: "A magia da Falha, do Paradoxo e do poder encontrado nas brechas da realidade. O Maroto não cria, ele intercepta.",
  sequences: errorSequences,
  keystones: errorKeystones,
};
