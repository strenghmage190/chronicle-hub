import type { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const luaData: PathwayData = {
    category: "Goddess of Origin",
    pathway: "CAMINHO DA LUA",
    keyAttributes: "Manipulação e Destreza",
    pvBase: 10,
    pvPorAvanço: 4,
    peBase: 15,
    pePorAvanço: 5,
    vontadeBonus: 1,
    sanidade: 7,
    description: "Sob a pálida luz do luar, movem-se os filhos da noite. O Caminho da Lua é o caminho dos predadores imortais, conhecidos pelos mortais como Vampiros. Seus seguidores são seres de graça e poder sobrenaturais, mestres da sedução, da caça e do comando sobre as feras da noite.",
    domain: {
        description: "A vitalidade carmesim, o controle sobre as feras e a beleza aterrorizante da noite eterna.",
        particulas: [
            { name: "Selene", translation: "Lua", type: "Objeto/Característica", conceito: "Metamorfose, ciclos e a fria luz da noite.", exemplo: "Al Phys Selene (Transformação)." },
            { name: "Hem", translation: "Sangue", type: "Característica", conceito: "Vitalidade, linhagem e o combustível do poder.", exemplo: "Et Hem (Controlar Fluxo)." }
        ]
    },
    mecanicaUnica: {
        titulo: "A ECONOMIA DA VITAE (O SANGUE É PODER)",
        recurso: {
            nome: "Pontos de Sangue (PS)",
            descricao: "Máximo: Vigor + Nível de Sequência. Combustível para garras e balas de sangue.",
            calculoMaximo: "Vigor + 10-Sequência"
        },
        habilidades: [
            {
                titulo: "A Caçada (Gerar Sangue)",
                items: [
                    { nome: "O Beijo do Predador (Ação)", desc: "Ataque de mordida contra alvo agarrado/indefeso (1d4). Recupera 1 PS por PV causado." },
                    { nome: "Charme Tático", desc: "Usa Manipulação/Sedução em combate para aplicar Fascinado, facilitando o Beijo." }
                ]
            },
            {
                titulo: "A Arte do Sangue",
                items: [
                    { nome: "Moldar Carnificina (Reação)", custo: "1 PS", desc: "Quando alguém sofre dano letal em 5m: Escudo de Sangue (+2 AR) ou Estaca de Sangue (1d6 perfurante)." },
                    { nome: "Passo de Bruma (Movimento)", custo: "2 PS", desc: "Dissolve-se em névoa e teleporta entre sombras a até 15 metros." }
                ]
            },
            {
                titulo: "Gerenciamento de Fardos",
                items: [
                    { nome: "Regra do Frenesi", desc: "Com 0 PS, a Besta desperta (+2 Força). Ataque obrigatório à criatura com HP mais alto até recuperar 1 PS." },
                    { nome: "Regra do Véu de Sangue", desc: "Ao sol, perde 1 PS por turno. Se zerar, sofre 1d10 de Dano Agravado por turno (not regenerável sob luz)." }
                ]
            }
        ]
    },
    poderesInatos: [
        { seq: "9", nome: "Boticário", bonus: "Alquimia de Saliva. Nunca rola dados para criar poções simples; basta mastigar ervas e misturar com saliva para destilá-las em segundos.", burden: "Rastro da Flora. Musgo e flores brotam onde dorme; a vegetação reage à sua passagem, deixando uma trilha de crescimento anormal." },
        { seq: "8", nome: "Domador de Bestas", bonus: "Predador Alfa. Nunca rola para acalmar ou comandar bestas não-mágicas; elas recuam ou obedecem à sua aura de autoridade.", burden: "Fome Empática. Sente fisicamente a dor e agonia das bestas ao redor (açoites, fome); assombrado pelo sofrimento do reino animal." },
        { seq: "7", nome: "Vampiro", bonus: "Ciclo Noturno. Nunca rola para regenerar ferimentos mundanos sob o luar; a luz lunar alimenta e fecha sua carne passivamente.", burden: "Estigma do Sol. Íris permanentemente vermelhas. Sob sol direto, perde acesso a todas as curas e torna-se mecanicamente mais fraco que um humano." },
        { seq: "6", nome: "Professor de Poções", bonus: "Reagente Universal. Pode substituir componentes orgânicos por seu sangue em poções, dobrando a potência (cura/duração) ou dificuldade de resistência.", burden: "Maldição da Colheita. Sangrar em combate faz plantas ao redor crescerem de forma grotesca e predatória, atacando amigos e inimigos indiscriminadamente." },
        { seq: "5", nome: "Estudioso Escarlate", bonus: "Maré de Vitalidade. Cria área de regeneração coletiva (Maré Alta) ou de supressão total de curas (Maré Baixa) no campo de batalha.", burden: "Escravidão Lunar. Humor e custos de magia ditados pela lua. Monstrosamente forte na Lua Cheia; letárgico e custos dobrados na Lua Nova." },
        { seq: "4", nome: "Mestre Xamã", bonus: "Interseção Absoluta. Espíritos e maldições ganham massa física para você; pode agarrar um fantasma ou socar uma maldição até dissipá-la.", burden: "Sede Espiritual. Necessidade física de consumir ectoplasma para não definhar. Desenvolve anemia severa se ficar sem se alimentar no Mundo Espiritual." },
        { seq: "3", nome: "Alto Invocador", bonus: "Invocação Instantânea. Rasga o espaço usando o luar para puxar entidades de qualquer distância se tiver conexão biológica ou Nome Verdadeiro.", burden: "Chamado do Abismo. Abrir portais corre risco (definido pelo Mestre) de caronas indesejadas do cosmos (tentáculos, sussurros mutantes)." },
        { seq: "2", nome: "Doador da Vida", bonus: "Avatar da Criação. Dá vida à matéria inanimada com seu sangue. Estátuas se levantam e o chão cria bocas para morder inimigos sob seu comando.", burden: "Câncer da Criação. A vida ao seu redor sofre mutações grotescas se ficar parado; paredes criam tumores e árvores nascem com olhos. Um desastre biológico local." },
        { seq: "1", nome: "Deusa da Beleza", bonus: "Perfeição Transcendente. Imune a intenção hostil direta de Seq 2 ou inferior. Inimigos choram ou se prostram diante de sua beleza impossível.", burden: "Cálice da Perfeição. Atrai a fome das estrelas. Só regenera sugando vitalidade de outros, murchando flores e envelhecendo jovens em sua presença." },
        { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
    ],
    sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-lua",
  seqNum: 9,
  label: "Boticário",
  focus: "Alquimia e Vitalidade",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "lu_core_9", label: "Boticário", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Alquimia de Saliva. Nunca rola dados para criar poções simples; basta mastigar ervas e misturar com saliva para destilá-las em segundos. Fardo: Rastro da Flora. Musgo e flores brotam onde dorme; a vegetação reage à sua passagem, deixando uma trilha de crescimento anormal.", dx: 0, dy: 0 },
    // RAMO 1: MESTRE POÇÕES (NW)
    { id: "lu9-r1-1", label: "Extrato Restaurador", tier: "base", cost: 15, requires: ["lu_core_9"], description: "Cura 1d8+Vig e estanca sangramento. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "lu9-r1-1a", label: "Mistura Analgésica", tier: "support", cost: 10, requires: ["lu9-r1-1"], description: "Ignora penalidades de 'Ferimento Grave' na cena.", dx: -85, dy: -55 },
    { id: "lu9-r1-1b", label: "Drenar a Dose", tier: "support", cost: 10, requires: ["lu9-r1-1"], description: "Cura em alvo < 50% vida gera 1 Ponto de Sangue (PS).", dx: 0, dy: -95 },
    { id: "lu9-r1-2", label: "Elixir da Besta", tier: "base", cost: 15, requires: ["lu_core_9"], description: "+1 Dado For/Des/Agi por 1 cena. Custo: 2 PE.", dx: -130, dy: -230 },
    { id: "lu9-r1-2a", label: "Foco Predatório", tier: "support", cost: 10, requires: ["lu9-r1-2"], description: "Ataques corpo a corpo ganham qualidade Brutal.", dx: -85, dy: -55 },
    { id: "lu9-r1-2b", label: "Efeito Colateral", tier: "support", cost: 10, requires: ["lu9-r1-2"], description: "Fim da cena: 1d4 dano letal p/ si; 1d6 Ácido p/ adjacentes.", dx: 0, dy: -95 },

    // RAMO 2: ALQUIMIA VENENO (N)
    { id: "lu9-r2-1", label: "Unguento Tóxico", tier: "base", cost: 15, requires: ["lu_core_9"], description: "Próximo hit aplica Envenenado (-2 Ini, -1 dado). Custo: 1 PE.", dx: -10, dy: -225 },
    { id: "lu9-r2-1a", label: "Toxina Corrosiva", tier: "support", cost: 10, requires: ["lu9-r2-1"], description: "Aplica 1d4 de Dano Químico contínuo por 2 turnos.", dx: -85, dy: -55 },
    { id: "lu9-r2-1b", label: "Espalhar a Peste", tier: "support", cost: 10, requires: ["lu9-r2-1"], description: "Arremessa frasco: área vira Terreno Perigoso (Veneno).", dx: 0, dy: -95 },
    { id: "lu9-r2-2", label: "Gás do Delírio", tier: "base", cost: 15, requires: ["lu_core_9"], description: "Névoa raio 3m: Confusão por 1 turno (Vontade). Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "lu9-r2-2a", label: "Nuvem Persistente", tier: "support", cost: 10, requires: ["lu9-r2-2"], description: "Gás dura 3 turnos; reaplica teste ao entrar.", dx: -85, dy: -55 },
    { id: "lu9-r2-2b", label: "Oportunidade Predador", tier: "support", cost: 10, requires: ["lu9-r2-2"], description: "Vantagem vs alvo sob Gás; hit recupera 1 PS.", dx: 0, dy: -95 },

    // RAMO 3: SUSSURRO SELVAGEM (NE)
    { id: "lu9-r3-1", label: "Visão Etérica", tier: "base", cost: 15, requires: ["lu_core_9"], description: "Vê auras de saúde, veneno e possessão. Custo: 1 PE.", dx: 220, dy: -145 },
    { id: "lu9-r3-1a", label: "Rastrear Vitalidade", tier: "support", cost: 10, requires: ["lu9-r3-1"], description: "Vantagem (+3 dados) p/ rastrear alvo ferido por você.", dx: -85, dy: -55 },
    { id: "lu9-r3-1b", label: "Ponto de Sangria", tier: "support", cost: 10, requires: ["lu9-r3-1"], description: "Ação Mov: identifica fraqueza; -2 DT no acerto.", dx: 0, dy: -95 },
    { id: "lu9-r3-2", label: "Domesticação Botânica", tier: "base", cost: 15, requires: ["lu_core_9"], description: "Manipula plantas mundanas p/ utilidade/bloqueio. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "lu9-r3-2a", label: "Armadilha de Hera", tier: "support", cost: 10, requires: ["lu9-r3-2"], description: "Cria área 3x3m que Imobiliza o primeiro a pisar.", dx: -85, dy: -55 },
    { id: "lu9-r3-2b", label: "Colheita Primitiva", tier: "support", cost: 10, requires: ["lu9-r3-2"], description: "Gera ingredientes p/ 1 Poção de Cura ou Veneno grátis.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-lua",
  seqNum: 8,
  label: "Domador de Bestas",
  focus: "Predação e Comando",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "lu_core_8", label: "Domador de Bestas", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Predador Alfa. Nunca rola para acalmar ou comandar bestas não-mágicas; elas recuam ou obedecem à sua aura de autoridade. Fardo: Fome Empática. Sente fisicamente a dor e agonia das bestas ao redor (açoites, fome); assombrado pelo sofrimento do reino animal.", dx: 0, dy: 0 },
    // RAMO 1: MESTRE MATILHA (NW)
    { id: "lu8-r1-1", label: "O Elo Selvagem", tier: "base", cost: 15, requires: ["lu_core_8"], description: "Doma animal/monstro menor por cena. Custo: 2 PE ou 1 PS.", dx: -220, dy: -150 },
    { id: "lu8-r1-1a", label: "Sentidos Compartilhados", tier: "support", cost: 10, requires: ["lu8-r1-1"], description: "Vê/ouve através dos sentidos da criatura ligada.", dx: -85, dy: -55 },
    { id: "lu8-r1-1b", label: "Companheiro Fiel", tier: "support", cost: 10, requires: ["lu8-r1-1"], description: "Gastando 1 Vontade: animal torna-se leal permanentemente.", dx: 0, dy: -95 },
    { id: "lu8-r1-2", label: "Rugido da Besta", tier: "base", cost: 15, requires: ["lu_core_8"], description: "Cone 10m: Atordoa e Amedronta inimigos. Custo: 3 PE ou 2 PS.", dx: -130, dy: -230 },
    { id: "lu8-r1-2a", label: "Subjugação", tier: "support", cost: 10, requires: ["lu8-r1-2"], description: "Feras que falharem criticamente são ligadas ao Elo automaticamente.", dx: -85, dy: -55 },
    { id: "lu8-r1-2b", label: "Chamado da Matilha", tier: "support", cost: 10, requires: ["lu8-r1-2"], description: "Vantagem em ataques corpo a corpo p/ aliados na área.", dx: 0, dy: -95 },

    // RAMO 2: BIOLOGIA CAÇADOR (N)
    { id: "lu8-r2-1", label: "Mutação Preênsil", tier: "base", cost: 15, requires: ["lu_core_8"], description: "Garras (1d8) ou Escalar tetos/paredes. Custo: 2 PE ou 1 PS.", dx: -10, dy: -225 },
    { id: "lu8-r2-1a", label: "Escamas de Répteis", tier: "support", cost: 10, requires: ["lu8-r2-1"], description: "Nova mutação: +2 de Armadura Natural p/ a cena.", dx: -85, dy: -55 },
    { id: "lu8-r2-1b", label: "Bote do Predador", tier: "support", cost: 10, requires: ["lu8-r2-1"], description: "Salto final de 2m in investida confere +2 de dano.", dx: 0, dy: -95 },
    { id: "lu8-r2-2", label: "Rastro de Sangue", tier: "base", cost: 15, requires: ["lu_core_8"], description: "Passivo: +3 dados p/ rastrear qualquer alvo ferido.", dx: 120, dy: -210 },
    { id: "lu8-r2-2a", label: "Fome Cega", tier: "support", cost: 10, requires: ["lu8-r2-2"], description: "+1 Dado de Acerto vs alvos sangrando ou com <50% vida.", dx: -85, dy: -55 },
    { id: "lu8-r2-2b", label: "Beijo Aprimorado", tier: "support", cost: 10, requires: ["lu8-r2-2"], description: "Drenar alvo rastreado/amedrontado recupera 2 PS.", dx: 0, dy: -95 },

    // RAMO 3: ALQUIMIA ADESTRAMENTO (NE)
    { id: "lu8-r3-1", label: "Preparo Domador", tier: "base", cost: 15, requires: ["lu_core_8"], description: "Cria 3 iscas/dardos: Sono ou Fúria Aliada. Custo: 3 PE ou 2 PS.", dx: 220, dy: -145 },
    { id: "lu8-r3-1a", label: "Veneno Paralisante", tier: "support", cost: 10, requires: ["lu8-r3-1"], description: "Dardo Imobiliza alvo (Vigor DT 7) por 2 turnos.", dx: -85, dy: -55 },
    { id: "lu8-r3-1b", label: "Acelerador Mutação", tier: "support", cost: 10, requires: ["lu8-r3-1"], description: "Poção p/ Mascote: +1 Dano e Defesa p/ uma cena.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-lua",
  seqNum: 7,
  label: "Vampiro",
  focus: "Misticismo Escarlate e Domínio Noturno",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "lu_core_7", label: "Vampiro", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Ciclo Noturno. Nunca rola para regenerar ferimentos mundanos sob o luar; a luz lunar alimenta e fecha sua carne passivamente. Fardo: Estigma do Sol. Íris permanentemente vermelhas. Sob sol direto, perde acesso a todas as curas e torna-se mecanicamente mais fraco que um humano.", dx: 0, dy: 0 },
    // RAMO 1: DOMÍNIO SANGUE (NW)
    { id: "lu7-r1-1", label: "Garras Corrosivas", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Garras 1d8; ignora 2 AR (couro/pele). Custo: 1 PS.", dx: -220, dy: -150 },
    { id: "lu7-r1-1a", label: "Sanguessuga", tier: "support", cost: 10, requires: ["lu7-r1-1"], description: "Recupera 1 PE para cada 2 PV de dano causado pelas garras.", dx: -85, dy: -55 },
    { id: "lu7-r1-1b", label: "Estilhaçar Aço", tier: "support", cost: 10, requires: ["lu7-r1-1"], description: "Garras agora ignoram 2 pontos de Armadura de Metal.", dx: 0, dy: -95 },
    { id: "lu7-r1-2", label: "Arma de Sangue", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Cria arma mística do próprio sangue (1d10 dano self). Custo: 1 PS.", dx: -130, dy: -230 },
    { id: "lu7-r1-2a", label: "Lâmina Hemorrágica", tier: "support", cost: 10, requires: ["lu7-r1-2"], description: "Ataques aplicam Sangrando (1d4/turno) em vivos.", dx: -85, dy: -55 },
    { id: "lu7-r1-2b", label: "Chicote de Sangue", tier: "support", cost: 10, requires: ["lu7-r1-2"], description: "Alcance 3m: pode Desarmar ou Derrubar em vez de dano.", dx: 0, dy: -95 },
    { id: "lu7-r1-3", label: "Bala de Sangue", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Disparo 2d8 Mágico (30m); 1d10 dano self. Custo: 1 PS.", dx: -10, dy: -225 },
    { id: "lu7-r1-3a", label: "Projétil Rastreador", tier: "support", cost: 10, requires: ["lu7-r1-3"], description: "Vê alvo misticamente por 1h; ignora invisibilidade.", dx: -85, dy: -55 },
    { id: "lu7-r1-3b", label: "Impacto Estilhaçante", tier: "support", cost: 10, requires: ["lu7-r1-3"], description: "Explode no alvo: área 1.5m e deixa alvo Abalado. Custo: 1 PS.", dx: 0, dy: -95 },

    // RAMO 2: MANTO MEIA-NOITE (N)
    { id: "lu7-r2-1", label: "Asas de Sombra", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Voo igual deslocamento terrestre por uma cena. Custo: 2 PS.", dx: 120, dy: -210 },
    { id: "lu7-r2-1a", label: "Voo Supersônico", tier: "support", cost: 10, requires: ["lu7-r2-1"], description: "+2 dados Furtividade; Correr vira Ação Bônus.", dx: -85, dy: -55 },
    { id: "lu7-r2-1b", label: "Manto de Névoa", tier: "support", cost: 10, requires: ["lu7-r2-1"], description: "Enxame de morcegos: -2 dados p/ inimigos te agarrarem.", dx: 0, dy: -95 },
    { id: "lu7-r2-2", label: "Forma de Névoa", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Imune a hit físico; passa por frestas. Custo: 3 PE ou 2 PS.", dx: 220, dy: -145 },
    { id: "lu7-r2-2a", label: "Sufocamento", tier: "support", cost: 10, requires: ["lu7-r2-2"], description: "Envolve cabeça do alvo: Cego e Sufocado.", dx: -85, dy: -55 },
    { id: "lu7-r2-2b", label: "Bruma Aprimorada", tier: "support", cost: 10, requires: ["lu7-r2-2"], description: "Passo de Bruma não custa PS enquanto em névoa.", dx: 0, dy: -95 },
    { id: "lu7-r2-3", label: "Grilhões Abissais", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Sombras prendem alvo (raio 10m) por 3 turnos. Custo: 3 PE ou 2 PS.", dx: 230, dy: 20 },
    { id: "lu7-r2-3a", label: "Correntes de Dor", tier: "support", cost: 10, requires: ["lu7-r2-3"], description: "Inimigo Imobilizado fica Cego e sofre 1d6 Frio/turno.", dx: -85, dy: -55 },
    { id: "lu7-r2-3b", label: "Puxão Abissal", tier: "support", cost: 10, requires: ["lu7-r2-3"], description: "Gesto Bônus puxa alvo 3m ou derruba; gera 1 PS.", dx: 0, dy: -95 },

    // RAMO 3: VONTADE ARISTOCRATA (E)
    { id: "lu7-r3-1", label: "Língua de Prata", tier: "base", cost: 15, requires: ["lu_core_7"], description: "+2 dados em Sedução/Manipulação; fascínio passivo.", dx: 170, dy: 145 },
    { id: "lu7-r3-1a", label: "Olhar Hipnótico", tier: "support", cost: 10, requires: ["lu7-r3-1"], description: "Deixa alvo Fascinado ou Amedrontado. Custo: 2 PE + 1 PS.", dx: -85, dy: -55 },
    { id: "lu7-r3-1b", label: "Coração Submisso", tier: "support", cost: 10, requires: ["lu7-r3-1"], description: "Quebrar a vontade do alvo gera 1 Ponto de Sangue.", dx: 0, dy: -95 },
    { id: "lu7-r3-2", label: "O Beijo da Morte", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Criação de Criaturas (Servo). Máximo = Manipulação. Custo: 1 Vontade.", dx: 45, dy: 220 },
    { id: "lu7-r3-2a", label: "Elo das Crias", tier: "support", cost: 10, requires: ["lu7-r3-2"], description: "Telepatia total e visão através dos olhos da Cria (1km).", dx: -85, dy: -55 },
    { id: "lu7-r3-2b", label: "Sacrifício Sádico", tier: "support", cost: 10, requires: ["lu7-r3-2"], description: "Reação: transfere dano fatal p/ Cria a até 10m.", dx: 0, dy: -95 },
    { id: "lu7-r3-3", label: "Domínio das Feras", tier: "base", cost: 15, requires: ["lu_core_7"], description: "Comando absoluto sobre animais noturnos. Custo: 2 PE.", dx: -80, dy: 200 },
    { id: "lu7-r3-3a", label: "Olhos da Besta", tier: "support", cost: 10, requires: ["lu7-r3-3"], description: "Projeta consciência p/ ver/ouvir através de animal ligado.", dx: -85, dy: -55 },
    { id: "lu7-r3-3b", label: "Enxame Feroz", tier: "support", cost: 10, requires: ["lu7-r3-3"], description: "Nuvem de morcegos raio 3m: -2 no ataque inimigo.", dx: 0, dy: -95 }
  ]
};

const SEQ6: Sequence = {
  id: "s6-lua",
  seqNum: 6,
  label: "Professor de Poções",
  focus: "Poções Reativas e Rastreamento",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "lu_core_6", label: "Professor de Poções", tier: "core", cost: 0, requires: [], description: "Poder Inato: Reagente Universal. Pode substituir componentes orgânicos por seu sangue em poções, dobrando a potência (cura/duração) ou dificuldade de resistência. Fardo: Maldição da Colheita. Sangrar em combate faz plantas ao redor crescerem de forma grotesca e predatória, atacando amigos e inimigos indiscriminadamente.", dx: 0, dy: 0 },

    // RAMO 1: O ALQUIMISTA CARMESIM (NW)
    { id: "lu6-r1-1", label: "Poção do Sopro do Dragão", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Principal (2 PE). Vomita labareda química num cone de 5m. Alvos testam Agilidade (DT 2) ou sofrem 2d8 Dano de Fogo e Em Chamas (1d4/turno).", dx: -240, dy: -60 },
    { id: "lu6-r1-1a", label: "Napalm Sanguíneo", tier: "support", cost: 10, requires: ["lu6-r1-1"], description: "Modificador (+1 PS). Dano contínuo dobra, ignora imunidades e derrete Escudos Mágicos.", dx: -85, dy: -55 },
    { id: "lu6-r1-1b", label: "Arroto de Fumaça", tier: "support", cost: 10, requires: ["lu6-r1-1"], description: "Modificador (+1 PE). Sopro expele fumaça sulfúrica, garantindo Cobertura Total por 2 rodadas.", dx: 0, dy: -95 },

    { id: "lu6-r1-2", label: "O Coquetel Explosivo", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Principal (3 PE). Lança dois frascos reativos a até 15m. Causa 3d6 Dano Misto (Ácido/Força) e status (1d4: Cego, Silenciado, Envenenado ou Imobilizado).", dx: -220, dy: -160 },
    { id: "lu6-r1-2a", label: "Reação em Cadeia", tier: "support", cost: 10, requires: ["lu6-r1-2"], description: "Modificador (+2 PE). Lodo detona no próximo turno, causando metade do dano original na área.", dx: -85, dy: -55 },
    { id: "lu6-r1-2b", label: "Estilhaço de Vidro Místico", tier: "support", cost: 10, requires: ["lu6-r1-2"], description: "Modificador (+1 PS). Estilhaços causam Sangramento Severo, anulando curas/regenerações por 1 rodada.", dx: 0, dy: -95 },

    { id: "lu6-r1-3", label: "Água Solar Sintética", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Bônus (2 PE). Detona ampola radiante em raio de 5m. Monstros necróticos/espectros sofrem 3d10 Dano Sagrado e perdem invisibilidade (fere aliados/self vampiros).", dx: -150, dy: -240 },
    { id: "lu6-r1-3a", label: "Luz da Cegueira Constante", tier: "support", cost: 10, requires: ["lu6-r1-3"], description: "Modificador (+2 PE). Solo brilha por 3 turnos: demônios e monstros necróticos atacam com Desvantagem Absoluta.", dx: -85, dy: -55 },
    { id: "lu6-r1-3b", label: "Verniz Radiante", tier: "support", cost: 10, requires: ["lu6-r1-3"], description: "Ação Bônus. Enverniza arma de aliado: próximas 3 ofensivas adicionam Dano Sagrado extra.", dx: 0, dy: -95 },

    { id: "lu6-r1-4", label: "Transmutação de Risco Biológico", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Reação Especial (sofrer dano). Vinhas germinam no local: enraízam agressor e causam 1d8 Dano Perfurante/Ácido.", dx: -60, dy: -260 },
    { id: "lu6-r1-4a", label: "Vinhas Drenadoras", tier: "support", cost: 10, requires: ["lu6-r1-4"], description: "Modificador (+1 PS). Dano causado pela planta cura o vampiro no mesmo valor (Vampirismo).", dx: -85, dy: -55 },
    { id: "lu6-r1-4b", label: "O Bosque do Pesadelo", tier: "support", cost: 10, requires: ["lu6-r1-4"], description: "Modificador (+3 PE). Terreno Carnívoro em raio de 5m por 2 rodadas: causa dano contínuo a inimigos.", dx: 0, dy: -95 },

    // RAMO 2: O PREDADOR PERFUMISTA (NE)
    { id: "lu6-r2-1", label: "Perfume de Infiltração", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Bônus (3 PE). Borrifa névoa em si e +1 aliado: zera odores e concede Invisibilidade Absoluta por 3 turnos (ou até atacar).", dx: 30, dy: -260 },
    { id: "lu6-r2-1a", label: "Névoa do Esquecimento", tier: "support", cost: 10, requires: ["lu6-r2-1"], description: "Modificador (+1 PS). Inalação faz guardas esquecerem os últimos 5 minutos de eventos de patrulha.", dx: -85, dy: -55 },
    { id: "lu6-r2-1b", label: "Sombra Tóxica", tier: "support", cost: 10, requires: ["lu6-r2-1"], description: "Mergulha em sombras 2D: move-se sob frestas e ganha imunidade a dano físico mundano.", dx: 0, dy: -95 },

    { id: "lu6-r2-2", label: "O Polígrafo Orgânico", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Livre (1 PE/cena). Escuta batimentos em 15m. Revela mentiras e impede emboscadas inimigas nas costas.", dx: 120, dy: -240 },
    { id: "lu6-r2-2a", label: "Foco no Pânico", tier: "support", cost: 10, requires: ["lu6-r2-2"], description: "Modificador (+2 PE). Sussurros mentais aumentam a DT de testes mentais do alvo em +1.", dx: -85, dy: -55 },
    { id: "lu6-r2-2b", label: "Antecipar o Batimento", tier: "support", cost: 10, requires: ["lu6-r2-2"], description: "Reação. Prevê ataque físico do Chefe: ganha Vantagem Absoluta na Esquiva contra o golpe.", dx: 0, dy: -95 },

    { id: "lu6-r2-3", label: "Olfato do Luto", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Passiva. Detecta cadáveres e auras de seres incorporais/ocultos em 50m. Fardo: Sobrecarga em odores intensos atordoa.", dx: 200, dy: -180 },
    { id: "lu6-r2-3a", label: "Filtro Sanguíneo Nasal", tier: "support", cost: 10, requires: ["lu6-r2-3"], description: "Passiva. Imunidade contra gases, toxinas, miasmas demônicos e pós alucinógenos.", dx: -85, dy: -55 },
    { id: "lu6-r2-3b", label: "O Rastro da Alma", tier: "support", cost: 10, requires: ["lu6-r2-3"], description: "Passiva. Rastreia o cheiro de alma de Bosses em fuga por 24h, superando disfarces e transformações.", dx: 0, dy: -95 },

    { id: "lu6-r2-4", label: "Perfume da Harmonia Feral", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Bônus (2 PE). Bichos não-mágicos e monstros ferais de baixa inteligência não atacam você por 1 hora.", dx: 250, dy: -100 },
    { id: "lu6-r2-4a", label: "Frenesi Invertido", tier: "support", cost: 10, requires: ["lu6-r2-4"], description: "Modificador (+2 PS). Feras do Boss atacam a própria retaguarda dele em fúria cega.", dx: -85, dy: -55 },
    { id: "lu6-r2-4b", label: "A Escudeira das Sombras", tier: "support", cost: 10, requires: ["lu6-r2-4"], description: "Enxame de corvos/morcegos (3m) dá Meia-Cobertura (+2 Defesa) e causa 1d4 dano passivo.", dx: 0, dy: -95 },

    // RAMO 3: O PANACEU DE FRANKENSTEIN (SE)
    { id: "lu6-r3-1", label: "A Cura Terminal", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Principal (5 PE + 1 PS). Cura doenças mágicas, vírus espirituais e tumores míticos em aliado. Restaura 4d8 PV.", dx: 260, dy: 0 },
    { id: "lu6-r3-1a", label: "Purgação de Corrupção Mental", tier: "support", cost: 10, requires: ["lu6-r3-1"], description: "Modificador (+3 PE). Limpa a mente: remove 1 nível de Degradação de Sanidade e abafa sussurros divinos.", dx: -85, dy: -55 },
    { id: "lu6-r3-1b", label: "Overdose Adrenérgica", tier: "support", cost: 10, requires: ["lu6-r3-1"], description: "Modificador (+2 PS). Dobra deslocamento do aliado e dá 1 ataque corpo a corpo extra no próximo turno.", dx: 0, dy: -95 },

    { id: "lu6-r3-2", label: "Poção do Despertar Lúcido", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Bônus (3 PE). Grupo inala vapor: concede imunidade a sono mágico, invasão onírica e ilusões por 1 hora.", dx: 240, dy: 100 },
    { id: "lu6-r3-2a", label: "Pesadelo Refletido", tier: "support", cost: 10, requires: ["lu6-r3-2"], description: "Modificador (+2 PE). Inimigo que tentar invasão mental sofre rebote de 2d10 Dano Psíquico.", dx: -85, dy: -55 },
    { id: "lu6-r3-2b", label: "Visão Imaculada", tier: "support", cost: 10, requires: ["lu6-r3-2"], description: "Grupo ignora fumaças mágicas, névoas de engano e o breu do Selo Estelar.", dx: 0, dy: -95 },

    { id: "lu6-r3-3", label: "O Catalisador da Matriarca", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Livre (1d8 Dano self). Sangue nobre agiliza a alquimia: conjura qualquer poção instantaneamente sem tempo de cast.", dx: 200, dy: 180 },
    { id: "lu6-r3-3a", label: "Potência Dobrada", tier: "support", cost: 10, requires: ["lu6-r3-3"], description: "Modificador (+1 PS). Poção ganha +2 na DT de esquiva e seu dano é rolado com Vantagem Absoluta.", dx: -85, dy: -55 },
    { id: "lu6-r3-3b", label: "Veneno para Não-Mortos", tier: "support", cost: 10, requires: ["lu6-r3-3"], description: "Essência do Barão pune mortos-vivos/vampiros adversários com 1d6 Dano Ácido contínuo.", dx: 0, dy: -95 },

    { id: "lu6-r3-4", label: "Mutagênico do Morcego", tier: "base", cost: 15, requires: ["lu_core_6"], description: "Ação Bônus (4 PE). Por 3 rodadas: ganha garras, planar, +2 dados físicos e Lifesteal (recupera 25% do dano causado).", dx: 150, dy: 240 },
    { id: "lu6-r3-4a", label: "Sangue Fervente", tier: "support", cost: 10, requires: ["lu6-r3-4"], description: "Modificador (+1 PS). Ganha 10 PV Temporários de couraça e Imunidade a Frio/Congelamento.", dx: -85, dy: -55 },
    { id: "lu6-r3-4b", label: "Guinada Sônica", tier: "support", cost: 10, requires: ["lu6-r3-4"], description: "Modificador (+2 PE). Ganha +5m de voo e movimenta-se livremente sem sofrer Ataques de Oportunidade.", dx: 0, dy: -95 }
  ]
};

const SEQ5: Sequence = {
  id: "s5-lua",
  seqNum: 5,
  label: "Estudioso Escarlate",
  focus: "Controle da Lua e Imortalidade do Vidro",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "lu_core_5", label: "Estudioso Escarlate", tier: "core", cost: 0, requires: [], description: "Poder Inato: A Imortalidade Condicional. Você só pode ser morto se o seu coração for fisicamente destruído. Danos colossais, decapitações e amputações que não atinjam a víscera central serão completamente regenerados pela sua biologia.", dx: 0, dy: 0 },

    // RAMO 1: O ASTRÔNOMO DO SANGUE (NW)
    { id: "lu5-r1-1", label: "Invocação da Lua Cheia", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Completa (6 PE + 2 PS). Altera iluminação num raio de 100m com Lua Vermelha. Magia na área custa o dobro de PE e inflige/cura o dobro da potência. Lacaios mortos erguem-se como espectros.", dx: -240, dy: -60 },
    { id: "lu5-r1-1a", label: "Banho de Luz Cíclica", tier: "support", cost: 20, requires: ["lu5-r1-1"], description: "Suas magias não sofrem a penalidade de custo. Seus ataques à distância recebem Acerto Automático contra inimigos sob o luar.", dx: -85, dy: -55 },
    { id: "lu5-r1-1b", label: "O Eclipse Esmagador", tier: "support", cost: 20, requires: ["lu5-r1-1"], description: "Em vez da Lua, invoca eclipse: silencia magias supremas/rituais na área de todos.", dx: 0, dy: -95 },

    { id: "lu5-r1-2", label: "O Teleporte Fotônico", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação de Movimento ou Reação (3 PE). Teleporta instantaneamente para qualquer ponto iluminado por luar/luz mágica a até 50m.", dx: -220, dy: -160 },
    { id: "lu5-r1-2a", label: "Cegueira de Chegada", tier: "support", cost: 20, requires: ["lu5-r1-2"], description: "Inimigos a até 1m do ponto de chegada ficam Cegos por 1 rodada e perdem a Reação.", dx: -85, dy: -55 },
    { id: "lu5-r1-2b", label: "Sequestro Luminoso", tier: "support", cost: 20, requires: ["lu5-r1-2"], description: "Modificador (+1 PS). Se inimigo pisar na luz de teleporte, você o arrasta junto para o ponto final.", dx: 0, dy: -95 },

    { id: "lu5-r1-3", label: "Imunidade Lunar", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Passiva. Você e sua party são imunes a loucura, mutações e frenesi de efeitos lunares inimigos ou Deuses Exteriores.", dx: -150, dy: -240 },
    { id: "lu5-r1-3a", label: "Roubo de Maré Mística", tier: "support", cost: 20, requires: ["lu5-r1-3"], description: "Reação (+2 PE). Absorve energia de ataque de luz inimigo: dano cai pela metade e gera 1 PS.", dx: -85, dy: -55 },
    { id: "lu5-r1-3b", label: "O Reflexo Ofuscante", tier: "support", cost: 20, requires: ["lu5-r1-3"], description: "Sob luar, sua pele brilha como prata polida, dando Desvantagem Absoluta a ataques à distância inimigos contra você.", dx: 0, dy: -95 },

    { id: "lu5-r1-4", label: "Maestria da Magia Negra", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Passiva. Upscaling de feitiços de Seq 7: Chama Negra sobe para 3d8 Dano e Selo de Gelo paralisa na primeira falha de Vigor.", dx: -60, dy: -260 },
    { id: "lu5-r1-4a", label: "Chama Negra Escarlate", tier: "support", cost: 20, requires: ["lu5-r1-4"], description: "Modificador (+1 PS). Fogo persegue alvos invisíveis e revela sua posição através de paredes por 3 rodadas.", dx: -85, dy: -55 },
    { id: "lu5-r1-4b", label: "Escudo de Gelo Vampírico", tier: "support", cost: 20, requires: ["lu5-r1-4"], description: "Modificador (+3 PE). Armadura de gelo ganha farpas de sangue: atacantes corpo a corpo sofrem frio e te curam em 1d4 PV.", dx: 0, dy: -95 },

    // RAMO 2: O IMORTAL DE VIDRO ESCARLATE (NE)
    { id: "lu5-r2-1", label: "A Transmutação do Luar", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Reação Especial (Gatilho: Dano Letal) (5 PE + 1 PS). Estilhaça em mil pedaços de vidro anulando 100% do dano; remonta a até 10m no próximo turno.", dx: 30, dy: -260 },
    { id: "lu5-r2-1a", label: "Campo Minado de Vidro", tier: "support", cost: 20, requires: ["lu5-r2-1"], description: "Modificador (+3 PE). Cacos cortam inimigos na área, causando 2d8 Dano Sagrado e Lento (-5m mov) até você remontar.", dx: -85, dy: -55 },
    { id: "lu5-r2-1b", label: "Remontagem Parasítica", tier: "support", cost: 20, requires: ["lu5-r2-1"], description: "Modificador (+2 PS). Drena 3d10 PV de feridas abertas de um inimigo para soldar suas próprias peças de vidro.", dx: 0, dy: -95 },

    { id: "lu5-r2-2", label: "O Cofre Cardíaco", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Completa (10 PE + 4 PS) (Fora de Combate). Guarda seu coração em frasco com aliado: fica imune a Instakill e Feridas Fatais. Se frasco quebrar, você morre.", dx: 120, dy: -240 },
    { id: "lu5-r2-2a", label: "Falso Órgão", tier: "support", cost: 20, requires: ["lu5-r2-2"], description: "Seu peito vazio é preenchido com magia negra: ataques na víscera causam 3d8 Dano Necrótico de rebote e derretem arma inimiga.", dx: -85, dy: -55 },
    { id: "lu5-r2-2b", label: "Sincronia Rítmica", tier: "support", cost: 20, requires: ["lu5-r2-2"], description: "Passiva (+1 PS/turno). Aliado com frasco do seu coração ganha Regeneração Passiva e fica imune a morte súbita.", dx: 0, dy: -95 },

    { id: "lu5-r2-3", label: "Velocidade Aterrorizante", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Bônus (3 PS). Por 3 rodadas: triplica deslocamento, ignora ataques de oportunidade e ganha +1 ataque corpo a corpo principal por turno.", dx: 200, dy: -180 },
    { id: "lu5-r2-3a", label: "O Corte Residual", tier: "support", cost: 20, requires: ["lu5-r2-3"], description: "Modificador (+2 PE). Ataques físicos perdidos geram lâmina de vento que inflige 50% do dano no alvo mesmo na falha.", dx: -85, dy: -55 },
    { id: "lu5-r2-3b", label: "Tornado de Sangue", tier: "support", cost: 20, requires: ["lu5-r2-3"], description: "Modificador (+1 PS). Corre em círculos ao redor do Chefe criando tornado: alvo fica Surdo e Desorientado.", dx: 0, dy: -95 },

    { id: "lu5-r2-4", label: "Regeneração Inimaginável", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Reação (Gatilho: Dano Maciço) (4 PS). Cura instantaneamente 50% do PV Máximo se sofrer corte ou amputação não cardíaca.", dx: 250, dy: -100 },
    { id: "lu5-r2-4a", label: "Imunidade a Sangramento Extremo", tier: "support", cost: 20, requires: ["lu5-r2-4"], description: "Ativar regeneração purga e deleta venenos, parasitas ou debuffs de sangramento.", dx: -85, dy: -55 },
    { id: "lu5-r2-4b", label: "Armadura de Coágulo", tier: "support", cost: 20, requires: ["lu5-r2-4"], description: "Excesso de sangue endurece, concedendo +4 Armadura (Absorção) contra o próximo ataque sofrido.", dx: 0, dy: -95 },

    // RAMO 3: A ALQUIMIA DO VAZIO E DA NEGAÇÃO (SE)
    { id: "lu5-r3-1", label: "A Poção do Vácuo Espiritual", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Principal (6 PE). Grupo fica imune a Targeting (mira de magia) por 3 rodadas; Mestre deve usar magias de área às cegas.", dx: 260, dy: 0 },
    { id: "lu5-r3-1a", label: "Ocultação de Conjuração", tier: "support", cost: 20, requires: ["lu5-r3-1"], description: "Conjurações lançadas pelo grupo sob efeito não revelam suas coordenadas no mapa.", dx: -85, dy: -55 },
    { id: "lu5-r3-1b", label: "Granada Anti-Mana", tier: "support", cost: 20, requires: ["lu5-r3-1"], description: "Modificador (+2 PE). Lança no Chefe: anula auras passivas, domínios de terreno e invocações do alvo por 2 rodadas.", dx: 0, dy: -95 },

    { id: "lu5-r3-2", label: "Resistência Internalizada", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Passiva. Imunidade a sono, pesadelos e invasão onírica. Magias bloqueadas viram Carga Luminosa para devolver 1d8 Sagrado.", dx: 240, dy: 100 },
    { id: "lu5-r3-2a", label: "Destilação da Vacina", tier: "support", cost: 20, requires: ["lu5-r3-2"], description: "Ritual (4 PE). Transfere imunidade mental absoluta para aliado na próxima batalha através de dose do seu sangue.", dx: -85, dy: -55 },
    { id: "lu5-r3-2b", label: "O Espelho de Prata", tier: "support", cost: 20, requires: ["lu5-r3-2"], description: "Reação (+2 PS). Se bloquear maldição de Semideus, reflete 100% do efeito de volta na ficha do mago inimigo.", dx: 0, dy: -95 },

    { id: "lu5-r3-3", label: "Perfumista do Pavor", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Principal (5 PE + 1 PS). Névoa em 10m: party ganha +4 dados contra controle mental, hipnose e pânico por toda a cena.", dx: 200, dy: 180 },
    { id: "lu5-r3-3a", label: "Despertar Lúcido", tier: "support", cost: 20, requires: ["lu5-r3-3"], description: "Aliados adormecidos ou controlados sob a névoa acordam instantaneamente sem gastar turnos.", dx: -85, dy: -55 },
    { id: "lu5-r3-3b", label: "Gás Asfixiante Secundário", tier: "support", cost: 20, requires: ["lu5-r3-3"], description: "Inimigos na área sofrem asfixia (-2 Agi, 1d6 Dano Químico/turno).", dx: 0, dy: -95 },

    { id: "lu5-r3-4", label: "Alquimia Proibida do Sol", tier: "base", cost: 30, requires: ["lu_core_5"], description: "Ação Bônus (6 PE). Detona mini-sol que cega inimigos (Vigor DT 4) e causa 5d10 Dano Sagrado a mortos-vivos/fantasmas/demônios.", dx: 150, dy: 240 },
    { id: "lu5-r3-4a", label: "Ignorar Imunidades Profanas", tier: "support", cost: 20, requires: ["lu5-r3-4"], description: "Radiação solar fura instantaneamente redomas de sombras ou barreiras de trevas de Chefes.", dx: -85, dy: -55 },
    { id: "lu5-r3-4b", label: "Resistência ao Próprio Sol", tier: "support", cost: 20, requires: ["lu5-r3-4"], description: "Modificador (+1 PS). Você e aliados vampiros são imunizados contra o dano da sua própria bomba solar.", dx: 0, dy: -95 }
  ]
};

const SEQ4: Sequence = {
  id: "s4-lua",
  seqNum: 4,
  label: "Mestre Xamã",
  focus: "Vodu Biológico e Conexão Astral",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "lu_core_4", label: "Mestre Xamã", tier: "core", cost: 0, requires: [], description: "Poder Inato: Interseção Absoluta. Espíritos e maldições ganham massa física para você; pode agarrar um fantasma ou socar uma maldição até dissipá-la. Fardo: Sede Espiritual. Necessidade física de consumir ectoplasma no Mundo Espiritual.", dx: 0, dy: 0 },

    // RAMO 1: O OLHAR DA ESCURIDÃO (NW)
    { id: "lu4-r1-1", label: "O Olhar da Escuridão", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (6 PE + 2 PS). Arranca próprio olho (1d8 Dano self) e foca no alvo: inimigo fica Imobilizado e Silenciado por escuridão sólida.", dx: -240, dy: -60 },
    { id: "lu4-r1-1a", label: "O Esmagamento do Globo", tier: "support", cost: 20, requires: ["lu4-r1-1"], description: "Reação (4 PE). Esmaga o olho removido: causa 8d10 Dano Verdadeiro Mítico de simpatia e executa lacaios menores.", dx: -85, dy: -55 },
    { id: "lu4-r1-1b", label: "Compartilhar a Escuridão", tier: "support", cost: 20, requires: ["lu4-r1-1"], description: "Modificador (+2 PS). Lança olho nas linhas inimigas: acorrenta até 2 alvos adjacentes sob escuridão sólida.", dx: 0, dy: -95 },

    { id: "lu4-r1-2", label: "Flecha da Lua de Sangue", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (5 PE + 1 PS). Dispara flecha de luar e sangue a até 100m. Ignora coberturas físicas e causa 4d10 Dano Perfurante Mágico.", dx: -220, dy: -160 },
    { id: "lu4-r1-2a", label: "Hemorragia Cósmica", tier: "support", cost: 20, requires: ["lu4-r1-2"], description: "Modificador (+2 PS). Estilhaça em cristais rubros: causa 2d6 Sangramento Mítico por 3 turnos, curando o vampiro no processo.", dx: -85, dy: -55 },
    { id: "lu4-r1-2b", label: "Feixe Perfurante", tier: "support", cost: 20, requires: ["lu4-r1-2"], description: "Modificador (+3 PE). Flecha perfura linha de 15m, atingindo automaticamente inimigos atrás do alvo primário.", dx: 0, dy: -95 },

    { id: "lu4-r1-3", label: "Grilhões do Abismo", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (8 PE). Invoca correntes que suspendem e enraízam monstros massivos a 10m de altura, deixando-os Indefesos.", dx: -150, dy: -240 },
    { id: "lu4-r1-3a", label: "O Enforcamento", tier: "support", cost: 20, requires: ["lu4-r1-3"], description: "Modificador (+4 PE). Correntes esmagam garganta do alvo, infligindo 3d8 Dano de Força Divina por rodada.", dx: -85, dy: -55 },
    { id: "lu4-r1-3b", label: "Colapso do Telhado", tier: "support", cost: 20, requires: ["lu4-r1-3"], description: "Modificador (+1 PS). Desaba rochas e teto na infantaria inimiga, causando 5d10 Dano de Esmagamento em área.", dx: 0, dy: -95 },

    { id: "lu4-r1-4", label: "A Substituição de Alvo", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Reação Especial (6 PE + 1 PS). Redireciona magia/ataque letal do Chefe para atingir tenente ou lacaio da própria guarnição inimiga.", dx: -60, dy: -260 },
    { id: "lu4-r1-4a", label: "Substituição de Status", tier: "support", cost: 20, requires: ["lu4-r1-4"], description: "Modificador (+4 PE). Transplanta debuff (veneno/maldição) de aliado ferido diretamente para veias de inimigo ileso.", dx: -85, dy: -55 },
    { id: "lu4-r1-4b", label: "Engate Kármico", tier: "support", cost: 20, requires: ["lu4-r1-4"], description: "Modificador (+1 PS). Se Boss tentar abortar magia para não bater em aliado dele, feitiço explode em sua própria garganta.", dx: 0, dy: -95 },

    // RAMO 2: O LORDE DAS SUBSTITUIÇÕES E EVASÕES (NE)
    { id: "lu4-r2-1", label: "O Boneco de Papel Lunar", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Reação Especial (Gatilho: Dano Fatal) (4 PE + 2 PS). Anula 100% do golpe fatal deixando um origami no lugar e rematerializa ileso a 5m (3x/combate).", dx: 30, dy: -260 },
    { id: "lu4-r2-1a", label: "O Boneco Sangrento", tier: "support", cost: 20, requires: ["lu4-r2-1"], description: "Modificador (+1 PS). Quando cortado, origami detona em espinhos de cristal, aplicando 2d8 Dano de Sangramento no agressor.", dx: -85, dy: -55 },
    { id: "lu4-r2-1b", label: "Substituição de Aliado", tier: "support", cost: 20, requires: ["lu4-r2-1"], description: "Modificador (+3 PE). Foca boneco sob aliado: anula golpe contra ele e o ejeta em segurança longe do Chefe.", dx: 0, dy: -95 },

    { id: "lu4-r2-2", label: "O Enxame de Morcegos Ilusórios", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação de Movimento ou Reação (5 PE). Explode em revoada: perde hitbox e voa; reconstrói corpo com vida intacta se um morcego sobreviver.", dx: 120, dy: -240 },
    { id: "lu4-r2-2a", label: "Chupadores de Sangue", tier: "support", cost: 20, requires: ["lu4-r2-2"], description: "Modificador (+2 PS). Morcegos mordem no caminho: causam 1d6 Dano e curam PV do vampiro ao se remontar.", dx: -85, dy: -55 },
    { id: "lu4-r2-2b", label: "Evasão de Cântico", tier: "support", cost: 20, requires: ["lu4-r2-2"], description: "Modificador (+4 PE). Conjura ritual em forma de morcegos; ecos impedem interrupções ou Counter-Spell inimigo.", dx: 0, dy: -95 },

    { id: "lu4-r2-3", label: "Lua Escarlate Frontal", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (6 PE). Lua manifesta na testa: tsunami de luar arremessa inimigos e remove intangibilidade de espectros. (Dobra dano recebido se atingido na testa).", dx: 200, dy: -180 },
    { id: "lu4-r2-3a", label: "Expulsar a Alma Cativa", tier: "support", cost: 20, requires: ["lu4-r2-3"], description: "Modificador (+3 PE). Luz lunar exorciza e destrói almas invasoras ou possessões mentais de inimigos.", dx: -85, dy: -55 },
    { id: "lu4-r2-3b", label: "Ofuscar a Mira Inimiga", tier: "support", cost: 20, requires: ["lu4-r2-3"], description: "Modificador (+1 PS). Emite fótons intensos que dão Desvantagem Extrema (DT +2) a ataques na sua cabeça.", dx: 0, dy: -95 },

    { id: "lu4-r2-4", label: "Os Selos de Hibernação", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Bônus (4 PE). Implanta selos em si (-20% dano causado), mas ganha Imunidade Absoluta contra qualquer Dano Contínuo (DoT).", dx: 250, dy: -100 },
    { id: "lu4-r2-4a", label: "O Caixão de Sangue", tier: "support", cost: 20, requires: ["lu4-r2-4"], description: "Modificador (+5 PE). Tranca-se em caixão gélido rubro por 2 turnos: regenera 100% do HP de forma indefesa.", dx: -85, dy: -55 },
    { id: "lu4-r2-4b", label: "Romper os Selos (Overdrive)", tier: "support", cost: 20, requires: ["lu4-r2-4"], description: "Reação. Quebra selos: ganha ações duplas e dano máximo por 2 turnos (recupera 2 PS, mas causa exaustão).", dx: 0, dy: -95 },

    // RAMO 3: A BRUXARIA DO COSMOS (SE)
    { id: "lu4-r3-1", label: "A Porta da Invocação", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Completa (15 PE + 4 PS + 1 Sanidade). Abre porta com luar da testa: emerge Aberração Antiga ou Anjo Caído por 3 rodadas (entra em frenesi).", dx: 260, dy: 0 },
    { id: "lu4-r3-1a", label: "O Pacto Sanguíneo Seguro", tier: "support", cost: 20, requires: ["lu4-r3-1"], description: "Modificador (+4 PS). Paga preço em sangue nobre: anula o dano de sanidade e o frenesi da invocação.", dx: -85, dy: -55 },
    { id: "lu4-r3-1b", label: "Fechando os Portões", tier: "support", cost: 20, requires: ["lu4-r3-1"], description: "Quando invocação some, fenda colapsa: suga inimigos em 5m, banindo-os permanentemente da arena.", dx: 0, dy: -95 },

    { id: "lu4-r3-2", label: "Fonte de Maldições", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (10 PE + 2 PS). Nomeia pilar/objeto como fonte: emite ondas de debuff (-1 AR/Vig/For por turno) em 30m.", dx: 240, dy: 100 },
    { id: "lu4-r3-2a", label: "Fonte Ambulante", tier: "support", cost: 20, requires: ["lu4-r3-2"], description: "Aplica fonte no tanque da party: emana maldição que apodrece defesas de inimigos adjacentes.", dx: -85, dy: -55 },
    { id: "lu4-r3-2b", label: "Explosão Cárnica", tier: "support", cost: 20, requires: ["lu4-r3-2"], description: "Se inimigo quebrar a fonte, ela detona e causa 4d10 Dano Necrótico no agressor.", dx: 0, dy: -95 },

    { id: "lu4-r3-3", label: "Nutrir a Espiritualidade", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Bônus (6 PE). Inunda área em 50m: anula furtividade inimiga e reanima cadáveres como zumbis sob seu comando.", dx: 200, dy: 180 },
    { id: "lu4-r3-3a", label: "Alarme Anti-Possessão", tier: "support", cost: 20, requires: ["lu4-r3-3"], description: "Aura blinda almas: se espectro tentar possessão na party, sofre choque elétrico espiritual que nega o efeito.", dx: -85, dy: -55 },
    { id: "lu4-r3-3b", label: "Bomba de Carne Reanimada", tier: "support", cost: 20, requires: ["lu4-r3-3"], description: "Reação (+2 PS). Zumbis reanimados explodem em sangue corrompido, causando 2d6 Dano Ácido/Trevas em 2m.", dx: 0, dy: -95 },

    { id: "lu4-r3-4", label: "O Cântico Supersônico", tier: "base", cost: 30, requires: ["lu_core_4"], description: "Ação Principal (8 PE + 2 PS). Conjura feitiço na forma de morcegos: ganha evasão inalvejável e impede Counter-Spell inimigo.", dx: 150, dy: 240 },
    { id: "lu4-r3-4a", label: "O Eco do Morcego", tier: "support", cost: 20, requires: ["lu4-r3-4"], description: "Velocidade propaga eco distorcido: Boss que tentar focar audição na magia sofre 2d8 Dano Psíquico.", dx: -85, dy: -55 },
    { id: "lu4-r3-4b", label: "Batismo Vermelho", tier: "support", cost: 20, requires: ["lu4-r3-4"], description: "Modificador (+2 PS). Ao remontar corpo, onda de choque derruba (condição Caído) inimigos em 5m.", dx: 0, dy: -95 }
  ]
};

const SEQ3: Sequence = {
  id: "s3-lua",
  seqNum: 3,
  label: "Alto Invocador",
  focus: "Portas Abissais e Submissão Cósmica",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "lu_core_3", label: "Alto Invocador", tier: "core", cost: 0, requires: [], description: "Poder Inato: Invocação Instantânea. Rasga o espaço usando o luar para puxar entidades se tiver conexão biológica ou Nome Verdadeiro. Fardo: Chamado do Abismo. Abrir portais corre risco de atrair tentáculos ou sussurros cósmicos.", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DOS PORTÕES (NW)
    { id: "lu3-r1-1", label: "A Porta de Invocação", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Completa (10 PE + 2 PS). Abre portal e conjura criatura do Mundo Espiritual (Seq 4 ou 3) por todo o combate.", dx: -240, dy: -60 },
    { id: "lu3-r1-1a", label: "Contrato Sanguíneo Prolongado", tier: "support", cost: 20, requires: ["lu3-r1-1"], description: "Modificador (+3 PS). Criatura falha no teste de rebelião, ganha Frenesi (+2 dados) e vira escudo contra dano.", dx: -85, dy: -55 },
    { id: "lu3-r1-1b", label: "A Negociação Contratual", tier: "support", cost: 20, requires: ["lu3-r1-1"], description: "Ação Principal (+2 PS). Teste Manipulação vs Vontade: estende contrato da criatura por mais 5 minutos.", dx: 0, dy: -95 },

    { id: "lu3-r1-2", label: "Transmissão de Poder", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Principal (8 PE). Abre fenda e extrai feitiço supremo de entidade do outro lado (4d10 Dano e debuffs correspondentes).", dx: -220, dy: -160 },
    { id: "lu3-r1-2a", label: "Sobrescrita de Domínio", tier: "support", cost: 20, requires: ["lu3-r1-2"], description: "Modificador (+3 PS). Substitui domínio inimigo ativo (Mar de Chamas, etc) pelas leis místicas do Caminho da Lua.", dx: -85, dy: -55 },
    { id: "lu3-r1-2b", label: "A Invocação de Bloqueio Conceptivo", tier: "support", cost: 20, requires: ["lu3-r1-2"], description: "Modificador (+6 PE + 2 PS). Luz da Lua de Prata desliga conexão do Chefe: remove auras e inatos por 2 rodadas.", dx: 0, dy: -95 },

    { id: "lu3-r1-3", label: "O Contrato do Anjo", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ritual Rápido 3 turnos (20 PE + 5 PS). Invoca projeção de Anjo (Seq 2): cruza fenda e atira ultimate de 10d10 Dano e recua.", dx: -150, dy: -240 },
    { id: "lu3-r1-3a", label: "Bênção do Anjo", tier: "support", cost: 20, requires: ["lu3-r1-3"], description: "Cura aliados à totalidade, torna-os imunes à morte por 3 rodadas e adiciona Dano Sagrado a seus golpes.", dx: -85, dy: -55 },
    { id: "lu3-r1-3b", label: "Pagamento Posterior", tier: "support", cost: 20, requires: ["lu3-r1-3"], description: "Invocação desce grátis se sem recursos, mas você assume um Favor Divino em dívida com o Mestre.", dx: 0, dy: -95 },

    { id: "lu3-r1-4", label: "Reconstituição Mística", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Completa (10 PE). Invoca Espectro de Deus na arena (50m): inimigos testam Vontade (DT 5) ou ficam Paralisados por 2 turnos.", dx: -60, dy: -260 },
    { id: "lu3-r1-4a", label: "Ilusão Mortal", tier: "support", cost: 20, requires: ["lu3-r1-4"], description: "Aparência deificamente letal causa 3d10 Dano Psíquico. Se alvo crer no golpe, vira dano letal real na carne.", dx: -85, dy: -55 },
    { id: "lu3-r1-4b", label: "O Altar Cerimonial", tier: "support", cost: 20, requires: ["lu3-r1-4"], description: "2 Ações (Total PE + 1 Sanidade). Altar físico invoca atenção de Seq 0: party ganha cura infinita e dano indefensável por 1min.", dx: 0, dy: -95 },

    // RAMO 2: O APOSTADOR CÓSMICO (NE)
    { id: "lu3-r2-1", label: "A Invocação do Cosmos Negro", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Principal (12 PE + 2 PS). Rompe selagem planetária: arrasta criatura alienígena com Dano Corruptivo Alienígena irreversível.", dx: 30, dy: -260 },
    { id: "lu3-r2-1a", label: "Mutação Empoderadora", tier: "support", cost: 20, requires: ["lu3-r2-1"], description: "Modificador (+2 PS). Você assimila traço extraterrestre (ex: imunidade a flanqueamento, cuspe ácido) por toda a luta.", dx: -85, dy: -55 },
    { id: "lu3-r2-1b", label: "O Sacrifício Alienígena", tier: "support", cost: 20, requires: ["lu3-r2-1"], description: "Reação. Detona o monstro cósmico: cinza exala radiação de Outer Deities na arena, forçando testes de Loucura Mítica.", dx: 0, dy: -95 },

    { id: "lu3-r2-2", label: "Contrabando do Vazio", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ritual Curto (8 PE + 3 PS). Rouba artefato alienígena Nível Semideus com magias in-counteráveis e efeitos imprevisíveis.", dx: 120, dy: -240 },
    { id: "lu3-r2-2a", label: "Forjador Contagioso", tier: "support", cost: 20, requires: ["lu3-r2-2"], description: "Modificador (+4 PE). Armas da party absorvem radiação: somam +1d6 Dano Alienígena irredutível até o fim da sessão.", dx: -85, dy: -55 },
    { id: "lu3-r2-2b", label: "Colapso do Item", tier: "support", cost: 20, requires: ["lu3-r2-2"], description: "Arremessa item no Chefe: desintegração física gera explosão de vácuo de 5d8 Dano Misto Irredutível em área.", dx: 0, dy: -95 },

    { id: "lu3-r2-3", label: "Descartar no Vazio", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Reação Especial (8 PE). Materializa porta na rota de colisão de investida do Chefe, engolindo lacaios ou causando 4d10 Dano.", dx: 200, dy: -180 },
    { id: "lu3-r2-3a", label: "Amputação Espacial", tier: "support", cost: 20, requires: ["lu3-r2-3"], description: "Tranca a fenda na borda: decepa permanentemente garras/membros e remove o tipo de ataque da ficha do Chefe.", dx: -85, dy: -55 },
    { id: "lu3-r2-3b", label: "Troca de Ameaças", tier: "support", cost: 20, requires: ["lu3-r2-3"], description: "Modificador (+2 PS). Banir general inimigo ejeta de volta um monstro cósmico aliado nas mesmas coordenadas dele.", dx: 0, dy: -95 },

    { id: "lu3-r2-4", label: "A Doma Sangrenta", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Livre (gasto de PS). Goteja sangue na anomalia: força submissão da invocação alienígena rebelde, que foca no Boss com dano duplo.", dx: 250, dy: -100 },
    { id: "lu3-r2-4a", label: "Transferência de Dor", tier: "support", cost: 20, requires: ["lu3-r2-4"], description: "Chicote mental do adestramento atordoa (Stun) inimigos em 10m por pavor do seu sadismo de Semideus.", dx: -85, dy: -55 },
    { id: "lu3-r2-4b", label: "O Contrato Renovado", tier: "support", cost: 20, requires: ["lu3-r2-4"], description: "Alimenta invocação com cadáver de subchefe: torna a criatura mascote perpétua por toda a masmorra.", dx: 0, dy: -95 },

    // RAMO 3: A MAJESTADE DA NOITE (SE)
    { id: "lu3-r3-1", label: "O Isolamento das Asas de Morcego", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Completa (10 PE + 2 PS). Asas abraçam área de 50m: cega/desorienta alvos e impede reforços ou interferências de fora.", dx: 260, dy: 0 },
    { id: "lu3-r3-1a", label: "O Vácuo Asfixiante", tier: "support", cost: 20, requires: ["lu3-r3-1"], description: "Comprime ar na tenda: inimigos perdem ação bônus e rolam tudo com Desvantagem Absoluta por asfixia.", dx: -85, dy: -55 },
    { id: "lu3-r3-1b", label: "Costura Sombria", tier: "support", cost: 20, requires: ["lu3-r3-1"], description: "Modificador (+2 PS). Sombras regeneram aliados em 1d8 PV por turno e removem sangramento na área.", dx: 0, dy: -95 },

    { id: "lu3-r3-2", label: "O Ápice da Lua Cheia", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Principal (8 PE + 1 PS). Lua Carmesim duplica dano de feitiços de trevas/vampiros e cura debuffs biológicos do grupo.", dx: 240, dy: 100 },
    { id: "lu3-r3-2a", label: "Florescer Monstruoso", tier: "support", cost: 20, requires: ["lu3-r3-2"], description: "Modificador (+5 PE). Luz vermelha gera árvores espinhosas que imobilizam (enraízam) todos inimigos terrestres.", dx: -85, dy: -55 },
    { id: "lu3-r3-2b", label: "A Marcha dos Mortos-Vivos", tier: "support", cost: 20, requires: ["lu3-r3-2"], description: "Modificador (+2 PS). Reanima até 5 cadáveres como zumbis de elite para atacar o próprio comandante deles.", dx: 0, dy: -95 },

    { id: "lu3-r3-3", label: "Onisciência do Cão de Caça", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Passiva. Rastreia coordenada e distância de qualquer alvo sangrando em um raio de 10 Quilômetros, ignorando invisibilidade.", dx: 200, dy: 180 },
    { id: "lu3-r3-3a", label: "Ressonância no Sangue", tier: "support", cost: 20, requires: ["lu3-r3-3"], description: "Ação Principal (4 PE + 2 PS). Corta o ar: dano viaja pelo cheiro e rasga garganta do caçado com 3d10 Dano Cortante Indefensável.", dx: -85, dy: -55 },
    { id: "lu3-r3-3b", label: "Os Feromônios do Terror", tier: "support", cost: 20, requires: ["lu3-r3-3"], description: "Alvo rastreado contrai pânico (Amedrontado/Abalado) e ganha desvantagem contra testes mentais da sua party.", dx: 0, dy: -95 },

    { id: "lu3-r3-4", label: "Eclipse do Marquês", tier: "base", cost: 30, requires: ["lu_core_3"], description: "Ação Completa (12 PE + 4 PS). Tempestade de gelo e fogo negro em 20x20m: causa 6d10 Dano Misto e derrete Armadura a zero.", dx: 150, dy: 240 },
    { id: "lu3-r3-4a", label: "Câncer de Escuridão", tier: "support", cost: 20, requires: ["lu3-r3-4"], description: "Modificador (+2 PS). Queima alma: impede conjurações de nível Semideus ou rituais do inimigo na próxima rodada.", dx: -85, dy: -55 },
    { id: "lu3-r3-4b", label: "Redenção do Luar", tier: "support", cost: 20, requires: ["lu3-r3-4"], description: "Modificador (+4 PE). Party no raio ignora a tempestade, é purificada de atordoamento/medo e regenera forças.", dx: 0, dy: -95 }
  ]
};

const SEQ2: Sequence = {
  id: "s2-lua",
  seqNum: 2,
  label: "Doador de Vida",
  focus: "Mutação Biológica e Ressurreição",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "lu_core_2", label: "Doador de Vida", tier: "core", cost: 0, requires: [], description: "Poder Inato: Avatar da Criação. Dá vida à matéria inanimada com seu sangue. Estátuas se levantam e o chão cria bocas. Fardo: Câncer da Criação. Paredes criam tumores e florestas nascem com olhos se ficar parado.", dx: 0, dy: 0 },

    // RAMO 1: O MESTRE DA IMORTALIDADE (NW)
    { id: "lu2-r1-1", label: "A Gênese da Carne", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Reação Automática (Gatilho: Dano Fatal) (10 PE + 4 PS). Renasce a partir de uma gota de sangue ou cinzas com 80% do PV máximo.", dx: -240, dy: -60 },
    { id: "lu2-r1-1a", label: "Contra-Balanço Sádico", tier: "support", cost: 20, requires: ["lu2-r1-1"], description: "Regeneração ejeta pressão térmica: empurra (Knockback) e causa dano radiante a inimigos em 5m.", dx: -85, dy: -55 },
    { id: "lu2-r1-1b", label: "Compartilhar o Milagre", tier: "support", cost: 20, requires: ["lu2-r1-1"], description: "Derrama gota em aliado morto: ressuscita o companheiro com 80% dos PVs imediatamente.", dx: 0, dy: -95 },

    { id: "lu2-r1-2", label: "Domínio sobre a Espiritualidade", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Bônus (5 PE + 1 PS). Define aura em 50m: Restaurar (grupo recupera PEs) ou Drenar (Chefe gasta o dobro de mana).", dx: -220, dy: -160 },
    { id: "lu2-r1-2a", label: "Falha de Estabilidade", tier: "support", cost: 20, requires: ["lu2-r1-2"], description: "Sob Drenar: magia do Chefe sofre 30% chance de falha crítica, explodindo no próprio peito dele.", dx: -85, dy: -55 },
    { id: "lu2-r1-2b", label: "Limpeza Pura", tier: "support", cost: 20, requires: ["lu2-r1-2"], description: "Sob Restaurar: purga instantaneamente corrosão, venenos, fogo negro e maldições da party e do solo em 50m.", dx: 0, dy: -95 },

    { id: "lu2-r1-3", label: "A Purificação do Lótus", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Principal (8 PE). Impõe mão no aliado: remove parasitismo mental, deuses sombrios e restaura 100% Sanidade.", dx: -150, dy: -240 },
    { id: "lu2-r1-3a", label: "Amplificação da Vontade", tier: "support", cost: 20, requires: ["lu2-r1-3"], description: "Alvo ganha Vantagem Absoluta (+3 dados) contra rolagens de defesas mentais e ilusões por 3 rodadas.", dx: -85, dy: -55 },
    { id: "lu2-r1-3b", label: "Induzir a Loucura", tier: "support", cost: 20, requires: ["lu2-r1-3"], description: "Modificador (+2 PS). Injeta sujeira no Chefe: sofre 4d10 Dano Psíquico e status Desorientado (Vontade DT 4).", dx: 0, dy: -95 },

    { id: "lu2-r1-4", label: "Maré Vermelha da Metrópole", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ritual Rápido (12 PE + 6 PS). Autoridade de 24h na cidade: acelera curas aliadas ou inflige velhice mítica no Chefe (corta atributos).", dx: -60, dy: -260 },
    { id: "lu2-r1-4a", label: "Carga Vampírica Absoluta", tier: "support", cost: 20, requires: ["lu2-r1-4"], description: "Sorve vitalidade do envelhecimento inimigo: reserva de PS torna-se Infinita pela duração do combate.", dx: -85, dy: -55 },
    { id: "lu2-r1-4b", label: "Morte Cerebral Parcial", tier: "support", cost: 20, requires: ["lu2-r1-4"], description: "Modificador (+4 PE). Foca demência no Chefe: perde acesso a metade de sua ficha de magias/habilidades.", dx: 0, dy: -95 },

    // RAMO 2: A MÃE DAS QUIMERAS MACABRAS (NE)
    { id: "lu2-r2-1", label: "A Floresta Aberrante", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Principal (8 PE + 3 PS). Brota floresta cárnica (30m): inimigos sofrem 4d8 Sangramento contínuo e Enraizado (Vigor DT 4).", dx: 30, dy: -260 },
    { id: "lu2-r2-1a", label: "Nuvem de Parasitas Cerebrais", tier: "support", cost: 20, requires: ["lu2-r2-1"], description: "flora emite pólen: inimigos sofrem Alucinação Violenta e atacam os próprios aliados.", dx: -85, dy: -55 },
    { id: "lu2-r2-1b", label: "Casulos de Digestão", tier: "support", cost: 20, requires: ["lu2-r2-1"], description: "Modificador (+2 PS). Inimigos presos por 2 turnos são digeridos: dano contínuo vira cura para o HP da party.", dx: 0, dy: -95 },

    { id: "lu2-r2-2", label: "Conversão de Servos Sanguíneos", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Bônus (5 PE + 2 PS). Em aliado: vira vampiro (+For/Vig/Regen). Em Chefe: testa Vontade (DT 5) ou toma 6d10 Dano Irredutível.", dx: 120, dy: -240 },
    { id: "lu2-r2-2a", label: "Controle Autoritário", tier: "support", cost: 20, requires: ["lu2-r2-2"], description: "Modificador (+4 PE). Se elite falhar na conversão, gasta ação atacando o próprio Chefe em fúria total.", dx: -85, dy: -55 },
    { id: "lu2-r2-2b", label: "Imunidade Protetora", tier: "support", cost: 20, requires: ["lu2-r2-2"], description: "Aliado convertido ganha película protetora de sangue: imune a maldições, cegueira ou exílio sideral.", dx: 0, dy: -95 },

    { id: "lu2-r2-3", label: "A Horda Aberrante", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Bônus (6 PE + 2 PS). Insetos e arbustos uivantes em 20m: causam 2d8 Dano Perfurante e 2d8 Dano Psíquico/rodada.", dx: 200, dy: -180 },
    { id: "lu2-r2-3a", label: "Polinizadores de Doenças", tier: "support", cost: 20, requires: ["lu2-r2-3"], description: "Modificador (+3 PE). Mordidas corrosivas destroem a armadura base e a resistência de inimigos permanentemente.", dx: -85, dy: -55 },
    { id: "lu2-r2-3b", label: "Escudo Biológico Vivo", tier: "support", cost: 20, requires: ["lu2-r2-3"], description: "Plantas mutantes dão +4 Absorção de Dano Místico à party e desferem contra-ataques físicos grátis.", dx: 0, dy: -95 },

    { id: "lu2-r2-4", label: "Manipulação de Expectativa de Vida", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Principal (10 PE + 4 PS). Envelhece Chefe (Vigor DT 4): perde 20% do PV máximo atual, -3 Força e desvantagem corporal.", dx: 250, dy: -100 },
    { id: "lu2-r2-4a", label: "O Sifão de Sangue Ancião", tier: "support", cost: 20, requires: ["lu2-r2-4"], description: "Envelhecer o Chefe restaura e repõe 100% da sua reserva de Pontos de Sangue (PS).", dx: -85, dy: -55 },
    { id: "lu2-r2-4b", label: "A Extensão Imortal", tier: "support", cost: 20, requires: ["lu2-r2-4"], description: "Modificador (+6 PE). Se aliado sofrer golpe letal, adquire imortalidade (HP não cai abaixo de 1) por 3 turnos.", dx: 0, dy: -95 },

    // RAMO 3: A LEGIÃO DA LUA CHEIA E O ARQUITETO DAS PORTAS (SE)
    { id: "lu2-r3-1", label: "O Dilúvio de Portas Abissais", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Completa (15 PE + 8 PS). Sob luar Carmesim, rasga 5 portais que invocam simultaneamente Semideuses/Anjos contra Chefe.", dx: 260, dy: 0 },
    { id: "lu2-r3-1a", label: "Colisão Dimensional", tier: "support", cost: 20, requires: ["lu2-r3-1"], description: "Modificador (+6 PE). Portais agem como artilharia de fogo negro e frio cósmico, bombardeando o alvo central.", dx: -85, dy: -55 },
    { id: "lu2-r3-1b", label: "O Buraco Negro do Horror", tier: "support", cost: 20, requires: ["lu2-r3-1"], description: "Fechamento dos portais comprime o espaço: causa 4d10 Dano Espacial em quem estiver confinado no círculo.", dx: 0, dy: -95 },

    { id: "lu2-r3-2", label: "O Véu das Asas e Teleporte", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Reação ou Movimento (4 PE). Transfigura-se em luar para saltar a 50m, abrindo asas de trevas que te deixam Inalvejável.", dx: 240, dy: 100 },
    { id: "lu2-r3-2a", label: "Batida Sônica da Noite", tier: "support", cost: 20, requires: ["lu2-r3-2"], description: "Garras e batida de asas empurram infantaria a 10m (Knockback) e atordoam atiradores.", dx: -85, dy: -55 },
    { id: "lu2-r3-2b", label: "Espelho Translúcido", tier: "support", cost: 20, requires: ["lu2-r3-2"], description: "Reação (+2 PS). Dribla ataque do Chefe e reflete 50% do dano aos olhos dele como cegueira mística.", dx: 0, dy: -95 },

    { id: "lu2-r3-3", label: "A Gênese da Lua de Sangue", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Completa (12 PE + 5 PS). Esfera vermelha em 100m por 3 rodadas: reduz deslocamento inimigo, desliga fogo e dá dano irredutível à party.", dx: 200, dy: 180 },
    { id: "lu2-r3-3a", label: "Cegueira Escarlate", tier: "support", cost: 20, requires: ["lu2-r3-3"], description: "Modificador (+3 PE). Raios vermelhos impõem cegueira mecânica irredutível a inimigos sem visão espiritual mítica.", dx: -85, dy: -55 },
    { id: "lu2-r3-3b", label: "Eclipse Congelado", tier: "support", cost: 20, requires: ["lu2-r3-3"], description: "Auras divinas de escudos do Chefe viram gelo e estilhaçam a zero ao contato com a luz.", dx: 0, dy: -95 },

    { id: "lu2-r3-4", label: "O Transmissor Lunar", tier: "base", cost: 30, requires: ["lu_core_2"], description: "Ação Livre (4 PE). Lança comandos, rituais e maldições através de qualquer feixe lunar no mapa, sem linha de visão.", dx: 150, dy: 240 },
    { id: "lu2-r3-4a", label: "Som Onipresente", tier: "support", cost: 20, requires: ["lu2-r3-4"], description: "Modificador (+1 PS). Dissonância sônica aplica -2 dados de Iniciativa e acurácia a toda a câmara hostil.", dx: -85, dy: -55 },
    { id: "lu2-r3-4b", label: "O Gatilho do Luar", tier: "support", cost: 20, requires: ["lu2-r3-4"], description: "Uivo na luz ativa a fauna mutante (Ramo 2) no lado oposto do mapa para convergir em ataque focalizado.", dx: 0, dy: -95 }
  ]
};

const SEQ1: Sequence = {
  id: "s1-lua",
  seqNum: 1,
  label: "Deusa da Beleza",
  focus: "Graça Divina, Yin Primordial e Soberania",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "lu_core_1", label: "Deusa da Beleza", tier: "core", cost: 0, requires: [], description: "Poder Inato: Perfeição Transcendente. Imune a intenção hostil direta de Seq 2 ou inferior. Inimigos choram ou se prostram diante de sua beleza impossível. Fardo: Cálice da Perfeição. Atrai a fome das estrelas. Só regenera sugando vitalidade de outros.", dx: 0, dy: 0 },

    // RAMO 1: A PERFEIÇÃO DIVINA (NW)
    { id: "lu1-r1-1", label: "A Revelação do Sublime", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (10 PE). Revela o rosto: inimigos Seq 4-2 testam Vontade (DT 5) ou ficam Fascinados (Atordoados, Defesa zero) por 2 turnos.", dx: -240, dy: -60 },
    { id: "lu1-r1-1a", label: "O Escudo da Adoração", tier: "support", cost: 35, requires: ["lu1-r1-1"], description: "Modificador (+4 PE). Inimigos fascinados jogam-se na frente de ataques e absorvem 100% do dano destinado a você.", dx: -85, dy: -55 },
    { id: "lu1-r1-1b", label: "O Pavor da Profanação", tier: "support", cost: 35, requires: ["lu1-r1-1"], description: "Quem resistir fica Amedrontado; rola ofensivas contra você com Desvantagem Absoluta se a menos de 10m.", dx: 0, dy: -95 },

    { id: "lu1-r1-2", label: "O Paradoxo do Bizarro", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Reação Especial (8 PE + 2 PS). Anula feitiços de Morte, Trevas ou Abismo inimigos, usando-os como véu (+3 dados de bônus).", dx: -220, dy: -160 },
    { id: "lu1-r1-2a", label: "Vampirismo Estético", tier: "support", cost: 35, requires: ["lu1-r1-2"], description: "Modificador (+3 PE). Absorver maldição restaura 4d10 PV e estanca sangramentos instantaneamente.", dx: -85, dy: -55 },
    { id: "lu1-r1-2b", label: "Aura do Mistério Letal", tier: "support", cost: 35, requires: ["lu1-r1-2"], description: "Corpo irradia pavor: todos inimigos em 30m sofrem 2d8 Dano Psíquico passivo por rodada.", dx: 0, dy: -95 },

    { id: "lu1-r1-3", label: "O Veto da Agressão", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Passiva Absoluta. Criatura que focar ataque em você sofre 1d10 Dano Psíquico (Sanidade) antes de agir.", dx: -150, dy: -240 },
    { id: "lu1-r1-3a", label: "Bloqueio de Execução", tier: "support", cost: 35, requires: ["lu1-r1-3"], description: "Modificador (+2 PS). Reduz acertos críticos contra você a normais, e corta o dano final pela metade.", dx: -85, dy: -55 },
    { id: "lu1-r1-3b", label: "O Luto do Agressor", tier: "support", cost: 35, requires: ["lu1-r1-3"], description: "Se ferida, agressor adquire condições Abalado e Lento no próximo turno, perdendo ação bônus.", dx: 0, dy: -95 },

    { id: "lu1-r1-4", label: "Sedução de Autoridade", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (10 PE). Rouba controle de invocação/marionete do Chefe (DT 4 Vontade): vira leal a você.", dx: -60, dy: -260 },
    { id: "lu1-r1-4a", label: "Oferenda do Vira-Casaca", tier: "support", cost: 35, requires: ["lu1-r1-4"], description: "Modificador (+4 PS). Invocação roubada autodetona no Chefe causando 6d10 Dano Misto (Fogo/Sangue).", dx: -85, dy: -55 },
    { id: "lu1-r1-4b", label: "Roubo de Âncora", tier: "support", cost: 35, requires: ["lu1-r1-4"], description: "Seduz crentes do Deus inimigo em 500m, causando Dano de Sanidade cumulativo à divindade.", dx: 0, dy: -95 },

    { id: "lu1-r1-5", label: "O Domínio do Yin Primordial", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Bônus (8 PE). Oprime Yang (fogo, luz) em 50m: corta dano de chamas e anula críticos/fúrias de inimigos.", dx: -10, dy: -270 },
    { id: "lu1-r1-5a", label: "Drenagem de Agressividade", tier: "support", cost: 35, requires: ["lu1-r1-5"], description: "Inimigo que atacar na área perde -2 Força e -2 Armadura (Vigor falho).", dx: -85, dy: -55 },
    { id: "lu1-r1-5b", label: "Escudo Yin Perfeito", tier: "support", cost: 35, requires: ["lu1-r1-5"], description: "Reação. Absorve impacto de dano físico esmagador na totalidade, reduzindo a zero.", dx: 0, dy: -95 },

    // RAMO 2: A SOBERANA DO FIRMAMENTO (NE)
    { id: "lu1-r2-1", label: "A Invocação da Lua de Prata", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Completa (15 PE + 4 PS). Área de 1km brilha com luar de prata: castra conexões divinas, ultimates e curas do Chefe.", dx: 30, dy: -260 },
    { id: "lu1-r2-1a", label: "Silêncio Carmesim", tier: "support", cost: 35, requires: ["lu1-r2-1"], description: "Modificador (+6 PE). Dissipa instantaneamente auras venenosas e ares de fogo de sangue do Boss.", dx: -85, dy: -55 },
    { id: "lu1-r2-1b", label: "O Caminho Prateado", tier: "support", cost: 35, requires: ["lu1-r2-1"], description: "Luar vira portal: party ganha Blink infinito e irrestrito como Ação Livre pelas faixas de luz.", dx: 0, dy: -95 },

    { id: "lu1-r2-2", label: "Moldar o Meio-Ambiente", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (8 PE). Altera gravidade ou materializa espelho de sangue no solo (inimigos caem ou flutuam indefesos) em 100m.", dx: 120, dy: -240 },
    { id: "lu1-r2-2a", label: "Asfixia do Sol", tier: "support", cost: 35, requires: ["lu1-r2-2"], description: "Modificador (+4 PE). Triplica custo de magias de fogo/sol de sacerdotes inimigos e reduz dano ao mínimo.", dx: -85, dy: -55 },
    { id: "lu1-r2-2b", label: "O Oásis da Maternidade", tier: "support", cost: 35, requires: ["lu1-r2-2"], description: "Domo regenerativo: party cura 3d10 PV e recupera 1d10 PE automaticamente ao fim do turno.", dx: 0, dy: -95 },

    { id: "lu1-r2-3", label: "Colapso das Trevas Escarlates", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (12 PE + 2 PS). Projeta lanças de fogo negro e gelo sangrento em até 5 alvos: 8d10 Dano Misto Mítico.", dx: 200, dy: -180 },
    { id: "lu1-r2-3a", label: "Feridas que Não Fecham", tier: "support", cost: 35, requires: ["lu1-r2-3"], description: "Modificador (+2 PS). Sobreviventes ficam lentos permanentemente e bloqueados contra qualquer cura.", dx: -85, dy: -55 },
    { id: "lu1-r2-3b", label: "Tempestade Estilhaçadora", tier: "support", cost: 35, requires: ["lu1-r2-3"], description: "Se alvos estiverem juntos, projéteis explodem causando Sangramento de Semideus em raio de 10m.", dx: 0, dy: -95 },

    { id: "lu1-r2-4", label: "Manipulação de Maré Gravitacional", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Bônus (5 PE). Atrai inimigos para o centro da arena ou joga-os contra as paredes, causando 3d8 Dano de Impacto.", dx: 250, dy: -100 },
    { id: "lu1-r2-4a", label: "O Esmagamento da Maré Baixa", tier: "support", cost: 35, requires: ["lu1-r2-4"], description: "Modificador (+4 PE). Distorção remove ação de movimento e dá Desvantagem para empunhar armas/escudos.", dx: -85, dy: -55 },
    { id: "lu1-r2-4b", label: "Elevação Divina", tier: "support", cost: 35, requires: ["lu1-r2-4"], description: "Aliados caem para o teto: ganham Voo Perfeito e High Ground para fuzilar do alto.", dx: 0, dy: -95 },

    { id: "lu1-r2-5", label: "Desejo Reprodutivo Cósmico", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (10 PE + 4 PS). Amaldiçoa elite: dá à luz a mini-clones amorfos, matando a cobaia (perde 20% PV/turno).", dx: 270, dy: -20 },
    { id: "lu1-r2-5a", label: "Reprodução de Feitiços", tier: "support", cost: 35, requires: ["lu1-r2-5"], description: "Modificador (+5 PE). Magias de dano/cura duplicam no ar, atingindo 4 alvos diferentes de uma vez.", dx: -85, dy: -55 },
    { id: "lu1-r2-5b", label: "A Praga Mágica", tier: "support", cost: 35, requires: ["lu1-r2-5"], description: "Clones nascidos correm no Chefe e explodem: aplicam cegueira orgânica e curam a party.", dx: 0, dy: -95 },

    // RAMO 3: A MÃE DE TODAS AS FERAS (SE)
    { id: "lu1-r3-1", label: "A Invocação Irrecusável", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Completa (15 PE + 4 PS). Sequestra alvo de qualquer distância continental e joga adjacente à party.", dx: 260, dy: 60 },
    { id: "lu1-r3-1a", label: "Aprisionamento Dimensional", tier: "support", cost: 35, requires: ["lu1-r3-1"], description: "Modificador (+4 PE). Alvo sequestrado aterra Caído, Desarmado e Atordoado na arena.", dx: -85, dy: -55 },
    { id: "lu1-r3-1b", label: "O Invocador de Exércitos", tier: "support", cost: 35, requires: ["lu1-r3-1"], description: "Modificador (+6 PS). Puxa pelotão de vampiros ou crias do seu feudo pela fenda sideral para a luta.", dx: 0, dy: -95 },

    { id: "lu1-r3-2", label: "Subjugação Biológica", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (10 PE + 2 PS). Domestica Dragões ou Bestas do Submundo inimigas (Vontade DT 5): lutam ao seu lado.", dx: 240, dy: 140 },
    { id: "lu1-r3-2a", label: "Frenesi Materno", tier: "support", cost: 35, requires: ["lu1-r3-2"], description: "Modificador (+3 PE). Pet ganha +3 dados e intercepta/absorve qualquer dano direcionado a você.", dx: -85, dy: -55 },
    { id: "lu1-r3-2b", label: "Doma de Plantas Sencientes", tier: "support", cost: 35, requires: ["lu1-r3-2"], description: "Hera carnívora e vinhas conjuradas por druidas inimigos passam a esmagar os próprios criadores.", dx: 0, dy: -95 },

    { id: "lu1-r3-3", label: "Comando da Biosfera", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Ação Principal (8 PE). Raio de 1km vira mente coletiva sob seu comando: animais espiam e raízes arrombam portões.", dx: 200, dy: 210 },
    { id: "lu1-r3-3a", label: "Assalto do Ecossistema", tier: "support", cost: 35, requires: ["lu1-r3-3"], description: "Modificador (+2 PS). Chão da arena ataca: enxames cegam e raízes prendem e ferem o Chefe.", dx: -85, dy: -55 },
    { id: "lu1-r3-3b", label: "O Rastro da Floresta Densa", tier: "support", cost: 35, requires: ["lu1-r3-3"], description: "Passiva. Animais e folhas geram falsos positivos para oráculos, ocultando a marcha da sua party.", dx: 0, dy: -95 },

    { id: "lu1-r3-4", label: "Submissão Genética", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Reação Especial (12 PE + 4 PS). Cancela ultimate/buff místico do Chefe forçando músculos e sangue a desobedecerem.", dx: 140, dy: 260 },
    { id: "lu1-r3-4a", label: "Fadiga Súbita", tier: "support", cost: 35, requires: ["lu1-r3-4"], description: "Modificador (+5 PE). Chefe adquire Exaustão Mítica: todo dano físico causado por ele é cortado pela metade.", dx: -85, dy: -55 },
    { id: "lu1-r3-4b", label: "Sangria Telepática", tier: "support", cost: 35, requires: ["lu1-r3-4"], description: "Cancelamento rompe artérias da criatura: sofre 4d10 Dano Interno Verdadeiro Irredutível.", dx: 0, dy: -95 },

    { id: "lu1-r3-5", label: "O Fascínio do Abismo", tier: "base", cost: 50, requires: ["lu_core_1"], description: "Reação Especial (15 PE + 5 PS + 1 Sanidade). Outer Deity hesita perante sua beleza, pausando/atrasando apocalipse por 1 rodada.", dx: 60, dy: 270 },
    { id: "lu1-r3-5a", label: "O Desejo Proibido", tier: "support", cost: 35, requires: ["lu1-r3-5"], description: "Modificador (+2 PS). Deidade abdica de magias de extinção para focar apenas em tentar agarrar sua silhueta.", dx: -85, dy: -55 },
    { id: "lu1-r3-5b", label: "O Preço da Admiração", tier: "support", cost: 35, requires: ["lu1-r3-5"], description: "Escudos passivos indestrutíveis da divindade caem a zero durante a rodada de hesitação.", dx: 0, dy: -95 }
  ]
};

export const LUA_PATH: Path = {
  id: "lua",
  label: "Caminho da Lua",
  god: "Goddess of Origin",
  description: "O caminho dos predadores imortais, conhecidos pelos mortais como Vampiros.",
  color: "#e91e63",
  dimColor: "rgba(233, 30, 99, 0.2)",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "klu9-k1", label: "SANGUE COMO CATALISADOR", cost: 20, requires: ["lu9-r1-1", "lu9-r2-1"], description: "Usa PS no lugar de PE p/ poções. Gastar 1 PS extra dobra o efeito (cura/dano).", dxOffset: 150, dyOffset: -400 },
    { id: "klu9-k2", label: "BOMBA DE FEROMÔNIOS", cost: 20, requires: ["lu9-r2-2", "lu9-r3-2"], description: "Ação Completa (5 PE/PS): Raio 10m. Fome irracional faz alvos atacarem vizinhos.", dxOffset: 150, dyOffset: -400 },
    { id: "klu9-k3", label: "METABOLISMO PREDADOR", cost: 20, requires: ["lu9-r1-2", "lu9-r3-1"], description: "Reação (1 PS) p/ evitar 0 PV: 1 PV, ativa Elixir da Besta e foge 5m.", dxOffset: 150, dyOffset: -400 },

    { id: "klu8-k1", label: "SENHOR CAÇADA SELVAGEM", cost: 20, requires: ["lu8-r1-1", "lu8-r1-2"], description: "Custo 6 PE/4 PS: Convoca matilha (30m). -50% mov inimigo e 1d4 frentar magias.", dxOffset: 150, dyOffset: -400 },
    { id: "klu8-k2", label: "SIMBIOSE DA QUIMERA", cost: 20, requires: ["lu8-r2-1", "lu9-r1-2"], description: "Custo 3 PS: Todas as mutações simultâneas. Crítico com garras cura 1d6 PV.", dxOffset: 150, dyOffset: -400 },
    { id: "klu8-k3", label: "VENENO MENTE BESTIAL", cost: 20, requires: ["lu8-r3-1", "lu9-r2-1"], description: "Elo Selvagem em humanos (8 PE/5 PS). Alvo perde magia/fala e vira cão leal.", dxOffset: 150, dyOffset: -400 },

    { id: "klu7-k1", label: "O SENHOR DA NOITE", cost: 20, requires: ["lu7-r2-1", "lu7-r3-2"], description: "Ao voar, todas as suas Crias em 30m manifestam asas e voam com você sem custo.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k2", label: "A DANÇA ESCARLATE", cost: 20, requires: ["lu7-r1-1"], description: "Passo de Bruma vira Bônus. Teleporte p/ trás de inimigo garante Crítico Automático.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k3", label: "O BANQUETE ESCARLATE", cost: 20, requires: ["lu7-r1-2", "lu7-r3-2"], description: "Custo 5 PS: Você e Crias (30m) curam 50% do dano de Sangramento causado p/ 1 cena.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k4", label: "MESTRE ILUSÕES SANGUE", cost: 20, requires: ["lu7-r1-2", "lu7-r3-1"], description: "Arma de Sangue parece mundana. Hit força alvo a achar que ferida foi acidente.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k5", label: "AURA DE APODRECIMENTO", cost: 20, requires: ["lu7-r1-2", "lu7-r2-3"], description: "Grilhões do Abismo aplicam Sangramento (1d6/turno) automaticamente p/ sombras.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k6", label: "CORAÇÃO NEGRO TIRANO", cost: 20, requires: ["lu7-r2-2", "lu8-r2-1"], description: "Custo 3 PS: Move coração de lugar. Imune a Crítico no peito; Dano x3 se hit no novo local.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k7", label: "O ESPELHO DE SANGUE", cost: 20, requires: ["lu7-r1-3"], description: "Custo 2 PS: Cria poça de sangue no chão que funciona como sombra p/ teleporte.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k8", label: "A ARTE DO ABRAÇO", cost: 20, requires: ["lu7-r3-2"], description: "Ao matar inimigo: transforma-o em Cria instantaneamente (50% HP). Custo: 2 Vont + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu7-k9", label: "ESTRUTURA DO VAMPIRO", cost: 20, requires: ["lu9-r1-1", "lu7-r2-2"], description: "Fatal: consome todos PS p/ virar névoa/morcegos e fugir 10m c/ 5 PV. 1x/sessão.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 6
    { id: "klu6-k1", label: "O MESTRE DO COQUETEL DESTRUTIVO", cost: 20, requires: ["lu6-r1-2", "lu6-r1-1", "lu6-r2-1"], description: "Funde Sopro do Dragão e Perfume de Infiltração em Granada Híbrida: detona chamas invisíveis (5d10 Dano) que queimam e ofuscam o Chefe sem revelar sua posição. Custo: 8 PE + 3 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu6-k2", label: "A IMORTALIDADE ENGARRAFADA", cost: 20, requires: ["lu6-r3-1", "lu9-r1-1"], description: "Elixir Carmesim reativo: revive aliado com 1 PV se reduzido a 0 PV, removendo dor e dando ação de movimento grátis. Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu6-k3", label: "A CÂMARA DE INTERROGATÓRIO QUÍMICA", cost: 20, requires: ["lu6-r2-2", "lu9-r2-2"], description: "Névoa da Culpa: alvo sob Gás do Delírio e Polígrafo que mentir sofre 2d10 Dano Interno por asfixia reflexa cardíaca. Custo: 6 PE + 2 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu6-k4", label: "A FLORESTA SANGUINÁRIA DO BARÃO", cost: 20, requires: ["lu6-r1-4", "lu9-r3-2", "lu6-r3-3"], description: "Jardim Carnívoro Vampírico (raio 15m): aliado cura-se e inimigo imobilizado sofre dreno e cortes contínuos. Custo: todos PS (mín 3).", dxOffset: 150, dyOffset: -400 },
    { id: "klu6-k5", label: "O ESPECTRO QUÍMICO", cost: 20, requires: ["lu7-r2-2", "lu6-r2-4"], description: "Névoa de Sombras: party entra em Forma de Névoa por 2 rodadas, imune a hit físico, mas capaz de atacar e usar poções. Custo: 12 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu6-k6", label: "A SOBRECARGA DE FRANKENSTEIN", cost: 20, requires: ["lu9-r1-2", "lu6-r1-3", "lu6-r1-1"], description: "Injeta 3 poções no aliado: ganha +3d10 Dano Sagrado, Sopro do Dragão livre e dano físico dobrado por 3 rodadas (cai a 1 PV ao fim). Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 5
    { id: "klu5-k1", label: "O CÉU DO LIQUIDIFICADOR SANGUÍNEO", cost: 40, requires: ["lu5-r1-1", "lu5-r1-2"], description: "Sob Lua Carmesim, executa um teleporte fotônico sônico aplicando Ataque Crítico inescapável em todos inimigos iluminados. Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu5-k2", label: "A IMORTALIDADE DO FANTASMA DESCARTÁVEL", cost: 40, requires: ["lu5-r2-2", "lu5-r3-1"], description: "Mergulha o Cofre Cardíaco na poção de vácuo: oculta batimentos e assinaturas, anulando rastreamento de Deuses Exteriores.", dxOffset: 150, dyOffset: -400 },
    { id: "klu5-k3", label: "O ALQUIMISTA DO APOCALIPSE", cost: 40, requires: ["lu5-r2-1", "lu6-r1-2"], description: "Ao se estilhaçar por dano fatal, os cacos do corpo detonam em explosão química causando 5d10 Dano Irredutível no atacante. Custo: 10 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu5-k4", label: "A MÁQUINA DE MANA CARNÍVORA", cost: 40, requires: ["lu5-core", "lu5-r3-3"], description: "Maré de Vitalidade concede lifesteal à party de 25% de todo dano físico cortante infligido a inimigos. Custo: 8 PE + 3 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu5-k5", label: "A VINGANÇA DA LUA VERMELHA", cost: 40, requires: ["lu5-r1-4", "lu5-r1-1b", "lu5-r1-2"], description: "Eclipse de Magia Negra: na escuridão, atira 7 lanças de Fogo Negro com dano triplo e acerto automático. Custo: 15 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu5-k6", label: "A RECONSTRUÇÃO PARASÍTICA", cost: 40, requires: ["lu5-r2-1", "lu5-r2-4", "lu6-r2-1b"], description: "Ao sofrer instakill, estilhaça e remonta dentro das feridas do Chefe, rasgando-o com 8d10 Dano Perfurante. Custo: 12 PE + todos PS.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 4
    { id: "klu4-k1", label: "O OLHO DA TEMPESTADE NEGRA", cost: 40, requires: ["lu4-r1-1", "lu7-r1-1", "lu7-r3-2"], description: "Esmaga globo ocular de vodu: Chefe perde a ação principal e sofre 4d10 Dano de Sanidade/Corrosivo por 3 rodadas. Custo: 12 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu4-k2", label: "A DANÇA DO ECLIPSE DE SANGUE", cost: 40, requires: ["lu4-r1-2", "lu4-r2-2", "lu5-r1-2"], description: "Revoada de Morcegos de Elite: dispara 3 Flechas da Lua de Sangue simultâneas e de surpresa no Chefe. Custo: 15 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu4-k3", label: "O CEIFEIRO DA GRAVIDADE", cost: 40, requires: ["lu4-r1-3", "lu4-r3-3", "lu7-r1-2a"], description: "Alça Chefe ao ar com grilhões e comanda zumbis com garras hemorrágicas a rasgarem o alvo indefeso. Custo: 10 PE + 3 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu4-k4", label: "A PROFANAÇÃO DA PORTA", cost: 40, requires: ["lu4-r3-1", "lu4-r2-3"], description: "Abre portal para Deusa da Depravação, mutando inimigos e fazendo Anjo Caído entrar com dano maximizado. Custo: 20 PE + toda Sanidade.", dxOffset: 150, dyOffset: -400 },
    { id: "klu4-k5", label: "A VINGANÇA DA BONECA DE PAPEL", cost: 40, requires: ["lu4-r2-1", "lu4-r1-4"], description: "Quando atacado por ultimate, troca coordenadas do boneco de papel com as do general inimigo, que engole o golpe. Custo: 10 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu4-k6", label: "O ORQUESTRA DO SANGUE MORTO", cost: 40, requires: ["lu4-r3-3", "lu4-r2-4", "lu4-r3-4"], description: "Entra no Caixão de Sangue inatingível e ergue todos caídos da arena como zumbis sob comando telepático. Custo: 15 PE + 6 PS.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 3
    { id: "klu3-k1", label: "A ABOMINAÇÃO CÓSMICA", cost: 40, requires: ["lu3-r2-1", "lu3-r1-1"], description: "Invoca Quimera do Vazio que ataca com dano corruptivo alienígena, ignorando imunidades e defesas. Custo: 15 PE + 5 PS + 1 Sanidade.", dxOffset: 150, dyOffset: -400 },
    { id: "klu3-k2", label: "A QUARENTENA ABSOLUTA", cost: 40, requires: ["lu3-r3-1", "lu3-r2-2"], description: "Envolve Boss nas asas e aplica Vácuo Espiritual: anula invulnerabilidade e cura divina de aliados externos. Custo: 12 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu3-k3", label: "O SOBERANO ESCARLATE", cost: 40, requires: ["lu3-r3-2", "lu3-core"], description: "Frenesi do Sanguinário na party sob Lua Carmesim: regeneração abstrata, garras e dano físico duplicado com lifesteal. Custo: 20 PE + todos PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu3-k4", label: "A BLASFÊMIA DO FALSO DEUS", cost: 40, requires: ["lu3-r1-4", "lu4-r2-1"], description: "Invoca ilusão da deidade adorada pelo Chefe, forçando inimigos a prostrar-se (condição Indefeso). Custo: 15 PE + 4 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu3-k5", label: "A ASCENSÃO DA LUA DE PRATA", cost: 40, requires: ["lu3-r3-2", "lu3-r1-1"], description: "Sobrepõe a arena com luar de prata, castrando imunidades, intangibilidades e curas do Chefe. Custo: 12 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu3-k6", label: "O EVENTO DE EXTINÇÃO EXTRATERRESTRE", cost: 40, requires: ["lu3-r2-1", "lu3-r3-1"], description: "Estilhaça portal em asas de morcego fechadas: radiação de estrela morta causa 8d10 Dano Psíquico/Ácido por rodada. Custo: 20 PE + 8 PS + 2 Sanidade.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 2
    { id: "klu2-k1", label: "O CREPÚSCULO DO DEUS CAÍDO", cost: 50, requires: ["lu2-r2-1", "lu2-r3-1"], description: "Floresta aberrante unida a múltiplos portais cria arena uterina onde nenhum aliado pode morrer. Custo: 20 PE + 10 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu2-k2", label: "A CEIFA DA MARÉ VERMELHA", cost: 50, requires: ["lu2-r1-4", "lu5-r1-1"], description: "Tsunami de Sangue Fervente em escala continental: reverte curas e derrete imunidades sob Murchar Mítico.", dxOffset: 150, dyOffset: -400 },
    { id: "klu2-k3", label: "O ASSASSINATO DA COROA CARMESIM", cost: 50, requires: ["lu2-r2-2", "lu2-r1-2"], description: "Ao ver Boss canalizar ultimate, drena mana dele causando falha crítica e pune com 6d10 Dano Irredutível. Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu2-k4", label: "A ESTUFA DOS HORRORES", cost: 50, requires: ["lu2-r2-3", "lu2-r3-3"], description: "Flora aberrante com frio da Lua Rubra drena HP máx de generais, reduzindo-os a pó em 2 rodadas. Custo: 15 PE + 6 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu2-k5", label: "O SANGRIFÍCIO DA RESSURREIÇÃO", cost: 50, requires: ["lu2-r1-1", "lu2-r3-1"], description: "Gota de sangue sob TPK abre portais em espiral de defesa que blindam e recosturam seu corpo. Custo: todos PEs + PSs.", dxOffset: 150, dyOffset: -400 },
    { id: "klu2-k6", label: "O CÂNTICO ONIPRESENTE", cost: 50, requires: ["lu2-r3-4", "lu2-r2-2"], description: "Sedução escarlate via luar em massa: converte pelotões de inimigos e dita ordem de atacar o próprio Chefe. Custo: 12 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 1
    { id: "klu1-k1", label: "O CÉU DO LIQUIDIFICADOR SANGUÍNEO SUPREMO", cost: 60, requires: ["lu1-r2-1", "lu1-r1-2"], description: "Sob Lua Cheia de Prata, desfere ataque físico crítico instantâneo em cada inimigo na sala simultaneamente. Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu1-k2", label: "A GUIHOTINA DE PRATA", cost: 60, requires: ["lu1-r2-1", "lu1-r3-4", "lu5-r3-1"], description: "Lua prateada + bloqueio biológico + vácuo espiritual reduzem Chefe místico a um mero humano Nível 1. Custo: 15 PE + 8 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu1-k3", label: "O JARDIM DO ÉDEN CORROMPIDO", cost: 60, requires: ["lu1-r3-3", "lu2-r2-1", "lu8-r3-1"], description: "Floresta carnívora emite toxinas, venenos, frio e sangramentos contínuos a todos na área por rodada. Custo: 20 PE + 10 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu1-k4", label: "O ASSASSINATO DA COROA CARMESIM ABSOLUTO", cost: 60, requires: ["lu1-r1-4", "lu2-r1-2"], description: "Cancela ultimate do Boss exaurindo mana dele e desfere 6d10 Dano de colapso de vácuo biológico. Custo: 10 PE + 5 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu1-k5", label: "O ÚTERO DA LUA DE PRATA", cost: 60, requires: ["lu1-r2-5", "lu1-r2-1"], description: "Parte no ar arma mística de nível Anjo esculpida com a fraqueza absoluta exata contra o Chefe. Custo: 20 PE + 10 PS.", dxOffset: 150, dyOffset: -400 },
    { id: "klu1-k6", label: "O ECLIPSE DA GRAÇA YIN", cost: 60, requires: ["lu1-r1-5", "lu1-r1-3", "lu1-r3-5"], description: "Anula o Yang no cenário (raio 1km): cessa iniciativas, combates e violência por 1 hora (apenas roleplay). Custo: Total PE/PS + 2 San.", dxOffset: 150, dyOffset: -400 }
  ]
};
