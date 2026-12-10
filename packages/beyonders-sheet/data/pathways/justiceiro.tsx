import { PathwayData } from '../../types';
import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';

export const justiceiroData: PathwayData = {
    category: "The Anarchy",
    pathway: "CAMINHO DO JUSTICEIRO",
    keyAttributes: "Autocontrole e Carisma",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 10,
    pePorAvanço: 4,
    vontadeBonus: 2,
    sanidade: 8,
    mecanicaUnica: {
        titulo: "A Teia da Lei e o Peso do Julgamento",
        recurso: {
            nome: "Marcas de Culpa",
            descricao: "Debuff acumulado em inimigos ao violarem seus Éditos. Usadas para proferir Vereditos devastadores."
        },
        habilidades: [
            {
                titulo: "Fase 1: Semear a Culpa (Impondo os Éditos)",
                items: [
                    { nome: "Édito de Contenção", desc: "Ação Bônus. 'Você não deixará esta área'. Se o alvo sair (3m²), ganha 1 Marca de Culpa." },
                    { nome: "Édito de Inação", desc: "Ação Bônus. 'Você não usará este tipo de ação' (Ataque, Magia, Movimento). Se realizar, ganha 1 Marca de Culpa." },
                    { nome: "Édito de Isolamento", desc: "Ação Bônus. 'Não ajudará aliados'. Se der/receber bônus/cura, ambos ganham 1 Marca de Culpa." },
                    { nome: "Édito de Foco", desc: "Ação Bônus. 'Seu único inimigo sou eu'. Se atacar outro, ganha 1 Marca de Culpa." }
                ]
            },
            {
                titulo: "Fase 2: Executar o Veredito (A Punição)",
                items: [
                    { nome: "Veredito de Açoite", custo: "1 Marca", desc: "2d10 dano mental (ignora armadura). Resistência: Vontade (DT = Marcas)." },
                    { nome: "Veredito de Prisão", custo: "2 Marcas", desc: "O alvo fica Paralisado por turnos = Autocontrole. Resistência: Vontade." },
                    { nome: "Veredito de Execução", custo: "3+ Marcas", desc: "Próximo ataque é Crítico Automático e causa +1d10 de dano por Marca gasta." }
                ]
            },
            {
                titulo: "Evolução da Autoridade",
                items: [
                    { nome: "Tribunal da Ordem (Seq 4+)", desc: "5 PE. Cria Zona de Julgamento (15m). Quem quebrar a Lei local ganha 1 Marca automaticamente." },
                    { nome: "Anulação Conceitual (Seq 2+)", custo: "3 Marcas", desc: "Bane um conceito. Alvo 'esquece' habilidade ou perde uma resistência por toda a cena." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Árbitro", bonus: "Voz da Autoridade. Ordem de uma palavra para não-divinos fora de combate obriga obediência imediata (sem rolagem).", burden: "Fobia do Caos: Desordem causa dor física. Teste de Vontade (DT 2) para não parar tudo e corrigir infrações visíveis." },
        { seq: "8", nome: "Xerife", bonus: "Visão do Crime. Vê 'miasma negro' em culpados próximos de crimes recentes, ignorando Enganação.", burden: "Carrasco Antissocial: Exala peso do julgamento. Civis sentem pavor e confessam crimes menores espontaneamente perto de você." },
        { seq: "7", nome: "Interrogador", bonus: "Lei da Verdade. Ao perguntar diretamente, se o alvo mentir, sofre Açoite Psíquico e é impedido de concluir a mentira.", burden: "Morte da Nuance: Perda de compreensão de ironia, sarcasmo ou metáforas. Entende tudo literalmente." },
        { seq: "6", nome: "Juiz", bonus: "Proibição Física. Decreta Proibição de uma ação (fogo, voo). Violação cancela a ação e prende o alvo por um turno.", burden: "Balança Cega: Suas Proibições se aplicam a você e seus aliados igualmente. A Lei não tem exceções." },
        { seq: "5", nome: "Paladino Disciplinar", bonus: "Muralha de Lei. Imunidade a ataques surpresa e venenos. Atacantes frontais que violarem regras sofrem contra-ataque automático.", burden: "Prisão da Promessa: Promessas verbais tornam-se vínculos físicos. Tentar quebrá-las colapsa sua espiritualidade e anula seus poderes." },
        { seq: "4", nome: "Mago Imperativo", bonus: "Confisco de Poder. 'Priva' uma habilidade ou Artefato de um alvo (nível igual/inferior), deletando-o da cena sem rolagens.", burden: "Calcificação Criativa: Incapaz de usar táticas improvisadas ou caóticas. Forçar fora do regulamento causa Dano de Sanidade." },
        { seq: "3", nome: "Caçador do Caos", bonus: "Normalização Cósmica. Em 50m, poderes de Teleporte, Roubo de Destino e Distorção de Sorte falham automaticamente.", burden: "Cão de Guarda Insone: Desordem mística causa agonia física. Incapaz de dormir/curar até trucidar anomalias próximas." },
        { seq: "2", nome: "Balanceador", bonus: "A Balança. Uma vez por combate, iguala PV e buffs de um oponente divino aos seus próprios níveis.", burden: "Morte do Sujeito: Perda de empatia e moralidade. Julga tudo por planilhas de utilidade matemática e peso cósmico." },
        { seq: "1", nome: "Mão da Ordem", bonus: "Execução Absoluta. O universo inteiro se volta contra infratores recorrentes, matando até Anjos instantaneamente.", burden: "Avatar do Estado: Existência atrelada à ordem da nação. Se o império cai ou sofre anarquia, você colapsa com ele." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    domain: {
        description: "A magia da Lei, da Ordem e da Autoridade como forças primordiais. Para um Justiceiro, as regras não são uma invenção social, mas pilares que sustentam a própria realidade.",
        particulas: [
            { name: "Lex", translation: "Lei", type: "Objeto/Característica", conceito: "A essência da regra, do decreto e da ordem absoluta.", exemplo: "Am Locus Lex — Cria uma área onde o caos é suprimido.", uso: "As Ala Lex — 'Julga' e destrói um conceito como escuridão ou medo." },
            { name: "Iudex", translation: "Julgamento", type: "Função", conceito: "O ato de perceber e expor uma transgressão.", exemplo: "Iudex Ivi — Revela a fraqueza fundamental ou crime na consciência do alvo.", uso: "Iudex Magia — Analisa e enfraquece um feitiço inimigo." },
            { name: "Dikē", translation: "Equilíbrio", type: "Função", conceito: "Impor uma retribuição matemática e inevitável.", exemplo: "Dikē Ivi — Alvo sofre metade de todo dano que causar por alguns turnos.", uso: "Dikē Lum Ten — Força equilíbrio total entre luz e sombra em uma área." }
        ]
    },
    sequences: {}
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-arbitro",
  seqNum: 9,
  label: "O Árbitro",
  focus: "Lei e Ordem Absoluta",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "j_core_9", label: "Árbitro", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Voz da Autoridade. Ordem de uma palavra para não-divinos fora de combate obriga obediência imediata (sem rolagem). Fardo: Fobia do Caos: Desordem causa dor física. Teste de Vontade (DT 2) para não parar tudo e corrigir infrações visíveis.", dx: 0, dy: 0 },
// RAMO 1: O DITADOR DE REGRAS (NW)
    { id: "j9-r1-1", label: "A Voz do Veredito", tier: "base", cost: 15, requires: ["j_core_9"], description: "Veredito: Alvo Abalado e ganha 1 Marca de Culpa. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "j9-r1-1a", label: "Eco da Sentença", tier: "support", cost: 10, requires: ["j9-r1-1"], description: "Surdo p/ vozes alheias; não recebe buffs verbais de aliados.", dx: -85, dy: -55 },
    { id: "j9-r1-1b", label: "O Peso da Corrente", tier: "support", cost: 10, requires: ["j9-r1-1"], description: "Enquanto marcado, o Deslocamento do inimigo é reduzido à metade.", dx: 0, dy: -95 },
    { id: "j9-r1-2", label: "Édito de Imobilidade", tier: "base", cost: 15, requires: ["j_core_9"], description: "Selo vincula alvo ao chão (Imobilizado). Custo: 3 PE.", dx: -130, dy: -230 },
    { id: "j9-r1-2a", label: "Expansão Jurisdicional", tier: "support", cost: 10, requires: ["j9-r1-2"], description: "Raio do selo aumenta p/ 3m (capta até 3 inimigos).", dx: -85, dy: -55 },
    { id: "j9-r1-2b", label: "Punição por Fuga", tier: "support", cost: 10, requires: ["j9-r1-2"], description: "Quebrar selo causa 1d6 Dano Impacto e 1 Marca de Culpa.", dx: 0, dy: -95 },

    // RAMO 2: O BASTIÃO DE FERRO (N)
    { id: "j9-r2-1", label: "Guarda Implacável", tier: "base", cost: 15, requires: ["j_core_9"], description: "Ignora Flanqueado; erro inimigo desequilibra (perde mov). Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "j9-r2-1a", label: "Desarme Autoritário", tier: "support", cost: 10, requires: ["j9-r2-1"], description: "Reação ao erro inimigo: alvo fica Desarmado.", dx: -85, dy: -55 },
    { id: "j9-r2-1b", label: "Interceptação Legal", tier: "support", cost: 10, requires: ["j9-r2-1"], description: "Troca de lugar com aliado adjacente p/ absorver ataque.", dx: 0, dy: -95 },
    { id: "j9-r2-2", label: "Execução Menor", tier: "base", cost: 15, requires: ["j_core_9"], description: "Golpe disciplinado: usa Autocontrole p/ atacar. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "j9-r2-2a", label: "Extorquir Confissão", tier: "support", cost: 10, requires: ["j9-r2-2"], description: "Se marcado, dano do golpe ignora Armadura mundana.", dx: -85, dy: -55 },
    { id: "j9-r2-2b", label: "Onda de Choque", tier: "support", cost: 10, requires: ["j9-r2-2"], description: "Desfaz Ilusões e Furtividade de Seq. 9/8 no raio de 1m.", dx: 0, dy: -95 },

    // RAMO 3: INQUISIDOR CENÁRIOS (NE)
    { id: "j9-r3-1", label: "Sentir a Desordem", tier: "base", cost: 15, requires: ["j_core_9"], description: "Sente violações do cenário mundano/mágico (15m). Custo: 1 PE.", dx: 220, dy: -145 },
    { id: "j9-r3-1a", label: "Rastrear o Caos", tier: "support", cost: 10, requires: ["j9-r3-1"], description: "Vantagem em seguir rastros de desordem por 1h.", dx: -85, dy: -55 },
    { id: "j9-r3-1b", label: "Intuição do Blefe", tier: "support", cost: 10, requires: ["j9-r3-1"], description: "Sabe instantaneamente se um NPC mentiu sobre crimes.", dx: 0, dy: -95 },
    { id: "j9-r3-2", label: "Luz da Verificação", tier: "base", cost: 15, requires: ["j_core_9"], description: "Cone 5m: anula Correr de Trevas/Morte/Demônio. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "j9-r3-2a", label: "Revelar as Sombras", tier: "support", cost: 10, requires: ["j9-r3-2"], description: "Anula Furtividade mágica de Seq. 9/8 no cone.", dx: -85, dy: -55 },
    { id: "j9-r3-2b", label: "Purgar o Terreno", tier: "support", cost: 10, requires: ["j9-r3-2"], description: "Limpa armadilhas biológicas e fluidos em 3x3m.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-xerife",
  seqNum: 8,
  label: "O Xerife",
  focus: "Patrulhagem e Jurisdição",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "j_core_8", label: "Xerife", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Visão do Crime. Vê 'miasma negro' em culpados próximos de crimes recentes, ignorando Enganação. Fardo: Carrasco Antissocial: Exala peso do julgamento. Civis sentem pavor e confessam crimes menores espontaneamente perto de você.", dx: 0, dy: 0 },
// RAMO 1: CAÇADA IMPLACÁVEL (NW)
    { id: "j8-r1-1", label: "O Fio da Lei", tier: "base", cost: 15, requires: ["j_core_8"], description: "Rastreador espiritual: ignora cobertura e escuridão. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "j8-r1-1a", label: "Fuga Negada", tier: "support", cost: 10, requires: ["j8-r1-1"], description: "Vantagem Absoluta (+3 dados) se alvo tentar fugir.", dx: -85, dy: -55 },
    { id: "j8-r1-1b", label: "Marca da Paranoia", tier: "support", cost: 10, requires: ["j8-r1-1"], description: "Alvo sofre -1 Dado em Vontade e Concentração.", dx: 0, dy: -95 },
    { id: "j8-r1-2", label: "Interceptação Rota", tier: "base", cost: 15, requires: ["j_core_8"], description: "Reação: move 3m e ataca quem tentar mover (10m). Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "j8-r1-2a", label: "Bloqueio Contundente", tier: "support", cost: 10, requires: ["j8-r1-2"], description: "Hit de interceptação cancela o resto do movimento alvo.", dx: -85, dy: -55 },
    { id: "j8-r1-2b", label: "Reflexo do Oficial", tier: "support", cost: 10, requires: ["j8-r1-2"], description: "Ganha +2 AR se interceptar p/ proteger aliado.", dx: 0, dy: -95 },

    // RAMO 2: DOMÍNIO JURISDIÇÃO (N)
    { id: "j8-r2-1", label: "Decretar Isolamento", tier: "base", cost: 15, requires: ["j_core_8"], description: "Tribunal 10m: barreiras impedem entrada/saída. Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "j8-r2-1a", label: "Silenciar Heresia", tier: "support", cost: 10, requires: ["j8-r2-1"], description: "Custos de magias inimigas aumentam em 2 PE na área.", dx: -85, dy: -55 },
    { id: "j8-r2-1b", label: "Vantagem do Lar", tier: "support", cost: 10, requires: ["j8-r2-1"], description: "Imunidade a Atordoamento/Medo p/ aliados na área.", dx: 0, dy: -95 },
    { id: "j8-r2-2", label: "Comandar Cenário", tier: "base", cost: 15, requires: ["j_core_8"], description: "Objetos realizam ações físicas autônomas. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "j8-r2-2a", label: "Emboscada Arquit.", tier: "support", cost: 10, requires: ["j8-r2-2"], description: "Ataque surpresa ambiental: derruba o inimigo.", dx: -85, dy: -55 },
    { id: "j8-r2-2b", label: "Consciência Bastião", tier: "support", cost: 10, requires: ["j8-r2-2"], description: "Ações de cenário bem sucedidas aplicam Marca de Culpa.", dx: 0, dy: -95 },

    // RAMO 3: EXECUÇÃO TÁTICA (NE)
    { id: "j8-r3-1", label: "Disparo Advertência", tier: "base", cost: 15, requires: ["j_core_8"], description: "Dano Psíquico (1d8) e Abalado vs Vontade. Custo: 1 PE.", dx: 220, dy: -145 },
    { id: "j8-r3-1a", label: "Choque de Autoridade", tier: "support", cost: 10, requires: ["j8-r3-1"], description: "Crítico no disparo aplica a condição Atordoado.", dx: -85, dy: -55 },
    { id: "j8-r3-1b", label: "Bala Assinada", tier: "support", cost: 10, requires: ["j8-r3-1"], description: "Se acertar Vontade, cravando automaticamente 1 Marca.", dx: 0, dy: -95 },
    { id: "j8-r3-2", label: "Saque Limpo", tier: "base", cost: 15, requires: ["j_core_8"], description: "Saca livre; +1 Dado Dano no 1º turno do combate.", dx: 230, dy: 20 },
    { id: "j8-r3-2a", label: "Desarme Tático", tier: "support", cost: 10, requires: ["j8-r3-2"], description: "Opção de causar metade do dano p/ desarmar alvo.", dx: -85, dy: -55 },
    { id: "j8-r3-2b", label: "À Queima-Roupa", tier: "support", cost: 10, requires: ["j8-r3-2"], description: "Sem penalidade de tiro adjacente; +2 de dano fixo.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-interrogador",
  seqNum: 7,
  label: "O Interrogador",
  focus: "Tortura Psíquica e Invasão",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "j_core_7", label: "Interrogador", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Lei da Verdade. Ao perguntar diretamente, se o alvo mentir, sofre Açoite Psíquico e é impedido de concluir a mentira. Fardo: Morte da Nuance: Perda de compreensão de ironia, sarcasmo ou metáforas. Entende tudo literalmente.", dx: 0, dy: 0 },
// RAMO 1: AÇOITE DA ALMA (NW)
    { id: "j7-r1-1", label: "Chicote da Dor", tier: "base", cost: 15, requires: ["j_core_7"], description: "2d8 Dano Psíquico; alvo cai e confessa. Custo: 3 PE.", dx: -220, dy: -150 },
    { id: "j7-r1-1a", label: "Confissão Elétrica", tier: "support", cost: 10, requires: ["j7-r1-1"], description: "Sobrecarrega sinapses: alvo perde Ação Movimento.", dx: -85, dy: -55 },
    { id: "j7-r1-1b", label: "Drenagem Vontade", tier: "support", cost: 10, requires: ["j7-r1-1"], description: "Confissão gera automaticamente 1 Marca de Culpa.", dx: 0, dy: -95 },
    { id: "j7-r1-2", label: "Tortura Ilusória", tier: "base", cost: 15, requires: ["j_core_7"], description: "Materializa itens: golpes ignoram AR mundana. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "j7-r1-2a", label: "Marca de Fogo", tier: "support", cost: 10, requires: ["j7-r1-2"], description: "Impede alvo de ficar Invisível/Intangível por 3 rd.", dx: -85, dy: -55 },
    { id: "j7-r1-2b", label: "Medo da Marca", tier: "support", cost: 10, requires: ["j7-r1-2"], description: "Vantagem Absoluta (+3 dados) p/ Intimidação em cena.", dx: 0, dy: -95 },

    // RAMO 2: OLHAR DA LEI (N)
    { id: "j7-r2-1", label: "Perfuração Psíquica", tier: "base", cost: 15, requires: ["j_core_7"], description: "3d6 Dano Psíquico (5m); penaliza magia inimiga. Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "j7-r2-1a", label: "Foco Implacável", tier: "support", cost: 10, requires: ["j7-r2-1"], description: "Expurga condições Confuso/Amedrontado de si.", dx: -85, dy: -55 },
    { id: "j7-r2-1b", label: "Estilhaçar Vontade", tier: "support", cost: 10, requires: ["j7-r2-1"], description: "Impede o gasto de Pontos de Vontade do alvo por 2 rd.", dx: 0, dy: -95 },
    { id: "j7-r2-2", label: "Chicote Elétrico", tier: "base", cost: 15, requires: ["j_core_7"], description: "Dano Híbrido (PV/Sanidade) p/ toda cena. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "j7-r2-2a", label: "Choque Paralisante", tier: "support", cost: 10, requires: ["j7-r2-2"], description: "Crítico aplica condição Atordoado por 1 rodada.", dx: -85, dy: -55 },
    { id: "j7-r2-2b", label: "Açoite em Corrente", tier: "support", cost: 10, requires: ["j7-r2-2"], description: "Efeitos saltam p/ alvos adjacentes ao principal.", dx: 0, dy: -95 },

    // RAMO 3: ENTRADA FORÇADA (NE)
    { id: "j7-r3-1", label: "Arrombamento", tier: "base", cost: 15, requires: ["j_core_7"], description: "Destrói estruturas mundanas instantaneamente. Custo: 0 PE.", dx: 220, dy: -145 },
    { id: "j7-r3-1a", label: "Demolição Tática", tier: "support", cost: 10, requires: ["j7-r3-1"], description: "Derruba cenário sobre inimigos: 2d6 Dano Impacto.", dx: -85, dy: -55 },
    { id: "j7-r3-1b", label: "Entrada Chocante", tier: "support", cost: 10, requires: ["j7-r3-1"], description: "Invasão garante Vantagem na Iniciativa do grupo.", dx: 0, dy: -95 },
    { id: "j7-r3-2", label: "Carga de Brecha", tier: "base", cost: 15, requires: ["j_core_7"], description: "Moldagem de explosivos: 3d6 Fogo; empurra 3m. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "j7-r3-2a", label: "Estilhaçar Defesas", tier: "support", cost: 10, requires: ["j7-r3-2"], description: "Detonação reduz permanentemente AR do alvo em -3.", dx: -85, dy: -55 },
    { id: "j7-r3-2b", label: "Poeira e Desordem", tier: "support", cost: 10, requires: ["j7-r3-2"], description: "Nuvem de gesso: alvos adquirem condição Cego.", dx: 0, dy: -95 }
  ]
};


const SEQ6: Sequence = {
  id: "s6-juiz",
  seqNum: 6,
  label: "O Juiz",
  focus: "Código de Processo Místico, Execução Penal e Inteligência Jurídica",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "j_core_6", label: "Juiz", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: Proibição Física. Decreta Proibição de uma ação (fogo, voo). Violação cancela a ação e prende o alvo por um turno. Fardo: Balança Cega: Suas Proibições se aplicam a você e seus aliados igualmente. A Lei não tem exceções.", dx: 0, dy: 0 },

    // RAMO 1: O CÓDIGO DE PROCESSO MÍSTICO (NW)
    { id: "j6-r1-1", label: "O Confinamento", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Principal (3 PE). Cria Cela Transparente e Intransponível de 5x5m. Bloqueia matéria e Corpos Espirituais; anula substituições.", dx: -240, dy: -60 },
    { id: "j6-r1-1a", label: "Lacrar a Cena do Crime", tier: "support", cost: 10, requires: ["j6-r1-1"],
      description: "Modificador (+2 PE). Usa Confinamento na Sala Inteira, trancando portas/paredes com barreiras invisíveis. Ninguém entra ou sai.", dx: -85, dy: -55 },
    { id: "j6-r1-1b", label: "Asfixia Confinada", tier: "support", cost: 10, requires: ["j6-r1-1"],
      description: "Modificador (+1 Marca de Culpa). Cela sem ventilação: alvos presos ganham Asfixia, anulando magias verbais e sofrendo 1d6 dano/turno.", dx: 0, dy: -95 },

    { id: "j6-r1-2", label: "A Ordem de Exílio", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Principal (2 PE + 1 Marca). Alvo testa Força (DT 3) ou é Arremessado 15m. Espectros perdem intangibilidade e levam 2d8 Dano Sagrado.", dx: -220, dy: -160 },
    { id: "j6-r1-2a", label: "O Tranco da Lei", tier: "support", cost: 10, requires: ["j6-r1-2"],
      description: "Modificador. Colisão com obstáculo no empurrão causa 2d10 Dano Contundente e aplica Atordoado, fazendo-o perder o próximo turno.", dx: -85, dy: -55 },
    { id: "j6-r1-2b", label: "Exílio de Projéteis", tier: "support", cost: 10, requires: ["j6-r1-2"],
      description: "Reação (+2 PE). Decreta exílio no ar: feitiços de área ou disparos físicos contra o grupo são desviados para fora.", dx: 0, dy: -95 },

    { id: "j6-r1-3", label: "O Veredito de Rejeição", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Reação Especial (4 PE). Anula substituições (clones, espelhos). Substituição é quebrada e original engole 100% do dano.", dx: -150, dy: -240 },
    { id: "j6-r1-3a", label: "Pena de Desobediência", tier: "support", cost: 10, requires: ["j6-r1-3"],
      description: "Modificador (+1 Marca). Inimigo que tentou usar substituto para evadir a morte sofre 2d10 de Dano Espiritual extra pela fraude.", dx: -85, dy: -55 },
    { id: "j6-r1-3b", label: "Apreensão de Evidência", tier: "support", cost: 10, requires: ["j6-r1-3"],
      description: "Modificador. Quebrar a substituição inimiga regenera 2 PE e concede +2 Dados de Acerto ao seu próximo ataque.", dx: 0, dy: -95 },

    { id: "j6-r1-4", label: "A Proibição Racial", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Bônus (3 PE). Proíbe raça (ex: Mortos-Vivos) na aura (15m): perdem -2 Dados em ataques, perdem RD e sofrem 1d8 dano/turno.", dx: -60, dy: -260 },
    { id: "j6-r1-4a", label: "Dissipação do Falso", tier: "support", cost: 10, requires: ["j6-r1-4"],
      description: "Modificador. Se focada em Ilusões/Clones, desintegra instantaneamente duplicatas, clones de papel ou espelhos na área.", dx: -85, dy: -55 },
    { id: "j6-r1-4b", label: "Selamento de Invocador", tier: "support", cost: 10, requires: ["j6-r1-4"],
      description: "Modificador (+2 PE). Toda vez que os lacaios da raça proibida sofrem dano de punição, o Invocador leva metade desse dano.", dx: 0, dy: -95 },

    // RAMO 2: A EXECUÇÃO PENAL (N)
    { id: "j6-r2-1", label: "O Açoite da Carne", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Passiva. Seu Veredito de Açoite causa Dano Misto (Mental e Físico Cortante) e aplica a condição Sangramento Severo.", dx: 30, dy: -260 },
    { id: "j6-r2-1a", label: "Despir Defesas", tier: "support", cost: 10, requires: ["j6-r2-1"],
      description: "Modificador. O açoite destrói passiva e permanentemente 2 pontos de Armadura Arcana ou Escudo de Gelo ativo do inimigo.", dx: -85, dy: -55 },
    { id: "j6-r2-1b", label: "O Chicote do Domador", tier: "support", cost: 10, requires: ["j6-r2-1"],
      description: "Modificador (+1 Marca). Inimigos açoitados perdem coragem de te atacar no próximo turno, atacando outros ou fugindo.", dx: 0, dy: -95 },

    { id: "j6-r2-2", label: "O Líquido Viscoso", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Passiva. Seu Veredito de Prisão enche a cela de gel líquido transparente. Alvo fica paralisado, asfixiado e imune a teleportes.", dx: 120, dy: -240 },
    { id: "j6-r2-2a", label: "Prisão Asfixiante", tier: "support", cost: 10, requires: ["j6-r2-2"],
      description: "Modificador. O líquido viscoso silencia o inimigo, impedindo-o de proferir magias com componentes verbais na cela.", dx: -85, dy: -55 },
    { id: "j6-r2-2b", label: "Prisão Esmagadora", tier: "support", cost: 10, requires: ["j6-r2-2"],
      description: "Modificador (+2 PE). Ao término da prisão, o gel se estilhaça e causa 2d8 de Dano Contundente (Esmagamento) no alvo.", dx: 0, dy: -95 },

    { id: "j6-r2-3", label: "A Morte Iminente", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Principal (4 PE + 1 Marca). Avanço sônico a até 20m. Alvo testa Agilidade (DT 3) ou sofre Dano Máximo da Arma + 3d8 Letal.", dx: 200, dy: -180 },
    { id: "j6-r2-3a", label: "Lesão Permanente", tier: "support", cost: 10, requires: ["j6-r2-3"],
      description: "Modificador. O golpe causa fratura, infligindo permanentemente -2 Dados em testes de Atributos Mentais pelo resto da luta.", dx: -85, dy: -55 },
    { id: "j6-r2-3b", label: "O Combo de Execução", tier: "support", cost: 10, requires: ["j6-r2-3"],
      description: "Modificador. Imbui o avanço com Veredito de Execução (3 Marcas): o soco torna-se um Acerto Crítico Fixo e Indesviável.", dx: 0, dy: -95 },

    { id: "j6-r2-4", label: "A Ordem de Soltura Absoluta", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Principal (3 PE). Cancela magias contínuas, escudos arcanos, golens ou controles mentais do Chefe. Reduz Defesa dele em -3.", dx: 250, dy: -100 },
    { id: "j6-r2-4a", label: "Libertação Explosiva", tier: "support", cost: 10, requires: ["j6-r2-4"],
      description: "Modificador (+2 PE). Quando a Soltura quebra a magia do Chefe, ela explode causando 3d8 Dano de Força Divina em área (3m).", dx: -85, dy: -55 },
    { id: "j6-r2-4b", label: "Libertar do Destino", tier: "support", cost: 10, requires: ["j6-r2-4"],
      description: "Modificador. Usa Soltura em aliado: limpa instantaneamente Maldição, Veneno ou Marca Cármica, dando +1 Movimento grátis.", dx: 0, dy: -95 },

    // RAMO 3: A INTELIGÊNCIA JURÍDICA (NE)
    { id: "j6-r3-1", label: "O Segredo de Justiça", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Bônus (2 PE). Contato visual (10m) impõe Sigilo. Alvo é impedido de revelar segredos ou gritar ordens a tropas.", dx: 260, dy: 0 },
    { id: "j6-r3-1a", label: "O Silêncio Extorquido", tier: "support", cost: 10, requires: ["j6-r3-1"],
      description: "Modificador (+1 Marca). Se o inimigo tentar quebrar o segredo, sofre 1d10 Dano Irredutível e a conjuração verbal falha.", dx: -85, dy: -55 },
    { id: "j6-r3-1b", label: "O Pacto de Ocultação", tier: "support", cost: 10, requires: ["j6-r3-1"],
      description: "Modificador. Aplica Sigilo nos planos aliados: leitores de mente ou profetas inimigos são impedidos de ler sua mente.", dx: 0, dy: -95 },

    { id: "j6-r3-2", label: "Jurisdição Metropolitana", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ritual (6 PE). Rastreia anomalias mágicas ou criminosos num mapa urbano por quilômetros, revelando a localização exata.", dx: 240, dy: 100 },
    { id: "j6-r3-2a", label: "Sentir o Caos Urbano", tier: "support", cost: 10, requires: ["j6-r3-2"],
      description: "Passiva. Sensor passivo em quarteirões adjacentes: sabe se há uso de magias letais ou caóticas, prevenindo emboscadas.", dx: -85, dy: -55 },
    { id: "j6-r3-2b", label: "O Fio da Investigação", tier: "support", cost: 10, requires: ["j6-r3-2"],
      description: "Modificador. Conecta o miasma do culpado ao ar: traça linha dourada indicando a rota perfeita até o covil do inimigo.", dx: 0, dy: -95 },

    { id: "j6-r3-3", label: "A Burocracia Arcana", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Reação (2 PE + 1 Marca). Impeledora de burocracia: feitiço inimigo de 1 Ação Principal exige 2 rodadas de canalização.", dx: 200, dy: 180 },
    { id: "j6-r3-3a", label: "Engasgo Legal", tier: "support", cost: 10, requires: ["j6-r3-3"],
      description: "Modificador (+3 PE). Se o mago inimigo tentar burlar e disparar na hora, perde metade dos seus PE atuais como punição.", dx: -85, dy: -55 },
    { id: "j6-r3-3b", label: "Vias de Fato", tier: "support", cost: 10, requires: ["j6-r3-3"],
      description: "Modificador. Ataques aliados contra o mago que está canalizando sob burocracia ganham Vantagem Absoluta (+2 Dados).", dx: 0, dy: -95 },

    { id: "j6-r3-4", label: "A Retenção da Verdade", tier: "base", cost: 15, requires: ["j_core_6"],
      description: "Ação Principal (3 PE). Área de 10m proíbe mentiras: desmancha invisibilidade, ilusões visuais ou feitiços de disfarce.", dx: 150, dy: 240 },
    { id: "j6-r3-4a", label: "Testemunha Ocular", tier: "support", cost: 10, requires: ["j6-r3-4"],
      description: "Modificador (+2 PE). Desnuda a invisibilidade inimiga: o feitiço perde a sustentação e o alvo torna-se visível a você.", dx: -85, dy: -55 },
    { id: "j6-r3-4b", label: "O Julgamento do Falso", tier: "support", cost: 10, requires: ["j6-r3-4"],
      description: "Modificador. Se o Chefe usar clones e farsas, sofre queima de aura que aplica -2 Dados em todas as suas rolagens.", dx: 0, dy: -95 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-paladinodisciplinar",
  seqNum: 5,
  label: "O Paladino Disciplinar",
  focus: "Algoz do Alvorecer, Majestade do Tribunal Supremo e Exéquias da Carne",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "j_core_5", label: "Paladino Disciplinar", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: Muralha de Lei. Imunidade a ataques surpresa e venenos. Atacantes frontais que violarem regras sofrem contra-ataque automático. Fardo: Prisão da Promessa: Promessas verbais tornam-se vínculos físicos. Tentar quebrá-las colapsa sua espiritualidade e anula seus poderes.", dx: 0, dy: 0 },

    // RAMO 1: O ALGOZ DO ALVORECER (NW)
    { id: "j5-r1-1", label: "Designar Punição", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Bônus (6 PE). Elege alvo infrator: ganha +3 Dados de Vantagem. Seu dano vira Luz/Ordem (ignora resistências físicas).", dx: -240, dy: -60 },
    { id: "j5-r1-1a", label: "Condenação Focada", tier: "support", cost: 20, requires: ["j5-r1-1"],
      description: "Modificador (+2 Marcas). Seu primeiro ataque a cada turno contra o alvo punido ignora armadura e RD (Dano 100% Irredutível).", dx: -85, dy: -55 },
    { id: "j5-r1-1b", label: "O Terror do Carrasco", tier: "support", cost: 20, requires: ["j5-r1-1"],
      description: "Modificador (+3 PE). Alvo testa Vontade (DT 3) ou adquire a condição Aterrorizado, temendo sua presença divina.", dx: 0, dy: -95 },

    { id: "j5-r1-2", label: "Quebrar as Amarras", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Principal/Reação (5 PE). Destrói amarras de sombras, correntes, selos ou prisões de gelo (Nível 4-) de um aliado.", dx: -220, dy: -160 },
    { id: "j5-r1-2a", label: "Impacto de Libertação", tier: "support", cost: 20, requires: ["j5-r1-2"],
      description: "Modificador (+4 PE). Estilhaços da barreira destruída voam como shrapnel, causando 3d8 Dano Perfurante ao conjurador.", dx: -85, dy: -55 },
    { id: "j5-r1-2b", label: "Destruir Ilusões Sustentadas", tier: "support", cost: 20, requires: ["j5-r1-2"],
      description: "Modificador (+1 Marca). Oblitera um objeto ilusório ou golem invocado pelo oponente por violação de cenário.", dx: 0, dy: -95 },

    { id: "j5-r1-3", label: "Os Grilhões Invisíveis", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Principal (6 PE). Trava área (20m): alvo testa Agilidade (DT 4) ou é imobilizado (deslocamento 0, sem esquivas por 2 rodadas).", dx: -150, dy: -240 },
    { id: "j5-r1-3a", label: "Contração Dolorosa", tier: "support", cost: 20, requires: ["j5-r1-3"],
      description: "Modificador (+3 PE). Se o alvo usar Ação Principal enquanto preso, algemas causam 2d10 Dano de Força Divina (Esmagamento).", dx: -85, dy: -55 },
    { id: "j5-r1-3b", label: "Algema Dimensional", tier: "support", cost: 20, requires: ["j5-r1-3"],
      description: "Modificador (+2 Marcas). Bloqueia feitiços de teleporte, substituição ou fuga para o mundo espiritual, enraizando o réu.", dx: 0, dy: -95 },

    { id: "j5-r1-4", label: "Expurgo da Anomalia", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Bônus (4 PE). Ganha +10 Dano de Luz contra monstros invocados (mortos-vivos, demônios). Ataques anulam regeneração.", dx: -60, dy: -260 },
    { id: "j5-r1-4a", label: "Banimento de Invocação", tier: "support", cost: 20, requires: ["j5-r1-4"],
      description: "Modificador (+2 Marcas). Se golpear lacaio invocado com menos de 30% PV, ele é banido e enviado de volta ao seu plano.", dx: -85, dy: -55 },
    { id: "j5-r1-4b", label: "Expulsar a Irrealidade", tier: "support", cost: 20, requires: ["j5-r1-4"],
      description: "Reação (+3 PE). Se projeção/ilusão tentar te causar dano, anula o ataque, desfaz a cópia e impõe 1 Marca ao conjurador.", dx: 0, dy: -95 },

    // RAMO 2: A MAJESTADE DO TRIBUNAL SUPREMO (N)
    { id: "j5-r2-1", label: "A Aura de Autoridade", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Passiva. Área de 15m: alvos menores viram Lentos. Ao tentar correr ou voar, testam Vontade (DT 3) ou caem Prostrados (Caídos).", dx: 30, dy: -260 },
    { id: "j5-r2-1a", label: "Comando do Mestre", tier: "support", cost: 20, requires: ["j5-r2-1"],
      description: "Ação Bônus (+4 PE). Emite ordem de 1 palavra (ex: 'Largue!', 'Recue!') a inimigo Caído, forçando obediência mística.", dx: -85, dy: -55 },
    { id: "j5-r2-1b", label: "Opressão Contínua", tier: "support", cost: 20, requires: ["j5-r2-1"],
      description: "Passiva. Inimigos que passarem mais de 2 rodadas na aura sofrem fadiga: perdem 1 Ponto de Força e Destreza por rodada.", dx: 0, dy: -95 },

    { id: "j5-r2-2", label: "O Empilhamento de Leis", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Principal (10 PE + 2 Marcas). Proclama DUAS Leis (Proibições) simultâneas na área de 15m. Quebrar lei causa dano psíquico.", dx: 120, dy: -240 },
    { id: "j5-r2-2a", label: "A Forca Legal", tier: "support", cost: 20, requires: ["j5-r2-2"],
      description: "Modificador (+5 PE). Se o inimigo violar a Lei 1 para cumprir a Lei 2, o dano psíquico sofrido é dobrado (4d10).", dx: -85, dy: -55 },
    { id: "j5-r2-2b", label: "Cláusula Excludente", tier: "support", cost: 20, requires: ["j5-r2-2"],
      description: "Modificador. A segunda Lei afeta apenas inimigos. Você e seus aliados são declarados isentos de sua restrição.", dx: 0, dy: -95 },

    { id: "j5-r2-3", label: "Percepção Contratual", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Passiva. Enxerga linhas de marionete e fios místicos; imune a mentiras contratuais e maldições ocultas de itens.", dx: 200, dy: -180 },
    { id: "j5-r2-3a", label: "O Corte da Jurisdição", tier: "support", cost: 20, requires: ["j5-r2-3"],
      description: "Modificador (+3 PE). Corta a conexão de fios de marionetes ou teias místicas com um ataque, desfazendo dominações mentais.", dx: -85, dy: -55 },
    { id: "j5-r2-3b", label: "Interrogador de Almas", tier: "support", cost: 20, requires: ["j5-r2-3"],
      description: "Passiva. Se tentarem invadir ou ler sua mente, o conjurador sofre 1d8 Dano de Sanidade e recebe zero dados.", dx: 0, dy: -95 },

    { id: "j5-r2-4", label: "Fúria Justificada", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Reação (+6 PE + 1 Marca). Quando inimigo violar regra, seu próximo ataque com arma no seu turno é um Acerto Garantido.", dx: 250, dy: -100 },
    { id: "j5-r2-4a", label: "Execução Sem Perdas", tier: "support", cost: 20, requires: ["j5-r2-4"],
      description: "Modificador (+2 Marcas). Transforma o acerto garantido em Veredito de Execução: o golpe vira Crítico Massivo e Inevitável.", dx: -85, dy: -55 },
    { id: "j5-r2-4b", label: "O Salto da Justiça", tier: "support", cost: 20, requires: ["j5-r2-4"],
      description: "Modificador. Ao desferir o ataque, desliza telepaticamente pelo ar até 15m até o inimigo sem gastar movimento regular.", dx: 0, dy: -95 },

    // RAMO 3: AS EXÉQUIAS DA CARNE (NE)
    { id: "j5-r3-1", label: "O Veredito: Morte Localizada", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Principal (8 PE + 3 Marcas). Ataca ferida aberta de inimigo com HP < 100%: causa 5d10 Dano Necrótico e mutila o membro.", dx: 260, dy: 0 },
    { id: "j5-r3-1a", label: "Gangrena Incurável", tier: "support", cost: 20, requires: ["j5-r3-1"],
      description: "Modificador (+4 PE). Por 3 rodadas, alvo é infectado: nenhuma cura ou regeneração consegue restabelecer seus PVs.", dx: -85, dy: -55 },
    { id: "j5-r3-1b", label: "O Fio da Foice", tier: "support", cost: 20, requires: ["j5-r3-1"],
      description: "Modificador. Se o golpe matar o alvo, desintegra-o em cinzas e impede qualquer ressurreição ou zumbificação.", dx: 0, dy: -95 },

    { id: "j5-r3-2", label: "Choque de Repressão Sônica", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação de Movimento + Ataque (5 PE + 1 Marca). Avança 20m quebrando obstáculos; causa 3d8 Dano de Impacto Indefensável.", dx: 240, dy: 100 },
    { id: "j5-r3-2a", label: "Impacto Desorientador", tier: "support", cost: 20, requires: ["j5-r3-2"],
      description: "Modificador (+3 PE). Concussão violenta impede o equilíbrio e a visão do alvo, impondo Cego e Desorientado por 1 rodada.", dx: -85, dy: -55 },
    { id: "j5-r3-2b", label: "Onda de Veredito", tier: "support", cost: 20, requires: ["j5-r3-2"],
      description: "Modificador (+2 Marcas). Explosão dourada de 3m no impacto: aplica passivamente +1 Marca de Culpa em todos os inimigos capturados.", dx: 0, dy: -95 },

    { id: "j5-r3-3", label: "Purgação pela Cicatriz", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Bônus (6 PE). Seu próximo ataque contra o ferimento necrosado ganha Penetração Mítica, ignorando escudos arcanos.", dx: 200, dy: 180 },
    { id: "j5-r3-3a", label: "Ferida Parasita", tier: "support", cost: 20, requires: ["j5-r3-3"],
      description: "Modificador. Quando o inimigo gastar PE para usar magias, a necrose consome sua vida, causando dano igual ao custo de PE.", dx: -85, dy: -55 },
    { id: "j5-r3-3b", label: "Corrente do Açougueiro", tier: "support", cost: 20, requires: ["j5-r3-3"],
      description: "Modificador (+1 Marca). Conecta ferida exposta aos grilhões místico-ósseos, impossibilitando soltura por força bruta.", dx: 0, dy: -95 },

    { id: "j5-r3-4", label: "Sentença de Fim de Linha", tier: "base", cost: 30, requires: ["j_core_5"],
      description: "Ação Principal (10 PE + 4 Marcas). DT 2 Vontade. Remove buffs e impõe Torpor Judicial (2 rd): restringe alvo a 1 ação e sem reações.", dx: 150, dy: 240 },
    { id: "j5-r3-4a", label: "Silêncio da Forca", tier: "support", cost: 20, requires: ["j5-r3-4"],
      description: "Modificador. Sob o Torpor, o Chefe inimigo fica mudo e é impedido de proferir ordens táticas ou magias verbais.", dx: -85, dy: -55 },
    { id: "j5-r3-4b", label: "Extorsão Final", tier: "support", cost: 20, requires: ["j5-r3-4"],
      description: "Modificador (+5 PE). Se o alvo morrer sob a Sentença, a arma ou item mais valioso do cadáver cai purificada na sua mão.", dx: 0, dy: -95 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-magoimperativo",
  seqNum: 4,
  label: "O Mago Imperativo",
  focus: "Legislador da Realidade, Supressão de Direitos e A Forca e o Exílio",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "j_core_4", label: "Mago Imperativo", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: Confisco de Poder. 'Priva' uma habilidade ou Artefato de um alvo (nível igual/inferior), deletando-o da cena sem rolagens. Fardo: Calcificação Criativa: Incapaz de usar táticas improvisadas ou caóticas. Forçar fora do regulamento causa Dano de Sanidade.", dx: 0, dy: 0 },

    // RAMO 1: O LEGISLADOR DA REALIDADE (NW)
    { id: "j4-r1-1", label: "O Imperativo Material", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Completa (10 PE). Toda magia em 50m perde 50% de potência (dano, cura, rd). Armas e ferro ganham +3 Dados de Dano.", dx: -240, dy: -60 },
    { id: "j4-r1-1a", label: "Silenciamento de Terreno", tier: "support", cost: 20, requires: ["j4-r1-1"],
      description: "Modificador (+4 PE). Efeitos místicos em área (poças de veneno, fogo, nevascas) são extintos passivamente.", dx: -85, dy: -55 },
    { id: "j4-r1-1b", label: "O Peso da Matéria", tier: "support", cost: 20, requires: ["j4-r1-1"],
      description: "Modificador (+2 Marcas). Inimigos puramente arcanos sentem-se pesados; a Defesa Passiva deles cai permanentemente em -2.", dx: 0, dy: -95 },

    { id: "j4-r1-2", label: "O Imperativo Arcano", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Completa (10 PE). Toda arma ou impacto físico perde 50% da eficácia. Potência de Magias e Espiritualidade é Duplicada.", dx: -220, dy: -160 },
    { id: "j4-r1-2a", label: "O Voo da Lei", tier: "support", cost: 20, requires: ["j4-r1-2"],
      description: "Modificador (+3 PE). A gravidade se submete à magia: você e seus aliados recebem Levitação e Voo Perfeito na cena.", dx: -85, dy: -55 },
    { id: "j4-r1-2b", label: "Balística Anulada", tier: "support", cost: 20, requires: ["j4-r1-2"],
      description: "Passiva. A força cinética de projéteis e flechas inimigas é anulada, fazendo-os congelar no ar e cair inofensivos.", dx: 0, dy: -95 },

    { id: "j4-r1-3", label: "Contrato do Mundo", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (8 PE + 1 Marca). Dita uma regra de combate. Violar a regra pune o alvo com Imobilizado e perda de 10% do HP Máximo.", dx: -150, dy: -240 },
    { id: "j4-r1-3a", label: "Contrato de Troca", tier: "support", cost: 20, requires: ["j4-r1-3"],
      description: "Modificador (+2 Marcas). Pacto de Sangue: todo dano que o alvo causar em você é espelhado no próprio corpo dele.", dx: -85, dy: -55 },
    { id: "j4-r1-3b", label: "Restrição do Espírito", tier: "support", cost: 20, requires: ["j4-r1-3"],
      description: "Modificador. Se a violação for mágica, o alvo fica proibido de conjurar magias de Nível Semideus por 2 rodadas.", dx: 0, dy: -95 },

    { id: "j4-r1-4", label: "O Imperativo Atmosférico", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Reação/Passiva (6 PE). Contorce densidade do ar (5m): tiros e investidas param no ar, concedendo-lhe Evasão Absoluta.", dx: -60, dy: -260 },
    { id: "j4-r1-4a", label: "Reflexão Lenta", tier: "support", cost: 20, requires: ["j4-r1-4"],
      description: "Modificador (+4 PE). Você pode atacar o projétil congelado para rebatê-lo na mesma velocidade e potência contra o atirador.", dx: -85, dy: -55 },
    { id: "j4-r1-4b", label: "Asfixia Concreta", tier: "support", cost: 20, requires: ["j4-r1-4"],
      description: "Modificador (+1 Marca). Comprime o ar nos pulmões do alvo adjacente: silencia-o e inflige dano de asfixia contínuo.", dx: 0, dy: -95 },

    // RAMO 2: A SUPRESSÃO DE DIREITOS (N)
    { id: "j4-r2-1", label: "A Privação Absoluta", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (10 PE + 3 Marcas). Inevitável. Alvo testa Vontade (DT 4) ou tem sua magia mais forte 'Desligada' por 1d3 rodadas.", dx: 30, dy: -260 },
    { id: "j4-r2-1a", label: "Privação de Características", tier: "support", cost: 20, requires: ["j4-r2-1"],
      description: "Modificador (+5 PE). Priva uma passiva (ex: regeneração, imunidade a fogo ou RD divina) do Chefe inimigo.", dx: -85, dy: -55 },
    { id: "j4-r2-1b", label: "O Retorno Traumatizante", tier: "support", cost: 20, requires: ["j4-r2-1"],
      description: "Passiva. Quando o tempo de privação expira e a magia é devolvida, alvo sofre 3d8 de Dano Psíquico instantaneamente.", dx: 0, dy: -95 },

    { id: "j4-r2-2", label: "Proibir Substitutos", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Bônus (5 PE + 1 Marca). Área (30m): proíbe clones, espelhos e transferência de dano. Original leva 100% de todo dano.", dx: 120, dy: -240 },
    { id: "j4-r2-2a", label: "Destruição do Falso", tier: "support", cost: 20, requires: ["j4-r2-2"],
      description: "Passiva. Simulacros, duplicatas de ilusão ou clones já ativos no mapa são reduzidos a pó no momento em que a lei entra em vigor.", dx: -85, dy: -55 },
    { id: "j4-r2-2b", label: "Punição por Fraude", tier: "support", cost: 20, requires: ["j4-r2-2"],
      description: "Modificador (+2 Marcas). Se o Chefe tentar burlar a lei e usar substituição, sofre 2d10 de Dano de Fogo Sagrado.", dx: 0, dy: -95 },

    { id: "j4-r2-3", label: "Quarentena de Interferência", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (8 PE). Área (15x15m): isola o Chefe, que não pode receber curas, buffs ou auxílio externo. Duelo 1v1 puro.", dx: 200, dy: -180 },
    { id: "j4-r2-3a", label: "Silenciamento de Rádio Cósmico", tier: "support", cost: 20, requires: ["j4-r2-3"],
      description: "Modificador (+4 PE). Corta chamadas de rito: preces ou invocações do Chefe a Deuses Exteriores falham e não chegam.", dx: -85, dy: -55 },
    { id: "j4-r2-3b", label: "Quebra de Cordão Umbilical", tier: "support", cost: 20, requires: ["j4-r2-3"],
      description: "Passiva. Rompe elo com invocações do lado de fora: summons ativos do inimigo adquirem a condição Confuso.", dx: 0, dy: -95 },

    { id: "j4-r2-4", label: "O Fim da Fraude Titereira", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Reação Especial (5 PE + 1 Marca). Gatilho: Troca tridimensional do oponente com marionete. Teleporte falha e trava o alvo no lugar.", dx: 250, dy: -100 },
    { id: "j4-r2-4a", label: "Condenação da Cópia", tier: "support", cost: 20, requires: ["j4-r2-4"],
      description: "Passiva. A marionete ou servo morto-vivo com quem ele tentava trocar de posição é instantaneamente destruído e vira pó.", dx: -85, dy: -55 },
    { id: "j4-r2-4b", label: "A Corrente do Titereiro", tier: "support", cost: 20, requires: ["j4-r2-4"],
      description: "Modificador (+3 PE). A quebra do feitiço puxa o Chefe 5 metros na sua direção, aplicando-lhe a condição Caído.", dx: 0, dy: -95 },

    // RAMO 3: A FORCA E O EXÍLIO (NE)
    { id: "j4-r3-1", label: "Veredito de Execução à Distância", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (6 PE + Marcas). Invocação de pilar de Lei: causa 4d10 Dano de Esmagamento (+1d10 por Marca de Culpa consumida).", dx: 260, dy: 0 },
    { id: "j4-r3-1a", label: "O Esmagamento do Solo", tier: "support", cost: 20, requires: ["j4-r3-1"],
      description: "Modificador. O golpe enterra o inimigo: adquire Caído e Imobilizado, precisando gastar Ação Principal para levantar.", dx: -85, dy: -55 },
    { id: "j4-r3-1b", label: "O Juiz Impiedoso", tier: "support", cost: 20, requires: ["j4-r3-1"],
      description: "Modificador (+5 PE). Se o alvo sobreviver, sofre Hemorragia Mítica, perdendo 2d6 PV irredutíveis por 2 rodadas.", dx: 0, dy: -95 },

    { id: "j4-r3-2", label: "Veredito de Exílio", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (10 PE + 4 Marcas). Bane o réu fisicamente para o Vazio por 1d4 rodadas (removido temporariamente do mapa).", dx: 240, dy: 100 },
    { id: "j4-r3-2a", label: "Traumas do Abismo", tier: "support", cost: 20, requires: ["j4-r3-2"],
      description: "Modificador. O vazio corrompe a psique: ao retornar, alvo testa Sanidade ou ganha Confuso e perde 1 Nível de Sanidade.", dx: -85, dy: -55 },
    { id: "j4-r3-2b", label: "A Prisão Sem Chave", tier: "support", cost: 20, requires: ["j4-r3-2"],
      description: "Modificador (+2 Marcas). O exílio atinge escala mítica, durando 1 minuto inteiro (10 rodadas), permitindo fuga do grupo.", dx: 0, dy: -95 },

    { id: "j4-r3-3", label: "Veredito de Confinamento", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Principal (6 PE + 2 Marcas). Tranca alvo na cela de gelo espacial (2 rd). Corta som, ar e magias do alvo para fora.", dx: 200, dy: 180 },
    { id: "j4-r3-3a", label: "Silêncio do Prisioneiro", tier: "support", cost: 20, requires: ["j4-r3-3"],
      description: "Modificador (+4 PE). Magias lançadas pelo oponente de dentro para fora ricocheteiam na barreira e o atingem.", dx: -85, dy: -55 },
    { id: "j4-r3-3b", label: "Quebrar a Ampulheta", tier: "support", cost: 20, requires: ["j4-r3-3"],
      description: "Reação Especial. Fecha o punho esquerdo: cela esmaga o alvo causando 3d8 Dano de Força/Cortante antes de libertá-lo.", dx: 0, dy: -95 },

    { id: "j4-r3-4", label: "A Paleta da Privação", tier: "base", cost: 30, requires: ["j_core_4"],
      description: "Ação Livre (2 PE). Enxerga magias do Chefe como fios coloridos; seu próximo ataque de Privação ganha +3 Dados e ignora DT.", dx: 150, dy: 240 },
    { id: "j4-r3-4a", label: "Expor o Fio Cortado", tier: "support", cost: 20, requires: ["j4-r3-4"],
      description: "Modificador. Cegar um fio místico danifica a coesão do alvo: aliados causam +1d6 Dano Bônus nas suas rolagens nesse turno.", dx: -85, dy: -55 },
    { id: "j4-r3-4b", label: "Antecipação da Trama", tier: "support", cost: 20, requires: ["j4-r3-4"],
      description: "Passiva (+4 PE). Como lê as cores dos feitiços antes de sua conjuração, fica imune ao primeiro ataque místico do combate.", dx: 0, dy: -95 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-cacadordocaos",
  seqNum: 3,
  label: "O Caçador do Caos",
  focus: "Lâmina do Tribunal Supremo, Ditador de Regras Máximas e Metropolitano do Caos",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "j_core_3", label: "Caçador do Caos", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: Normalização Cósmica. Em 50m, poderes de Teleporte, Roubo de Destino e Distorção de Sorte falham automaticamente. Fardo: Cão de Guarda Insone: Desordem mística causa agonia física. Incapaz de dormir/curar até trucidar anomalias próximas.", dx: 0, dy: 0 },

    // RAMO 1: A LÂMINA DO TRIBUNAL SUPREMO (NW)
    { id: "j3-r1-1", label: "A Espada do Julgamento", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (8 PE + 2 Marcas). Acerto Garantido; causa 3d10 Dano de Força Divina. Causa +1d10 para cada buff ou mutação ativa no alvo.", dx: -240, dy: -60 },
    { id: "j3-r1-1a", label: "Julgamento Fraturado", tier: "support", cost: 20, requires: ["j3-r1-1"],
      description: "Modificador (+4 PE). A ferida recusa cura divina. O Chefe alvejado não pode receber regeneração de fontes de Sangue ou Abismo (3 rd).", dx: -85, dy: -55 },
    { id: "j3-r1-1b", label: "O Reflexo do Réu", tier: "support", cost: 20, requires: ["j3-r1-1"],
      description: "Modificador (+1 Marca). A Espada desfaz a defesa do réu: remove instantaneamente 1 feitiço de proteção ou mutação do alvo.", dx: 0, dy: -95 },

    { id: "j3-r1-2", label: "O Salto da Ordem", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Bônus (5 PE). Teleporta-se imediatamente a até 30m na direção de um inimigo. Atravessa paredes, chamas e selos espaciais.", dx: -220, dy: -160 },
    { id: "j3-r1-2a", label: "Descida dos Céus", tier: "support", cost: 20, requires: ["j3-r1-2"],
      description: "Modificador. Aparecer sobre a cabeça do alvo impõe disputa de Força (DT 4). Falha derruba inimigo (Caído) e dá vantagem no ataque.", dx: -85, dy: -55 },
    { id: "j3-r1-2b", label: "Rastreio pelo Caos", tier: "support", cost: 20, requires: ["j3-r1-2"],
      description: "Modificador. Se a presa usar invisibilidade, ilusões ou feitiço de fuga, o Salto ignora o teto de 30m e teleporta até o alvo.", dx: 0, dy: -95 },

    { id: "j3-r1-3", label: "Cortar a Transfiguração", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Reação/Principal (6 PE). Deleta e desfaz instantaneamente efeitos de Maldições, Polimorfia ou Controle Mental em aliados.", dx: -150, dy: -240 },
    { id: "j3-r1-3a", label: "A Cirurgia Punitiva", tier: "support", cost: 20, requires: ["j3-r1-3"],
      description: "Modificador (+2 Marcas). O rebate conceitual chicoteia o conjurador: o bruxo que aplicou a maldição leva 3d8 Dano Sagrado.", dx: -85, dy: -55 },
    { id: "j3-r1-3b", label: "Cortar a Ilusão", tier: "support", cost: 20, requires: ["j3-r1-3"],
      description: "Modificador. Giro da espada desintegra instantaneamente muralhas de gelo mágico, espelhos e enclaves oníricos oponentes.", dx: 0, dy: -95 },

    { id: "j3-r1-4", label: "Balanceamento de Arena", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (8 PE). Cria Muralha Mística de Ordem (50m). Cruzar barreira consome o movimento do oponente e causa 2d6 Dano Psíquico.", dx: -60, dy: -260 },
    { id: "j3-r1-4a", label: "Ordem Sufocante", tier: "support", cost: 20, requires: ["j3-r1-4"],
      description: "Passiva. A gravidade da lei suprime magia de área do inimigo: feitiços apocalípticos do Chefe têm seu alcance reduzido em 50%.", dx: -85, dy: -55 },
    { id: "j3-r1-4b", label: "O Deslize Inevitável", tier: "support", cost: 20, requires: ["j3-r1-4"],
      description: "Modificador (+3 PE). Após 2 rodadas, a muralha implode em vácuo, arremessando pelo ar todas as entidades grudadas a ela.", dx: 0, dy: -95 },

    // RAMO 2: O DITADOR DE REGRAS MÁXIMAS (N)
    { id: "j3-r2-1", label: "Proibir a Ocultação", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Bônus (6 PE). Área (50m): anula invisibilidade e portais dimensionais. Força inimigos ocultos a surgirem Atordoados (1 rd).", dx: 30, dy: -260 },
    { id: "j3-r2-1a", label: "Bloqueio de Fuga", tier: "support", cost: 20, requires: ["j3-r2-1"],
      description: "Passiva. Tentativas inimigas de usar invisibilidade ou magias de ocultação (Nível Anjo-) sofrem Falha Automática instantânea.", dx: -85, dy: -55 },
    { id: "j3-r2-1b", label: "A Marca do Mentiroso", tier: "support", cost: 20, requires: ["j3-r2-1"],
      description: "Modificador (+1 Marca). Os inimigos arrancados de suas tocas umbrais recebem estigma que crava 1 Marca de Culpa em suas testas.", dx: 0, dy: -95 },

    { id: "j3-r2-2", label: "Proibir Fantoches", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (8 PE + 1 Marca). Área (100m): corta fios de marionetes e suspende mortos-vivos, deixando-os estáticos no chão.", dx: 120, dy: -240 },
    { id: "j3-r2-2a", label: "Sobrecarga Neural do Mestre", tier: "support", cost: 20, requires: ["j3-r2-2"],
      description: "Modificador. A quebra súbita causa feedback psíquico severo: conjurador inimigo leva 3d8 Dano Psíquico para CADA fantoche desativado.", dx: -85, dy: -55 },
    { id: "j3-r2-2b", label: "Imunidade a Possessão", tier: "support", cost: 20, requires: ["j3-r2-2"],
      description: "Passiva. A barreira da Ordem blinda a party: invasões astrais ou possessões inimigas contra aliados falham e são dissipadas.", dx: 0, dy: -95 },

    { id: "j3-r2-3", label: "A Privação Múltipla", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (10 PE + 3 Marcas). Priva e remove até 3 magias ou passivas da ficha do Chefe (3 rd), bloqueando seu uso.", dx: 200, dy: -180 },
    { id: "j3-r2-3a", label: "Silenciamento Rúnico", tier: "support", cost: 20, requires: ["j3-r2-3"],
      description: "Modificador (+4 PE). Se o inimigo tentar forçar a conjuração de magias privadas, sofre 2d10 Dano Sagrado Irredutível.", dx: -85, dy: -55 },
    { id: "j3-r2-3b", label: "Privação de Status Pessoal", tier: "support", cost: 20, requires: ["j3-r2-3"],
      description: "Modificador. Os buffs varridos da ficha inimiga regeneram seus PE de acordo com o custo original do feitiço suspenso.", dx: 0, dy: -95 },

    { id: "j3-r2-4", label: "Supressão de Desordem", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Reação/Passiva (5 PE). Área (30m): desfaz lodo de veneno, mundos de espelhos ou meteoros. Sente invisíveis passivamente.", dx: 250, dy: -100 },
    { id: "j3-r2-4a", label: "Mira Travada", tier: "support", cost: 20, requires: ["j3-r2-4"],
      description: "Modificador (+1 Marca). Disparos aliados contra o alvo marcado ganham Vantagem (+3 Dados) e ignoram camuflagens.", dx: -85, dy: -55 },
    { id: "j3-r2-4b", label: "A Paz do Carrasco", tier: "support", cost: 20, requires: ["j3-r2-4"],
      description: "Passiva. Tentar reiniciar o cataclismo na área limpa sofre Falha Automática, bloqueando a magia inimiga no respectivo turno.", dx: 0, dy: -95 },

    // RAMO 3: O METROPOLITANO DO CAOS (NE)
    { id: "j3-r3-1", label: "O Furacão do Exílio", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Completa (12 PE + 4 Marcas). Turbilhão atinge Chefe: causa 5d10 Dano Cortante e exila-o da realidade por 2 rodadas.", dx: 260, dy: 0 },
    { id: "j3-r3-1a", label: "Exílio Desorientador", tier: "support", cost: 20, requires: ["j3-r3-1"],
      description: "Modificador. Ao retornar da tempestade de exílio, alvo surge Tonto/Ensurdecido, sofrendo Desvantagem em Defesas (1 rd).", dx: -85, dy: -55 },
    { id: "j3-r3-1b", label: "O Olho da Tempestade Fixo", tier: "support", cost: 20, requires: ["j3-r3-1"],
      description: "Modificador. O furacão fica fixo no chão (15m): inimigos que passarem sofrem Dano de Força Contínuo e Lentidão.", dx: 0, dy: -95 },

    { id: "j3-r3-2", label: "Jurisdição de Portal", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação de Movimento (8 PE). Teleporte instantâneo para qualquer local mapeado na cidade ou masmorra, ignorando distâncias.", dx: 240, dy: 100 },
    { id: "j3-r3-2a", label: "Arrasto Policial", tier: "support", cost: 20, requires: ["j3-r3-2"],
      description: "Modificador (+2 Marcas). Agarra inimigo e teleporta ambos diretamente para a zona de execução preparada por aliados.", dx: -85, dy: -55 },
    { id: "j3-r3-2b", label: "Resposta Divina", tier: "support", cost: 20, requires: ["j3-r3-2"],
      description: "Modificador (+4 PE). Se aliado orar por você, teleporta-se até ele. A entrada triunfal garante Iniciativa à party.", dx: 0, dy: -95 },

    { id: "j3-r3-3", label: "O Imperativo Abstrato", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (10 PE + 2 Marcas). Altera metafísica (ex: 'Os Mortos Repousarão'): dissolve mortos-vivos (100m) e acalma o cenário.", dx: 200, dy: 180 },
    { id: "j3-r3-3a", label: "Imperativo Reverso", tier: "support", cost: 20, requires: ["j3-r3-3"],
      description: "Modificador (+5 PE). Cancela a anarquia: magias de Louco, Erro e Demônia ficam inoperantes e perdem eficácia de defesa.", dx: -85, dy: -55 },
    { id: "j3-r3-3b", label: "Sentença Fixada", tier: "support", cost: 20, requires: ["j3-r3-3"],
      description: "Modificador. Se gasta Ação Completa, o decreto torna-se regra permanente da masmorra até o Chefe ser derrotado.", dx: 0, dy: -95 },

    { id: "j3-r3-4", label: "Veredito Metropolitano", tier: "base", cost: 30, requires: ["j_core_3"],
      description: "Ação Principal (10 PE + Marcas). Aplica a Execução ou Prisão em área: atinge até 5 alvos (20m) usando as marcas do Chefe.", dx: 150, dy: 240 },
    { id: "j3-r3-4a", label: "A Sentença Punitiva em Cadeia", tier: "support", cost: 20, requires: ["j3-r3-4"],
      description: "Modificador (+6 PE). Se o ataque em área matar os lacaios, o dano restante transborda contra o Chefe como Dano Perfurante.", dx: -85, dy: -55 },
    { id: "j3-r3-4b", label: "Prisão Esmagadora Severa", tier: "support", cost: 20, requires: ["j3-r3-4"],
      description: "Modificador (+2 Marcas). Inimigos presos tomam 2d10 Dano Contínuo por turno e perdem imunidades a acertos críticos.", dx: 0, dy: -95 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-balanceador",
  seqNum: 2,
  label: "O Balanceador",
  focus: "Geometria da Guerra, Constituição da Realidade e O Pilar de Latão",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "j_core_2", label: "Balanceador", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: A Balança. Uma vez por combate, iguala PV e buffs de um oponente divino aos seus próprios níveis. Fardo: Morte do Sujeito: Perda de empatia e moralidade. Julga tudo por planilhas de utilidade matemática e peso cósmico.", dx: 0, dy: 0 },

    // RAMO 1: A GEOMETRIA DA GUERRA (NW)
    { id: "j2-r1-1", label: "Dividir o Campo de Batalha", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Completa (10 PE + 4 Marcas). Separa o mapa (100m) em zonas de duelo 1v1 separadas por paredes impenetráveis.", dx: -240, dy: -60 },
    { id: "j2-r1-1a", label: "Isolamento do Curandeiro", tier: "support", cost: 20, requires: ["j2-r1-1"],
      description: "Modificador (+5 PE). Tranca o suporte ou clérigo inimigo numa zona isolada, impedindo-o de enviar curas ao Chefe.", dx: -85, dy: -55 },
    { id: "j2-r1-1b", label: "O Coliseu Injusto", tier: "support", cost: 20, requires: ["j2-r1-1"],
      description: "Modificador (+2 Marcas). Se o inimigo tentar fugir para as bordas da cela de duelo, sofre 3d10 Dano de Luz Punitiva/turno.", dx: 0, dy: -95 },

    { id: "j2-r1-2", label: "Exclusão do Excesso", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Reação Especial (12 PE). Gatilho: Inimigo usa item Grau 0 ou monstro Anjo. Bane-o para o Vazio por 1d12 rodadas.", dx: -220, dy: -160 },
    { id: "j2-r1-2a", label: "Apreensão Definitiva", tier: "support", cost: 20, requires: ["j2-r1-2"],
      description: "Modificador (+3 Marcas). Se o alvo excluído for artefato ou invocação, confisca o item para seu inventário no fim da luta.", dx: -85, dy: -55 },
    { id: "j2-r1-2b", label: "A Queda do Gigante", tier: "support", cost: 20, requires: ["j2-r1-2"],
      description: "Modificador (+6 PE). Quando a exclusão expira, alvo volta Lento e Enfraquecido (-3 Dados em testes físicos) por 2 rodadas.", dx: 0, dy: -95 },

    { id: "j2-r1-3", label: "Sanção de Atributo Específico", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Principal (8 PE). Elege um atributo do Chefe (ex: Força). Se for maior que o seu, o atributo dele cai para igualar o seu (10 rd).", dx: -150, dy: -240 },
    { id: "j2-r1-3a", label: "Nivelamento por Baixo", tier: "support", cost: 20, requires: ["j2-r1-3"],
      description: "Modificador (+4 PE). Seleciona o atributo do lacaio mais fraco e força todos os capangas de elite a caírem ao mesmo patamar.", dx: -85, dy: -55 },
    { id: "j2-r1-3b", label: "Roubo da Balança", tier: "support", cost: 20, requires: ["j2-r1-3"],
      description: "Modificador. Em vez de nivelar, extrai: divide a diferença entre você e o oponente (ex: ambos ficam com valor médio).", dx: 0, dy: -95 },

    { id: "j2-r1-4", label: "Percepção de Anomalias", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Passiva. Anula automaticamente furtividade, clones e passivas tridimensionais em 150m; inimigos ocultos brilham.", dx: -60, dy: -260 },
    { id: "j2-r1-4a", label: "Raio-X Kármico", tier: "support", cost: 20, requires: ["j2-r1-4"],
      description: "Modificador. Permite visualizar a ficha do Chefe: Mestre revela a DT exata dos testes e os PVs atuais da criatura.", dx: -85, dy: -55 },
    { id: "j2-r1-4b", label: "O Gatilho da Ordem", tier: "support", cost: 20, requires: ["j2-r1-4"],
      description: "Reação (+1 Marca). Ao quebrar a invisibilidade inimiga, força teste de Vontade (DT 4). Falha impõe Cego (1 rd).", dx: 0, dy: -95 },

    // RAMO 2: A CONSTITUIÇÃO DA REALIDADE (N)
    { id: "j2-r2-1", label: "O Decreto Múltiplo", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Completa (12 PE + 2 Marcas). Área (50m): dita TRÊS Leis simultâneas. Violar leis causa 3d8 Dano Verdadeiro e 1 Marca.", dx: 30, dy: -260 },
    { id: "j2-r2-1a", label: "Lei do Silêncio", tier: "support", cost: 20, requires: ["j2-r2-1"],
      description: "Modificador (+4 PE). Uma das três leis proíbe ruído: magias verbais inimigas têm 50% de chance de falha automática.", dx: -85, dy: -55 },
    { id: "j2-r2-1b", label: "Retroatividade Legal", tier: "support", cost: 20, requires: ["j2-r2-1"],
      description: "Modificador. Se o inimigo já estiver violando a lei quando declarada (ex: voando), toma o dano e cai (Caído) na hora.", dx: 0, dy: -95 },

    { id: "j2-r2-2", label: "O Olho por Olho", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Reação (8 PE + 3 Marcas). Gatilho: Aliado sofre dano. Espelha o ataque: o Chefe leva 100% de volta como Dano de Luz Punitiva.", dx: 120, dy: -240 },
    { id: "j2-r2-2a", label: "Equivalência Curativa", tier: "support", cost: 20, requires: ["j2-r2-2"],
      description: "Modificador (+5 PE). Quando o curandeiro inimigo curar o Chefe, duplica o valor e cura um aliado seu na mesma proporção.", dx: -85, dy: -55 },
    { id: "j2-r2-2b", label: "Multa com Juros", tier: "support", cost: 20, requires: ["j2-r2-2"],
      description: "Modificador (+2 Marcas). O dano refletido no inimigo recebe taxa de infração, somando +2d10 Dano de Luz extra.", dx: 0, dy: -95 },

    { id: "j2-r2-3", label: "A Punição da Desordem", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Principal (8 PE). Desfaz e deleta poças de ácido, labirintos ilusórios ou clones de sombra inimigos (20m radius).", dx: 200, dy: -180 },
    { id: "j2-r2-3a", label: "Purificação Violenta", tier: "support", cost: 20, requires: ["j2-r2-3"],
      description: "Modificador (+4 PE). A desordem expurgada explode: inimigos que usavam as auras levam 3d8 Dano e ficam Cegos (1 rd).", dx: -85, dy: -55 },
    { id: "j2-r2-3b", label: "O Álibi da Ordem", tier: "support", cost: 20, requires: ["j2-r2-3"],
      description: "Modificador. Expurgo limpa a party: aliados na área perdem todos os status negativos (sangramento, veneno, paralisia).", dx: 0, dy: -95 },

    { id: "j2-r2-4", label: "Édito de Fomento", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Principal (8 PE + 1 Marca). Dita incentivo (ex: 'Ataques Perfurantes dão Vantagem'). Aliados ganham +1d8 Dano Radiante.", dx: 250, dy: -100 },
    { id: "j2-r2-4a", label: "Condicionalidade Cínica", tier: "support", cost: 20, requires: ["j2-r2-4"],
      description: "Modificador (+4 PE). Se inimigo tentar se beneficiar da lei positiva, ela vira proibição: magia falha e toma 2d10 Dano.", dx: -85, dy: -55 },
    { id: "j2-r2-4b", label: "Fomento Vital", tier: "support", cost: 20, requires: ["j2-r2-4"],
      description: "Modificador (+2 Marcas). Obedecer incentivos cura: aliados que executarem a ação recuperam 1d10 PV e 1 PE por acerto.", dx: 0, dy: -95 },

    // RAMO 3: O PILAR DE LATÃO (NE)
    { id: "j2-r3-1", label: "A Manifestação do Pilar Vivo", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Completa (15 PE). Transforma-se em Pilar de Latão (3 rd). Imune a mente/ilusão. Vereditos custam zero marcas.", dx: 260, dy: 0 },
    { id: "j2-r3-1a", label: "O Esmagamento da Lei", tier: "support", cost: 20, requires: ["j2-r3-1"],
      description: "Modificador (+6 PE). Tomba o obelisco em linha de 15m: causa 6d10 Dano de Esmagamento e deixa alvos Imobilizados.", dx: -85, dy: -55 },
    { id: "j2-r3-1b", label: "Aura de Absorção de Pecados", tier: "support", cost: 20, requires: ["j2-r3-1"],
      description: "Passiva. O pilar drena os crimes da sala: gera passivamente 2 Marcas de Culpa a cada início de rodada.", dx: 0, dy: -95 },

    { id: "j2-r3-2", label: "A Inscrição no Corpo", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Bônus (5 PE + 2 Marcas). Grava lei na pele: se inimigo quebrar a lei batendo em você, runa absorve 100% dano e explode no atacante.", dx: 240, dy: 100 },
    { id: "j2-r3-2a", label: "A Constituição Viva", tier: "support", cost: 20, requires: ["j2-r3-2"],
      description: "Modificador (+4 PE). Permite gravar até TRÊS leis diferentes no corpo de uma só vez, criando blindagem reativa contra tudo.", dx: -85, dy: -55 },
    { id: "j2-r3-2b", label: "Proteção ao Júri", tier: "support", cost: 20, requires: ["j2-r3-2"],
      description: "Modificador. Transfere a gravação rúnica para a pele de um aliado, resguardando curandeiros ou atiradores do grupo.", dx: 0, dy: -95 },

    { id: "j2-r3-3", label: "O Peso do Codex", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Bônus (6 PE). Obriga inimigo a ler runas: testa Inteligência (DT 4). Falha desfaz buffs (Dispel) e aplica Atordoado (1 rd).", dx: 200, dy: 180 },
    { id: "j2-r3-3a", label: "Cegueira Ortodoxa", tier: "support", cost: 20, requires: ["j2-r3-3"],
      description: "Modificador (+3 PE). A pureza das runas cega o leitor: falhar no teste de inteligência causa cegueira permanente.", dx: -85, dy: -55 },
    { id: "j2-r3-3b", label: "Doutrinação Forçada", tier: "support", cost: 20, requires: ["j2-r3-3"],
      description: "Modificador (+5 PE). Reescreve a mente da fera: inimigo é forçado a usar a ação principal para atacar o próprio exército.", dx: 0, dy: -95 },

    { id: "j2-r3-4", label: "Aritmética Kármica", tier: "base", cost: 30, requires: ["j_core_2"],
      description: "Ação Principal (10 PE + 2 Marcas). Atrela atributo mais alto do Chefe ao seu mais baixo; ambos ficam com a média dos dois.", dx: 150, dy: 240 },
    { id: "j2-r3-4a", label: "Dreno Desproporcional", tier: "support", cost: 20, requires: ["j2-r3-4"],
      description: "Modificador (+4 PE). Multa a ficha inimiga: alvo adquire a condição Enfraquecido (-3 Dados em testes do atributo usurpado).", dx: -85, dy: -55 },
    { id: "j2-r3-4b", label: "Equalização de Dor", tier: "support", cost: 20, requires: ["j2-r3-4"],
      description: "Modificador (consome 5 Marcas). Se a party tiver <20% HP e Boss cheio, iguala a porcentagem de vida de ambos instantaneamente.", dx: 0, dy: -95 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-maodaordem",
  seqNum: 1,
  label: "A Mão da Ordem",
  focus: "Procurador Cósmico, Conexão com o Sefirot e Anulação das Anomalias",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "j_core_1", label: "Mão da Ordem", tier: "core", cost: 0, requires: [],
      description: "Poder Inato: Bonus: Execução Absoluta. O universo inteiro se volta contra infratores recorrentes, matando até Anjos instantaneamente. Fardo: Avatar do Estado: Existência atrelada à ordem da nação. Se o império cai ou sofre anarquia, você colapsa com ele.", dx: 0, dy: 0 },

    // RAMO 1: O PROCURADOR CÓSMICO (NW)
    { id: "j1-r1-1", label: "A Constituição Metropolitana", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Completa (15 PE + 5 Marcas). Lei em escala nacional (24h). Violar lei atrai raios de 10d10 e bloqueia a ação do criminoso.", dx: -240, dy: -60 },
    { id: "j1-r1-1a", label: "O Veto da Minoria", tier: "support", cost: 35, requires: ["j1-r1-1"],
      description: "Modificador (+5 PE). Cláusula de Isenção: as leis restritivas nacionais aplicadas não afetam os membros da sua Party.", dx: -85, dy: -55 },
    { id: "j1-r1-1b", label: "Revogação de Realidade", tier: "support", cost: 35, requires: ["j1-r1-1"],
      description: "Modificador. Remove uma lei física (ex: gravidade cai a 10%) em 100m por 1h, fazendo inimigos flutuarem indefesos.", dx: 0, dy: -95 },

    { id: "j1-r1-2", label: "Emenda Constitucional", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Principal (10 PE + 2 Marcas). Fita regra absoluta do cenário ou de Deus inimigo e a modifica ou remove (3 rd).", dx: -220, dy: -160 },
    { id: "j1-r1-2a", label: "Revogação de Imunidade", tier: "support", cost: 35, requires: ["j1-r1-2"],
      description: "Modificador (+4 PE). Remove imunidade inata (ex: corte, fogo) de Chefe divino por 2 rodadas, expondo suas defesas.", dx: -85, dy: -55 },
    { id: "j1-r1-2b", label: "Cláusula de Punição", tier: "support", cost: 35, requires: ["j1-r1-2"],
      description: "Modificador (+1 Marca). Quando a emenda expira e a lei inimiga tenta voltar, Chefe leva 3d10 Dano de Força do Universo.", dx: 0, dy: -95 },

    { id: "j1-r1-3", label: "O Ponto Independente", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Principal (10 PE + 2 Marcas). Recorta área (10x10m) imune a magias apocalípticas ou meteoros externos.", dx: -150, dy: -240 },
    { id: "j1-r1-3a", label: "Quarentena de Dano", tier: "support", cost: 35, requires: ["j1-r1-3"],
      description: "Modificador (+4 PE). Aplica a zona no Chefe: magias que ele lançar não rompem a barreira e explodem na própria face dele.", dx: -85, dy: -55 },
    { id: "j1-r1-3b", label: "Fixar o Alicerce", tier: "support", cost: 35, requires: ["j1-r1-3"],
      description: "Modificador (+1 Marca). Extermina retroativamente qualquer terreno letal, veneno ou praga contida na área purificada.", dx: 0, dy: -95 },

    { id: "j1-r1-4", label: "O Cálculo da Ordem", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Reação Especial (5 PE). Início do combate: revela buffs e padrões do Chefe. Permite declarar 1 Édito gratuito no turno 1.", dx: -60, dy: -260 },
    { id: "j1-r1-4a", label: "Expor a Falha Lógica", tier: "support", cost: 35, requires: ["j1-r1-4"],
      description: "Modificador (+3 PE). Seu grupo ganha Vantagem Crítica (18-20 no D20) e Dano Radiante extra ao alvejar o inimigo calculado.", dx: -85, dy: -55 },
    { id: "j1-r1-4b", label: "Supressão Preventiva", tier: "support", cost: 35, requires: ["j1-r1-4"],
      description: "Modificador. Gravidade puxa inimigos verticalizados (telhados/voando) para baixo, aplicando Lento e removendo vantagem.", dx: 0, dy: -95 },

    // RAMO 2: A CONEXÃO COM O SEFIROT (N)
    { id: "j1-r2-1", label: "Petição ao Sefirot", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Livre (20 PE + 10 Marcas + 1 Sanidade). Vira Rei dos Anjos (1 rd). Seus ataques causam 20d10 Dano Dimensional.", dx: 30, dy: -260 },
    { id: "j1-r2-1a", label: "O Peso da Coroa Antiga", tier: "support", cost: 35, requires: ["j1-r2-1"],
      description: "Modificador (+5 PE). Inimigos que te olharem testam Vontade (DT 5) ou são reduzidos a bestas em estado catatônico.", dx: -85, dy: -55 },
    { id: "j1-r2-1b", label: "Congelar a Desordem", tier: "support", cost: 35, requires: ["j1-r2-1"],
      description: "Modificador. Direciona os 3 segundos para defesa: anula e deleta de forma absoluta qualquer ataque do Chefe divino.", dx: 0, dy: -95 },

    { id: "j1-r2-2", label: "O Procurador da Nação", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Passiva. Prioridade de Servidor: seus vereditos e éditos não podem ser dissipados ou sofrer contra-magia de deuses (Anjo-).", dx: 120, dy: -240 },
    { id: "j1-r2-2a", label: "O Mandato de Prisão", tier: "support", cost: 35, requires: ["j1-r2-2"],
      description: "Modificador (+6 PE). Aliados ganham Vantagem Absoluta (+3 Dados) em testes para agarrar ou atordoar o alvo com mandato.", dx: -85, dy: -55 },
    { id: "j1-r2-2b", label: "Dreno Desordenado", tier: "support", cost: 35, requires: ["j1-r2-2"],
      description: "Passiva. Quem tentar dissipar ou quebrar sua lei sofre multa mágica, perdendo 1d4 PE instantaneamente.", dx: 0, dy: -95 },

    { id: "j1-r2-3", label: "Operação Simbólica", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Principal (8 PE). Elege um símbolo do Chefe (ex: trono/espada). Atacar o símbolo causa Dano Mítico integral na carne do original.", dx: 200, dy: -180 },
    { id: "j1-r2-3a", label: "Balança Simbólica", tier: "support", cost: 35, requires: ["j1-r2-3"],
      description: "Modificador (+3 Marcas). Conecta as vidas: força o Chefe a engolir todo o dano que causou em você na rodada anterior.", dx: -85, dy: -55 },
    { id: "j1-r2-3b", label: "O Falso Rei", tier: "support", cost: 35, requires: ["j1-r2-3"],
      description: "Modificador. Direciona o foco inimigo: curas e suportes adversários curam e bufam a espada inanimada em vez do Chefe.", dx: 0, dy: -95 },

    { id: "j1-r2-4", label: "O Último Mandato", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Reação de Morte. Sacrifício Supremo: ao morrer, canibaliza Sefirot, explode continente e bane Chefe divino de forma permanente.", dx: 250, dy: -100 },
    { id: "j1-r2-4a", label: "Testamento de Sangue", tier: "support", cost: 35, requires: ["j1-r2-4"],
      description: "Modificador. Grava 1 lei customizada inquebrável na física do mundo de campanha permanentemente em reverência póstuma.", dx: -85, dy: -55 },
    { id: "j1-r2-4b", label: "O Milagre da Retenção", tier: "support", cost: 35, requires: ["j1-r2-4"],
      description: "Modificador. Se aliados sacrificarem HP/PE, sua morte é evitada e convertida em Coma Divino (10 anos), com chance de cura.", dx: 0, dy: -95 },

    // RAMO 3: A ANULAÇÃO DAS ANOMALIAS (NE)
    { id: "j1-r3-1", label: "O Expurgo de Anomalias", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Principal (10 PE + 4 Marcas). Área (100m): zumbis, aberrações e clones caóticos evaporam, sofrendo 5d10 Dano Radiante.", dx: 260, dy: 0 },
    { id: "j1-r3-1a", label: "Silenciar o Herege", tier: "support", cost: 35, requires: ["j1-r3-1"],
      description: "Modificador (+5 PE). O conjurador que sustentava a anomalia adquire Silenciado, impedido de usar magias verbais (1 rd).", dx: -85, dy: -55 },
    { id: "j1-r3-1b", label: "Confisco de Energia Caótica", tier: "support", cost: 35, requires: ["j1-r3-1"],
      description: "Passiva. Para cada lacaio ou clone extinto pelo expurgo, seu grupo ganha +1 de Armadura Mística cumulativa.", dx: 0, dy: -95 },

    { id: "j1-r3-2", label: "Prisão do Caos Subjacente", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Reação Especial (8 PE + 3 Marcas). Desliga e torna inerte qualquer artefato divino ou feitiço apocalíptico de área inimigo (1d3 rd).", dx: 240, dy: 100 },
    { id: "j1-r3-2a", label: "O Recuo Justo", tier: "support", cost: 35, requires: ["j1-r3-2"],
      description: "Modificador (+3 PE). A desativação gera impulso: aliados ganham 1 Ação de Movimento Gratuita para se reposicionar no mapa.", dx: -85, dy: -55 },
    { id: "j1-r3-2b", label: "Quebrar a Convicção", tier: "support", cost: 35, requires: ["j1-r3-2"],
      description: "Modificador. Ao ver seu maior trunfo calado, Chefe inimigo ganha Desvantagem Absoluta em suas próximas rolagens de ataque.", dx: 0, dy: -95 },

    { id: "j1-r3-3", label: "O Cabo de Guerra Cósmico", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Ação Livre (2 PE). Identifica se Boss usará Ordem ou Desordem na rodada. Ganha +2 Armadura Mística contra o tipo eleito.", dx: 200, dy: 180 },
    { id: "j1-r3-3a", label: "Antecipar a Formação", tier: "support", cost: 35, requires: ["j1-r3-3"],
      description: "Modificador. 1 aliado ganha direito de se mover antes da iniciativa do Chefe, evadindo de ataques em área anunciados.", dx: -85, dy: -55 },
    { id: "j1-r3-3b", label: "Puxar a Corda", tier: "support", cost: 35, requires: ["j1-r3-3"],
      description: "Modificador (+4 PE). Se o Mestre escolher Desordem, inimigos amargam -2 Dados em todas as magias caóticas da rodada.", dx: 0, dy: -95 },

    { id: "j1-r3-4", label: "Contenção de Efeitos Colaterais", tier: "base", cost: 50, requires: ["j_core_1"],
      description: "Reação Especial (5 PE + 1 Marca). Anula 100% de danos colaterais ou explosões secundárias de meteoro/terremoto na câmara.", dx: 150, dy: 240 },
    { id: "j1-r3-4a", label: "Redirecionar o Abalo", tier: "support", cost: 35, requires: ["j1-r3-4"],
      description: "Modificador (+2 Marcas). Concentra o abalo em feixe laser focado contra o braço direito ou general inimigo (dano integral).", dx: -85, dy: -55 },
    { id: "j1-r3-4b", label: "A Paz do Isolamento", tier: "support", cost: 35, requires: ["j1-r3-4"],
      description: "Modificador. Por 1 rodada, aliados na zona de contenção ganham Imunidade a arremessos ou empurrões de cenário.", dx: 0, dy: -95 }
  ]
};


export const JUSTICEIRO_PATH: Path = {
  id: "justiceiro",
  label: "Caminho do Justiceiro",
  god: "The Arbitrators",
  color: "#ffcc00",
  dimColor: "rgba(255, 204, 0, 0.2)",
  description: "A magia da Lei, da Ordem e da Autoridade como forças primordiais.",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],

  keystones: [
    { id: "kj-key1", label: "O TRIBUNAL PORTÁTIL", cost: 20,
      requires: ["j9-r1-2", "j9-r3-2"],
      description: "Luz vira Zona de Verdade (3 rd): cala magias de Engano; mentirosos ganham Marcas." },
    { id: "kj-key2", label: "A EXECUÇÃO SUMÁRIA", cost: 20,
      requires: ["j9-r2-2"],
      description: "Hit auto-acerto (Dano Máx) vs quem violou Édito. Derruba o alvo esmagado." },
    { id: "kj-key3", label: "O JUIZ E O CARRASCO", cost: 20,
      requires: ["j9-r1-1", "j9-r2-1"],
      description: "Culpado atacando usa Desvantagem Absoluta contra sua guarda. Erro causa 1d6 psíquico." },

    { id: "kj-key4", label: "MANDADO ABSOLUTO", cost: 20,
      requires: ["j8-r1-1", "j9-r1-2"],
      description: "Conjura Édito Imobilidade via Fio da Lei s/ alcance. Tentativa de fuga detona Marcas (1d6/cada)." },
    { id: "kj-key5", label: "EXECUÇÃO NO TRIBUNAL", cost: 20,
      requires: ["j8-r2-1", "j9-r2-2"],
      description: "Kill no Tribunal aplica Marcas em todos remanescentes e extende duração da área." },
    { id: "kj-key6", label: "O XERIFE NÃO SANGRA", cost: 20,
      requires: ["j8-r2-2", "j8-r1-2"],
      description: "1x/Sessão: Cenário intercepta golpe fatal p/ você. Ataque inimigo é cosmicamente anulado." },

    { id: "kj-key7", label: "INTERROGATÓRIO ABSOLUTO", cost: 20,
      requires: ["j7-r1-1", "j8-r1-1"],
      description: "Chicote da Dor s/ Fio da Lei: extração forçada de verdade e gera +2 Marcas de Culpa." },
    { id: "kj-key8", label: "EXECUÇÃO ELETRIZANTE", cost: 20,
      requires: ["j7-r2-1"],
      description: "Veredito de Execução dispara Perfuração Psíquica (Bônus). Dano físico e mental simultâneos." },
    { id: "kj-key9", label: "O JUIZ DREDD", cost: 20,
      requires: ["j7-r3-1", "j8-r2-1"],
      description: "Jurisdição fechada: destrói todas saídas físicas livres. Fuga impossível; massacre confinado." },

    // KEYSTONES SEQUÊNCIA 6: JUIZ
    { id: "kj-key10", label: "O ALCATRAZ INVISÍVEL", cost: 20, requires: ["j6-r1-1", "j6-r2-2"],
      description: "Tranca o Chefe no Confinamento e preenche-o com Líquido Viscoso: fica silenciado e sem teleportes por 2 rd." },
    { id: "kj-key11", label: "A SENTENÇA METEÓRICA", cost: 20, requires: ["j6-r2-3", "j9-r2-1"],
      description: "Soco da Morte Iminente com Veredito de Execução (3 Marcas): torna-se Crítico Inevitável com dano massivo." },
    { id: "kj-key12", label: "O TRIBUNAL DA SUPRESSÃO RACIAL", cost: 20, requires: ["j6-r1-4", "j8-r2-1", "j6-r1-2"],
      description: "Decreta Proibição Racial na área: inimigos proibidos que tentarem entrar sofrem Ordem de Exílio passivamente." },
    { id: "kj-key13", label: "O SILÊNCIO DO CULPADO", cost: 20, requires: ["j6-r3-1", "j9-r1-1"],
      description: "Reação (3 PE): silencia instantaneamente a conjuração do Ultimate inimigo e adiciona +2 Marcas nele." },

    // KEYSTONES SEQUÊNCIA 5: PALADINO DISCIPLINAR
    { id: "kj-key14", label: "O JUIZ, O JÚRI E O CARRASCO", cost: 40, requires: ["j2-r2-1", "j5-r1-1"],
      description: "Se o Chefe violar duas leis da Zona simultaneamente: dispara de graça um Veredito de Execução Crítico." },
    { id: "kj-key15", label: "A PUNIÇÃO DO HEREGE", cost: 40, requires: ["j5-r1-4", "j5-r1-2", "j5-r1-3"],
      description: "Quebra rito do Chefe no ato, convertendo a barreira em Grilhões e aplicando o dano da própria magia no conjurador." },
    { id: "kj-key16", label: "A SENTENÇA DO APODRECIMENTO ABSOLUTO", cost: 40, requires: ["j5-r3-1", "j9-r2-2"],
      description: "O Golpe de Execução infunde necrose: Chefe sofre 2d10 dano fixo a cada ação que tentar realizar." },
    { id: "kj-key17", label: "O SOBERANO DA ARENA", cost: 40, requires: ["j5-r2-1", "j5-r2-1a"],
      description: "Consome todas as marcas: inimigos subjugados ou caídos na aura atacam o próprio Chefe na rodada." },
    { id: "kj-key18", label: "O CONTRATO SANGRENTO", cost: 40, requires: ["j5-r2-3", "j9-r1-1"],
      description: "Identifica linhas: desvia e reverte dano sofrido de volta no Chefe, ignorando defesas deste." },
    { id: "kj-key19", label: "O JULGAMENTO IMPLACÁVEL", cost: 40, requires: ["j5-r2-4", "j5-r1-1"],
      description: "Seu Acerto Garantido ignora distância, paredes e substituições, golpeando a alma e tirando imunidades do Chefe." },

    // KEYSTONES SEQUÊNCIA 4: MAGO IMPERATIVO
    { id: "kj-key20", label: "O MUNDO MUNDANO", cost: 40, requires: ["j4-r1-1", "j4-r2-3", "j4-r2-2"],
      description: "Cria Zona Sem Magia (50m): inimigo perde buffs e magias caem em 90%. Aliados batem com armas ganhando bônus." },
    { id: "kj-key21", label: "A SENTENÇA DE PRIVAÇÃO FINAL", cost: 40, requires: ["j4-r2-1", "j4-r3-1"],
      description: "Usar Execução no vácuo da magia Privada trava o bloqueio do feitiço permanentemente na ficha do Chefe." },
    { id: "kj-key22", label: "O CONTRATO DO EXÍLIO", cost: 40, requires: ["j4-r3-2", "j4-r1-3", "j4-r2-3"],
      description: "Inimigo exilado escolhe: ou assina o contrato e volta com atributos pela metade, ou sofre 4d10 dano por turno retido." },
    { id: "kj-key23", label: "A GRAVIDADE DO CÁRCERE", cost: 40, requires: ["j4-r3-3", "j4-r1-4"],
      description: "Cela de confinamento sofre gravidade de oceano: causa asfixia, 30% HP de dano e impõe Lento permanente." },
    { id: "kj-key24", label: "A AQUARELA DA DESTRUIÇÃO", cost: 40, requires: ["j4-r3-4", "j4-r2-1"],
      description: "Aplica Privação de graça na magia mais forte e dispara Execução no vazio: causa 6d10+ Dano Crítico e anula o feitiço." },
    { id: "kj-key25", label: "O SENADO DE LATÃO INQUEBRÁVEL", cost: 40, requires: ["j2-r3-1", "j4-r1-1", "j4-r2-3"],
      description: "Esmaga divindades: magias de nível Anjo reduzem em 80%, invocações/fugas falham e armas aliadas ganham peso de montanha." },

    // KEYSTONES SEQUÊNCIA 3: CAÇADOR DO CAOS
    { id: "kj-key26", label: "O FIM DO ABSURDO", cost: 40, requires: ["j3-r1-1", "j3-r2-3", "j9-r2-2"],
      description: "Priva buffs e passivas do Chefe e desfere espada: causa dano crítico multiplicado pelo número de magias apagadas." },
    { id: "kj-key27", label: "O TRIBUNAL DA VERDADE INEVITÁVEL", cost: 40, requires: ["j3-r2-1", "j3-r2-2", "j3-r3-3"],
      description: "Anula invisibilidades, fantasmas e cópias no mapa inteiro: resta apenas o Chefe principal isolado e indefeso." },
    { id: "kj-key28", label: "O SALTO DO CARRASCO SOBRE O FURACÃO", cost: 40, requires: ["j3-r1-2", "j3-r3-1"],
      description: "Teleporta para dentro do olho do furacão e desfere 3 ataques corpo-a-corpo gratuitos contra o Chefe exilado." },
    { id: "kj-key29", label: "A ANISTIA CORTANTE", cost: 40, requires: ["j3-r1-3", "j3-r1-4"],
      description: "Giro de lâmina purifica todas as maldições da sua equipe; causa Dano de Retaliação no Chefe para cada efeito limpo." },
    { id: "kj-key30", label: "O COLAPSO DO TRIBUNAL DIVIDIDO", cost: 40, requires: ["j3-r1-4", "j3-r3-1", "j3-r3-4"],
      description: "Implode muralhas de divisão: a metade inimiga sofre furacão colossal que causa 8d10 Dano, mantendo seu lado seguro." },
    { id: "kj-key31", label: "A CAÇADA INESCAPÁVEL DO ALVORECER", cost: 40, requires: ["j3-r1-1", "j3-r2-4", "j3-r3-2"],
      description: "Se Chefe tentar fugir por teleporte, você surge no destino dele e aplica espada com Dano Duplicado no Safe Room." },

    // KEYSTONES SEQUÊNCIA 2: O BALANCEADOR
    { id: "kj-key32", label: "O DUELO DE DEUSES", cost: 40, requires: ["j2-r1-1", "j9-r2-2"],
      description: "Tranca Chefe e iguala seus status; desfere Veredito de Execução instantâneo com Acerto Crítico e 8d10+ Dano Mítico." },
    { id: "kj-key33", label: "O CÓDIGO DE HAMURABI", cost: 40, requires: ["j2-r2-2", "j2-r1-3"],
      description: "Se a party receber Wipe (90% HP perdido), Boss sofre punição e perde os mesmos 90% de seus PVs de forma irredutível." },
    { id: "kj-key34", label: "A PAZ DO DITADOR", cost: 40, requires: ["j2-r2-1", "j2-r3-1"],
      description: "Área de 100m proíbe violência e magia sob pena de 10d10 dano. Você (o Estado) fica imune, batendo livre nos inimigos." },
    { id: "kj-key35", label: "O COLAPSO DO PILAR", cost: 40, requires: ["j2-r3-1", "j6-r2-1"],
      description: "Destrói sua própria forma mítica e desaba pilar no Chefe: causa 15d10 Dano de Cerco e deita alvos permanentemente." },
    { id: "kj-key36", label: "A UTOPIA DO DITADOR", cost: 40, requires: ["j2-r2-4", "j2-r2-1"],
      description: "Área (100m): proíbe magia e movimento inimigo, enquanto concede regeneração e vantagem nos ataques aliados." },
    { id: "kj-key37", label: "A QUEDA DA TORRE DE BABEL", cost: 40, requires: ["j2-r1-1", "j7-r3-1"],
      description: "Zonas de duelo implodem para o centro: esmaga exército inimigo no meio, causando 12d10 Dano de Cerco Mítico em Área." },

    // KEYSTONES SEQUÊNCIA 1: MÃO DA ORDEM
    { id: "kj-key38", label: "A LEI MARCIAL METROPOLITANA", cost: 65, requires: ["j1-r1-1", "j8-r2-1"],
      description: "Abóboda de ouro tranca a cidade: bloqueia fugas e revela instantaneamente todos inimigos ocultos/furtivos." },
    { id: "kj-key39", label: "A SENTENÇA DE OMEBELLA", cost: 65, requires: ["j1-r2-1", "j6-r2-3"],
      description: "Seu Veredito mata e cancela retrospectivamente qualquer ressurreição, cópia astral ou retorno do Boss." },
    { id: "kj-key40", label: "O JUÍZO FINAL DO CAOS", cost: 65, requires: ["j1-r3-1", "j4-r2-1"],
      description: "Decepa cordão conceitual: remove todas as passivas e imunidades do Chefe divino por 2 rodadas." },
    { id: "kj-key41", label: "A FORCA DO IMPERADOR", cost: 40, requires: ["j2-r2-1", "j9-r1-1"],
      description: "Empilha 3 decretos; se o oponente violar 2 deles no mesmo turno, sofre decapitação automática de 8d10 Dano." },
    { id: "kj-key42", label: "O COFRE FORTE DA REALIDADE", cost: 65, requires: ["j1-r1-3", "j6-r1-1"],
      description: "Cubo dourado blindado por 10 rodadas: party e tesouros ficam imunes a qualquer dano massivo externo." },
    { id: "kj-key43", label: "A BALANÇA DO ALVORECER", cost: 40, requires: ["j2-r2-2", "j5-r2-4", "j3-r1-4"],
      description: "Iguala a porcentagem de vida atual de todos os aliados e inimigos; ataca o Chefe com dano radiante de compensação." }
  ]
};
