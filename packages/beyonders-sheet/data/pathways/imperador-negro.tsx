import { PathwayData } from '../../types';
import type { Path, Sequence, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const imperadorNegroData: PathwayData = {
    category: "The Anarchy",
    pathway: "CAMINHO DO IMPERADOR NEGRO",
    keyAttributes: "Manipulação e Inteligência",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 1,
    sanidade: 7,
    description: "A magia da Anarquia, da Distorção das Regras e da Corrupção da Ordem. O Imperador Negro não quebra as leis com força bruta; ele as torce e as reescreve a seu favor.",
    mecanicaUnica: {
        titulo: "JURISPRUDÊNCIA ABISSAL",
        recurso: {
            nome: "Pontos de Subversão (PS)",
            descricao: "Máximo: Inteligência + Lábia. Representam seu entendimento das falhas na realidade e na sociedade.",
            calculoMaximo: "Inteligência + Lábia"
        },
        habilidades: [
            {
                titulo: "A Auditoria (Como Acumular)",
                items: [
                    { nome: "Ler o Contrato (Ação)", desc: "Teste de Inteligência + Lábia. Cada Sucesso gera 2 PS e revela uma 'brecha' conceitual sobre o alvo." },
                    { nome: "Análise Passiva", desc: "Sempre que um inimigo usa a mesma ação duas vezes seguidas, você ganha 1 PS automaticamente. Você previu o padrão." }
                ]
            },
            {
                titulo: "A Exploração da Brecha (Gasto)",
                items: [
                    { nome: "Expor Brecha (Livre)", custo: "3 PS", desc: "O próximo ataque de um aliado ignora uma camada de defesa (Armadura, RD ou Defesa) do alvo analisado." },
                    { nome: "Reinterpretação (Padrão)", custo: "5 PS", desc: "Reescreve uma regra local (O Mestre julga a plausibilidade)." },
                    { nome: "Suborno da Causalidade (Reação)", custo: "3 PS", desc: "Força um inimigo a refazer um teste de sucesso e ficar com o segundo resultado." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Advogado", bonus: "Súmula de Ouro. Nunca rola dados para achar brechas em contratos ou regras sociais. O Mestre revela a 'letra miúda' automaticamente.", burden: "Perjúrio Compulsivo. Fisicamente incapaz de dar respostas diretas ('Sim' ou 'Não') que o comprometam. Cria aura de desconfiança." },
        { seq: "8", nome: "Bárbaro", bonus: "Aura de Incivilidade. Em 5m, suprime a aura de civilidade dos outros; NPCs ignoram etiqueta e recorrem à força física.", burden: "Fome pela Selva. Talheres e etiqueta causam irritação física e náusea. Penalidades em testes sociais de 'finesse'." },
        { seq: "7", nome: "Subornador", bonus: "O Preço de Tudo. Percebe instintivamente a motivação secreta de alguém e o valor exato para corrompê-lo sem precisar rolar persuasão.", burden: "Desvalorização Moral. Amigos são 'ativos', âncoras são 'investimentos'. Incapaz de compreender altruísmo; bondade gratuita causa náusea." },
        { seq: "6", nome: "Barão da Corrupção", bonus: "Porto Seguro do Pecado. Em 10m, crimes de aliados (roubo, mentira) não geram indignação ou consequências imediatas nos observadores.", burden: "Degradação do Ambiente. Sua presença corrói estruturas sociais e físicas; metais oxidam, contratos expiram e a ordem local entra em colapso." },
        { seq: "5", nome: "Mentor da Desordem", bonus: "Mapa da Corrupção. Vê fluxos de poder e elos fracos em qualquer organização. Identifica onde o sistema é corrompível sem investigar.", burden: "Ódio da Ordem Pura. Pessoas honestas agem como luz cegante. Sente dor física perto de algo 'puro' e é compelido a tentar corrompê-lo." },
        { seq: "4", nome: "Conde dos Caídos", bonus: "Distorção de Destino. Quando atacado, você não esquiva; você reescreve a intenção do atacante para que ele acerte um aliado ou a si mesmo.", burden: "Falsa Face. Perda de identidade pessoal. Suas memórias se misturam às dos impostores que estudou. 'Quem sou eu?' torna-se uma dúvida frequente." },
        { seq: "3", nome: "Mago Frenético", bonus: "Instabilidade do Destino. Divide danos recebidos 50/50 com o atacante. Se ele te fere, ele sofre a mesma ferida simultaneamente.", burden: "Vontade Distorcida. Compelido a distorcer eventos insignificantes (queda de folhas, voo de insetos), atraindo entidades que se alimentam de causalidade." },
        { seq: "2", nome: "Duque da Entropia", bonus: "Refatoração de Leis. Pode distorcer ordens de seres superiores (como Justiceiros) para que se apliquem ao alvo oposto ou sirvam a você.", burden: "Trono de Sombras. Sua essência degrada se o cenário não se comportar como um Império decatente; exige autoridade e cenários luxuosos para manter a alma." },
        { seq: "1", nome: "Imperador Negro", bonus: "Decreto da Realidade. Uma vez por crônica, altera uma lei fundamental da física/magia de uma nação inteira para adequá-la ao seu desejo.", burden: "Solidão da Sombra. Você é uma falha que o universo tenta corrigir. Só existe enquanto sua ordem imposta estiver de pé. Um fantasma de autoridade." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    domain: {
        description: "A magia da Anarquia, da Distorção das Regras e da Corrupção da Ordem. O Imperador Negro não quebra as leis com força bruta; ele as torce e as reescreve a seu favor.",
        particulas: [
            { name: "Kaos", translation: "Caos", type: "Função/Característica", conceito: "A essência da entropia e do paradoxo. Ausência de regras e aleatoriedade pura.", exemplo: "Al Locus Kaos (Alterar Lugar com Caos) — Torna as leis físicas imprevisíveis.", uso: "An Ivi Kaos (Restaurar com Caos) — Cura bizarra que reconstrói de forma grotesca." },
            { name: "Lacuna", translation: "Brecha", type: "Função/Característica", conceito: "Poder de encontrar e explorar falhas em qualquer systema social ou mágico.", exemplo: "Il Lex Lacuna (Revelar Brecha na Lei) — Encontra tecnicalidades em contratos.", uso: "Im Ivi Lacuna (Atacar pela Brecha) — Ataque que ignora armadura e defesas mundanas." },
            { name: "Tyrannis", translation: "Tirania", type: "Função/Característica", conceito: "A imposição da vontade própria como lei absoluta através do medo.", exemplo: "Tyrannis Ivi (Tirania sobre Pessoa) — Decreto que compele obediência por pânico.", uso: "Tyrannis Lex (Tirania sobre a Lei) — Declara-se como exceção de uma lei existente." }
        ]
    },
    sequences: {}
};

// ─── CONSTELAÇÕES GEOMÉTRICAS (Imperador Negro) ──────────────────────────────────────────────────

const blackEmperorSequences: Sequence[] = [
  // ── SEQ 9: O ADVOGADO ──────────────────────────────────────────────────────────────
  {
    id: "imp_9", seqNum: 9,
    label: "O Advogado",
    focus: "Retórica de Combate e Brechas Legais",
    cx: SEQ_X[0], cy: SEQ_CY[0],
    nodes: [
      { id: "imp_core_9", label: "Advogado", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Súmula de Ouro. Nunca rola dados para achar brechas em contratos ou regras sociais. O Mestre revela a 'letra miúda' automaticamente. Fardo: Perjúrio Compulsivo. Fisicamente incapaz de dar respostas diretas ('Sim' ou 'Não') que o comprometam. Cria aura de desconfiança.", dx: 0, dy: 0 },
// RAMO 1: A PALAVRA QUE DERRUBA (NW)
      { id:"imp_9_r1_1", label:"Argumento Irrefutável", tier:"base", cost: 15, requires: ["imp_core_9"], description:"Distorção de Intenção: Alvo fica Confuso por 1 rodada. Custo: 2 PE.", dx: -220, dy: -150 },
      { id:"imp_9_r1_1a", label:"Cláusula de Rescisão", tier:"support", cost: 10, requires:["imp_9_r1_1"], description:"Alvo perde Ações Bônus e Reações até fim do próximo turno.", dx: -85, dy: -55 },
      { id:"imp_9_r1_1b", label:"Indução à Dúvida", tier:"support", cost: 10, requires:["imp_9_r1_1"], description:"Próximo ataque do alvo contra aliado tem Desvantagem Absoluta.", dx: 0, dy: -95 },
      { id:"imp_9_r1_2", label:"Lógica Fria", tier:"base", cost: 15, requires: ["imp_core_9"], description:"+2 Dados vs Manipulação Mental; dissipa feitiço em si (1 PE).", dx: -130, dy: -230 },
      { id:"imp_9_r1_2a", label:"Jurisprudência Pessoal", tier:"support", cost: 10, requires:["imp_9_r1_2"], description:"Ignora ilusões visuais reconhecidas dedutivamente.", dx: -85, dy: -55 },
      { id:"imp_9_r1_2b", label:"Objeção!", tier:"support", cost: 10, requires:["imp_9_r1_2"], description:"Anula efeito mental/medo em área p/ aliados; absorve impacto. Custo: 1 PS.", dx: 0, dy: -95 },

      // RAMO 2: A LETRA MIÚDA (N)
      { id:"imp_9_r2_1", label:"Ação Previsível", tier:"base", cost: 15, requires: ["imp_core_9"], description:"Auditoria: Gera 1 PS se inimigo repetir ação; prevê próximo passo.", dx: -10, dy: -225 },
      { id:"imp_9_r2_1a", label:"Falso Precedente", tier:"support", cost: 10, requires:["imp_9_r2_1"], description:"Reação: Penaliza próximo ataque inimigo em -2 Dados.", dx: -85, dy: -55 },
      { id:"imp_9_r2_1b", label:"Estudar o Código", tier:"support", cost: 10, requires:["imp_9_r2_1"], description:"Observar local dá 3 PS específicos p/ a cena.", dx: 0, dy: -95 },
      { id:"imp_9_r2_2", label:"Brecha Adquirida", tier:"base", cost: 15, requires: ["imp_core_9"], description:"Exploit Loophole: Alvo ignora 1 camada de defesa. Custo: 2 PE + 1 PS.", dx: 120, dy: -210 },
      { id:"imp_9_r2_2a", label:"Cláusula de Extensão", tier:"support", cost: 10, requires:["imp_9_r2_2"], description:"Efeito de ignorar defesa dura todo o turno do aliado.", dx: -85, dy: -55 },
      { id:"imp_9_r2_2b", label:"Brecha Oportunista", tier:"support", cost: 10, requires:["imp_9_r2_2"], description:"Reação em Crítico de aliado: ataque ignora armadura. Custo: +1 PS.", dx: 0, dy: -95 },

      // RAMO 3: O CONTRATO INVISÍVEL (NE)
      { id:"imp_9_r3_1", label:"Acordo de Cavalheiros", tier:"base", cost: 15, requires: ["imp_core_9"], description:"Sela intenção; quebra de trato cancela ataque e enfraquece. Custo: 2 PE.", dx: 220, dy: -145 },
      { id:"imp_9_r3_1a", label:"Cláusula Penal", tier:"support", cost: 10, requires:["imp_9_r3_1"], description:"Quebra de contrato causa 1d8 Dano Psíquico à vítima.", dx: -85, dy: -55 },
      { id:"imp_9_r3_1b", label:"Contrato Terceiros", tier:"support", cost: 10, requires:["imp_9_r3_1"], description:"Blindagem mística aplicada a aliado (ex: 'Não ataque o Mago').", dx: 0, dy: -95 },
      { id:"imp_9_r3_2", label:"Especialista em Leis", tier:"base", cost: 15, requires: ["imp_core_9"], description:"Legal Scholar: +1 Inteligência e Vantagem em Acadêmicos/Política.", dx: 230, dy: 20 },
      { id:"imp_9_r3_2a", label:"Brecha Burocrática", tier:"support", cost: 10, requires:["imp_9_r3_2"], description:"DT p/ suborno/falsidade reduzida em 2 contra autoridades.", dx: -85, dy: -55 },
      { id:"imp_9_r3_2b", label:"Suborno do Destino", tier:"support", cost: 10, requires:["imp_9_r3_2"], description:"Ao tomar dano em área: 'suborna physics' e fica ileso. Custo: 2 PS.", dx: 0, dy: -95 }
    ]
  },
  // ── SEQ 8: O BÁRBARO ───────────────────────────────────────────────────────────────
  {
    id: "imp_8", seqNum: 8,
    label: "O Bárbaro",
    focus: "Veto Físico e Anarquia",
    cx: SEQ_X[1], cy: SEQ_CY[1],
    nodes: [
      { id: "imp_core_8", label: "Bárbaro", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Aura de Incivilidade. Em 5m, suprime a aura de civilidade dos outros; NPCs ignoram etiqueta e recorrem à força física. Fardo: Fome pela Selva. Talheres e etiqueta causam irritação física e náusea. Penalidades em testes sociais de 'finesse'.", dx: 0, dy: 0 },
// RAMO 1: MARTELO JURISPRUDÊNCIA (NW)
      { id:"imp_8_r1_1", label:"O Veto Físico", tier:"base", cost: 15, requires: ["imp_core_8"], description:"Veto Strike: ignora escudo/esquiva mágica; 1d10 + For. Custo: 2 PE + 1 PS.", dx: -220, dy: -150 },
      { id:"imp_8_r1_1a", label:"Choque de Desacato", tier: "support", cost: 10, requires: ["imp_8_r1_1"], description: "Derrubar defesa mágica aplica Atordoado (Vigor DT 3).", dx: -85, dy: -55 },
      { id:"imp_8_r1_1b", label:"Dano Estrutural", tier: "support", cost: 10, requires: ["imp_8_r1_1"], description: "Golpe reduz permanentemente Armadura (Absorção) em -2.", dx: 0, dy: -95 },
      { id:"imp_8_r1_2", label:"Demissão Sumária", tier: "base", cost: 15, requires: ["imp_core_8"], description: "Arremessa alvo 5m e aplica Caído. Custo: 2 PE.", dx: -130, dy: -230 },
      { id:"imp_8_r1_2a", label:"Efeito Boliche", tier: "support", cost: 10, requires: ["imp_8_r1_2"], description: "Colisão em outros alvos causa metade do dano e condição Caído.", dx: -85, dy: -55 },
      { id:"imp_8_r1_2b", label:"Objeção Violenta", tier: "support", cost: 10, requires: ["imp_8_r1_2"], description: "Reação em investida inimiga: arremessa p/ trás. Custo: 1 PS.", dx: 0, dy: -95 },

      // RAMO 2: HABEAS CORPUS CARNE (N)
      { id:"imp_8_r2_1", label:"Ignorar a Sentença", tier: "base", cost: 15, requires: ["imp_core_8"], description: "Purga condição negativa (Envenenado, Lento, etc). Custo: 2 PE.", dx: -10, dy: -225 },
      { id:"imp_8_r2_1a", label:"Imunidade Transição", tier: "support", cost: 10, requires: ["imp_8_r2_1"], description: "Torna-se imune ao efeito purgado pelo resto do combate.", dx: -85, dy: -55 },
      { id:"imp_8_r2_1b", label:"Fúria do Injustiçado", tier: "support", cost: 10, requires: ["imp_8_r2_1"], description: "Próximo ataque vs conjurador do efeito ganha +3 dados.", dx: 0, dy: -95 },
      { id:"imp_8_r2_2", label:"Marcha do Infrator", tier: "base", cost: 15, requires: ["imp_core_8"], description: "Avança 10m explodindo obstáculos/campos de força. Custo: 3 PE.", dx: 120, dy: -210 },
      { id:"imp_8_r2_2a", label:"Rastro de Caos", tier: "support", cost: 10, requires: ["imp_8_r2_2"], description: "Fenda enfraquece magias inimigas lançadas através dela (-2 Dados).", dx: -85, dy: -55 },
      { id:"imp_8_r2_2b", label:"Abertura Tática", tier: "support", cost: 10, requires: ["imp_8_r2_2"], description: "Aliados no seu vácuo ganham +1 Iniciativa e s/ oportunidade. Custo: 1 PS.", dx: 0, dy: -95 },

      // RAMO 3: ANARQUIA ENCARNADA (NE)
      { id:"imp_8_r3_1", label:"Fim da Civilidade", tier: "base", cost: 15, requires: ["imp_core_8"], description: "Aura (5m) suprime ordem; DT magias inimigas aumenta em 1. Custo: 2 PE.", dx: 220, dy: -145 },
      { id:"imp_8_r3_1a", label:"Silenciar a Razão", tier: "support", cost: 10, requires: ["imp_8_r3_1"], description: "Impede Lábia/Diplomacia e feitiços persuasivos nos inimigos.", dx: -85, dy: -55 },
      { id:"imp_8_r3_1b", label:"Predador Social", tier: "support", cost: 10, requires: ["imp_8_r3_1"], description: "Usa Força + Intimidação em rolagens sociais de Persuasão.", dx: 0, dy: -95 },
      { id:"imp_8_r3_2", label:"Rugido do Selvagem", tier: "base", cost: 15, requires: ["imp_core_8"], description: "Atos brutais forçam Vontade DT 2; alvos ficam Amedrontados. Custo: 2 PE.", dx: 230, dy: 20 },
      { id:"imp_8_r3_2a", label:"Submissão Física", tier: "support", cost: 10, requires: ["imp_8_r3_2"], description: "Alvo larga arma por pavor de rendição se falhar por muito.", dx: -85, dy: -55 },
      { id:"imp_8_r3_2b", label:"Desafio Irrecusável", tier: "support", cost: 10, requires: ["imp_8_r3_2"], description: "Alvo forçado a te atacar corpo a corpo. Custo: 1 PS.", dx: 0, dy: -95 }
    ]
  },
  // ── SEQ 7: O SUBORNADOR ────────────────────────────────────────────────────────────
  {
    id: "imp_7", seqNum: 7,
    label: "O Subornador",
    focus: "Corrupção de Alma e Mercado de Leis",
    cx: SEQ_X[2], cy: SEQ_CY[2],
    nodes: [
      { id: "imp_core_7", label: "Subornador", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: O Preço de Tudo. Percebe instintivamente a motivação secreta de alguém e o valor exato para corrompê-lo sem precisar rolar persuasão. Fardo: Desvalorização Moral. Amigos são 'ativos', âncoras são 'investimentos'. Incapaz de compreender altruísmo; bondade gratuita causa náusea.", dx: 0, dy: 0 },
// RAMO 1: MERCADO FRAQUEZAS (NW)
      { id:"imp_7_r1_1", label:"Suborno: Enfraquecer", tier: "base", cost: 15, requires: ["imp_core_7"], description: "Alvo perde 2 dados de ataque e 2 def/arm por 2 rd. Custo: 2 PE + Item.", dx: -220, dy: -150 },
      { id:"imp_7_r1_1a", label:"Armadura Comprada", tier: "support", cost: 10, requires: ["imp_7_r1_1"], description: "Transfere os 2 def/arm perdidos do alvo p/ si mesmo.", dx: -85, dy: -55 },
      { id:"imp_7_r1_1b", label:"Taxa de Falha", tier: "support", cost: 10, requires: ["imp_7_r1_1"], description: "Gera 1 PS sempre que o alvo enfraquecido errar ataque.", dx: 0, dy: -95 },
      { id:"imp_7_r1_2", label:"Suborno: Arrogância", tier: "base", cost: 15, requires: ["imp_core_7"], description: "Alvo perde defesa e tática; forçado à rota mais burra. Custo: 2 PE.", dx: -130, dy: -230 },
      { id:"imp_7_r1_2a", label:"Erro de Cálculo", tier: "support", cost: 10, requires: ["imp_7_r1_2"], description: "Instâncias arrogantes sofrem Oportunidade de todos aliados.", dx: -85, dy: -55 },
      { id:"imp_7_r1_2b", label:"Ego Inflado", tier: "support", cost: 10, requires: ["imp_7_r1_2"], description: "Alva recusa ativamente curas e buffs de aliados inimigos.", dx: 0, dy: -95 },

      // RAMO 2: LEILÃO DE ALMAS (N)
      { id:"imp_7_r2_1", label:"Suborno: Charme", tier: "base", cost: 15, requires: ["imp_core_7"], description: "Charm: alvo incapaz de atacar você por 2 rd. Custo: 3 PE.", dx: -10, dy: -225 },
      { id:"imp_7_r2_1a", label:"Traição Comprada", tier: "support", cost: 10, requires: ["imp_7_r2_1"], description: "Alvo ataca aliado p/ 'proteger sua honra'. Custo: 2 PS.", dx: -85, dy: -55 },
      { id:"imp_7_r2_1b", label:"Falso Patrono", tier: "support", cost: 10, requires: ["imp_7_r2_1"], description: "Reação: alvo enfeitiçado se joga na frente de ataque fatal p/ você.", dx: 0, dy: -95 },
      { id:"imp_7_r2_2", label:"Suborno: Conexão", tier: "base", cost: 15, requires: ["imp_core_7"], description: "Cria vínculo: sabe localização exata do alvo (1km). Custo: 1 PE.", dx: 120, dy: -210 },
      { id:"imp_7_r2_2a", label:"Transferência Fardo", tier: "support", cost: 10, requires: ["imp_7_r2_2"], description:"Empurra seu sangramento/veneno p/ alvo conectado. Custo: 2 PE.", dx: -85, dy: -55 },
      { id:"imp_7_r2_2b", label:"Trânsito Livre", tier: "support", cost: 10, requires: ["imp_7_r2_2"], description:"Pode conjurar habilidades no alvo ignorando alcance/linha de visão.", dx: 0, dy: -95 },

      // RAMO 3: INFLAÇÃO REALIDADE (NE)
      { id:"imp_7_r3_1", label:"Suborno do Destino", tier: "base", cost: 15, requires: ["imp_core_7"], description: "Reação: suborna causalidade p/ +4 Esquiva. Custo: 2 PE + 1 PS.", dx: 220, dy: -145 },
      { id:"imp_7_r3_1a", label:"Pagamento Adiado", tier: "support", cost: 10, requires: ["imp_7_r3_1"], description: "Reduz dano pela metade se for atingido mesmo c/ bônus.", dx: -85, dy: -55 },
      { id:"imp_7_r3_1b", label:"Propina de Ouro", tier: "support", cost: 10, requires: ["imp_7_r3_1"], description: "Se errar, moedas viram estilhaços: 1d6 dano automático no alvo.", dx: 0, dy: -95 },
      { id:"imp_7_r3_2", label:"Auditoria Mágica", tier: "base", cost: 15, requires: ["imp_core_7"], description:"Audit: identifica estrutura de buff/escudo inimigo. Custo: 2 PE.", dx: 230, dy: 20 },
      { id:"imp_7_r3_2a", label:"Embargar Efeito", tier: "support", cost: 10, requires: ["imp_7_r3_2"], description: "Cancela e congela o buff inimigo por 1d3 rodadas.", dx: -85, dy: -55 },
      { id:"imp_7_r3_2b", label:"Lucro Indevido", tier: "support", cost: 10, requires: ["imp_7_r3_2"], description: "Rouba o buff/escudo inimigo p/ si ou aliado. Custo: 2 PS.", dx: 0, dy: -95 }
    ]
  },
  // ── SEQ 6: O BARÃO DA CORRUPÇÃO ───────────────────────────────────────────────────
  {
    id: "imp_6", seqNum: 6,
    label: "O Barão da Corrupção",
    focus: "A Física Distorcida, Corrosão e Reescrita de Intenção",
    cx: SEQ_X[3], cy: SEQ_CY[3],
    nodes: [
      { id: "imp_core_6", label: "Barão da Corrupção", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Porto Seguro do Pecado. Em 10m, crimes de aliados (roubo, mentira) não geram indignação ou consequências imediatas nos observadores. Fardo: Degradação do Ambiente. Sua presença corrói estruturas sociais e físicas; metais oxidam, contratos expiram e a ordem local entra em colapso.", dx: 0, dy: 0 },

      // RAMO 1: A FÍSICA DISTORCIDA (NW)
      { id:"imp_6_r1_1", label:"Distorcer Trajetória", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Reação Especial (3 PE). Distorce trajetória de ataque físico, projétil ou feitiço em linha reta. O projétil curva 15 graus para cima/lados, errando o seu corpo.", dx: -240, dy: -60 },
      { id:"imp_6_r1_1a", label:"Ricochete Intencional", tier:"support", cost: 10, requires:["imp_6_r1_1"],
        description:"Modificador (+1 PS). Redireciona o ataque para outro inimigo a até 5m de você, transferindo-lhe o dano integral.", dx: -85, dy: -55 },
      { id:"imp_6_r1_1b", label:"Distorcer Movimento", tier:"support", cost: 10, requires:["imp_6_r1_1"],
        description:"Modificador (+2 PE). Contra investida corporal hostil: desvia o vetor da corrida do inimigo, fazendo-o passar direto e colidir com obstáculos.", dx: 0, dy: -95 },

      { id:"imp_6_r1_2", label:"O Selo Abissal", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Principal (4 PE). Converte ato mundano (fechar porta, cruzar braços) em Selo Místico de barreira espacial: isola o local eliminando sons e impedindo passagem de magias. Absorve múltiplos impactos.", dx: -220, dy: -160 },
      { id:"imp_6_r1_2a", label:"Selo Autófago", tier:"support", cost: 10, requires:["imp_6_r1_2"],
        description:"Modificador (+2 PS). Distorce a ação inimiga de empunhar arma/armadura, fazendo a própria armadura bloquear as articulações do alvo (Lentidão Extrema).", dx: -85, dy: -55 },
      { id:"imp_6_r1_2b", label:"Blindagem Contratual", tier:"support", cost: 10, requires:["imp_6_r1_2"],
        description:"Modificador (+2 PE). Distorce um aperto de mãos com aliado criando selo invisível que anula por completo o primeiro Dano Letal sofrido por ele.", dx: 0, dy: -95 },

      { id:"imp_6_r1_3", label:"Impacto de Artilharia", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Principal (2 PE). Soco ou golpe corpo a corpo com o dobro do dano de Contusão base. Onda de choque empurra o alvo 3m para trás com extrema força.", dx: -150, dy: -240 },
      { id:"imp_6_r1_3a", label:"Distorcer Força", tier:"support", cost: 10, requires:["imp_6_r1_3"],
        description:"Modificador (+1 PS). O impacto ignora escudos e bloqueios, transferindo a inércia diretamente para os órgãos internos para infligir Atordoado.", dx: -85, dy: -55 },
      { id:"imp_6_r1_3b", label:"Demolição de Domínio", tier:"support", cost: 10, requires:["imp_6_r1_3"],
        description:"Modificador. Dano de Cerco Absoluto. Golpeando assoalho/estruturas, colapsa o teto e soterra oponentes sem rolar dano comum.", dx: 0, dy: -95 },

      { id:"imp_6_r1_4", label:"Distorção de Consequência", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Bônus (3 PE). Dano do golpe ou magia é pausado e só detona no início do próximo turno do inimigo, infligindo o dano original + 1d8 Dano de Força.", dx: -60, dy: -260 },
      { id:"imp_6_r1_4a", label:"Tensão Cinética", tier:"support", cost: 10, requires:["imp_6_r1_4"],
        description:"Modificador (+1 PS). Dano atrasado absorve energia: causa +1d6 de dano extra para cada golpe que o alvo receber de aliados enquanto pausado.", dx: -85, dy: -55 },
      { id:"imp_6_r1_4b", label:"Amnésia do Impacto", tier:"support", cost: 10, requires:["imp_6_r1_4"],
        description:"Passiva. Inimigo não percebe o golpe sofrido até explodir. Fica incapaz de usar curas preventivas, reações ou escudos para se defender.", dx: 0, dy: -95 },

      // RAMO 2: O BARONATO DA CORROSÃO E GANÂNCIA (N)
      { id:"imp_6_r2_1", label:"Aura de Corrosão Moral", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Principal Sustentada (4 PE). Aura de 10m. Inimigos testam Vontade (DT 2) ou ganham Irracional: não podem dar buffs/curas e perdem turnos catando ouro do chão.", dx: 30, dy: -260 },
      { id:"imp_6_r2_1a", label:"Fome pelo Ouro", tier:"support", cost: 10, requires:["imp_6_r2_1"],
        description:"Modificador (+1 PS). Alvos afetados que errarem golpes em você desferem ataque bônus contra o próprio aliado mais próximo para roubar mana/itens.", dx: -85, dy: -55 },
      { id:"imp_6_r2_1b", label:"Mácula Contínua", tier:"support", cost: 10, requires:["imp_6_r2_1"],
        description:"Passiva (+2 PE). Inimigos irracionais sofrem -2 Dados em Percepção e Investigação, caindo em armadilhas da sua equipe automaticamente.", dx: 0, dy: -95 },

      { id:"imp_6_r2_2", label:"Distorcer Valor", tier:"base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Bônus (2 PE). Transforma item inútil no chão em isca perfeita. Inimigos testam Vontade ou acreditam ser o artefato místico mais valioso do mundo.", dx: 120, dy: -240 },
      { id:"imp_6_r2_2a", label:"Isca de Aggro", tier: "support", cost: 10, requires:["imp_6_r2_2"],
        description:"Modificador (+1 PS). Inimigos abandonam formação para pegar o item, sofrendo Ataques de Oportunidade por perda de guarda.", dx: -85, dy: -55 },
      { id:"imp_6_r2_2b", label:"Inflação Tática", tier: "support", cost: 10, requires:["imp_6_r2_2"],
        description:"Modificador (+2 PE). Distorce o seu próprio valor de recompensa. Chefe foca 100% de seus ataques em você e ignora os curadores aliados.", dx: 0, dy: -95 },

      { id:"imp_6_r2_3", label:"Degradação Acelerada", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Principal (3 PE). Aponta para metal ou arma inimiga e os enferruja. Armaduras perdem permanentemente -2 RD. Armas de fogo engasgam e podem explodir.", dx: 200, dy: -180 },
      { id:"imp_6_r2_3a", label:"Apodrecer Contrato", tier: "support", cost: 10, requires:["imp_6_r2_3"],
        description:"Modificador (+2 PS). Corrói contratos mágicos: expira instantaneamente buffs divinos, auras de cura ou vínculos ativos do Chefe inimigo.", dx: -85, dy: -55 },
      { id:"imp_6_r2_3b", label:"Propagação de Ferrugem", tier: "support", cost: 10, requires:["imp_6_r2_3"],
        description:"Passiva. Se o oponente continuar segurando a arma degradada, sofre 1d6 de Dano de Corrupção (Veneno) a cada início de turno dele.", dx: 0, dy: -95 },

      { id:"imp_6_r2_4", label:"O Porto Seguro Ofensivo", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Passiva e Ação Livre (0 PE). Num raio de 10m de você, a lógica de retribuição falha. Ataques de aliados não acionam armadilhas de área ou dano refletido do Chefe.", dx: 250, dy: -100 },
      { id:"imp_6_r2_4a", label:"Imunidade a Retaliação", tier: "support", cost: 10, requires:["imp_6_r2_4"],
        description:"Passiva. Efeitos de contra-ataque passivo, espinhos e dano refletido do oponente são zerados na sua aura.", dx: -85, dy: -55 },
      { id:"imp_6_r2_4b", label:"Suborno da Testemunha", tier: "support", cost: 10, requires:["imp_6_r2_4"],
        description:"Modificador (+2 PE). Ao assassinar lacaios na sua aura, inimigos testam Vontade ou veem a ação como justificada e recusam defender o Chefe.", dx: 0, dy: -95 },

      // RAMO 3: A REESCRITA DA INTENÇÃO (NE)
      { id:"imp_6_r3_1", label:"Distorcer Intenção Tática", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Reação Especial (4 PE). Quando oficial inimigo der ordem oral/telepática à infantaria, edita a mensagem. Tropas ficam Ilhadas (sem cura em área/flanco).", dx: 260, dy: 0 },
      { id:"imp_6_r3_1a", label:"Inversão de Comando", tier: "support", cost: 10, requires:["imp_6_r3_1"],
        description:"Modificador (+2 PS). Inverte a ordem do general em 180 graus (ex: 'Curem o General' vira 'Ataquem o General' e suporte ataca o Chefe).", dx: -85, dy: -55 },
      { id:"imp_6_r3_1b", label:"Dissonância de Intenção", tier: "support", cost: 10, requires:["imp_6_r3_1"],
        description:"Modificador (+2 PE). Inimigos forçados a executar a ação reescrita sofrem 1d6 de Dano Psíquico pela quebra de sua vontade original.", dx: 0, dy: -95 },

      { id:"imp_6_r3_2", label:"Distorcer a Palavra", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Reação (3 PE). Ao sofrer feitiço verbal hostil: rebaixa-o para a versão mais fraca e inofensiva possível, consumindo o PE do oponente.", dx: 240, dy: 100 },
      { id:"imp_6_r3_2a", label:"Gagueira Conceitual", tier: "support", cost: 10, requires:["imp_6_r3_2"],
        description:"Modificador (+1 PS). A distorção inflama a garganta mística do alvo: a DT para ele conjurar qualquer magia verbal sobe +2.", dx: -85, dy: -55 },
      { id:"imp_6_r3_2b", label:"Suborno do Verbo", tier: "support", cost: 10, requires:["imp_6_r3_2"],
        description:"Modificador (+1 PS). Altera o pronome/diretório de alvo da magia hostil direcionando-a para uma área neutra ou parede vazia.", dx: 0, dy: -95 },

      { id:"imp_6_r3_3", label:"Distorcer a Regra Social", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Ação Principal (4 PE + 1 PS). Distorce regras de ambiente ou armadilhas do Mestre por 3 turnos, forçando-as a punir o comportamento inverso.", dx: 180, dy: 180 },
      { id:"imp_6_r3_3a", label:"Cláusula de Isenção", tier: "support", cost: 10, requires:["imp_6_r3_3"],
        description:"Modificador (+1 PS). Toda a sua Party fica imune à regra de cenário distorcida; apenas inimigos sofrem com as armadilhas do Mestre.", dx: -85, dy: -55 },
      { id:"imp_6_r3_3b", label:"Paradoxo Enlouquecedor", tier: "support", cost: 10, requires:["imp_6_r3_3"],
        description:"Modificador (+2 PE). A quebra física é tão absurda que inimigos que tentarem se adaptar a ela sofrem 1d8 Dano Psíquico/rodada.", dx: 0, dy: -95 },

      { id:"imp_6_r3_4", label:"Reinterpretar a Ação", tier: "base", cost: 15, requires: ["imp_core_6"],
        description:"Reação Livre (3 PS). Dispara sob Falha Crítica de aliado. Anula totalmente o erro, remove punições e concede Vantagem na próxima jogada.", dx: 100, dy: 240 },
      { id:"imp_6_r3_4a", label:"Falsificação de Sucesso", tier: "support", cost: 10, requires:["imp_6_r3_4"],
        description:"Modificador (+2 PS). Força o sistema do RPG a registrar a Falha Crítica do aliado como um Acerto Crítico Perfeito (Dano Dobrado).", dx: -85, dy: -55 },
      { id:"imp_6_r3_4b", label:"A Culpa Transferida", tier: "support", cost: 10, requires:["imp_6_r3_4"],
        description:"Modificador. Terceiriza o fracasso: o efeito prejudicial e dano da Falha Crítica do aliado é aplicado diretamente no Chefe inimigo.", dx: 0, dy: -95 }
    ]
  },
  // ── SEQ 5: MENTOR DA DESORDEM ─────────────────────────────────────────────────────
  {
    id: "imp_5", seqNum: 5,
    label: "O Mentor da Desordem",
    focus: "A Corte da Desordem, Geometria Desordenada e Anarquia Procedural",
    cx: SEQ_X[4], cy: SEQ_CY[4],
    nodes: [
      { id: "imp_core_5", label: "Mentor da Desordem", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Mapa da Corrupção. Vê fluxos de poder e elos fracos em qualquer organização. Identifica onde o sistema é corrompível sem investigar. Fardo: Ódio da Ordem Pura. Pessoas honestas agem como luz cegante. Sente dor física perto de algo 'puro' e é compelido a tentar corrompê-lo.", dx: 0, dy: 0 },

      // RAMO 1: A CORTE DA DESORDEM E A PARTILHA (NW)
      { id:"imp_5_r1_1", label:"A Majestade Soberana", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Principal Sustentada (5 PE). Aura de 20m. Inimigos testam Vontade (DT 3) ou ganham Subjugado: deslocamento cai à metade e ganham impulsão de obedecer. Atacar você causa 1d8 dano psíquico neles por desacato.", dx: -240, dy: -60 },
      { id:"imp_5_r1_1a", label:"O Peso da Coroa", tier:"support", cost: 20, requires:["imp_5_r1_1"],
        description:"Modificador (+2 PE). Inimigos voadores ou levitando falham no teste e caem no chão, impossibilitados de alçar voo na aura.", dx: -85, dy: -55 },
      { id:"imp_5_r1_1b", label:"Tributo Obrigatório", tier:"support", cost: 20, requires:["imp_5_r1_1"],
        description:"Modificador (+1 PS). Alvos subjugados são proibidos de usar armas de duas mãos ou artefatos pesados, soltando-os no chão.", dx: 0, dy: -95 },

      { id:"imp_5_r1_2", label:"A Partilha de Conceitos", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Reação Especial (4 PE). Ao sofrer ataque, divide danos e condições de status 50/50 com o atacante (ambos sofrem igualmente).", dx: -220, dy: -160 },
      { id:"imp_5_r1_2a", label:"Juros Aristocráticos", tier:"support", cost: 20, requires:["imp_5_r1_2"],
        description:"Modificador (+2 PS). Cobrança desigual: o agressor sofre 75% do dano de seu ataque e você absorve apenas os 25% restantes.", dx: -85, dy: -55 },
      { id:"imp_5_r1_2b", label:"Extradição Abissal", tier:"support", cost: 20, requires:["imp_5_r1_2"],
        description:"Modificador. Expulsa espíritos invasores de corpos e anula efeitos de controle mental no esquadrão aliado.", dx: 0, dy: -95 },

      { id:"imp_5_r1_3", label:"Arquitetura Subserviente", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Livre/Bônus (3 PE). Altera distâncias da sala para benefício próprio. Concede vantagem em evasão ou aumenta deslocamento em +10m.", dx: -150, dy: -240 },
      { id:"imp_5_r1_3a", label:"O Cenário Agressor", tier:"support", cost: 20, requires:["imp_5_r1_3"],
        description:"Modificador (+3 PE). A sala impede investidas inimigas: dobra a distância física necessária para o golpe deles ou joga o oponente no chão (Caído).", dx: -85, dy: -55 },
      { id:"imp_5_r1_3b", label:"Subversão de Obstáculos", tier:"support", cost: 20, requires:["imp_5_r1_3"],
        description:"Modificador (+1 PS). Redefine muros ou portas hostis como inexistentes para sua equipe, permitindo transpor paredes livremente.", dx: 0, dy: -95 },

      { id:"imp_5_r1_4", label:"O Selo de Distorção", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Reação Especial (6 PE + 2 PS). Escudo de ar comprimido/oxigênio que anula feitiços em área ou explosões num cone de 90 graus à sua frente.", dx: -60, dy: -260 },
      { id:"imp_5_r1_4a", label:"Blindagem Adaptativa", tier:"support", cost: 20, requires:["imp_5_r1_4"],
        description:"Modificador. Absorver o ataque converte a barreira em Redução de Dano (RD Mítica) temporária para os aliados próximos.", dx: -85, dy: -55 },
      { id:"imp_5_r1_4b", label:"O Reflexo Fechado", tier:"support", cost: 20, requires:["imp_5_r1_4"],
        description:"Modificador (+2 PS). Rebate o ataque inimigo de volta contra o conjurador, forçando-o a sofrer o dano de sua própria investida.", dx: 0, dy: -95 },

      // RAMO 2: A GEOMETRIA DESORDENADA (N)
      { id:"imp_5_r2_1", label:"A Régua Desordenada", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação de Movimento (3 PE). Burlar o espaço físico: cada passo de 1 metro equivale a 10 metros de deslocamento, ignorando barreiras espaciais.", dx: 30, dy: -260 },
      { id:"imp_5_r2_1a", label:"Distância Negada", tier:"support", cost: 20, requires:["imp_5_r2_1"],
        description:"Modificador (+1 PS). Seus ataques corporais desconsideram o afastamento, alcançando alvos a até 20m como se estivessem colados.", dx: -85, dy: -55 },
      { id:"imp_5_r2_1b", label:"O Tapete Rolante", tier:"support", cost: 20, requires:["imp_5_r2_1"],
        description:"Reação (+4 PE). Investida contra você corre mas não sai do lugar: inimigo consome a ação e corre sem se mover fisicamente.", dx: 0, dy: -95 },

      { id:"imp_5_r2_2", label:"A Bússola Quebrada", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Principal (4 PE). Altera coordenadas do espaço motor. Inimigos perdem a noção de rumo: andar para frente faz mover para trás ou cair.", dx: 120, dy: -240 },
      { id:"imp_5_r2_2a", label:"Tropeço Cinético", tier:"support", cost: 20, requires:["imp_5_r2_2"],
        description:"Modificador (+3 PE). Tentar correr ou usar passo tático sob a Bússola impõe queda (Caído) e consome a Ação Bônus dele.", dx: -85, dy: -55 },
      { id:"imp_5_r2_2b", label:"Vórtex Oportuno", tier:"support", cost: 20, requires:["imp_5_r2_2"],
        description:"Modificador (+2 PS). Inimigos se movem em direções trocadas e entram de livre vontade na área de ameaça do seu Tanque corporal.", dx: 0, dy: -95 },

      { id:"imp_5_r2_3", label:"Dispersão Randômica", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Reação Especial (5 PE + 1 PS). Dispersa projéteis inimigos, saraivadas ou tiros mágicos em direções caóticas, anulando o acerto.", dx: 200, dy: -180 },
      { id:"imp_5_r2_3a", label:"Fogo Amigo Aleatório", tier:"support", cost: 20, requires:["imp_5_r2_3"],
        description:"Modificador (+1 PS). A rota alterada das flechas/balas hostis as força a atingirem os próprios lacaios do atirador.", dx: -85, dy: -55 },
      { id:"imp_5_r2_3b", label:"Burlar a Área de Efeito", tier:"support", cost: 20, requires:["imp_5_r2_3"],
        description:"Modificador (+4 PE). Epicentro de magia de área é deslocado geograficamente no ar, detonando a explosão longe de sua equipe.", dx: 0, dy: -95 },

      { id:"imp_5_r2_4", label:"Extricação Paradoxal", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Livre ou Reação (5 PE). Ejectado de prisões físicas, garras ou jaulas dimensionais para local seguro a até 5m, livre de imobilizações.", dx: 260, dy: 0 },
      { id:"imp_5_r2_4a", label:"Fuga Danosa", tier:"support", cost: 20, requires:["imp_5_r2_4"],
        description:"Modificador (+1 PS). A ejeção brutal quebra os membros da criatura que tentou contê-lo, infligindo a Condição Enfraquecido.", dx: -85, dy: -55 },
      { id:"imp_5_r2_4b", label:"Extricação Aliada", tier:"support", cost: 20, requires:["imp_5_r2_4"],
        description:"Modificador (+3 PE). Permite invocar a extricação paradoxal remotamente para salvar um companheiro a até 15 metros.", dx: 0, dy: -95 },

      // RAMO 3: A ANARQUIA PROCEDURAL (NE)
      { id:"imp_5_r3_1", label:"A Falsa Escolha", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Reação Especial (4 PE). DT 3 Vontade. Injeta desordem no raciocínio do alvo: ele executa uma Ação Principal incorreta no lugar da planejada.", dx: 250, dy: 100 },
      { id:"imp_5_r3_1a", label:"Consequência Danosa", tier:"support", cost: 20, requires:["imp_5_r3_1"],
        description:"Modificador (+1 PS). O erro de procedimento faz o oponente golpear a parede/rocha, sofrendo ricochete e a Condição Desarmado.", dx: -85, dy: -55 },
      { id:"imp_5_r3_1b", label:"Paralisia de Análise", tier:"support", cost: 20, requires:["imp_5_r3_1"],
        description:"Modificador (+3 PE). Se o alvo passar no teste de Vontade, o esforço mental esgota suas reações e ações bônus na rodada.", dx: 0, dy: -95 },

      { id:"imp_5_r3_2", label:"Erro de Procedimento", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Principal (6 PE). Inverte a ordem das etapas de conjuração ou tiro: magia/ataque falha invariavelmente e perde o turno de ataque.", dx: 240, dy: 200 },
      { id:"imp_5_r3_2a", label:"Backfire Procedural", tier:"support", cost: 20, requires:["imp_5_r3_2"],
        description:"Modificador (+2 PS). A falha causa feedback destrutivo: alvo sofre 50% do dano ou debuff que planejava conjurar.", dx: -85, dy: -55 },
      { id:"imp_5_r3_2b", label:"Rotina Viral", tier:"support", cost: 20, requires:["imp_5_r3_2"],
        description:"Passiva (+4 PE). O erro de procedimento contagia lacaios de elite próximos por ressonância, cancelando seus turnos consecutivo.", dx: 0, dy: -95 },

      { id:"imp_5_r3_3", label:"Distorção Elevada da Linguagem", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Reação (4 PE). Gatilho: Encantamento/ordem oral. Transmuta a semântica: dano letal inimigo vira cura instantânea para seu grupo.", dx: 230, dy: 300 },
      { id:"imp_5_r3_3a", label:"O Gaguejo Existencial", tier:"support", cost: 20, requires:["imp_5_r3_3"],
        description:"Modificador (+1 PS). Inflama as cordas vocais místicas da criatura: aumenta permanentemente a DT de suas magias in +2.", dx: -85, dy: -55 },
      { id:"imp_5_r3_3b", label:"Suborno de Comunicação", tier:"support", cost: 20, requires:["imp_5_r3_3"],
        description:"Modificador (+2 PE). Traduz as ordens do líder inimigo como insultos, forçando lacaios a iniciarem um motim contra o General.", dx: 0, dy: -95 },

      { id:"imp_5_r3_4", label:"Física Desordenada", tier:"base", cost: 30, requires: ["imp_core_5"],
        description:"Ação Bônus (3 PE). Seus golpes transpassam a matéria por falhas geométricas: ignoram 100% de escudos e armaduras frontais do alvo.", dx: 220, dy: 400 },
      { id:"imp_5_r3_4a", label:"Eco de Impacto", tier:"support", cost: 20, requires:["imp_5_r3_4"],
        description:"Passiva. O alvo sofre uma réplica exata de todo o dano físico sofrido no início de seu próximo turno de forma automática.", dx: -85, dy: -55 },
      { id:"imp_5_r3_4b", label:"Deflexão Inata", tier:"support", cost: 20, requires:["imp_5_r3_4"],
        description:"Passiva. Corpo exala imprevisibilidade física: 25% de chance de repelir ataques corporais inimigos contra os próprios tendões deles.", dx: 0, dy: -95 }
    ]
  },
      // ── SEQ 4: O CONDE DOS CAÍDOS ─────────────────────────────────────────────────────
  {
    id: "imp_4", seqNum: 4,
    label: "O Conde dos Caídos",
    focus: "A Exploração do Estado, Ampliação da Ruína e Concessão da Decadência",
    cx: SEQ_X[5], cy: SEQ_CY[5],
    nodes: [
      { id: "imp_core_4", label: "Conde dos Caídos", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Distorção de Destino. Quando atacado, você não esquiva; você reescreve a intenção do atacante para que ele acerte um aliado ou a si mesmo. Fardo: Falsa Face. Perda de identidade pessoal. Suas memórias se misturam às dos impostores que estudou.", dx: 0, dy: 0 },

      // RAMO 1: A EXPLORAÇÃO DO ESTADO (NW)
      { id:"imp_4_r1_1", label:"Explorar o Estado", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação de Movimento + Livre (3 PE). Pausa a física no ápice de um salto comum: estende o estado no ar dando Voo Perfeito com velocidade igual à base.", dx: -240, dy: -60 },
      { id:"imp_4_r1_1a", label:"Explorar a Ausência", tier:"support", cost: 20, requires:["imp_4_r1_1"],
        description:"Passiva. Mantém estado de ocultação de sombra: ao sair da escuridão, conserva Furtividade Perfeita (Invisível) até desferir um ataque.", dx: -85, dy: -55 },
      { id:"imp_4_r1_1b", label:"Compartilhar Estado", tier:"support", cost: 20, requires:["imp_4_r1_1"],
        description:"Modificador (+2 PS). Toca em aliados estendendo-lhes a suspensão de gravidade (Voo coletivo) ou a manutenção de efeitos de cura.", dx: 0, dy: -95 },

      { id:"imp_4_r1_2", label:"Magnificar a Ação", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Principal (4 PE). Magnifica a mímica de agarrar o ar a até 100m. Cria força de asfixia: aplica Agarrado e Asfixiado ao inimigo.", dx: -220, dy: -160 },
      { id:"imp_4_r1_2a", label:"Magnificar o Passo", tier:"support", cost: 20, requires:["imp_4_r1_2"],
        description:"Ação Bônus. Amplia a distância de um passo simples, convertendo-o num teletransporte tático de até 50 metros.", dx: -85, dy: -55 },
      { id:"imp_4_r1_2b", label:"Repulsão Magnificada", tier:"support", cost: 20, requires:["imp_4_r1_2"],
        description:"Modificador. Transforma empurrão de ar num aríete cinético em cone de 15m, causando dano de concussão e derrubando todos (Caído).", dx: 0, dy: -95 },

      { id:"imp_4_r1_3", label:"Desastre Banal", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Completa (6 PE). Eleva eventos ambientais triviais a proporções colossais (brisa leve vira furacão; faísca vira incêndio). Causa dano de área.", dx: -150, dy: -240 },
      { id:"imp_4_r1_3a", label:"Foco da Tempestade", tier:"support", cost: 20, requires:["imp_4_r1_3"],
        description:"Passiva. A catástrofe ambiental criada contorna sua posição: você e aliados próximos não sofrem dano e ficam em zona de calmaria.", dx: -85, dy: -55 },
      { id:"imp_4_r1_3b", label:"Colapso Geológico", tier:"support", cost: 20, requires:["imp_4_r1_3"],
        description:"Modificador. Magnifica o peso da poeira em uma pilastra estrutural, desmoronando o teto sobre os oponentes (Dano de Esmagamento Extremo).", dx: 0, dy: -95 },

      // RAMO 2: A AMPLIAÇÃO DA RUÍNA (N)
      { id:"imp_4_r2_1", label:"A Execução da Ferida", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Principal (5 PE + 2 PS). Magnifica dano residual em inimigo. Alvo testa Vigor (DT 5) ou sofre o Triplo de Dano automaticamente (Morte Causal em lacaios).", dx: 30, dy: -260 },
      { id:"imp_4_r2_1a", label:"Magnificar a Doença", tier:"support", cost: 20, requires:["imp_4_r2_1"],
        description:"Modificador. Amplia veneno ou infecção ativa no alvo, transformando-a em epidemia contagiosa num raio de 10m de área.", dx: -85, dy: -55 },
      { id:"imp_4_r2_1b", label:"Suborno Magnificado", tier:"support", cost: 20, requires:["imp_4_r2_1"],
        description:"Ação Bônus. Lança moeda com inércia de cerco (2d10 dano de concussão) e aplica obrigatoriamente a Condição Suborno (enfraquecimento).", dx: 0, dy: -95 },

      { id:"imp_4_r2_2", label:"Supercarga de Artefato", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Livre (3 PE). Magnifica a escala de Artefato Selado menor (grau 7-5), subindo a potência em 2 Degraus p/ atingir Semideuses e Anjos.", dx: 120, dy: -240 },
      { id:"imp_4_r2_2a", label:"Supressão do Colateral", tier:"support", cost: 20, requires:["imp_4_r2_2"],
        description:"Modificador (+2 PS). Distorce a reação do item: anula integralmente todos os efeitos colaterais e fardos do artefato por 3 rodadas.", dx: -85, dy: -55 },
      { id:"imp_4_r2_2b", label:"Magnificação Terminal", tier:"support", cost: 20, requires:["imp_4_r2_2"],
        description:"Ação Padrão. Sobrecarrega o conceito do artefato e o explode em bomba de corrupção (Dano Absurdo em Área), perdendo o item para sempre.", dx: 0, dy: -95 },

      { id:"imp_4_r2_3", label:"O Veto da Letra", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Reação (3 PS). Distorce a escala de dano recebido letal de Anjo/Deus: reduz o ferimento massivo a um arranhão inofensivo e 1m de recuo.", dx: 200, dy: -180 },
      { id:"imp_4_r2_3a", label:"Desvio Inevitável", tier:"support", cost: 20, requires:["imp_4_r2_3"],
        description:"Passiva. Distorce vetores ópticos/mágicos de projéteis e feitiços hostis no ar em 90 graus para que errem sua área.", dx: -85, dy: -55 },
      { id:"imp_4_r2_3b", label:"O Abismo da Queda", tier:"support", cost: 20, requires:["imp_4_r2_3"],
        description:"Passiva. Distorce vetores de movimento: investidas inimigas tornam-se recuos; teleportes hostis os puxam para a sua guarda.", dx: 0, dy: -95 },

      // RAMO 3: A CONCESSÃO DA DECADÊNCIA (NE)
      { id:"imp_4_r3_1", label:"Concessão de Vícios", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Padrão (4 PE). Impõe traço psicológico negativo (DT 4 Vontade): Letargia Severa (sem bônus/reação) ou Ansiedade (dano mental ao atacar).", dx: 250, dy: -100 },
      { id:"imp_4_r3_1a", label:"Concessão da Avareza", tier:"support", cost: 20, requires:["imp_4_r3_1"],
        description:"Modificador. Força comportamento de cobiça: inimigo perde turnos vasculhando corpos ou roubando aliados, ignorando o combate.", dx: -85, dy: -55 },
      { id:"imp_4_r3_1b", label:"Distorcer a Doença", tier:"support", cost: 20, requires:["imp_4_r3_1"],
        description:"Modificador. Uso em aliado: congela ou pausa degradação de sanidade, praga ou veneno ativo até a conclusão da cena.", dx: 0, dy: -95 },

      { id:"imp_4_r3_2", label:"O Selo Ex Nihilo", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Padrão (4 PE). Cria Barreira Espacial Invisível (5x5m) inquebrável por magias de nível menor que 4. Bloqueia som, matéria e projéteis.", dx: 260, dy: 0 },
      { id:"imp_4_r3_2a", label:"Espelho de Mão Única", tier:"support", cost: 20, requires:["imp_4_r3_2"],
        description:"Passiva. O selo bloqueia ataques e magias inimigas vindas de fora, mas permite disparos de aliados de dentro para fora.", dx: -85, dy: -55 },
      { id:"imp_4_r3_2b", label:"O Esmagamento Conceitual", tier:"support", cost: 20, requires:["imp_4_r3_2"],
        description:"Modificador (+2 PS). Cria duas barreiras Ex Nihilo paralelas e distorce a distância entre elas, esmagando o alvo com dano de Força.", dx: 0, dy: -95 },

      { id:"imp_4_r3_3", label:"O Roubo do Espírito", tier:"base", cost: 30, requires: ["imp_core_4"],
        description:"Ação Completa (6 PE). Disputa de Manipulação. Se vencer, inimigo se rende e chora, abdicando de atacar a menos que seja agredido primeiro.", dx: 240, dy: 100 },
      { id:"imp_4_r3_3a", label:"Esgotamento Viral", tier:"support", cost: 20, requires:["imp_4_r3_3"],
        description:"Passiva. Se a vítima deprimida se comunicar com aliados, espalha a rendição moral para todos os inimigos próximos.", dx: -85, dy: -55 },
      { id:"imp_4_r3_3b", label:"Agressão Temerária", tier:"support", cost: 20, requires:["imp_4_r3_3"],
        description:"Modificador. Inverte a apatia em fúria imprudente: inimigo ataca sem parar, mas sua armadura e guarda caem a zero (acerto automático).", dx: 0, dy: -95 }
    ]
  },

  // ── SEQ 3: O MAGO FRENÉTICO ────────────────────────────────────────────────────────
  {
    id: "imp_3", seqNum: 3,
    label: "O Mago Frenético",
    focus: "A Autoridade do Estrato, Flutuação Frenética e Inércia da Distorção",
    cx: SEQ_X[6], cy: SEQ_CY[6],
    nodes: [
      { id: "imp_core_3", label: "Mago Frenético", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Instabilidade do Destino. Divide danos recebidos 50/50 com o atacante. Se ele te fere, ele sofre a mesma ferida simultaneamente. Fardo: Vontade Distorcida. Compelido a distorcer eventos insignificantes, atraindo entidades.", dx: 0, dy: 0 },

      // RAMO 1: A AUTORIDADE DO ESTRATO (NW)
      { id:"imp_3_r1_1", label:"O Gigantismo Tirânico", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Ação Bônus (5 PE). Corpo cresce p/ 5-6m. Concede Voo ou a manutenção da cura. Sua Força natural é considerada Extrema.", dx: -240, dy: -60 },
      { id:"imp_3_r1_1a", label:"Passo do Colosso", tier:"support", cost: 20, requires:["imp_3_r1_1"],
        description:"Modificador de Movimento. Ao andar, esmaga e pisa in adversários menores. Alvos rolam Esquiva (DT 3) ou sofrem dano de esmagamento.", dx: -85, dy: -55 },
      { id:"imp_3_r1_1b", label:"Blindagem Aristocrática", tier:"support", cost: 20, requires:["imp_3_r1_1"],
        description:"Passiva. Sua carne ganha rigidez de muralha: dano físico de armas mundanas comuns contra você é reduzido a zero.", dx: 0, dy: -95 },

      { id:"imp_3_r1_2", label:"Materialização da Majestade", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Ação Padrão (4 PE). Projeta marreta/lâmina invisível de pressão espiritual a até 20m. Causa 3d10 Dano de Força e remove metade da RD de lacaios.", dx: -220, dy: -160 },
      { id:"imp_3_r1_2a", label:"Choque de Classes", tier:"support", cost: 20, requires:["imp_3_r1_2"],
        description:"Modificador. Se o alvo for nobre/realeza inimiga, o golpe fere o orgulho e impõe a Condição Provocado contra você.", dx: -85, dy: -55 },
      { id:"imp_3_r1_2b", label:"O Peso do Estrato", tier:"support", cost: 20, requires:["imp_3_r1_2"],
        description:"Passiva. O golpe esmaga a mobilidade: inimigo atingido adquire Abaixado, impedido de saltar, voar ou se levantar por 2 rodadas.", dx: 0, dy: -95 },

      { id:"imp_3_r1_3", label:"Ajoelhem-se", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Ação Padrão (6 PE). Ruge comando de autoridade (raio 15m). Inimigos testam Vontade (DT 4) ou ajoelham paralisados e sofrem Cegueira Tática.", dx: -150, dy: -240 },
      { id:"imp_3_r1_3a", label:"Silêncio na Corte", tier:"support", cost: 20, requires:["imp_3_r1_3"],
        description:"Passiva. Inimigos subjugados no chão não conseguem pronunciar palavras, anulando magias verbais ou comandos táticos.", dx: -85, dy: -55 },
      { id:"imp_3_r1_3b", label:"Execução Sumária", tier:"support", cost: 20, requires:["imp_3_r1_3"],
        description:"Passiva. Ataques de aliados contra inimigos ajoelhados recebem Vantagem Absoluta (+3 Dados) e ignoram jogadas de Esquiva.", dx: 0, dy: -95 },

      // RAMO 2: A FLUTUAÇÃO FRENÉTICA (N)
      { id:"imp_3_r2_1", label:"O Frenesi", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Reação (3 PE + 2 PS). Ao sofrer ataque letal ou magia de área: rola 1d6. (1-2: vira fumaça, dano 0; 3-4: vira pombas; 5-6: vira cura à party).", dx: 30, dy: -260 },
      { id:"imp_3_r2_1a", label:"Frenesi Armado", tier:"support", cost: 20, requires:["imp_3_r2_1"],
        description:"Modificador (+2 PS). O ataque inimigo é convertido em enxame de lâminas que ricocheteia contra o próprio conjurador e aliados dele.", dx: -85, dy: -55 },
      { id:"imp_3_r2_1b", label:"Expansão do Ridículo", tier:"support", cost: 20, requires:["imp_3_r2_1"],
        description:"Passiva. Se o ataque virou bolhas de sabão, o chão vira Terreno Difícil escorregadio exclusivo para as tropas inimigas.", dx: 0, dy: -95 },

      { id:"imp_3_r2_2", label:"Variação Benéfica", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Ação Livre (2 PE). Acopla roleta de buffs caóticos à conjuração (1d4): (1: custo PE 0, ganha +2 PS; 2: duplica magia; 3: triplica área; 4: cura 2d8 PV).", dx: 120, dy: -240 },
      { id:"imp_3_r2_2a", label:"Variação Compartilhada", tier:"support", cost: 20, requires:["imp_3_r2_2"],
        description:"Modificador. Se rolar Cura (4) ou Retorno (1), o benefício de recurso é duplicado e estendido a um aliado a até 10 metros.", dx: -85, dy: -55 },
      { id:"imp_3_r2_2b", label:"Rolar com Vantagem", tier:"support", cost: 20, requires:["imp_3_r2_2"],
        description:"Modificador (+1 PS). Permite rolar 2d4 na tabela da roleta e escolher qual dos dois efeitos benéficos aplicar.", dx: 0, dy: -95 },

      { id:"imp_3_r2_3", label:"Mutações Prejudiciais", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Reação Especial (4 PE). Altera magia de buff ou poção inimiga no ar. O buff reverte para o exato debuff oposto (ex: ganho de Força vira Enfraquecido).", dx: 200, dy: -180 },
      { id:"imp_3_r2_3a", label:"Paranoia da Magia", tier:"support", cost: 20, requires:["imp_3_r2_3"],
        description:"Passiva. Vítima adquire fobia arcana: precisa testar Vontade antes de usar outra magia/poção sob medo de novas mutações.", dx: -85, dy: -55 },
      { id:"imp_3_r2_3b", label:"Roubo da Variação", tier:"support", cost: 20, requires:["imp_3_r2_3"],
        description:"Passiva (+1 PS). O buff benéfico original que o oponente tentou conjurar se desprende e se acopla ao seu próprio corpo.", dx: 0, dy: -95 },

      // RAMO 3: A INÉRCIA DA DISTORÇÃO E OCORRÊNCIA (NE)
      { id:"imp_3_r3_1", label:"A Intenção Ininterrupta", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Reação Especial (4 PE). Contra avanço ou fuga inimiga. Distorce intenção de movimento: retira freios biológicos, forçando-o a colidir.", dx: 250, dy: -100 },
      { id:"imp_3_r3_1a", label:"Dano de Colisão", tier:"support", cost: 20, requires:["imp_3_r3_1"],
        description:"Passiva. Colisão em parede causa 2d10 dano de concussão cinético e impõe Atordoado/Desmaio por 1 rodada.", dx: -85, dy: -55 },
      { id:"imp_3_r3_1b", label:"O Voo Contínuo", tier:"support", cost: 20, requires:["imp_3_r3_1"],
        description:"Modificador. Aplica-se a teleportes/Blinks: o salto não para no destino, arremessando o alvo incontrolavelmente pelo ar.", dx: 0, dy: -95 },

      { id:"imp_3_r3_2", label:"Trajetória Escravizada", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Passiva/Reação (3 PE). Tiros dispersos desviam de você automaticamente. Pode curvar tiros e feitiços hostis no ar p/ bater nas costas do atirador.", dx: 260, dy: 0 },
      { id:"imp_3_r3_2a", label:"Órbita Protetora", tier:"support", cost: 20, requires:["imp_3_r3_2"],
        description:"Modificador. O projétil desviado orbita seu corpo como escudo (+2 Armadura) até você arremessá-lo como Ação Bônus.", dx: -85, dy: -55 },
      { id:"imp_3_r3_2b", label:"Ricochete Múltiplo", tier:"support", cost: 20, requires:["imp_3_r3_2"],
        description:"Modificador (+2 PS). Projétil rebatido ganha ricochetes caóticos, atingindo o atirador e depois outros 2 inimigos próximos.", dx: 0, dy: -95 },

      { id:"imp_3_r3_3", label:"O Manto do Semideus", tier:"base", cost: 30, requires: ["imp_core_3"],
        description:"Ação Completa (0 PE). Usa aliado de âncora: permite conjurar qualquer habilidade de Seq <=7 através do corpo dele independente da distância.", dx: 240, dy: 100 },
      { id:"imp_3_r3_3a", label:"Milagre da Subversão", tier:"support", cost: 20, requires:["imp_3_r3_3"],
        description:"Passiva. Conjurar através da âncora não consome Pontos de Subversão (PS), custando apenas o PE base.", dx: -85, dy: -55 },
      { id:"imp_3_r3_3b", label:"Resgate Divino", tier:"support", cost: 20, requires:["imp_3_r3_3"],
        description:"Reação (+4 PE). Se o aliado orar, transmuta posições dimensionais: teleporta-o das garras do perigo para as suas costas.", dx: 0, dy: -95 }
    ]
  },
  // ── SEQ 2: O DUQUE DA ENTROPIA ────────────────────────────────────────────────────
  {
    id: "imp_2", seqNum: 2,
    label: "O Duque da Entropia",
    focus: "A Autoridade da Entropia, Escala Cósmica e Corrupção Conceitual",
    cx: SEQ_X[7], cy: SEQ_CY[7],
    nodes: [
      { id: "imp_core_2", label: "Duque da Entropia", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Refatoração de Leis. Pode distorcer ordens de seres superiores (como Justiceiros) para que se apliquem ao alvo oposto ou sirvam a você. Fardo: Trono de Sombras. Sua essência degrada se o cenário não se comportar como um Império decadente; exige autoridade e cenários luxuosos para manter a alma.", dx: 0, dy: 0 },

      // RAMO 1: A AUTORIDADE DA ENTROPIA (NW)
      { id:"imp_2_r1_1", label:"Entropia Inevitável", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Ação Padrão (8 PE). Instala relógio de colapso no alvo. A cada rodada acumula 1 Marcador de Entropia: (1: Confuso; 2: Habilidades perdem controle e atingem alvos aleatórios em 1d4; 3: sofre 4d10 Dano de Força Irredutível por rodada).", dx: -240, dy: -60 },
      { id:"imp_2_r1_1a", label:"Catalisador de Desordem", tier:"support", cost: 20, requires:["imp_2_r1_1"],
        description:"Passiva. Se o alvo infectado gastar qualquer magia (PE/Mana), a entropia acelera e ele ganha +1 Marcador Extra instantaneamente.", dx: -85, dy: -55 },
      { id:"imp_2_r1_1b", label:"Entropia Ambiental", tier:"support", cost: 20, requires:["imp_2_r1_1"],
        description:"Modificador (+2 PS). Infecta área (30m): turnos à frente deterioram armadilhas mágicas inimigas, desmoronam terreno e anulam magias hostis.", dx: 0, dy: -95 },

      { id:"imp_2_r1_2", label:"Distorcer o Pilar", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Reação Especial (10 PE). Contra leis absolutas ou domínios de área de Anjos/Chefes: em vez de anular, amplifica a regra ao extremo reescrevendo-a contra eles.", dx: -220, dy: -160 },
      { id:"imp_2_r1_2a", label:"Redirecionamento de Domínio", tier:"support", cost: 20, requires:["imp_2_r1_2"],
        description:"Modificador. Desvia coordenadas espaciais de alteração climática/lava do Chefe, enviando a destruição contra bases inimigas distantes.", dx: -85, dy: -55 },
      { id:"imp_2_r1_2b", label:"O Colapso da Autoridade", tier:"support", cost: 20, requires:["imp_2_r1_2"],
        description:"Passiva. O colapso da regra imposta causa danos psíquicos severos, reduzindo em 2 Níveis a Sanidade do conjurador inimigo.", dx: 0, dy: -95 },

      // RAMO 2: A ESCALA CÓSMICA (N)
      { id:"imp_2_r2_1", label:"Explorar o Ápice", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Ação de Movimento + Principal (6 PE). Salto orbital e balístico: permite viajar instantaneamente para qualquer local que possa visualizar no mundo inteiro, ficando invisível e imune no ar.", dx: 30, dy: -260 },
      { id:"imp_2_r2_1a", label:"O Cometa Negro", tier:"support", cost: 20, requires:["imp_2_r2_1"],
        description:"Passiva. A aterrissagem explode o solo com energia cinética: causa 4d10 Dano de Cerco num raio de 20m e arremessa todos (Caído).", dx: -85, dy: -55 },
      { id:"imp_2_r2_1b", label:"Abdução Explorada", tier:"support", cost: 20, requires:["imp_2_r2_1"],
        description:"Modificador (+3 PS). Toca aliados antes de saltar, transferindo a imunidade balística e teleporte planetário para toda a sua equipe.", dx: 0, dy: -95 },

      { id:"imp_2_r2_2", label:"O Titã de Nove Braços", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Ação Bônus (8 PE). Forma Mítica controlada (10 metros) com os oito braços de sombra adicionais. Concede 2 Ações Principais adicionais por rodada para agressão ou interações com cenário.", dx: 120, dy: -240 },
      { id:"imp_2_r2_2a", label:"Submissão dos Nove", tier:"support", cost: 20, requires:["imp_2_r2_2"],
        description:"Passiva. Permite iniciar testes de Agarrar contra até 4 alvos separados (ou 1 Monstro Colossal) de uma só vez, com +3 Dados em Força.", dx: -85, dy: -55 },
      { id:"imp_2_r2_2b", label:"Escudo de Palmas", tier:"support", cost: 20, requires:["imp_2_r2_2"],
        description:"Passiva. Usa braços de sombra como cobertura defensiva passiva, garantindo +8 de Armadura (RD) contra qualquer ataque físico ou tiro.", dx: 0, dy: -95 },

      // RAMO 3: A CORRUPÇÃO CONCEITUAL (NE)
      { id:"imp_2_r3_1", label:"O Saque Abstrato", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Reação Especial (8 PE). Invoca braços máticos para agarrar mecânicas em jogo (buff inimigo, esquiva perfeita, magia sustentada). Retira o efeito imediatamente do alvo.", dx: 200, dy: -180 },
      { id:"imp_2_r3_1a", label:"Arremessar a Lógica", tier:"support", cost: 20, requires:["imp_2_r3_1"],
        description:"Ação Bônus. Lança o conceito roubado contra outro combatente: repassa o buff aliado para sua equipe ou joga magia agressiva no oponente.", dx: -85, dy: -55 },
      { id:"imp_2_r3_1b", label:"Esmagar o Verbo", tier:"support", cost: 20, requires:["imp_2_r3_1"],
        description:"Modificador. Amassa e esmaga o conceito roubado até virar pó entrópico, infligindo 3d10 Dano Psíquico (Sanidade) ao conjurador original.", dx: 0, dy: -95 },

      { id:"imp_2_r3_2", label:"A Coroa do Esquecimento", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Ação Padrão Sustentada (10 PE). Coroa espiritual em 20m. Inimigos testam Vontade (DT 5) ou esquecem combos avançados, realizando apenas ataques rudimentares.", dx: 250, dy: -100 },
      { id:"imp_2_r3_2a", label:"Amnésia Espacial", tier:"support", cost: 20, requires:["imp_2_r3_2"],
        description:"Passiva. Afeta o senso de orientação: alvos esquecem barreiras, fossos e armadilhas aliadas, caminhando voluntariamente para a própria morte.", dx: -85, dy: -55 },
      { id:"imp_2_r3_2b", label:"O Peso da Ignorância", tier:"support", cost: 20, requires:["imp_2_r3_2"],
        description:"Modificador (+3 PS). O esforço fútil em conjurar habilidades bloqueadas pela Coroa gera estafa física: inflige 1 nível da Condição Exausto.", dx: 0, dy: -95 },

      { id:"imp_2_r3_3", label:"Aniquilação do Ponto Fixo", tier:"base", cost: 30, requires: ["imp_core_2"],
        description:"Ação Completa (12 PE). Aponta para imunidade ou passiva mítica na ficha do oponente (ex: regeneração, imunidade a fogo) e a corrompe em fraqueza (dano dobrado).", dx: 260, dy: 0 },
      { id:"imp_2_r3_3a", label:"Entropia de Vínculo", tier:"support", cost: 20, requires:["imp_2_r3_3"],
        description:"Modificador. Apodrece contratos psíquicos de controle: invocações ou servos inimigos rompem o elo e atacam o antigo Chefe com ódio fatal.", dx: -85, dy: -55 },
      { id:"imp_2_r3_3b", label:"Colapso Final da Lei", tier:"support", cost: 20, requires:["imp_2_r3_3"],
        description:"Passiva. Após o encerramento do debuff de 3 turnos, a armadura base do alvo é reduzida em -3 permanentemente por danos na alma.", dx: 0, dy: -95 }
    ]
  },

  // ── SEQ 1: O PRÍNCIPE DA ABOLIÇÃO ─────────────────────────────────────────────────
  {
    id: "imp_1", seqNum: 1,
    label: "O Príncipe da Abolição",
    focus: "A Autoridade da Definição, Mausoléu da Distorção e Criminalização da Existência",
    cx: SEQ_X[8], cy: SEQ_CY[8],
    nodes: [
      { id: "imp_core_1", label: "Príncipe da Abolição", tier: "core", cost: 0, requires: [],
        description: "Poder Inato: Bonus: Decreto da Realidade. Uma vez por crônica, altera uma lei fundamental da física/magia de uma nação inteira para adequá-la ao seu desejo. Fardo: Solidão da Sombra. Você é uma falha que o universo tenta corrigir. Só existe enquanto sua ordem imposta estiver de pé.", dx: 0, dy: 0 },

      // RAMO 1: A AUTORIDADE DA DEFINIÇÃO (NW)
      { id:"imp_1_r1_1", label:"Definir Substituto", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Reação Especial (10 PE). Ao sofrer dano letal ou feitiço divino inescapável: reescreve a cena definindo que a vítima era ilusão/objeto, ressurgindo ileso a 30m.", dx: -240, dy: -60 },
      { id:"imp_1_r1_1a", label:"Substituto Involuntário", tier:"support", cost: 35, requires:["imp_1_r1_1"],
        description:"Modificador (+2 PS). Redefine inimigo lacaio como seu substituto: o ataque fatal do Chefe desintegra o próprio servo dele, livrando você.", dx: -85, dy: -55 },
      { id:"imp_1_r1_1b", label:"Presença Ubíqua", tier:"support", cost: 35, requires:["imp_1_r1_1"],
        description:"Passiva. Redefine sua mente em conceitos inanimados da sala (ex: poeira, pedras) fazendo com que ataques psíquicos atinjam o vazio.", dx: 0, dy: -95 },

      { id:"imp_1_r1_2", label:"Definir Aliado e Inimigo", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Ação Padrão (12 PE). Disputa de Manipulação Divina. Redefine conceitos semânticos da luta: suporte inimigo cura você e capangas não podem atacá-lo.", dx: -220, dy: -160 },
      { id:"imp_1_r1_2a", label:"Guarda-Costas Involuntário", tier:"support", cost: 35, requires:["imp_1_r1_2"],
        description:"Passiva. Lacaios redefinidos como aliados são forçados pelo cosmos a pularem na frente das espadas do próprio Chefe para proteger sua integridade.", dx: -85, dy: -55 },
      { id:"imp_1_r1_2b", label:"Excomunhão", tier:"support", cost: 35, requires:["imp_1_r1_2"],
        description:"Modificador. Aponta para braço direito do Chefe e o redefine como 'inimigo da própria facção', fazendo a barreira dele queimá-lo.", dx: 0, dy: -95 },

      // RAMO 2: O MAUSOLÉU DA DISTORÇÃO (N)
      { id:"imp_1_r2_1", label:"O Mausoléu do Príncipe", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Ação Completa (15 PE). Recorta área de 100x100m do mundo. Bloqueia sumariamente magias de fuga, resgates, teleportes e orações com deuses.", dx: 30, dy: -260 },
      { id:"imp_1_r2_1a", label:"Vácuo de Autoridade", tier:"support", cost: 35, requires:["imp_1_r2_1"],
        description:"Passiva. Inimigos no interior sofrem -4 Dados em jogadas mágicas e a potência e dano de todas as suas magias cai pela metade.", dx: -85, dy: -55 },
      { id:"imp_1_r2_1b", label:"Julgamento a Portas Fechadas", tier:"support", cost: 35, requires:["imp_1_r2_1"],
        description:"Modificador. Escolhe isolar exclusivamente o Chefe para dentro do Mausoléu, mantendo seu exército e subordinados do lado de fora. Custo: 10 PE.", dx: 0, dy: -95 },

      { id:"imp_1_r2_2", label:"Abolição das Regras", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Ação Bônus (8 PE + 2 PS). Escolhe habilidade passiva, imunidade mítica ou regra de cenário (metal indestrutível) e a abole por completo da realidade.", dx: 120, dy: -240 },
      { id:"imp_1_r2_2a", label:"Abolição Contagiosa", tier:"support", cost: 35, requires:["imp_1_r2_2"],
        description:"Modificador. A restrição se propaga: se abolir dano de espadas de um guarda, anula o fio de todas as lâminas no perímetro de 50 metros.", dx: -85, dy: -55 },
      { id:"imp_1_r2_2b", label:"Abolição da Mortalidade", tier:"support", cost: 35, requires:["imp_1_r2_2"],
        description:"Reação Imediata (+5 PS). Se aliado tombar morto: abole o conceito do fim corporal na rodada, trazendo a alma de volta com 1 PV.", dx: 0, dy: -95 },

      // RAMO 3: A CRIMINALIZAÇÃO DA EXISTÊNCIA (NE)
      { id:"imp_1_r3_1", label:"Definir Suborno", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Ação Livre (3 PS). Define ato mundano/mágico (mover-se, curar) como tributação obrigatória: inimigo perde 10% PV/PE ao agir e repassa a você.", dx: 200, dy: -180 },
      { id:"imp_1_r3_1a", label:"Lavagem de Poder", tier:"support", cost: 35, requires:["imp_1_r3_1"],
        description:"Modificador. Declara buffs inimigos como suborno tributário: o escudo ou asa de luz invocado pelo oponente é transferido ao seu corpo.", dx: -85, dy: -55 },
      { id:"imp_1_r3_1b", label:"O Peso da Dívida", tier:"support", cost: 35, requires:["imp_1_r3_1"],
        description:"Passiva. Inimigos taxados adquirem Exausto. A armadura base (RD) deles reduz em 1 ponto por turno que insistirem em agir contra você.", dx: 0, dy: -95 },

      { id:"imp_1_r3_2", label:"Definir Corrupção", tier:"base", cost: 50, requires: ["imp_core_1"],
        description:"Ação Padrão (10 PE). Altera maior trunfo ou pureza do alvo em podridão: aura de luz queima o paladino e força física vira tumor corrupto (Dano Necrótico).", dx: 250, dy: -100 },
      { id:"imp_1_r3_2a", label:"Auto-Inquisição", tier:"support", cost: 35, requires:["imp_1_r3_2"],
        description:"Passiva. Vítima crê que seu poder é pecado nojento: gasta ações tentando arrancar própria armadura ou automutilando-se para purificar.", dx: -85, dy: -55 },
      { id:"imp_1_r3_2b", label:"Efeito Dominó Moral", tier:"support", cost: 35, requires:["imp_1_r3_2"],
        description:"Modificador (+2 PS). A corrupção afeta itens: poções de cura inimigas viram venenos corrosivos e escudos tornam-se barreiras de gás letal.", dx: 0, dy: -95 }
    ]
  }
];

// ── KEYSTONES IMPERADOR NEGRO ────────────────
const blackEmperorKeystones: Keystone[] = [
  { id: "kimp_key1", label: "O TRIBUNAL É MEU", cost: 20, requires: ["imp_9_r2_2", "imp_9_r3_2"],
     description: "Injunção Legal (3 rd): Declara regra/tática inimiga 'Ilegal'. Quebrar lei causa 1d10 Dano Força." },
  { id: "kimp_key2", label: "O DEFENSOR DO DIABO", cost: 20, requires: ["imp_9_r1_1", "imp_9_r1_2"],
    description: "Falha de Vontade inimiga gera 1 PS. Argumento Irrefutável pode ser Ação Bônus (Custo 2 PS)." },
  { id: "kimp_key3", label: "A IMUNIDADE DIPLOMÁTICA", cost: 20, requires: ["imp_9_r3_1", "imp_9_r3_2"],
    description: "Se não causar dano no turno, inimigos têm Desvantagem Absoluta contra você no próximo." },

    { id: "kimp_key4", label: "FORÇA É A ÚNICA LEI", cost: 20, requires: ["imp_8_r1_1", "imp_8_r1_2"],
    description: "Rolagem máx. em Força gera 1 PS. Gasto 3 PS p/ Dano de Ruína (irresistível por imunidades)." },
  { id: "kimp_key5", label: "PRISIONEIRO INDOMÁVEL", cost: 20, requires: ["imp_8_r2_1", "imp_8_r2_2"],
    description: "Impossível aplicar Paralisado/Agarrado. Tentativas de prender causam 2d10 dano interno no inimigo." },
  { id: "kimp_key6", label: "COLAPSO DA ETIQUETA", cost: 20, requires: ["imp_8_r3_1", "imp_8_r3_2"],
    description: "Custo 4 PS: Anula 'Finesse' e 'Esquiva Mágica' (15m). Todos lutam via Força e Vigor brutos." },

    { id: "kimp_key7", label: "MONOPÓLIO DA VONTADE", cost: 20, requires: ["imp_7_r2_1", "imp_7_r1_2"],
    description: "Alvo torna-se servo fanático p/ combate; acredita ser ideia própria. Custo: 4 PE + 4 PS." },
    { id: "kimp_key8", label: "CONTRATO DE SANGUE", cost: 20, requires: ["imp_7_r2_2", "imp_9_r2_2"],
    description: "Todo dano sofrido por você é espelhado no alvo conectado (irredutível). Custo: 3 PS." },
  { id: "kimp_key9", label: "TAXA DE MORTALIDADE", cost: 20, requires: ["imp_7_r1_1", "imp_7_r3_1"],
    description: "Reação em golpe fatal: trava PV em 1 e Enfraquece automaticamente o agressor. Custo: 3 PS." },

  { id: "kimp_key10", label: "O VETO DE NEWTON", cost: 20, requires: ["imp_6_r1_1", "imp_6_r1_3"],
    description: "Ação: Ação Livre | Custo: 4 PS. Suspende dano cinético por 3 rodadas, acumulando-o para somar 100% no próximo Impacto de Artilharia." },
  { id: "kimp_key11", label: "O PANDEMÔNIO CAPITALISTA", cost: 20, requires: ["imp_6_r2_1", "imp_6_r2_2"],
    description: "Ação: Ação Bônus | Custo: 5 PS. Isca sob aura faz magias inimigas causarem fogo amigo e lacaios atacarem o Chefe." },
  { id: "kimp_key12", label: "O CONTRATO CORROMPIDO", cost: 20, requires: ["imp_6_r3_1", "imp_9_r3_1"],
    description: "Ação: Reação Especial | Custo: 6 PS. Conjura Acordo e força o Chefe a quebrá-lo na mesma rodada, ativando retaliação absoluta." },
  { id: "kimp_key13", label: "A DITADURA DO CORRUPTOR", cost: 20, requires: ["imp_6_r2_4", "imp_6_r1_2"],
    description: "Ação: Ação Principal | Custo: 10 PE + 4 PS. Área de 15x15m (3 rodadas): Esquivar, curar-se ou erguer escudos falha e pune com 2d10 dano." },

  { id: "kimp_key14", label: "O IMPOSTO DO CÁRMA", cost: 40, requires: ["imp_5_r1_2", "imp_9_r2_2", "imp_9_r2_1"],
    description: "Conceito de Partilha (+2 PS): Sempre que o inimigo principal se curar, se buffar ou criar Invulnerabilidade, você absorve e rouba 50% do efeito." },
  { id: "kimp_key15", label: "A ILUSÃO DO LIVRE ARBÍTRIO", cost: 40, requires: ["imp_5_r3_1", "imp_9_r1_1", "imp_9_r3_1"],
    description: "Gasto de 6 PS: Dita ativamente qual será a escolha errada que o alvo sabota, fingindo ser decisão voluntária dele." },
  { id: "kimp_key16", label: "O REINADO DA DESORDEM ABSOLUTA", cost: 40, requires: ["imp_5_r2_1", "imp_5_r2_2", "imp_5_r2_3"],
    description: "Uma vez por Crônica (15 PE + 8 PS). Aura de 30m por 3 rodadas anula física convencional: projéteis erram 90° e inimigos tropeçam caindo." },
  { id: "kimp_key17", label: "O JULGAMENTO DO CÓDIGO BIFURCADO", cost: 40, requires: ["imp_5_r3_1", "imp_5_r3_3", "imp_6_r3_1"],
    description: "Custo: 10 PE + 4 PS. Cérebro militar do inimigo divide em ir e recuar por 1d3 rodadas: fica incapaz de agir e sofre dano contundente muscular." },
  { id: "kimp_key18", label: "A CÚPULA DA ZONA MORTA", cost: 40, requires: ["imp_5_r1_4", "imp_5_r2_3"],
    description: "Custo: 15 PE + 6 PS. Cúpula geométrica (10m de raio) de desordem total de rotas: anula, desvia ou reflete ataques de fora, dando Imunidade por 2 rodadas." },

  { id: "kimp_key19", label: "A SENTENÇA DE MORTE MAGNIFICADA", cost: 40, requires: ["imp_4_r2_1", "imp_4_r1_2"],
    description: "Custo: 8 PS. Se alvo tiver <30% HP, próximo ataque executa instantaneamente ignorando ressurreição. Conde sofre 1d10 dano irredutível." },
  { id: "kimp_key20", label: "A ANOMALIA DA LEI", cost: 40, requires: ["imp_4_r1_1", "imp_4_r3_2"],
    description: "Ação Completa | Custo: 6 PS. Cria Baronato Pessoal de 30x30m por 4 rodadas impondo lei customizada inquebrável (quebra causa 2d10 dano)." },
  { id: "kimp_key21", label: "O PACIENTE ZERO DA DECADÊNCIA", cost: 40, requires: ["imp_4_r3_1", "imp_4_r2_2"],
    description: "Vontade DT 5 (20m). Magnifica item e concede vícios causando colapso psicológico completo; alvos perdem 2 rodadas completas." },
  { id: "kimp_key22", label: "A FORMA DO CAOS", cost: 40, requires: ["imp_4_r1_1", "imp_4_r1_2"],
    description: "Forma Mítica Incompleta (Babuíno Encaracolado) por 3 turnos: reduz a ZERO o custo de PE e PS de todos os nodes do Imperador Negro." },

  { id: "kimp_key23", label: "A ANOMALIA DO COLOSSO INFRATOR", cost: 40, requires: ["imp_3_r1_1", "imp_8_r2_2"],
    description: "Como Gigante, a sua Marcha do Infrator atravessa livremente Magias de Área, Selos Divinos e Paredes de Fogo sem sofrer dano." },
  { id: "kimp_key24", label: "O FRENESI DO ADVOGADO", cost: 40, requires: ["imp_3_r2_1", "imp_9_r1_2b"],
    description: "Sua Objeção! verbal anula feitiço inimigo e engatilha Frenesi nas sinapses cerebrais do alvo, causando Confuso e 2d10 Dano Psíquico." },
  { id: "kimp_key25", label: "A ROLETA DA SUBVERSÃO", cost: 40, requires: ["imp_3_r2_2", "imp_7_r3_2"],
    description: "Sempre que usar Auditoria Mágica, a Variação Benéfica garante que o buff/escudo roubado venha Multiplicado ou Distorcido a seu favor." },

  { id: "kimp_key26", label: "A BANCARROTA DO DESTINO", cost: 40, requires: ["imp_2_r1_1", "imp_6_r2_1"],
    description: "Entropia Inevitável: absorve 100% do dano de entropia sofrido pelo Chefe como Vida Máxima Adicional, e rouba buffs dados a ele." },
  { id: "kimp_key27", label: "O PANTEÃO DESPEDAÇADO", cost: 40, requires: ["imp_2_r3_1", "imp_6_r1_2"],
    description: "Ao usar Saque Abstrato em Ultimate inimigo, infunde-o permanentemente em um item, criando um Artefato Selado de Nível Anjo no meio da luta." },
  { id: "kimp_key28", label: "A HECATOMBE DO RELÓGIO", cost: 40, requires: ["imp_2_r2_2", "imp_6_r1_4", "imp_8_r3_1"],
    description: "Custo: 10 PS. Na forma de Titã, desfere 9 ataques com Impacto Retardado num único turno, detonando 9d10 Dano Penetrante simultâneo." },
  { id: "kimp_key29", label: "O JURAMENTO DA RUÍNA ABSOLUTA", cost: 40, requires: ["imp_2_r1_2", "imp_6_r3_1", "imp_9_r3_1"],
    description: "Distorcer o Pilar aceita o Acordo de Cavalheiros como lei física. Se o Chefe quebrá-lo, o conceito da habilidade e arma dele derrete." },
  { id: "kimp_key30", label: "A APOTEOSE DO CAOS COGNITIVO", cost: 40, requires: ["imp_2_r2_1", "imp_2_r3_2", "imp_4_r1_2"],
    description: "Custo: Metade PE + 1 Sanidade. Salto orbital e Magnificação de esquecimento continental faz exércitos e o Boss desistirem de lutar." },

  { id: "kimp_key31", label: "A OBJEÇÃO DEFINITIVA", cost: 65, requires: ["imp_1_r1_1", "imp_5_r3_2"],
    description: "Uma vez por Crônica (10 PS). Volta todo o turno de devastação para o início da rodada; seu grupo ganha Vantagem Absoluta com a memória tática." },
  { id: "kimp_key32", label: "O MAUSOLÉU DO TIRANO INTANGÍVEL", cost: 65, requires: ["imp_1_r2_1", "imp_4_r3_2"],
    description: "Ao criar Mausoléu com Selo Ex Nihilo, você sai, tranca o Chefe lá dentro e abole o espaço que a dimensão ocupa, apagando o alvo." },
  { id: "kimp_key33", label: "O LIVRO-CAIXA DO APOCALIPSE", cost: 65, requires: ["imp_1_r3_1", "imp_7_r3_2"],
    description: "Pelas próximas 3 rodadas, o sucesso crítico/acerto do inimigo é cancelado e transformado em sucesso automático (crítico) de aliado." }
];

export const IMPERADOR_NEGRO_PATH: Path = {
  id: "black-emperor",
  label: "Caminho do Imperador Negro",
  god: "The Anarchy",
  color: "#1a1a1a",
  dimColor: "rgba(0,0,0,0.3)",
  description: "A magia da Anarquia, da Distorção das Regras e da Corrupção da Ordem. O Imperador Negro não quebra as leis; ele as possui.",
  sequences: blackEmperorSequences,
  keystones: blackEmperorKeystones,
};
