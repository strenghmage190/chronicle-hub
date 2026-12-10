import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const eremitaData: PathwayData = {
    category: "Demon of Knowledge",
    pathway: "CAMINHO DO EREMITA",
    keyAttributes: "Inteligência e Percepção",
    pvBase: 5,
    pvPorAvanço: 3,
    peBase: 20,
    pePorAvanço: 6,
    vontadeBonus: 3,
    sanidade: 7,
    description: "O caminho do segredo, da geometria e da regra mágica universal. Seus seguidores são espreitadores da verdade que enxergam as engrenagens do cosmos e aprendem a manipulá-las.",
    domain: {
        description: "Misticismo, geometria sagrada e a verdade oculta atrás do véu.",
        particulas: [
            { name: "Gnosis", translation: "Conhecimento", type: "Essência", conceito: "A compreensão direta da realidade.", exemplo: "Am Gnosis Ten — Proteção via compreensão." },
            { name: "Mysterium", translation: "Mistério", type: "Forma", conceito: "O que deve permanecer oculto.", exemplo: "Im Mysterium — Oculta objeto ou som." },
            { name: "Sophia", translation: "Sabedoria", type: "Função", conceito: "A aplicação da verdade.", exemplo: "Sophia Ivi — Revela a fraqueza mística." }
        ]
    },
    mecanicaUnica: {
        titulo: "FRAGMENTOS DO OCULTO",
        recurso: {
            nome: "Fragmentos",
            descricao: "Máximo: Inteligência. Segredos e verdades roubadas do universo ou de mentes que alimentam suas habilidades transcendentes.",
            calculoMaximo: "Inteligência"
        },
        habilidades: [
            {
                titulo: "Coleta de Segredos (+1)",
                items: [
                    { nome: "Análise Crítica", desc: "Ganhe 1 Fragmento ao identificar a Seq e Pathway de um inimigo desconhecido." },
                    { nome: "Roubo de Verdade", desc: "Habilidades de Seq 7+ podem extrair segredos diretamente (veja Poderes Inatos)." }
                ]
            },
            {
                titulo: "Manipulação da Realidade",
                items: [
                    { nome: "Atraso Paranoico (Bônus)", custo: "1 Fragmento", desc: "Suspende a ativação de um feitiço seu para um gatilho específico." },
                    { nome: "Magia de Conto de Fadas (Livre)", custo: "2 Fragmentos", desc: "Altera a forma/trajetória de um feitiço para ignorar coberturas." },
                    { nome: "Distorção de Sintaxe (Reação)", custo: "2 Fragmentos", desc: "Altera o alvo de um feitiço inimigo (Seq 7-) para um ponto vazio." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Espreitador de Mistérios", bonus: "Visão da Trama. Ilusões de baixo nível, portas secretas e passagens ocultas aparecem como contornos fantasmagóricos sobre a realidade sólida. Nunca rola para percebê-las.", burden: "Poluição Espiritual. Mente como rádio mal sintonizado. Vê ecos de passados e futuros inúteis. Penalidade de -1 dado em Percepção contra perigos físicos imediatos." },
        { seq: "8", nome: "Arcanista", bonus: "Crifra Transparente. Tradução automática de códigos, textos criptografados ou línguas mortas mundanas ao olhar para os símbolos. Nunca rola para decifrar.", burden: "Paradoxo do Oráculo. O conhecimento anseia por segredo. Falar de forma direta sobre segredos decifrados exige passar em Vontade DT 2; caso contrário, fala apenas em enigmas." },
        { seq: "7", nome: "Bruxo(a)", bonus: "Colheita da Verdade. Contato físico por 1 turno permite arrancar um segredo superficial (nome, senha, medo) e ganha 1 Fragmento do Oculto sem rolagens.", burden: "Cicatriz do Vazio. Vítima não lembra do roubo, mas sua alma sente a violação. DT de testes sociais (Sedução/Diplomacia) contra o alvo aumenta em +1 permanentemente." },
        { seq: "6", nome: "Místico", bonus: "Soro da Verdade. Em 10m, a disciplina mental alheia afrouxa; NPCs mundanos devem passar em Vontade para não deixar escapar segredos em conversas casuais.", burden: "Confessionário Involuntário. Absorve o 'ruído de fundo' da culpa alheia. Em multidões, deve gastar a 1ª Ação de Movimento em combate para filtrar vozes e focar." },
        { seq: "5", nome: "Sábio", bonus: "Arma Psicológica. Gasta 1 Fragmento (Bônus) para projetar trauma roubado. Alvo sofre alucinação paralisante e perde o próximo turno.", burden: "Farol Proibido. Sua mente 'brilha' no Mundo Espiritual por 1 hora. Criaturas espirituais e demônios te localizam facilmente, ignorando sua furtividade mágica." },
        { seq: "4", nome: "Místico Arcano", bonus: "Ladrão de Conceitos. Gasta 2 Fragmentos (Padrão) para 'roubar' lei física menor (ex: gravidade de uma pedra, solidez de uma parede) por um curto período.", burden: "Dissociação Ontológica. Corpo torna-se translúcido a olhos místicos. Curas biológicas e poções mundanas têm efeito reduzido pela metade em você." },
        { seq: "3", nome: "Misticologista", bonus: "Resposta Factual. Gasta 3 Fragmentos para fazer uma pergunta sobre qualquer evento passado não divinamente ocultado. Recebe a resposta exata e imediata.", burden: "Dívida Cósmica. O universo cobra. A entidade de alta Sequência alinhada ao segredo pode saber que você o viu, gerando complicações ou caçadores narrativos." },
        { seq: "2", nome: "Sábio Oculto", bonus: "Ocultação Suprema. Reação: Gasta 5 Fragmentos para se 'ocultar' da realidade. Um ataque ou feitiço fatal simplesmente te atravessa sem causar dano.", burden: "Amnésia da Alma. Cada uso apaga permanentemente uma Memória Fundamental ou Laço (Âncora) da sua ficha. Você sobrevive, mas esquece quem ama ou por que luta." },
        { seq: "1", nome: "Eremita", bonus: "Erradicação da Existência. Gasta todos os Fragmentos (mín. 10) e Vontade permanente para apagar criatura/evento da memória do universo. Apenas você e deuses lembram.", burden: "Eremita Absoluto. Se sair da presença de um aliado/NPC por +24h, eles começam a esquecer seu rosto. Deve se reafirmar constantemente na realidade." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-eremita",
  seqNum: 9,
  label: "O Espreitador de Mistérios",
  focus: "Informação e Bruxaria de Campo",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "er_core_9", label: "Espreitador de Mistérios", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Visão da Trama. Ilusões de baixo nível, portas secretas e passagens ocultas aparecem como contornos fantasmagóricos sobre a realidade sólida. Nunca rola para percebê-las. Fardo: Poluição Espiritual. Mente como rádio mal sintonizado. Vê ecos de passados e futuros inúteis. Penalidade de -1 dado em Percepção contra perigos físicos imediatos.", dx: 0, dy: 0 },
// RAMO 1: O VIDENTE IMPURO (NW)
    { id: "er9-r1-1", label: "Visão Espiritual Ativa", tier: "base", cost: 15, requires: ["er_core_9"], description: "Enxerga auras, emoções e resíduos mágicos em objetos. Custo: 1 PE/turno.", dx: -220, dy: -150 },
    { id: "er9-r1-1a", label: "Análise Profunda", tier: "support", cost: 10, requires: ["er9-r1-1"], description: "Penetra intenção imediata do alvo para os próximos segundos.", dx: -85, dy: -55 },
    { id: "er9-r1-1b", label: "Olhar Através do Véu", tier: "support", cost: 10, requires: ["er9-r1-1"], description: "Visão espiritual penetra paredes finas e obstáculos.", dx: 0, dy: -95 },
    { id: "er9-r1-2", label: "Cartomancia de Batalha", tier: "base", cost: 15, requires: ["er_core_9"], description: "Saca runas/tarô: resposta simbólica sobre maior ameaça. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "er9-r1-2a", label: "Leitura Focada", tier: "support", cost: 10, requires: ["er9-r1-2"], description: "Descobre maior resistência ou vulnerabilidade de um único alvo.", dx: -85, dy: -55 },
    { id: "er9-r1-2b", label: "Presságio Compartilhado", tier: "support", cost: 10, requires: ["er9-r1-2"], description: "Projeta visão profética para mente de aliado (10m).", dx: 0, dy: -95 },

    // RAMO 2: O CONTRATUALISTA ETÉREO (N)
    { id: "er9-r2-1", label: "Invocar Espírito Menor", tier: "base", cost: 15, requires: ["er_core_9"], description: "Chama espírito invisível para espionagem/mover objetos (1h). Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "er9-r2-1a", label: "Elo de Vontade", tier: "support", cost: 10, requires: ["er9-r2-1"], description: "Dá ordens complexas ao espírito à distância (Ação Movimento).", dx: -85, dy: -55 },
    { id: "er9-r2-1b", label: "Vínculo de Essência", tier: "support", cost: 10, requires: ["er9-r2-1"], description: "Espírito dura 8h e carrega objetos de até 5kg.", dx: 0, dy: -95 },
    { id: "er9-r2-2", label: "Contrato do Mensageiro", tier: "base", cost: 15, requires: ["er_core_9"], description: "Espírito entrega alvo/objeto via Mundo Espiritual. Custo: 4 PE.", dx: 120, dy: -210 },
    { id: "er9-r2-2a", label: "Entrega Urgente", tier: "support", cost: 10, requires: ["er9-r2-2"], description: "Ritual otimizado p/ 1 Ação Completa ou 1 minuto.", dx: -85, dy: -55 },
    { id: "er9-r2-2b", label: "Selo Confidencial", tier: "support", cost: 10, requires: ["er9-r2-2"], description: "Apenas destinatário pode tocar; queima se interceptado.", dx: 0, dy: -95 },

    // RAMO 3: O ARTESÃO DE MALEFÍCIOS (NE)
    { id: "er9-r3-1", label: "Encantar Objeto", tier: "base", cost: 15, requires: ["er_core_9"], description: "Imbui objeto com propriedade mágica menor por 1h. Custo: 3 PE.", dx: 220, dy: -145 },
    { id: "er9-r3-1a", label: "Encanto Duradouro", tier: "support", cost: 10, requires: ["er9-r3-1"], description: "Duração do encantamento aumenta para 24 horas.", dx: -85, dy: -55 },
    { id: "er9-r3-1b", label: "Gatilho Inerte", tier: "support", cost: 10, requires: ["er9-r3-1"], description: "Encanto fica dormente até condição ser cumprida.", dx: 0, dy: -95 },
    { id: "er9-r3-2", label: "Glifo de Repulsão", tier: "base", cost: 15, requires: ["er_core_9"], description: "Desenha runa explosiva (1d8 Força + Empurrão). Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "er9-r3-2a", label: "Alarme Silencioso", tier: "support", cost: 10, requires: ["er9-r3-2"], description: "Envia pulso mental ao detectar intruso ao invés de explodir.", dx: -85, dy: -55 },
    { id: "er9-r3-2b", label: "Glifo Enfraquecedor", tier: "support", cost: 10, requires: ["er9-r3-2"], description: "Runa aplica condição Enfraquecido por 1 turno.", dx: 0, dy: -95 },

    // RAMO 4: O OLHO QUE DESVENDA (E)
    { id: "er9-r4-1", label: "Forçar o Olhar", tier: "base", cost: 15, requires: ["er_core_9"], description: "Lê nível de ameaça e vulnerabilidades. Custo: 1 Fragmento.", dx: 170, dy: 145 },
    { id: "er9-r4-1a", label: "Visão da Verdade", tier: "support", cost: 10, requires: ["er9-r4-1"], description: "Ignora ilusões e invisibilidade de nível igual/inferior.", dx: -85, dy: -55 },
    { id: "er9-r4-1b", label: "Arquitetura da Alma", tier: "support", cost: 10, requires: ["er9-r4-1"], description: "Ataque ignora metade da Armadura do alvo analisado.", dx: 0, dy: -95 },
    { id: "er9-r4-2", label: "Decifrar a Matriz", tier: "base", cost: 15, requires: ["er_core_9"], description: "Previsão temporal: +3 Defesa contra um ataque. Custo: 2 PE.", dx: 45, dy: 220 },
    { id: "er9-r4-2a", label: "Escudo da Ignorância", tier: "support", cost: 10, requires: ["er9-r4-2"], description: "Bloqueia corrupção: Vantagem contra Dano Mental/Sanidade.", dx: -85, dy: -55 },
    { id: "er9-r4-2b", label: "Profecia Menor", tier: "support", cost: 10, requires: ["er9-r4-2"], description: "Aliado recebe +2 dados na próxima ação. Custo: 1 Fragmento.", dx: 0, dy: -95 },

    // RAMO 5: O ARTESÃO DE RITUAIS (S)
    { id: "er9-r5-1", label: "Ritual Apressado", tier: "base", cost: 15, requires: ["er_core_9"], description: "Barreira (absorção 1d10) ou Laço Espiritual (enraiza). Custo: 2 PE.", dx: -80, dy: 200 },
    { id: "er9-r5-1a", label: "Ritual Ampliado", tier: "support", cost: 10, requires: ["er9-r5-1"], description: "Efeito atinge até dois alvos simultaneamente.", dx: -85, dy: -55 },
    { id: "er9-r5-1b", label: "Componente Potencial", tier: "support", cost: 10, requires: ["er9-r5-1"], description: "Efeito do ritual dobra com preparação prévia.", dx: 0, dy: -95 },
    { id: "er9-r5-2", label: "Encanto de Retrato", tier: "base", cost: 15, requires: ["er_core_9"], description: "Esboço cria link: alvo sofre desvantagem ao fugir/esconder. Custo: 3 PE.", dx: -180, dy: 120 },
    { id: "er9-r5-2a", label: "Retrato Vodu", tier: "support", cost: 10, requires: ["er9-r5-2"], description: "Rasgar papel causa 1d6 + Esp de Dano Força ignorando cobertura.", dx: -85, dy: -55 },
    { id: "er9-r5-2b", label: "Esboço de Combate", tier: "support", cost: 10, requires: ["er9-r5-2"], description: "Entrega do retrato dá +3 dados de precisão a aliado contra alvo.", dx: 0, dy: -95 },

    // RAMO 6: O CONTRATUALISTA ABISSAL (W)
    { id: "er9-r6-1", label: "A Língua do Abismo", tier: "base", cost: 15, requires: ["er_core_9"], description: "Explosão 2d8 Sanidade + Atordoado em cone 5m. Custo: 2 Frag.", dx: -240, dy: -10 },
    { id: "er9-r6-1a", label: "Eco Ensurdecedor", tier: "support", cost: 10, requires: ["er9-r6-1"], description: "Alvos ficam Surdos na cena e impedidos de magias verbais.", dx: -85, dy: -55 },
    { id: "er9-r6-1b", label: "Convocação Forçada", tier: "support", cost: 10, requires: ["er9-r6-1"], description: "Fenda manifesta tentáculos: agarra e causa 1d6 dano contínuo.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-eremita",
  seqNum: 8,
  label: "O Estudioso do Corpo a Corpo",
  focus: "Combate Analítico e Posturas",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "er_core_8", label: "Arcanista", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Crifra Transparente. Tradução automática de códigos, textos criptografados ou línguas mortas mundanas ao olhar para os símbolos. Nunca rola para decifrar. Fardo: Paradoxo do Oráculo. O conhecimento anseia por segredo. Falar de forma direta sobre segredos decifrados exige passar em Vontade DT 2; caso contrário, fala apenas em enigmas.", dx: 0, dy: 0 },
// RAMO 1: A GEOMETRIA DA VIOLÊNCIA (NW)
    { id: "er8-r1-1", label: "Dissecação Tática", tier: "base", cost: 15, requires: ["er_core_8"], description: "Lê estilo: +2 Defesa e conhece PV/AR do alvo. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "er8-r1-1a", label: "Prever Trajetória", tier: "support", cost: 10, requires: ["er8-r1-1"], description: "Usa Dissecação como Reação quando atacado.", dx: -85, dy: -55 },
    { id: "er8-r1-1b", label: "Ponto Cego Anatômico", tier: "support", cost: 10, requires: ["er8-r1-1"], description: "Ataques contra alvo analisado ignoram escudos/cobertura.", dx: 0, dy: -95 },
    { id: "er8-r1-2", label: "Golpe Cirúrgico", tier: "base", cost: 15, requires: ["er_core_8"], description: "Ataque 1d10 + Empurrão 3m + chance Atordoar. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "er8-r1-2a", label: "Ruptura de Arma", tier: "support", cost: 10, requires: ["er8-r1-2"], description: "Foca na arma/braço: aplica Desarmado ou quebra item.", dx: -85, dy: -55 },
    { id: "er8-r1-2b", label: "Eco Conhecimento", tier: "support", cost: 10, requires: ["er8-r1-2"], description: "Alvo perde próxima mov. por choque. Custo: 1 Frag.", dx: 0, dy: -95 },

    // RAMO 2: O CÓDICE DAS MIL POSTURAS (N)
    { id: "er8-r2-1", label: "Postura Água Fluida", tier: "base", cost: 15, requires: ["er_core_8"], description: "Estilo Evasivo: +2 Esquiva e mov. s/ oportunidade. Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "er8-r2-1a", label: "Redirecionar Força", tier: "support", cost: 10, requires: ["er8-r2-1"], description: "Reação: Se alvo errar, redireciona golpe para adjacente.", dx: -85, dy: -55 },
    { id: "er8-r2-1b", label: "Fluxo Contínuo", tier: "support", cost: 10, requires: ["er8-r2-1"], description: "Imune a agarrado/imobilizado e ceder/cair.", dx: 0, dy: -95 },
    { id: "er8-r2-2", label: "Postura Urso Ferro", tier: "base", cost: 15, requires: ["er_core_8"], description: "Estilo Tanque: RD 3 Física e ignora resistências. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "er8-r2-2a", label: "Bloqueio Perfeito", tier: "support", cost: 10, requires: ["er8-r2-2"], description: "Defesa Total anula 100% do primeiro ataque físico.", dx: -85, dy: -55 },
    { id: "er8-r2-2b", label: "Guarda Rompedora", tier: "support", cost: 10, requires: ["er8-r2-2"], description: "Dano Dobro vs objetos e destrói armaduras mágicas.", dx: 0, dy: -95 },

    // RAMO 3: A CINÉTICA DA SOBREVIVÊNCIA (NE)
    { id: "er8-r3-1", label: "Passo do Pêndulo", tier: "base", cost: 15, requires: ["er_core_8"], description: "Mov. rítmica: Desengajar gratuito ao se afastar. Custo: 1 PE.", dx: 220, dy: -145 },
    { id: "er8-r3-1a", label: "Ritmo Hipnótico", tier: "support", cost: 10, requires: ["er8-r3-1"], description: "Fim em cobertura: 50% chance de tiros errarem.", dx: -85, dy: -55 },
    { id: "er8-r3-1b", label: "Vetor Aproximação", tier: "support", cost: 10, requires: ["er8-r3-1"], description: "Investe 3m e ataca com +2 dados de precisão.", dx: 0, dy: -95 },
    { id: "er8-r3-2", label: "Deflexão Vetorial", tier: "base", cost: 15, requires: ["er_core_8"], description: "Reação: Evita ataque e força alvo a mover 1m. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "er8-r3-2a", label: "Contra-Ataque Cinético", tier: "support", cost: 10, requires: ["er8-r3-2"], description: "Usa força do inimigo em contra-ataque. Custo: 1 PE.", dx: -85, dy: -55 },
    { id: "er8-r3-2b", label: "Aparo Calculado", tier: "support", cost: 10, requires: ["er8-r3-2"], description: "Deflexão funciona contra flechas, balas e machadinhas.", dx: 0, dy: -95 },

    // RAMO 4: O PUNHO DO OCULTISTA (E)
    { id: "er8-r4-1", label: "Condicionamento Arcano", tier: "base", cost: 15, requires: ["er_core_8"], description: "Cura 1d8+Int e buffs físicos por 3 turnos. Custo: 3 PE.", dx: 170, dy: 145 },
    { id: "er8-r4-1a", label: "Fôlego do Vazio", tier: "support", cost: 10, requires: ["er8-r4-1"], description: "Absorve dor: recupera 1 PE sempre que receber dano.", dx: -85, dy: -55 },
    { id: "er8-r4-1b", label: "Punhos de Aço", tier: "support", cost: 10, requires: ["er8-r4-1"], description: "Ataques desarmados causam Dano Letal e Mágico.", dx: 0, dy: -95 },
    { id: "er8-r4-2", label: "Spellstrike", tier: "base", cost: 15, requires: ["er_core_8"], description: "Soco canaliza ritual: dano + efeito místico. Custo: Ritual + 1 PE.", dx: 45, dy: 220 },
    { id: "er8-r4-2a", label: "Extração de Aura", tier: "support", cost: 10, requires: ["er8-r4-2"], description: "Suga conhecimento do alvo: ganha 1 Frag e revela poder.", dx: -85, dy: -55 },
    { id: "er8-r4-2b", label: "Dispersão Bruta", tier: "support", cost: 10, requires: ["er8-r4-2"], description: "Esmaga e anula escudos morais e feitiços ambientais.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-eremita",
  seqNum: 7,
  label: "O Bruxo",
  focus: "Magia Ritualística e Combate Clássico",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "er_core_7", label: "Bruxo(a)", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Colheita da Verdade. Contato físico por 1 turno permite arrancar um segredo superficial (nome, senha, medo) e ganha 1 Fragmento do Oculto sem rolagens. Fardo: Cicatriz do Vazio. Vítima não lembra do roubo, mas sua alma sente a violação. DT de testes sociais (Sedução/Diplomacia) contra o alvo aumenta em +1 permanentemente.", dx: 0, dy: 0 },
// RAMO 1: ALQUIMISTA DESTRUIÇÃO (NW)
    { id: "er7-r1-1", label: "Magia Combustão", tier: "base", cost: 15, requires: ["er_core_7"], description: "Chamas (cone 5m) ou Relâmpago (linha 10m): 2d8. Custo: 3 PE.", dx: -220, dy: -150 },
    { id: "er7-r1-1a", label: "Chamas Persistentes", tier: "support", cost: 10, requires: ["er7-r1-1"], description: "Dano contínuo 1d6 que não apaga com água comum.", dx: -85, dy: -55 },
    { id: "er7-r1-2", label: "A Mão Invisível", tier: "base", cost: 15, requires: ["er_core_7"], description: "Mão telecinética p/ esmagar (1d10), empurrar ou agarrar. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "er7-r1-2a", label: "Estrangulamento", tier: "support", cost: 10, requires: ["er7-r1-2"], description: "Alvo agarrado fica Silenciado e sofre 1d10/turno.", dx: -85, dy: -55 },
    { id: "er7-r1-3", label: "Criação de Ventos", tier: "base", cost: 15, requires: ["er_core_7"], description: "Vendaval em cone 10m derruba inimigos médios. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "er7-r1-3a", label: "Lâmina de Vento", tier: "support", cost: 10, requires: ["er7-r1-3"], description: "Vento corta (1d8) e se torna Invisível (difícil aparar).", dx: -85, dy: -55 },

    // RAMO 2: ERRADICADOR SOBRENATURAL (N)
    { id: "er7-r2-1", label: "Exorcismo Botânico", tier: "base", cost: 15, requires: ["er_core_7"], description: "Armadilha raízes (3x3m) ou Exorcismo Ervas (raio 10m). Custo: 3 PE.", dx: 120, dy: -210 },
    { id: "er7-r2-1a", label: "Espinhos Drenadores", tier: "support", cost: 10, requires: ["er7-r2-1"], description: "Alvos sofrem 1d4 Letal e curam você por drenagem.", dx: -85, dy: -55 },
    { id: "er7-r2-2", label: "Maré Extintora", tier: "base", cost: 15, requires: ["er_core_7"], description: "Onda em 5m anula fogo e afasta inimigos. Custo: 3 PE.", dx: 220, dy: -145 },
    { id: "er7-r2-2a", label: "Frio Abissal", tier: "support", cost: 10, requires: ["er7-r2-2"], description: "Água gélida aplica Lento e anula reações por 1 turno.", dx: -85, dy: -55 },
    { id: "er7-r2-3", label: "Purificação Solar", tier: "base", cost: 15, requires: ["er_core_7"], description: "Luz vs Trevas (2d10 letal). Cegueira em vivos. Custo: 4 PE.", dx: 230, dy: 20 },
    { id: "er7-r2-3a", label: "Estigma Radiante", tier: "support", cost: 10, requires: ["er7-r2-3"], description: "Alvos marcados não podem usar Furtividade/Invisibilidade.", dx: -85, dy: -55 },

    // RAMO 3: CIENTISTA DO ÉTER (E)
    { id: "er7-r3-1", label: "Dissecar o Oculto", tier: "base", cost: 15, requires: ["er_core_7"], description: "Decifra símbolo e copia magia inimiga temporariamente. Custo: 3-5 PE.", dx: 170, dy: 145 },
    { id: "er7-r3-1a", label: "Engenharia Reversa", tier: "support", cost: 10, requires: ["er7-r3-1"], description: "Vantagem na Defesa contra a magia decifrada.", dx: -85, dy: -55 },
    { id: "er7-r3-1b", label: "Magia Engarrafada", tier: "support", cost: 10, requires: ["er7-r3-1"], description: "Transcreve poder copiado para pergaminho p/ aliado.", dx: 0, dy: -95 },
    { id: "er7-r3-2", label: "Projeção de Cenário", tier: "base", cost: 15, requires: ["er_core_7"], description: "Reproduz eventos dos últimos 3 dias na tela mística. Custo: 2 PE.", dx: 45, dy: 220 },
    { id: "er7-r3-2a", label: "Ilusão Tangível", tier: "support", cost: 10, requires: ["er7-r3-2"], description: "Forma holograma 3D que absorve 1 ataque letal.", dx: -85, dy: -55 },
    { id: "er7-r3-3", label: "Convocação Almas", tier: "base", cost: 15, requires: ["er_core_7"], description: "Desalinha alma da carne: Lento e Confuso o alvo. Custo: 3 PE.", dx: -80, dy: 200 },
    { id: "er7-r3-3a", label: "Âncora de Retorno", tier: "support", cost: 10, requires: ["er7-r3-3"], description: "Prende alma no corpo por 1 rd extra se alvo for a 0 PV.", dx: -85, dy: -55 },
    { id: "er7-r3-4", label: "Círculo de Selamento", tier: "base", cost: 15, requires: ["er_core_7"], description: "Cria barreira 3x3m intransponível p/ fantasmas/zumbis. Custo: 3 PE.", dx: -180, dy: 120 },

    // RAMO 4: BRUXARIA MACABRA (SE)
    { id: "er7-r4-1", label: "Bruxaria Sombria", tier: "base", cost: 15, requires: ["er_core_7"], description: "Quebra amuleto p/ amaldiçoar alvo (Dano Necrótico). Custo: 4 PE.", dx: -240, dy: -10 },
    { id: "er7-r4-1a", label: "Boneco de Vodu", tier: "support", cost: 10, requires: ["er7-r4-1"], description: "Tortura boneco causa Dano Letal garantido a alvo.", dx: -85, dy: -55 },
    { id: "er7-r4-2", label: "Caldeirão Quimérico", tier: "base", cost: 15, requires: ["er_core_7"], description: "Extrato Místico dá atributos de monstros por 3 turnos. Custo: 3 PE.", dx: -220, dy: -150 },
    { id: "er7-r4-2a", label: "Gás Alucinógeno", tier: "support", cost: 10, requires: ["er7-r4-2"], description: "Explode névoa rosa: inimigos atacam aliados por 1 rd.", dx: -85, dy: -55 },
    { id: "er7-r4-3", label: "Armar o Conhecimento", tier: "base", cost: 15, requires: ["er_core_7"], description: "Abre canal de sussurros: 2d8 Sanidade + Catatônico. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "er7-r4-3a", label: "Sobrecarga Sábio", tier: "support", cost: 10, requires: ["er7-r4-3"], description: "Drena 1d6 PE do alvo catatônico e absorve para si.", dx: -85, dy: -55 },
    { id: "er7-r4-4", label: "Decodifica Artefato", tier: "base", cost: 15, requires: ["er_core_7"], description: "Descobre função e maldição de artefato selado. Custo: 2 PE.", dx: -10, dy: -225 }
  ]
};

const SEQ6: Sequence = {
  id: "s6-eremita",
  seqNum: 6,
  label: "O Professor de Pergaminhos",
  focus: "Invenção e Execução de Código Arcana",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "er_core_6", label: "Professor de Pergaminhos", tier: "core", cost: 0, requires: [], description: "Compilador Arcano: Inscrição inata de magia em pergaminhos no downtime. Gasta pergaminho em combate para liberar magia instantaneamente.", dx: 0, dy: 0 },

    // RAMO 1: O EXECUTOR DE CÓDIGOS
    { id: "er6-r1-1", label: "Detonação Volátil", tier: "base", cost: 15, requires: ["er_core_6"], description: "Modificador. Transforma pergaminho de Alvo Único em explosão de 3m de raio. Custo: 1 Fragmento.", dx: -220, dy: -140 },
    { id: "er6-r1-1a", label: "Fogo Amigo Desat.", tier: "support", cost: 10, requires: ["er6-r1-1"], description: "Tática cirúrgica: seus aliados dentro da área de explosão do pergaminho não sofrem dano.", dx: -80, dy: -55 },
    { id: "er6-r1-1b", label: "Estilhaços Papel", tier: "support", cost: 10, requires: ["er6-r1-1"], description: "Inimigos atingidos sofrem 1d6 de Dano Letal (Cortante/Físico) extra das bordas do papel.", dx: -70, dy: 70 },
    { id: "er6-r1-2", label: "Leitura Dinâmica", tier: "base", cost: 15, requires: ["er_core_6"], description: "Principal. Conjura dois pergaminhos distintos simultaneamente. Penalidade: perde reações no turno. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "er6-r1-2a", label: "Fusão Sintática", tier: "support", cost: 10, requires: ["er6-r1-2"], description: "Se os pergaminhos tiverem elementos diferentes, alvo sofre Confuso ou Cego por choque térmico.", dx: -20, dy: -95 },
    { id: "er6-r1-2b", label: "Assimilação Suporte", tier: "support", cost: 10, requires: ["er6-r1-2"], description: "Se combinar Ataque com Cura/Defesa pessoal, a cura ocorre sem a penalidade de reações.", dx: -90, dy: -20 },

    // RAMO 2: O ARQUITETO DE ARMADILHAS
    { id: "er6-r2-1", label: "Gatilho Atrasado", tier: "base", cost: 15, requires: ["er_core_6"], description: "Principal. Cola pergaminho inerte no cenário. Detona quando condição pré-estabelecida for cumprida. Custo: 0 PE.", dx: -10, dy: -225 },
    { id: "er6-r2-1a", label: "Gatilho Seletivo", tier: "support", cost: 10, requires: ["er6-r2-1"], description: "Armadilha ignora aliados e civis, ativando apenas para hostis ou Vias específicas.", dx: 0, dy: -90 },
    { id: "er6-r2-1b", label: "Detonador Mental", tier: "support", cost: 10, requires: ["er6-r2-1"], description: "Permite detonar qualquer uma de suas armadilhas com comando mental como Ação Livre.", dx: -80, dy: -35 },
    { id: "er6-r2-2", label: "Vínculo Simpático", tier: "base", cost: 15, requires: ["er_core_6"], description: "Bônus. Usa sangue/cabelo do alvo. Feitiço ganha alcance ilimitado e ignora barreiras. Custo: 1 Fragmento.", dx: 120, dy: -210 },
    { id: "er6-r2-2a", label: "Rastreio em Papel", tier: "support", cost: 10, requires: ["er6-r2-2"], description: "Cinzas de pergaminho de Revelação voam em direção ao dono do sangue por 1 hora.", dx: 80, dy: -35 },
    { id: "er6-r2-2b", label: "Conexão Reversa", tier: "support", cost: 10, requires: ["er6-r2-2"], description: "Permite usar pergaminho de Cura ou Buff em aliado distante via sangue/cabelo dele.", dx: 10, dy: -95 },

    // RAMO 3: O HACKER HEREGE
    { id: "er6-r3-1", label: "Pergaminho Branco", tier: "base", cost: 15, requires: ["er_core_6"], description: "Reação. Teste disputado para sugar/anular magia inimiga de alvo único ou área no pergaminho. Custo: 3 PE + Runa.", dx: 220, dy: -120 },
    { id: "er6-r3-1a", label: "Reflexo Automático", tier: "support", cost: 10, requires: ["er6-r3-1"], description: "Reação. O pergaminho absorve e rebate o feitiço instantaneamente para o atacante. Custo: +2 PE.", dx: 85, dy: -45 },
    { id: "er6-r3-1b", label: "Edição de Vírus", tier: "support", cost: 10, requires: ["er6-r3-1"], description: "Muda o Verbo/Função do feitiço roubado (ex: de Atacar para Congelar) ao rebatê-lo. Custo: 1 Fragmento.", dx: 20, dy: -92 },
    { id: "er6-r3-2", label: "Edição Tempo Real", tier: "base", cost: 15, requires: ["er_core_6"], description: "Livre. Altera elemento do feitiço prestes a queimar. Chance de bug (falha 1): sofre metade do dano. Custo: 2 Fragmentos.", dx: 60, dy: -180 },
    { id: "er6-r3-2a", label: "Magia Conto Fadas", tier: "support", cost: 10, requires: ["er6-r3-2"], description: "Aparência de magia de dano vira algo inofensivo; inimigo não esquiva ou usa Reação.", dx: -20, dy: -70 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-eremita",
  seqNum: 5,
  label: "O Mestre das Constelações",
  focus: "Controle Cósmico e Visão Fina",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "er_core_5", label: "Mestre das Constelações", tier: "core", cost: 0, requires: [], description: "O Véu Rasgado: Visão espiritual dezenas de metros através de barreiras. Nodos base custam 15 PA, Evoluções 10 PA.", dx: 0, dy: 0 },

    // RAMO 1: O ARQUITETO DO FIRMAMENTO
    { id: "er5-r1-1", label: "Gaiola Âmbar Est.", tier: "base", cost: 30, requires: ["er_core_5"], description: "Principal. Imobiliza perfeitamente o alvo em bloco de âmbar por 2 rodadas (DT 5). Custo: 3 PE.", dx: -220, dy: -140 },
    { id: "er5-r1-1a", label: "Âmbar Sufocante", tier: "support", cost: 20, requires: ["er5-r1-1"], description: "Inimigo preso no âmbar sofre 1d8 Dano de Força Mágica automático no início de seu turno.", dx: -80, dy: -55 },
    { id: "er5-r1-1b", label: "Constelação Prisional", tier: "support", cost: 20, requires: ["er5-r1-1"], description: "Expande área do âmbar para 3x3m para aprisionar até 3 inimigos adjacentes. Custo: 1 Fragmento.", dx: -70, dy: 70 },
    { id: "er5-r1-2", label: "Pilar Aniquilação", tier: "base", cost: 30, requires: ["er_core_5"], description: "Principal. Pilar orbital de energia dissolve matéria e causa 3d10 Sagrado/Força em 3m. Custo: 4 PE.", dx: -130, dy: -230 },
    { id: "er5-r1-2a", label: "Foco de Lente", tier: "support", cost: 20, requires: ["er5-r1-2"], description: "Foca feixe orbital em alvo único. Dano aumenta para 4d10 e ignora toda Armadura/Absorção.", dx: -20, dy: -95 },
    { id: "er5-r1-2b", label: "Poeira Estelar", tier: "support", cost: 20, requires: ["er5-r1-2"], description: "Radiação estelar na área causa 1d6 Dano/turno e revela invisíveis por 3 rodadas.", dx: -90, dy: -20 },
    { id: "er5-r1-3", label: "Brilho que Orienta", tier: "base", cost: 30, requires: ["er_core_5"], description: "Livre. Luz pura causa 1 Sagrado/turno em mortos-vivos/sombras e revela ilusões (20m). Custo: 1 PE.", dx: -240, dy: -10 },
    { id: "er5-r1-3a", label: "Farol de Segredos", tier: "support", cost: 20, requires: ["er5-r1-3"], description: "Luz revela escritas invisíveis, runas apagadas e traços de sangue. Custo: 1 Fragmento.", dx: -85, dy: -50 },
    { id: "er5-r1-3b", label: "Estrela Pulsante", tier: "support", cost: 20, requires: ["er5-r1-3"], description: "Reação (ao ser atacado). Detona brilho cegando inimigos e impedindo reações. Vontade DT 5.", dx: -60, dy: 80 },

    // RAMO 2: O NAVEGADOR DO VAZIO
    { id: "er5-r2-1", label: "Corpo Estelar", tier: "base", cost: 30, requires: ["er_core_5"], description: "Reação. Desintegra-se in luz ao ser atacado; anula dano e remonta-se a até 5m. Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "er5-r2-1a", label: "Refração Ofuscante", tier: "support", cost: 20, requires: ["er5-r2-1"], description: "Estilhaço de luz cega o atacante corpo a corpo até o fim de seu próximo turno.", dx: 0, dy: -90 },
    { id: "er5-r2-1b", label: "Partículas Sincron.", tier: "support", cost: 20, requires: ["er5-r2-1"], description: "Arrasta aliado adjacente na Reação; ambos esquivam e reposicionam-se a 5m. Custo: 1 Fragmento.", dx: -80, dy: -35 },
    { id: "er5-r2-2", label: "Ocultação Firm.", tier: "base", cost: 30, requires: ["er_core_5"], description: "Principal. Redoma 10m isola o interior; magias/projéteis de fora falham. Redoma dura 1 cena. Custo: 4 PE.", dx: 120, dy: -210 },
    { id: "er5-r2-2a", label: "Ponte de Luz", tier: "support", cost: 20, requires: ["er5-r2-2"], description: "Remodela redoma em rampa estelar de 30m para cruzar abismos. Inimigos caem através.", dx: 80, dy: -35 },
    { id: "er5-r2-2b", label: "Vácuo Místico", tier: "support", cost: 20, requires: ["er5-r2-2"], description: "Redoma impede inimigos dentro de gastar PE ou usar Artefatos. Custo: 2 Fragmentos.", dx: 10, dy: -95 },
    { id: "er5-r2-3", label: "Transporte Estelar", tier: "base", cost: 30, requires: ["er_core_5"], description: "Movimento. Par de asas astrais concede velocidade de Voo igual à terrestre. Custo: 3 PE/turno.", dx: 220, dy: -120 },
    { id: "er5-r2-3a", label: "Ônibus Celestial", tier: "support", cost: 20, requires: ["er5-r2-3"], description: "Voo expandido carrega 1 aliado de tamanho médio com você com segurança. Custo: +2 PE.", dx: 85, dy: -45 },
    { id: "er5-r2-3b", label: "Combo de Inércia", tier: "support", cost: 20, requires: ["er5-r2-3"], description: "Se mover no mesmo fluxo de um Chamado da Tormenta ativo, velocidade de voo triplica.", dx: 20, dy: -92 },

    // RAMO 3: O CIRURGIÃO DO ÉTER
    { id: "er5-r3-1", label: "Chama Incolor", tier: "base", cost: 30, requires: ["er_core_5"], description: "Principal. Fogo invisível que queima apenas o alvo decretado (ex: só veneno, só armadura). Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "er5-r3-1a", label: "Fogo Purificador", tier: "support", cost: 20, requires: ["er5-r3-1"], description: "Se purificar toxina/maldição de aliado, concede a ele 1d6 de Vida Temporária.", dx: 85, dy: -30 },
    { id: "er5-r3-1b", label: "Fome Seletiva", tier: "support", cost: 20, requires: ["er5-r3-1"], description: "Drenagem. Queima 1d6+2 PE de inimigo (Vontade DT 5); absorve metade para sua reserva.", dx: 65, dy: -80 },
    { id: "er5-r3-2", label: "Fios do Destino", tier: "base", cost: 30, requires: ["er_core_5"], description: "Livre (1x/turno). Cordas telecinéticas imobilizam e desarmam ou puxam objetos. Custo: 1 PE.", dx: 170, dy: 140 },
    { id: "er5-r3-2a", label: "Estrangulamento Tel.", tier: "support", cost: 20, requires: ["er5-r3-2"], description: "Cordas silenciam e asfixiam alvo imobilizado por elas (1d8 Dano de Força/turno).", dx: 80, dy: -45 },
    { id: "er5-r3-2b", label: "Extração Simpática", tier: "support", cost: 20, requires: ["er5-r3-2"], description: "Puxar gota de sangue de inimigo revela biologia e localização dele por 1h. Ganha 1 Fragmento.", dx: 15, dy: -95 },
    { id: "er5-r3-3", label: "Chamado da Tormenta", tier: "base", cost: 30, requires: ["er_core_5"], description: "Principal. Ventos barram projéteis mundanos e repelem inimigos médios 3m. Custo: 3 PE.", dx: 40, dy: 220 },
    { id: "er5-r3-3a", label: "Vendaval Ascendente", tier: "support", cost: 20, requires: ["er5-r3-3"], description: "Gêiser de ar arremessa alvo no ar e aplica condição Caído. Dano 1d4.", dx: -85, dy: -40 },
    { id: "er5-r3-3b", label: "Sinergia Transporte", tier: "support", cost: 20, requires: ["er5-r3-3"], description: "Proteção tubular de vento sobre a Ponte de Luz dá +2 dados de Defesa contra tiros.", dx: 0, dy: -95 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-eremita",
  seqNum: 4,
  label: "Misticólogo",
  focus: "Misticismo Comparado e Contos Míticos",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "er_core_4", label: "Misticólogo", tier: "core", cost: 0, requires: [], description: "Mente Omnisciente: Invocação de histórias e contos para distorcer realidade. Nodos base custam 15 PA, Evoluções 10 PA.", dx: 0, dy: 0 },

    // RAMO 1: A BIBLIOTECA DA HUMANIDADE
    { id: "er4-r1-1", label: "Roupa Nova Imper.", tier: "base", cost: 30, requires: ["er_core_4"], description: "Reação. Sussurra 'não estou aqui'; anula 100% de dano e efeitos de 1 ataque (1x/cena). Custo: 3 PE + 1 Fragmento.", dx: -220, dy: -140 },
    { id: "er4-r1-1a", label: "Falsa Transp.", tier: "support", cost: 20, requires: ["er4-r1-1"], description: "Imune a Adivinhações/Espreitar e Invisível por 1min se não se mover. Custo: 2 PE.", dx: -80, dy: -55 },
    { id: "er4-r1-1b", label: "Metamorfose Cind.", tier: "support", cost: 20, requires: ["er4-r1-1"], description: "Disfarce conceitual por 1h; +3 dados em Lábia/Etiqueta para infiltração. Custo: 4 PE.", dx: -70, dy: 70 },
    { id: "er4-r1-2", label: "Bela Adormecida", tier: "base", cost: 30, requires: ["er_core_4"], description: "Principal. Teste disputado (Razão+Ocultismo vs Vontade) coloca alvo em coma místico e inconsciente. Custo: 4 PE.", dx: -130, dy: -230 },
    { id: "er4-r1-2a", label: "Fio de Ariadne", tier: "support", cost: 20, requires: ["er4-r1-2"], description: "Deixa fio de luz na alma do adormecido. Seguir o fio revela localização dele por 24h.", dx: -20, dy: -95 },
    { id: "er4-r1-2b", label: "Garotinha Fósforos", tier: "support", cost: 20, requires: ["er4-r1-2"], description: "Ação. Invade sonhos do adormecido causando 2d6 Dano Psíquico (Sanidade) contínuo.", dx: -90, dy: -20 },

    // RAMO 2: O CARTÓGRAFO DAS LENDAS
    { id: "er4-r2-1", label: "Jack e Pé Feijão", tier: "base", cost: 30, requires: ["er_core_4"], description: "Principal. Vinhas e caules criam Floresta Sobrenatural (10m) e imobilizam inimigos (Esquiva DT 5). Custo: 4 PE + 1 Fragmento.", dx: -10, dy: -225 },
    { id: "er4-r2-1a", label: "Flores Pessegueiro", tier: "support", cost: 20, requires: ["er4-r2-1"], description: "Ancoragem dimensional impede teletransporte e phasing na área da floresta. Custo: 2 Fragmentos.", dx: 0, dy: -90 },
    { id: "er4-r2-1b", label: "Espinhos Vorazes", tier: "support", cost: 20, requires: ["er4-r2-1"], description: "Alvos imobilizados pelas vinhas sofrem 2d6 Dano Letal (Perfurante/Veneno) por turno.", dx: -80, dy: -35 },
    { id: "er4-r2-2", label: "Trombeta Mágica", tier: "base", cost: 30, requires: ["er_core_4"], description: "Principal. Cone sônico 10m causa 3d10 Dano (dobro vs estruturas) e aplica Surdo (Vigor DT 5). Custo: 5 PE + 2 Fragmentos.", dx: 120, dy: -210 },
    { id: "er4-r2-2a", label: "Espaço Frio", tier: "support", cost: 20, requires: ["er4-r2-2"], description: "Onda de vácuo silenciosa remove ar em 5m, causa Asfixia direta e anula teletransporte por 1 rd.", dx: 80, dy: -35 },
    { id: "er4-r2-3", label: "Utopia de Avalon", tier: "base", cost: 30, requires: ["er_core_4"], description: "Completa. Cria sala-bolsão oculta fora da reality física para recuperação de grupo. Custo: 10 PE.", dx: 220, dy: -120 },
    { id: "er4-r2-3a", label: "Expulsão Avalon", tier: "support", cost: 20, requires: ["er4-r2-3"], description: "Completa (Razão+Ocultismo vs Vontade). Bane o inimigo para sua Utopia. Custo: 3 Fragmentos.", dx: 85, dy: -45 },
    { id: "er4-r2-3b", label: "Oficina Particular", tier: "support", cost: 20, requires: ["er4-r2-3"], description: "Aliados na Utopia recuperam o dobro de PV, PE e Sanidade durante descansos.", dx: 20, dy: -92 },

    // RAMO 3: O AUTOR DE TRAGÉDIAS
    { id: "er4-r3-1", label: "Lança de Longinus", tier: "base", cost: 30, requires: ["er_core_4"], description: "Principal. Ataque certeiro inesquivável atravessa barreiras e paredes (4d10 Perfurante). Custo: 5 PE + 2 Fragmentos.", dx: 230, dy: 20 },
    { id: "er4-r3-1a", label: "Fio Lança", tier: "support", cost: 20, requires: ["er4-r3-1"], description: "Fixa fio de luz na alma do atingido, revelando sua localização inegavelmente.", dx: 85, dy: -30 },
    { id: "er4-r3-1b", label: "Matadora de Deuses", tier: "support", cost: 20, requires: ["er4-r3-1"], description: "Se atingir Semideus/Anjo ou Item G1, causa Dano Agravado incurável até o fim da cena. Custo: 3 PE.", dx: 65, dy: -80 },
    { id: "er4-r3-2", label: "Festim da Traição", tier: "base", cost: 30, requires: ["er_core_4"], description: "Principal. Equipamentos e roupas portadas ganham senciência e atacam mestre (Imobilizado + 2d8 Dano). Custo: 4 PE + 1 Fragmento.", dx: 170, dy: 140 },
    { id: "er4-r3-2a", label: "Tração da Carne", tier: "support", cost: 20, requires: ["er4-r3-2"], description: "Minions inimigos (golens, mortos-vivos) atacam o invocador por 2 rodadas. Vontade DT 5.", dx: 80, dy: -45 },
    { id: "er4-r3-2b", label: "Sabotagem Artef.", tier: "support", cost: 20, requires: ["er4-r3-2"], description: "Força a Maldição/Fardo de um Artefato Selado portador a ativar-se contra ele mesmo.", dx: 15, dy: -95 },
    { id: "er4-r3-3", label: "Partida Xadrez", tier: "base", cost: 30, requires: ["er_core_4"], description: "Completa. Área 10m desacelera inimigos (perdem mov, -3 Iniciativa, projéteis param). 2 rds. Custo: 6 PE.", dx: 40, dy: 220 },
    { id: "er4-r3-3a", label: "A Pequena Sereia", tier: "support", cost: 20, requires: ["er4-r3-3"], description: "Bônus. Dissolve-se no ar, tornando-se Invisível e Intangível dentro da zona de tempo.", dx: -85, dy: -40 },
    { id: "er4-r3-3b", label: "Xeque Temporal", tier: "support", cost: 20, requires: ["er4-r3-3"], description: "Choque cronológico causa 2d10 Dano e Atordoado quando inimigo sai ou zona fecha. Custo: 2 Fragmentos.", dx: 0, dy: -95 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-eremita",
  seqNum: 3,
  label: "O Clarividente",
  focus: "Manipulação de Escolhas e Contos Míticos",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "er_core_3", label: "O Clarividente", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Oráculo do Sábio Oculto, Diretor do Teatro Mítico e Grimório Vivo. Nodos base custam 30/40 PA, Evoluções 20/25 PA.", dx: 0, dy: 0 },

    // RAMO 1: O ORÁCULO DO SÁBIO OCULTO
    { id: "er3-r1-1", label: "Simulação Fio Prata", tier: "base", cost: 30, requires: ["er_core_3"], description: "Livre (4 PE + 1 Frag). Testa o futuro: Mestre revela Reação/Defesa exata do Boss. Aliado ganha +3 Sucessos Automáticos.", dx: -220, dy: -140 },
    { id: "er3-r1-1a", label: "Caminho Otimizado", tier: "support", cost: 20, requires: ["er3-r1-1"], description: "Se a equipe abortar a jogada pela previsão, recupera 2 Fragmentos do Oculto.", dx: -80, dy: -55 },
    { id: "er3-r1-1b", label: "Passado Obscuro", tier: "support", cost: 20, requires: ["er3-r1-1"], description: "Ritual Rápido. Revela eventos ocultos das últimas 24h em objeto/local sem teste.", dx: -70, dy: 70 },
    { id: "er3-r1-2", label: "Olhar Ascendente", tier: "base", cost: 30, requires: ["er_core_3"], description: "Principal (6 PE + 2 Frags). Espia segredos divinos: para cada [C] absorvido na rolagem, Boss sofre 3d12 Psíquico e Atordoado.", dx: -130, dy: -230 },
    { id: "er3-r1-2a", label: "Filtro Informação", tier: "support", cost: 20, requires: ["er3-r1-2"], description: "Reação (+1 Frag). Purifica insanidade sofrendo 2d10 Sangramento Interno (PV).", dx: -20, dy: -95 },
    { id: "er3-r1-2b", label: "Exposição da Ficha", tier: "support", cost: 20, requires: ["er3-r1-2"], description: "Passiva. Armadura Mágica e Imunidades Elementais do Boss caem 50% pelo resto da luta.", dx: -90, dy: -20 },
    { id: "er3-r1-3", label: "Orientação Estelar", tier: "base", cost: 30, requires: ["er_core_3"], description: "Bônus (4 PE, 3 rds). Em Aliados: Imunidade a Ilusões. Em Inimigos: anula Invisibilidade e Clones.", dx: -240, dy: -10 },
    { id: "er3-r1-3a", label: "Peso Firmamento", tier: "support", cost: 20, requires: ["er3-r1-3"], description: "Passiva. Inimigo ancorado rola defesas de Esquiva/Agilidade com Desvantagem Absoluta.", dx: -85, dy: -50 },
    { id: "er3-r1-3b", label: "Fogo Cruzado", tier: "support", cost: 20, requires: ["er3-r1-3"], description: "Livre. Próximo ataque aliado no alvo ancorado atrai ímã: +2 Sucessos e ignora coberturas.", dx: -60, dy: 80 },
    { id: "er3-r1-4", label: "Coroa de Olhos", tier: "base", cost: 30, requires: ["er_core_3"], description: "Reação (6 PE + 1 Frag). Aborta ataque furtivo inimigo; agressor sofre 4d10 Radiação e perde ação.", dx: -180, dy: 100 },
    { id: "er3-r1-4a", label: "Olhar Absorção", tier: "support", cost: 20, requires: ["er3-r1-4"], description: "Modificador. Se magia for frustrada, absorve a fórmula e re-executa grátis no próximo turno.", dx: -60, dy: 50 },
    { id: "er3-r1-4b", label: "Pupila do Caos", tier: "support", cost: 20, requires: ["er3-r1-4"], description: "Passiva. Injeta 1 Símbolo de Corrupção [C] permanente na ficha do agressor.", dx: -80, dy: -30 },

    // RAMO 2: O DIRETOR DO TEATRO MÍTICO
    { id: "er3-r2-1", label: "Lenda dos Nove Sóis", tier: "base", cost: 30, requires: ["er_core_3"], description: "Completa (12 PE + 3 Frags, 50m). Nuvens/ilusões evaporam. Trevas/Demônios sofrem 20 + 8d12 Seca/Luz.", dx: -10, dy: -225 },
    { id: "er3-r2-1a", label: "Deserto Físico", tier: "support", cost: 20, requires: ["er3-r2-1"], description: "Passiva. Magias de Cura e Regeneração Inimiga são zeradas no raio por 2 rodadas.", dx: 0, dy: -90 },
    { id: "er3-r2-1b", label: "Combustão do Piche", tier: "support", cost: 20, requires: ["er3-r2-1"], description: "Modificador. Invocação Sombria/Abismo do Boss é apagada e ele sofre 3d10 Fogo Sagrado.", dx: -80, dy: -35 },
    { id: "er3-r2-2", label: "O Pato Feio", tier: "base", cost: 30, requires: ["er_core_3"], description: "Bônus (8 PE + 2 Frags, 2 rds). Vira Informação Intangível: Imune a dano físico e +3 Sucessos nas magias.", dx: 120, dy: -210 },
    { id: "er3-r2-2a", label: "Voo da Informação", tier: "support", cost: 20, requires: ["er3-r2-2"], description: "Modificador. Deslocamento Triplicado; atravessa estruturas e escudos sem sofrer colisão.", dx: 80, dy: -35 },
    { id: "er3-r2-2b", label: "Canção Feixe Estelar", tier: "support", cost: 20, requires: ["er3-r2-2"], description: "Reação. Ao expirar o encanto, dispara relâmpago de 4d10 Dano Astral nas costas de um alvo.", dx: 10, dy: -95 },
    { id: "er3-r2-3", label: "Rumpelstiltskin", tier: "base", cost: 30, requires: ["er_core_3"], description: "Principal (6 PE + 2 Frags). Descobre Nome Verdadeiro de invocação/sub-chefe: Silenciado/Subjugado por 3 rds.", dx: 220, dy: -120 },
    { id: "er3-r2-3a", label: "Dívida de Ouro", tier: "support", cost: 20, requires: ["er3-r2-3"], description: "Passiva. Monstro subjugado perde 1d10 PE por turno, transferindo tudo para sua reserva.", dx: 85, dy: -45 },
    { id: "er3-r2-3b", label: "Rasgar o Roteiro", tier: "support", cost: 20, requires: ["er3-r2-3"], description: "Modificador. Decreta fim da criatura subjugada (<Seq 2): causa 5d12 Ruptura rachando-a ao meio.", dx: 20, dy: -92 },
    { id: "er3-r2-4", label: "Fábula da Fornalha", tier: "base", cost: 30, requires: ["er_core_3"], description: "Ritual Rápido (8 PE, 10m). Emboscada astral: atrai lacaios que sofrem 3d10 Fogo Sagrado/turno.", dx: 240, dy: -10 },
    { id: "er3-r2-4a", label: "Pão Envenenado", tier: "support", cost: 20, requires: ["er3-r2-4"], description: "Passiva. Inimigos que escapam da fornalha sofrem -1 Dado em todas as rolagens.", dx: 85, dy: 30 },
    { id: "er3-r2-4b", label: "Sacrifício Rápido", tier: "support", cost: 20, requires: ["er3-r2-4"], description: "Reação (+1 Frag). Se 3+ prisioneiros aglomerados, explode fornalha causando 5d10 Fixo em Área.", dx: 60, dy: -80 },

    // RAMO 3: O GRIMÓRIO VIVO
    { id: "er3-r3-1", label: "Voz Sábio Oculto", tier: "base", cost: 40, requires: ["er_core_3"], description: "Principal (8 PE + 2 Frags). Torrente de conhecimento no Boss: 7d12 Psíquico Agravado e Paralisado/Sufocado.", dx: 230, dy: 20 },
    { id: "er3-r3-1a", label: "Preço do Saber", tier: "support", cost: 25, requires: ["er3-r3-1"], description: "Modificador. Sob falha do Boss, obriga a anexar 2 Símbolos de Corrupção [C] na ficha dele.", dx: 85, dy: -30 },
    { id: "er3-r3-1b", label: "Coleta de Dados", tier: "support", cost: 25, requires: ["er3-r3-1"], description: "Passiva. Absorve o curto-circuito inimigo, gerando 3 Fragmentos do Oculto instantâneos.", dx: 65, dy: -80 },
    { id: "er3-r3-2", label: "Corpo de Informação", tier: "base", cost: 40, requires: ["er3-r3-1"], description: "Reação (6 PE + 1 Frag). Desintegra em dados ao sofrer ataque: 0 Dano e remonta a até 15m.", dx: 170, dy: 140 },
    { id: "er3-r3-2a", label: "Vírus de Código", tier: "support", cost: 25, requires: ["er3-r3-2"], description: "Modificador. Ataque que atravessa seu corpo reflete 4d10 Força Mágica no agressor.", dx: 80, dy: -45 },
    { id: "er3-r3-2b", label: "Leitura de Colisão", tier: "support", cost: 25, requires: ["er3-r3-2"], description: "Passiva. Colhe +3 Sucessos Automáticos para usar na próxima defesa contra esse Boss.", dx: 15, dy: -95 },
    { id: "er3-r3-3", label: "Aritmética Destino", tier: "base", cost: 40, requires: ["er_core_3"], description: "Bônus (6 PE + 2 Frags). Edita números: Divisão reduz durações do Boss / Multiplicação triplica feitiço aliado.", dx: 40, dy: 220 },
    { id: "er3-r3-3a", label: "Fração Atributos", tier: "support", cost: 25, requires: ["er3-r3-3"], description: "Modificador. Corta 50% do Deslocamento e Dano Físico do Boss por 2 rodadas.", dx: -85, dy: -40 },
    { id: "er3-r3-3b", label: "Prog. Geométrica", tier: "support", cost: 25, requires: ["er3-r3-3"], description: "Passiva. Cada Sucesso no seu feitiço atira +1 Dado Extra de Dano (d12) em cascata (máx +5d12).", dx: 0, dy: -95 },
    { id: "er3-r3-4", label: "Corte Fio Místico", tier: "base", cost: 40, requires: ["er_core_3"], description: "Principal (8 PE, 30m). Decepa Fio de Prata que liga o Boss a Artefato ou Invocação, anulando a posse.", dx: -100, dy: 210 },
    { id: "er3-r3-4a", label: "Fio Emaranhado", tier: "support", cost: 25, requires: ["er3-r3-4"], description: "Modificador (+3 PE). Amarra o fio em si mesmo, tomando controle do Artefato/Arma inimiga.", dx: -60, dy: 50 },
    { id: "er3-r3-4b", label: "Choque Destino Morto", tier: "support", cost: 25, requires: ["er3-r3-4"], description: "Passiva. Romper amarras causa 5d10 Dano de Ruptura (Mental) no crânio do Boss.", dx: 30, dy: 80 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-eremita",
  seqNum: 2,
  label: "O Sábio",
  focus: "Reescrita do Corpo e Injeção de Conhecimento",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "er_core_2", label: "O Sábio", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Código Fonte Místico e Autoridade da Educação. Nodos base custam 40 PA, Evoluções 25 PA.", dx: 0, dy: 0 },

    // RAMO 1: O CÓDIGO FONTE MÍSTICO
    { id: "er2-r1-1", label: "Compilação Quimérica", tier: "base", cost: 40, requires: ["er_core_2"], description: "Bônus (6 PE + 2 Frags). Anexa conceito de magia à biologia, permitindo conjurá-la como Livre.", dx: -220, dy: -140 },
    { id: "er2-r1-1a", label: "Ctrl+Z Conhecimento", tier: "support", cost: 25, requires: ["er2-r1-1"], description: "Reação (+1 Frag). Recompila corpo: cura 5d10 PV e ignora amputações.", dx: -80, dy: -55 },
    { id: "er2-r1-1b", label: "Assimilação Ameaças", tier: "support", cost: 25, requires: ["er2-r1-1"], description: "Reação. Absorve 100% de Magia Elemental inimiga e ganha o direito de atirá-la de volta.", dx: -70, dy: 70 },
    { id: "er2-r1-2", label: "O Falso Arquivo", tier: "base", cost: 40, requires: ["er_core_2"], description: "Reação (8 PE). Entrega Arquivo Falso à Ultimate inimiga: anula 100% de Dano e rematerializes longe.", dx: -130, dy: -230 },
    { id: "er2-r1-2a", label: "Sensação Impossível", tier: "support", cost: 25, requires: ["er2-r1-2"], description: "Modificador. Hackeia sentidos do Boss: causa 4d10 Psíquico Irredutível/turno.", dx: -20, dy: -95 },
    { id: "er2-r1-2b", label: "Mundo do Espelho", tier: "support", cost: 25, requires: ["er2-r1-2"], description: "Passiva. Usa espelhos e reflexos para se mover a quilômetros no mesmo instante.", dx: -90, dy: -20 },
    { id: "er2-r1-3", label: "Reencenação Ocultamento", tier: "base", cost: 40, requires: ["er_core_2"], description: "Ritual (10 PE + 4 Frags). Backup de integridade: se cair a 0 PV, ressuscita. Custo: +3 [C].", dx: -240, dy: -10 },
    { id: "er2-r1-3a", label: "Amnésia Causalidade", tier: "support", cost: 25, requires: ["er2-r1-3"], description: "Passiva. Deleta evento de morte da mente do Boss: primeiro ataque pós-retorno é Crítico Surpresa.", dx: -85, dy: -50 },
    { id: "er2-r1-3b", label: "Arquivo Corrompido", tier: "support", cost: 25, requires: ["er2-r1-3"], description: "Modificador Morte. Cadáver vira bomba: explode causando 10d12 Entrópico (retorno em 24h).", dx: -60, dy: 80 },
    { id: "er2-r1-4", label: "Desvendar a Matriz", tier: "base", cost: 40, requires: ["er_core_2"], description: "Principal (5 PE + 1 Frag). Revela saída instantânea de labirintos, prisões ou Lair Actions.", dx: -180, dy: 100 },
    { id: "er2-r1-4a", label: "Redirecionar Labirinto", tier: "support", cost: 25, requires: ["er2-r1-4"], description: "Modificador (+3 PE). Inverte o labirinto/domínio inimigo, trancando o próprio criador lá dentro.", dx: -60, dy: 50 },
    { id: "er2-r1-4b", label: "Rasgar Ilusão Fática", tier: "support", cost: 25, requires: ["er2-r1-4"], description: "Passiva. Apaga a informação de Clones e Invocações inimigas (Insta-Kill nas miragens).", dx: -80, dy: -30 },

    // RAMO 2: A AUTORIDADE DA EDUCAÇÃO
    { id: "er2-r2-1", label: "Injeção Conhecimento", tier: "base", cost: 40, requires: ["er_core_2"], description: "Principal (8 PE). Download forçado no Boss: Dano de Sanidade por Sucesso e Atordoado (Stun).", dx: -10, dy: -225 },
    { id: "er2-r2-1a", label: "Carga Sábio Oculto", tier: "support", cost: 25, requires: ["er2-r2-1"], description: "Modificador. Se Boss falhar em Vontade, obriga a anexar 2 Símbolos [C] na ficha dele.", dx: 0, dy: -90 },
    { id: "er2-r2-1b", label: "Educação em Massa", tier: "support", cost: 25, requires: ["er2-r2-1"], description: "Modificador (+2 Frags). Transmite injeção em área (20m), atordoando toda a infantaria inimiga.", dx: -80, dy: -35 },
    { id: "er2-r2-2", label: "Olhar do Descontrole", tier: "base", cost: 40, requires: ["er_core_2"], description: "Completa (12 PE + 4 Frags). Chuva de olhos de latão: 12d12 Psíquico Agravado e injeta todos os [C] no Boss.", dx: 120, dy: -210 },
    { id: "er2-r2-2a", label: "Fraqueza Mente Instável", tier: "support", cost: 25, requires: ["er2-r2-2"], description: "Passiva. Se alvo já possuir [C], dobra os Sucessos [S] da rolagem.", dx: 80, dy: -35 },
    { id: "er2-r2-2b", label: "Gravidade dos Olhos", tier: "support", cost: 25, requires: ["er2-r2-2"], description: "Modificador. Olhos no chão viram Terreno Difícil e aplicam Condição Confuso nos alvos.", dx: 10, dy: -95 },
    { id: "er2-r2-3", label: "O Atraso Causal", tier: "base", cost: 40, requires: ["er_core_2"], description: "Reação (6 PE). Injeta Lag no Ultimate do Boss: congela o feitiço no tempo por 1 rodada.", dx: 220, dy: -120 },
    { id: "er2-r2-3a", label: "Perda de Pacotes", tier: "support", cost: 25, requires: ["er2-r2-3"], description: "Passiva. Quando o feitiço do Boss descongelar no próximo turno, seu Dano é reduzido em 50%.", dx: 85, dy: -45 },
    { id: "er2-r2-3b", label: "Engasgo Premonição", tier: "support", cost: 25, requires: ["er2-r2-3"], description: "Modificador. Adulteração contra Videntes: falseia premonições do Boss cegando sua tática.", dx: 20, dy: -92 },
    { id: "er2-r2-4", label: "Epifania do Gatilho", tier: "base", cost: 40, requires: ["er_core_2"], description: "Passiva (0 PE). Mestre é obrigado a declarar intenção e alvo da Ação Principal do Boss antes de rolar.", dx: 240, dy: -10 },
    { id: "er2-r2-4a", label: "Atalho da Fuga", tier: "support", cost: 25, requires: ["er2-r2-4"], description: "Modificador (+3 Frags). Dá Reação Livre para todos os aliados se moverem fora do AoE antes da detonação.", dx: 85, dy: 30 },
    { id: "er2-r2-4b", label: "Contragolpe Futuro", tier: "support", cost: 25, requires: ["er2-r2-4"], description: "Reação (+2 Frags). Dispara Ataque de Oportunidade Punitivo (+2 Dados) antes do Boss agir.", dx: 60, dy: -80 },

    // RAMO 3: O GRIMÓRIO VIVO (REPETIDO COM PODER SÁBIO)
    { id: "er2-r3-1", label: "Voz Sábio - Sábio", tier: "base", cost: 40, requires: ["er_core_2"], description: "Principal (8 PE + 2 Frags). Torrente Psíquica: 25 + 6d12 Psíquico e Sufocado por Informação.", dx: 230, dy: 20 },
    { id: "er2-r3-1a", label: "Preço do Saber II", tier: "support", cost: 25, requires: ["er2-r3-1"], description: "Modificador. Anexa 2 Símbolos [C] na ficha do Boss.", dx: 85, dy: -30 },
    { id: "er2-r3-1b", label: "Coleta Dados II", tier: "support", cost: 25, requires: ["er2-r3-1"], description: "Passiva. Gera 3 Fragmentos do Oculto no impacto.", dx: 65, dy: -80 },
    { id: "er2-r3-2", label: "Corpo Informação II", tier: "base", cost: 40, requires: ["er2-r3-1"], description: "Reação (6 PE + 1 Frag). Evasão de 15m e zero dano ao desintegrar em dados.", dx: 170, dy: 140 },
    { id: "er2-r3-2a", label: "Vírus de Código II", tier: "support", cost: 25, requires: ["er2-r3-2"], description: "Modificador. Reflete 4d10 + 10 Dano Fixo no agressor.", dx: 80, dy: -45 },
    { id: "er2-r3-2b", label: "Leitura Colisão II", tier: "support", cost: 25, requires: ["er2-r3-2"], description: "Passiva. +3 Sucessos Automáticos em defesas futuras contra o mesmo Boss.", dx: 15, dy: -95 },
    { id: "er2-r3-3", label: "Aritmética Destino II", tier: "base", cost: 40, requires: ["er_core_2"], description: "Bônus (6 PE + 2 Frags). Divisão reduz tempo de escudos / Multiplicação triplica raio perfurante.", dx: 40, dy: 220 },
    { id: "er2-r3-3a", label: "Fração Atributos II", tier: "support", cost: 25, requires: ["er2-r3-3"], description: "Modificador. Reduz 50% de Força e Deslocamento do Boss por 2 rodadas.", dx: -85, dy: -40 },
    { id: "er2-r3-3b", label: "Prog. Geométrica II", tier: "support", cost: 25, requires: ["er2-r3-3"], description: "Passiva. +1d12 Extra por Sucesso em cascata (máx 5d12).", dx: 0, dy: -95 },
    { id: "er2-r3-4", label: "Corte Fio Místico II", tier: "base", cost: 40, requires: ["er2-r3-4"], description: "Principal (8 PE). Corta Fio de Prata e anula posse de Artefato/Invocação do Boss.", dx: -100, dy: 210 },
    { id: "er2-r3-4a", label: "Fio Emaranhado II", tier: "support", cost: 25, requires: ["er2-r3-4"], description: "Modificador (+3 PE). Amarra a arma do Boss à sua própria alma, forçando-a a bater nos capangas.", dx: -60, dy: 50 },
    { id: "er2-r3-4b", label: "Choque Destino II", tier: "support", cost: 25, requires: ["er2-r3-4"], description: "Passiva. Causa 20 + 4d10 Dano de Ruptura (Mental) no crânio do Boss.", dx: 30, dy: 80 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-eremita",
  seqNum: 1,
  label: "O Imperador do Conhecimento",
  focus: "Controle Absoluto de Dados e Invasão Sistemática",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "er_core_1", label: "Imperador Conhecimento", tier: "core", cost: 0, requires: [], description: "Núcleo da Constelação: Fabricante de Blasfêmias, Professor do Abismo e Singularidade dos Dados. Nodos base 50 PA, Evoluções 30 PA.", dx: 0, dy: 0 },

    // RAMO 1: O FABRICANTE DE BLASFÊMIAS
    { id: "er1-r1-1", label: "Cartas da Blasfêmia", tier: "base", cost: 50, requires: ["er_core_1"], description: "Ritual (10 PE + 3 Frags). Instala matriz de outro Caminho em aliado: ganha feitiços e +2 Sucessos Automáticos.", dx: -220, dy: -140 },
    { id: "er1-r1-1a", label: "Corrupção Deusa Mãe", tier: "support", cost: 30, requires: ["er1-r1-1"], description: "Passiva. Sonda mental contra o aliado revida com 10d12 Psíquico e 2 [C] no Boss.", dx: -80, dy: -55 },
    { id: "er1-r1-1b", label: "Sinergia Assinatura", tier: "support", cost: 30, requires: ["er1-r1-1"], description: "Modificador. Se a carta for do mesmo Caminho do aliado, dobra a Potência de Sucessos por 3 rds.", dx: -70, dy: 70 },
    { id: "er1-r1-2", label: "Compilação Magia Bruta", tier: "base", cost: 50, requires: ["er_core_1"], description: "Principal (12 PE + 2 Frags, 50m). Mescla 2 elementos antagônicos em fuzilamento bruto de 15d12 Dano Híbrido.", dx: -130, dy: -230 },
    { id: "er1-r1-2a", label: "Análise Contramedida", tier: "support", cost: 30, requires: ["er1-r1-2"], description: "Modificador. Ignora 100% da Armadura Física ou Defesa Mágica (RD) do alvo.", dx: -20, dy: -95 },
    { id: "er1-r1-2b", label: "Reciclagem Pacotes", tier: "support", cost: 30, requires: ["er1-r1-2"], description: "Reação. Se o feitiço errar, reabsorve o código recuperando 5 PE e 2 Fragmentos.", dx: -90, dy: -20 },
    { id: "er1-r1-3", label: "Avatar de Conceitos", tier: "base", cost: 50, requires: ["er_core_1"], description: "Reação (8 PE). Vira Avatar 2D dentro de grimório/objeto de aliado: Imune a Dano e conjura suportes.", dx: -240, dy: -10 },
    { id: "er1-r1-3a", label: "Injeção Surpresa", tier: "support", cost: 30, requires: ["er1-r1-3"], description: "Modificador. Primeiro ataque ao voltar para 3D é Surpresa Absoluta (0 Esquiva) +4 Sucessos.", dx: -85, dy: -50 },
    { id: "er1-r1-3b", label: "Limpeza Arquivos", tier: "support", cost: 30, requires: ["er1-r1-3"], description: "Passiva. Ao voltar a 3D, deleta venenos, doenças divinas, sangramentos e maldições da ficha.", dx: -60, dy: 80 },
    { id: "er1-r1-4", label: "Compressão Astral", tier: "base", cost: 50, requires: ["er_core_1"], description: "Bônus (6 PE + 1 Frag). Zipagem de aliado: vira fluxo de dados flutuantes e cruza abismos/escudos sem colisão.", dx: -180, dy: 100 },
    { id: "er1-r1-4a", label: "Descompressão Tática", tier: "support", cost: 30, requires: ["er1-r1-4"], description: "Modificador. Descomprime guerreiro pesado sobre o Boss: causa 6d10 Dano de Colisão Absoluto.", dx: -60, dy: 50 },
    { id: "er1-r1-4b", label: "Criptografia Trânsito", tier: "support", cost: 30, requires: ["er1-r1-4"], description: "Passiva. Assinatura espiritual vira 0; infiltra em instalações sem engatilhar armadilhas.", dx: -80, dy: -30 },

    // RAMO 2: O PROFESSOR DO ABISMO
    { id: "er1-r2-1", label: "Sobrecarga Acadêmica", tier: "base", cost: 50, requires: ["er_core_1"], description: "Principal (10 PE + 2 Frags). Mental DDOS: 10d12 Sanidade no Boss e Atordoado Absoluto (Stun).", dx: -10, dy: -225 },
    { id: "er1-r2-1a", label: "Corrupção Disco Rígido", tier: "support", cost: 30, requires: ["er1-r2-1"], description: "Modificador. Injeta 3 [C] no Boss e deleta 1 Magia da ficha dele permanentemente.", dx: 0, dy: -90 },
    { id: "er1-r2-1b", label: "Aula Magna (Spam)", tier: "support", cost: 30, requires: ["er1-r2-1"], description: "Modificador (+2 Frags). Expande DDOS em raio de 30m: implode testas da infantaria (Insta-Kill coletivo).", dx: -80, dy: -35 },
    { id: "er1-r2-2", label: "Ataque Man-in-Middle", tier: "base", cost: 50, requires: ["er_core_1"], description: "Reação (8 PE + 1 Frag). Intercepta ordem do Boss: faz lacaios fuzilarem o próprio Mestre.", dx: 120, dy: -210 },
    { id: "er1-r2-2a", label: "Isolamento Roteador", tier: "support", cost: 30, requires: ["er1-r2-2"], description: "Modificador (+2 PE). Deixa o Boss Ilhado: impedido de passar domínios ou receber buffs.", dx: 80, dy: -35 },
    { id: "er1-r2-2b", label: "Phishing Místico", tier: "support", cost: 30, requires: ["er1-r2-2"], description: "Passiva. Sucessos do ataque acidental revertem em curto-circuito de 4d10 Dano de Éter no Mestre.", dx: 10, dy: -95 },
    { id: "er1-r2-3", label: "Extração Código Vital", tier: "base", cost: 50, requires: ["er_core_1"], description: "Principal (8 PE). Extirpa Passiva/Imunidade da ficha do Boss e a condensa em esfera de luz.", dx: 220, dy: -120 },
    { id: "er1-r2-3a", label: "Injeção de Malware", tier: "support", cost: 30, requires: ["er1-r2-3"], description: "Modificador (+3 PE). Implanta Vulnerabilidade Fatal: Boss sofre o Dobro de Sucessos daquele elemento.", dx: 85, dy: -45 },
    { id: "er1-r2-3b", label: "Decodificar Esfera", tier: "support", cost: 30, requires: ["er1-r2-3"], description: "Bônus. Esmaga esfera: recupera 100% dos PEs e gera 4 Fragmentos do Oculto.", dx: 20, dy: -92 },
    { id: "er1-r2-4", label: "Epifania do Fim", tier: "base", cost: 50, requires: ["er_core_1"], description: "Reação Passiva (10 PE + 2 Frags). Mostra o Apocalipse ao Boss: se falhar Vontade, ele aborta a magia e foge.", dx: 240, dy: -10 },
    { id: "er1-r2-4a", label: "O Atraso Fatal", tier: "support", cost: 30, requires: ["er1-r2-4"], description: "Modificador. Se Boss forçar o ataque, hesitação reduz -4 Sucessos da potência líquida dele.", dx: 85, dy: 30 },
    { id: "er1-r2-4b", label: "Janela de Ascensão", tier: "support", cost: 30, requires: ["er1-r2-4"], description: "Modificador. Terror expõe retaguarda: toda a Party ganha Vantagem e +2 Dados no próximo ataque.", dx: 60, dy: -80 },

    // RAMO 3: A SINGULARIDADE DOS DADOS
    { id: "er1-r3-1", label: "Avatar Tinta e Conceito", tier: "base", cost: 50, requires: ["er_core_1"], description: "Movimento (6 PE + 1 Frag). Pula para dentro de objeto/grimório: Imune a Dano e conjura magias de dentro.", dx: 230, dy: 20 },
    { id: "er1-r3-1a", label: "Saída Surpresa", tier: "support", cost: 30, requires: ["er1-r3-1"], description: "Modificador. Ao sair da tinta: Ataque Surpresa Perfeito (0 Esquiva), +2d12 e +4 Sucessos.", dx: 85, dy: -30 },
    { id: "er1-r3-1b", label: "Assassinato pela Tinta", tier: "support", cost: 30, requires: ["er1-r3-1"], description: "Modificador (+3 PE). Hospeda na arma do Boss: ele sofre 4d10 Psíquico/turno ao segurar.", dx: 65, dy: -80 },
    { id: "er1-r3-2", label: "Torrente de Informação", tier: "base", cost: 50, requires: ["er1-r3-1"], description: "Principal (10 PE + 2 Frags). Comprime 3 aliados em dados: ganham Voo Perfeito e atravessam paredes.", dx: 170, dy: 140 },
    { id: "er1-r3-2a", label: "Checksum Integridade", tier: "support", cost: 30, requires: ["er1-r3-2"], description: "Passiva. Ao descomprimir, purga venenos/sangramentos e cura 4d10 PV em cada aliado.", dx: 80, dy: -45 },
    { id: "er1-r3-2b", label: "Descompressão Letal", tier: "support", cost: 30, requires: ["er1-r3-2"], description: "Modificador (+2 PE). Drop-Pod sobre o Boss: esmaga alvo causando 8d12 Gravidade Absoluta.", dx: 15, dy: -95 },
    { id: "er1-r3-3", label: "Égide do Sábio", tier: "base", cost: 50, requires: ["er_core_1"], description: "Passiva Área (50m). Firewall: proíbe Mestre de exigir Testes de Sanidade ou dar [C] ambientais.", dx: 40, dy: 220 },
    { id: "er1-r3-3a", label: "Espelho Refletor", tier: "support", cost: 30, requires: ["er1-r3-3"], description: "Reação (+4 PE). Reflete invasão mental: agressor sofre 5d12 Psíquico e 3 [C] inevitáveis.", dx: -85, dy: -40 },
    { id: "er1-r3-3b", label: "Mineração de Dados", tier: "support", cost: 30, requires: ["er1-r3-3"], description: "Passiva. Ataques mentais bloqueados pelo firewall geram 2 Fragmentos do Oculto.", dx: 0, dy: -95 },
    { id: "er1-r3-4", label: "Arquitetura de Fuga", tier: "base", cost: 50, requires: ["er_core_1"], description: "Principal (8 PE). Abre porta invisível no labirinto/domínio, reposicionando o grupo a 30m.", dx: -100, dy: 210 },
    { id: "er1-r3-4a", label: "Subversão Criptografia", tier: "support", cost: 30, requires: ["er1-r3-4"], description: "Modificador (+3 Frags). Confisca domínio inimigo: passa a curar 2d10 PV/turno na Party e dar 4d10 no Boss.", dx: -60, dy: 50 },
    { id: "er1-r3-4b", label: "Espelho Executor", tier: "support", cost: 30, requires: ["er1-r3-4"], description: "Passiva. Fenda gravitacional suga lacaios inimigos adjacentes, causando 5d10 Dano Espacial.", dx: 30, dy: 80 }
  ]
};

export const EREMITA_PATH: Path = {
  id: "eremita",
  label: "Caminho do Eremita",
  god: "The Hidden Sage",
  description: "O caminho do segredo, da geometria e da regra mágica universal.",
  color: "#9333ea",
  dimColor: "rgba(147, 51, 234, 0.2)",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "ker9-k1", label: "ONISCIÊNCIA FRAGMENTADA", cost: 20, requires: ["er9-r1-1"], description: "Visão total de PV e ações de todos (20m). Preço: Sanidade.", dxOffset: 150, dyOffset: -400 },
    { id: "ker9-k2", label: "FAMILIAR PERMANENTE", cost: 20, requires: ["er9-r2-1"], description: "Espírito Menor ligado para sempre; comunicação telepática (1km).", dxOffset: 150, dyOffset: -400 },
    { id: "ker9-k3", label: "FORJA DA ALMA", cost: 20, requires: ["er9-r3-1"], description: "Cria Artefato Selado G3 permanente sacrificando 5 PV Máx.", dxOffset: 150, dyOffset: -400 },
    { id: "ker9-k4", label: "CONHECIMENTO PERIGOSO", cost: 20, requires: ["er9-r4-1"], description: "Redireciona maldição de perseguição do Sábio p/ inimigo.", dxOffset: 150, dyOffset: -400 },
    { id: "ker9-k5", label: "MESTRE PREPARAÇÃO", cost: 20, requires: ["er9-r5-1"], description: "Cria 3 encantos físicos p/ usar como Ação Bônus em combate.", dxOffset: 150, dyOffset: -400 },
    { id: "ker9-k6", label: "PORTA ENTRE MUNDOS", cost: 20, requires: ["er9-r6-1"], description: "Rasga portal p/ escape total (1x sessão). Destino aleatório.", dxOffset: 150, dyOffset: -400 },

    { id: "ker8-k1", label: "EQUAÇÃO DA MORTE", cost: 20, requires: ["er8-r1-1"], description: "Crítico vs alvo analisado causa Falha Sistêmica (AR vira 0).", dxOffset: 150, dyOffset: -400 },
    { id: "ker8-k2", label: "LUTADOR POLÍMATA", cost: 20, requires: ["er8-r2-1", "er8-r2-2"], description: "Troca postura (Ação Livre). Postura Quimera (ambos bônus).", dxOffset: 150, dyOffset: -400 },
    { id: "ker8-k3", label: "DESVIO DO DESTINO", cost: 20, requires: ["er8-r3-1"], description: "Reação (Reduz PV a 0): Anula ação fatal e teletransporta 10m.", dxOffset: 150, dyOffset: -400 },
    { id: "ker8-k4", label: "TRANCE SÁBIO GUERREIRO", cost: 20, requires: ["er8-r4-1"], description: "PV 0 não derruba; continua lutando por INT turnos.", dxOffset: 150, dyOffset: -400 },

    { id: "ker7-k1", label: "ACELERAÇÃO ARCANA", cost: 20, requires: ["er7-r1-1"], description: "Conjura magias elementais como Ação Bônus sem catalisador.", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-k2", label: "DOMINADOR DE ZONAS", cost: 20, requires: ["er7-r2-1"], description: "Funde magias de área (ex: Relâmpago + Água = Choque em Área).", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-k3", label: "CÓDIGO-FONTE DO MUNDO", cost: 20, requires: ["er7-r3-1"], description: "Ao copiar magia, alvo sofre Amnésia Mágica (esquece o poder).", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-k4", label: "FORJA PROFANA", cost: 20, requires: ["er7-r4-1"], description: "Cria Artefato Selado G3 permanente consumindo 10 PA e Característica.", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-k5", label: "ALQUIMIA SANGUE", cost: 20, requires: ["er7-r1-1", "er7-r4-1"], description: "Usa sangue p/ omitir tempo e ganhar Vantagem Máxima. Risco!!", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-k6", label: "EQUAÇÃO COMBATE", cost: 20, requires: ["er7-r1-2", "er8-r1-1"], description: "Mão Invisível nunca erra alvo analisado e bloqueia mov. via Reação.", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-r7", label: "BIBLIOTECÁRIO DESASTRES", cost: 20, requires: ["er7-r1-1", "er7-r1-3"], description: "Mistura 2 componentes p/ feitiço massivo (Soma dano/efeitos).", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-r8", label: "SENHOR DOS ESPELHOS", cost: 20, requires: ["er7-r3-2"], description: "Reação: Anula ataque transformando-se em pó; teleporte p/ pó preparado.", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-r9", label: "FORJA RITUALÍSTICA", cost: 20, requires: ["er7-r3-1", "er8-r4-1"], description: "Cria Poções de Habilidade (uso único) de Seq 9/8 p/ aliados.", dxOffset: 150, dyOffset: -400 },
    { id: "ker7-r10", label: "SILENCIADOR COSMOS", cost: 20, requires: ["er7-r1-1"], description: "Bônus: Estática espiritual dá 50% chance de falha em magias inimigas.", dxOffset: 150, dyOffset: -400 },

    // SEQ 6: O PROFESSOR DE PERGAMINHOS
    { id: "ker6-k1", label: "A PÁGINA INFINITA", cost: 20, requires: ["er6-r1-1", "er6-r3-2"], description: "Overcast (3x PE + 2 Frags) em magia regular/básica impede pergaminho de queimar (permanente)." },
    { id: "ker6-k2", label: "O PROTOCOLO LICH", cost: 20, requires: ["er6-r2-1", "er6-r2-2"], description: "Magnum Opus: Pergaminho cópia de alma salva sua vida a 0 PV (resurge com 1 PV no cofre, perde Frags)." },
    { id: "ker6-k3", label: "O BIBLIOTECÁRIO DA PRAGA", cost: 20, requires: ["er6-r1-2", "er6-r3-1"], description: "Dual-cast de Dano/Debuff infecta alvo como malware: repete metade dos efeitos a cada turno (Vontade DT 4)." },

    // SEQ 5: O MESTRE DAS CONSTELAÇÕES
    { id: "ker5-k1", label: "O NAVEGANTE DO LEVIATÃ", cost: 20, requires: ["er5-r3-3", "er5-r2-2"], description: "Ação Completa (8 PE + 3 Frags): Ciclone estelar teleporta pedaço geográfico e aliados a quilômetros de distância (Exausto por 24h)." },
    { id: "ker5-k2", label: "O ECLIPSE DE ÂMBAR", cost: 20, requires: ["er5-r1-2", "er5-r1-1"], description: "Bônus (2 Frags): Invoca Pilar de Aniquilação dentro de Gaiola de Âmbar. Falha automática de esquiva, dano máximo dobrado." },
    { id: "ker5-k3", label: "O OLHAR DAQUELE QUE ESPREITA", cost: 20, requires: ["er_core_5", "er9-r4-1"], description: "Completa (4 Frags): Força alvo a espreitar cosmos. Vontade DT 5 ou 3d10 Dano Sanidade e Mutação. Risco: sanidade permanente." },
    { id: "ker5-k4", label: "A SALA DE ESPELHOS", cost: 20, requires: ["er5-r3-1", "er7-r3-2"], description: "Gastando 6 PE + 2 Frags por 3 rds: usa qualquer reflexo do ambiente para atirar magias ignorando cobertura (sem esquiva)." },
    { id: "ker5-k5", label: "O TEOREMA DA NULIDADE ABSOLUTA", cost: 20, requires: ["er7-r3-1", "er5-r1-1"], description: "Sucedido no contra-feitiço converte energia inimiga em cristais. Atira cristais (1d4 cada) ou absorve para PE." },

    // SEQ 4: MISTICÓLOGO
    { id: "ker4-k1", label: "O PATO FEIO", cost: 20, requires: ["er8-r1-1", "er4-r1-1"], description: "Ação Livre (1x/dia): Ativa Forma Mítica Incompleta (Biblioteca das Sombras) por 2 rodadas. Ignora solidez física e ganha Imunidade Fís." },
    { id: "ker4-k2", label: "O CONTO DA DESTRUIÇÃO", cost: 20, requires: ["er4-r2-2", "er4-r3-1"], description: "Soprar Trombeta enquanto Lança de Longinus voa causa detonação massiva de 6d10 sônico/celestial em 15m, ignorando RD." },
    { id: "ker4-k3", label: "O LABIRINTO DO DESTINO", cost: 20, requires: ["er4-r2-3", "er4-r3-2"], description: "Inimigos banidos em sua Utopia sofrem instantaneamente a traição de seus próprios equipamentos e artefatos a cada turno." },

    // SEQ 3: O CLARIVIDENTE
    { id: "ker3-k1", label: "A PROFECIA DO APOCALIPSE", cost: 50, requires: ["er3-r1-1", "er3-r2-1"], description: "Ritual Tático (12 PE + 4 Frags). Decreta que em 2 rds os 9 Sóis cairão. No 3º turno, 15d12 Luz/Seca atinge o Boss sem esquiva/armadura.", dxOffset: 150, dyOffset: -400 },
    { id: "ker3-k2", label: "O TEOREMA DA SINTAXE", cost: 50, requires: ["er3-r3-3"], description: "Reação Extrema (6 Frags). Hackeia Ultimate de área inimiga: desvia o alvo para o próprio Boss e multiplica a potência por 2.", dxOffset: 150, dyOffset: -400 },
    { id: "ker3-k3", label: "A ARCA DE ALEXANDRIA", cost: 50, requires: ["er3-r1-4", "er3-r3-4"], description: "Passiva Suprema (50m). Nenhuma habilidade furtiva, ilusão ou invisibilidade opera. Cancela bônus de acerto pelas costas/surpresa do Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "ker3-k4", label: "O ALINHAMENTO PLANETÁRIO", cost: 50, requires: ["er3-r1-3", "er5-r1-1"], description: "Ritual (15 PE, 100m). Domínio Estelar: meteoros causam 3d12 Dano/rd aleatório no inimigo e gravidade garante prioridade de iniciativa ao grupo.", dxOffset: 150, dyOffset: -400 },
    { id: "ker3-k5", label: "A OBLITERAÇÃO DO DEUS CEGO", cost: 50, requires: ["er3-r1-2", "er3-r3-1"], description: "1x/campanha (Toda Mana + todos Frags). Purga [C] e escancara a Verdade no Boss: causa 25d12 Sanidade Irredutível e 5 [C] inevitáveis (Estouro de Mutação).", dxOffset: 150, dyOffset: -400 },

    // SEQ 2: O SÁBIO
    { id: "ker2-k1", label: "TELA AZUL DA MORTE", cost: 50, requires: ["er2-r2-1", "er2-r2-3", "er2-r3-2"], description: "Reação Extrema (10 PE + 4 Frags). Congela Ultimate do Boss por 2 rds (Loading). No 3º turno resulta em Erro Fatal: magia atua como 8d12 Sanidade no Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "ker2-k2", label: "A QUIMERA DE DADOS", cost: 50, requires: ["er2-r1-1"], description: "Principal (15 PE + todos Frags). Anexa 3 Imunidades/Passivas de outros Caminhos por 3 rds; ataques causam 10d12 Dano Híbrido.", dxOffset: 150, dyOffset: -400 },
    { id: "ker2-k3", label: "O FALSO BACKUP", cost: 50, requires: ["er2-r1-2", "er2-r1-3"], description: "Reação TPK (10 PE). Golpe fatal atinge Arquivo Falso detonando Trojan: injeta 10 [C] no Boss, forçando Estouro de Mutação Crítica.", dxOffset: 150, dyOffset: -400 },
    { id: "ker2-k4", label: "A MÁQUINA DE TURING", cost: 50, requires: ["er2-r3-3"], description: "Reação Especial (15 PE + 5 Frags). Contra-feitiço divino: anula raio AoE do Boss, converte o elemento para Psíquico e devolve com o dobro da potência.", dxOffset: 150, dyOffset: -400 },
    { id: "ker2-k5", label: "A ENCICLOPÉDIA DOS MORTOS", cost: 50, requires: ["er2-r1-4", "er2-r3-4"], description: "Completa (20 PE). Força Mestre a declarar maior trauma/fraqueza da Lore do Boss; invoca o carrasco histórico causando 20d12 Psíquico e tirando imunidades.", dxOffset: 150, dyOffset: -400 },
    { id: "ker2-k6", label: "A RESPOSTA FINAL", cost: 50, requires: ["er2-r2-3", "er2-r3-2"], description: "1x/Saga (Zero PE/Frags restante). Se Boss tiver <40% HP, calcula Solução Matemática: desintegra ontologicamente a deidade (Insta-Kill Absoluto).", dxOffset: 150, dyOffset: -400 },

    // SEQ 1: O IMPERADOR DO CONHECIMENTO
    { id: "ker1-k1", label: "O BARALHO DA BLASFÊMIA", cost: 60, requires: ["er1-r1-1", "er1-r3-2"], description: "Ritual Maior (20 PE + 6 Frags). Instala 4 Cartas de Caminhos na Party: todos ganham Overclock e +3d12 Dados Míticos limpos em todas as ações.", dxOffset: 150, dyOffset: -400 },
    { id: "ker1-k2", label: "A TELA AZUL DE AKASHA", cost: 60, requires: ["er1-r2-1", "er1-r2-4"], description: "Completa (15 PE + 4 Frags). Stun Supremo de 1 rd no Boss (cancela imunidades e turnos) + 15d12 Dano de Sanidade sem esquiva.", dxOffset: 150, dyOffset: -400 },
    { id: "ker1-k3", label: "A INJEÇÃO DE ZARATUL", cost: 60, requires: ["er1-r1-2", "er1-r2-2"], description: "Pré-Combate (5 Frags). Hackeia a iniciativa: concede 1 Rodada Extra de Ataque Surpresa Total para o grupo com -50 Armadura no Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "ker1-k4", label: "O REBOOT DE CÓDIGO FONTE", cost: 60, requires: ["er1-r3-2", "er2-r1-3"], description: "Reação TPK (1x/campanha). Se a Party sofrer Wipe, o feitiço reescreve a realidade: todos ressurgem com 50% HP limpos de debuffs e [C].", dxOffset: 150, dyOffset: -400 },
    { id: "ker1-k5", label: "O FIREWALL DA DEUSA MÃE", cost: 60, requires: ["er1-r3-3", "er1-r1-4"], description: "Passiva Suprema. Se o Boss tentar rastrear fraquezas ou prever o grupo, o firewall revida com 8d12 Entrópico e 5 Símbolos [C] inevitáveis.", dxOffset: 150, dyOffset: -400 },
    { id: "ker1-k6", label: "A PERMISSÃO DE 'ROOT'", cost: 60, requires: ["er1-r1-1", "er1-r2-3"], description: "Reação Extrema 1x/sessão (15 PE + 5 Frags). Se o Boss usar Cura/Imortalidade, comuta a tag para Corrosão Autodestritiva: ele engole 12d12 Dano Mítico +5 Sucessos.", dxOffset: 150, dyOffset: -400 }
  ]
};
