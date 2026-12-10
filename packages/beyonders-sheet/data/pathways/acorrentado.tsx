import { Path, Sequence, SkillNode, Keystone } from '../../styles/css/skiltreepa/skillTreeData';
import { SEQ_X, SEQ_CY } from '../../styles/css/skiltreepa/skillTreeConstants';
import { PathwayData } from '../../types';

export const acorrentadoData: PathwayData = {
  category: "Father of Devils",
  pathway: "CAMINHO DO ACORRENTADO",
  keyAttributes: "Força e Vigor",
  pvBase: 15,
  pvPorAvanço: 5,
  peBase: 10,
  pePorAvanço: 4,
  vontadeBonus: 0,
  sanidade: 7,
  description: "O Caminho do Acorrentado é uma trilha de poder amaldiçoado. Seus seguidores ganham força, velocidade e regeneração sobrenaturais, mas a um preço terrível. Cada gota de poder vem de uma mutação, uma maldição que os prende a uma natureza bestial e a uma insanidade crescente.",
  domain: {
    description: "A magia da Mutação, da Maldição e da Fúria bestial. O corpo de um Acorrentado é sua própria prisão e sua maior arma.",
    particulas: [
      { name: "Allax", translation: "Mutação", type: "Função/Característica", conceito: "Transformação física grotesca.", exemplo: "Al Phys Allax (Alterar Corpo)." },
      { name: "Desmos", translation: "Corrente", type: "Objeto/Característica", conceito: "A maldição como vínculo.", exemplo: "Ar Ivi Desmos (Aprisionar)." },
      { name: "Therion", translation: "Frenesi Bestial", type: "Função/Característica", conceito: "Manifestação da fúria primal.", exemplo: "Am Ivi Therion (Proteger)." }
    ]
  },
  mecanicaUnica: {
    titulo: "O MOTOR DA BESTA E A TENSÃO DAS CORRENTES",
    recurso: {
      nome: "Tensão",
      descricao: "0-5. Acúmulo de natureza bestial. Risco alto, bônus massivos de Força e Redução de Dano.",
      calculoMaximo: "5"
    },
    habilidades: [
      {
        titulo: "Tabela de Tensão (Bônus/Ônus)",
        items: [
          { nome: "1-2: Irritado", desc: "+1 dado em Força e Vigor." },
          { nome: "3-4: Desacorrentado", desc: "+3 dados Força/Vigor, RD 2 Física. -2 dados Raciocínio. Risco de atingir aliados." },
          { nome: "5: Frenesi!!", desc: "Ataque imediato à criatura mais próxima. Incontrolável até fim da cena." }
        ]
      },
      {
        titulo: "Soltar as Correntes (Geração)",
        items: [
          { nome: "Mutação Parcial", custo: "+1 Tensão", desc: "Manifestação de garras, presas ou sentidos aguçados por um turno." },
          { nome: "Regeneração Ativa", custo: "+2 Tensão", desc: "Cura 1d10 + Vigor instantaneamente." },
          { nome: "Forma Bestial", custo: "+3 Tensão", desc: "Assume forma completa (Lobisomem, Zumbi, Fantasma) por uma cena." }
        ]
      },
      {
        titulo: "Válvula de Escape (Redução)",
        items: [
          { nome: "Expurgo Violento (Padrão)", desc: "Ato de violência catártica sem propósito tático (destruir objeto). Tensão -2." },
          { nome: "Dor Focada (Movimento)", desc: "Fere-se propositalmente para controle (1d6 Letal). Tensão -2." },
          { nome: "Contenção (Passivo)", desc: "Turno sem ações agressivas (apenas movimento/defesa). Tensão -1." }
        ]
      }
    ]
  },
  poderesInatos: [
    { seq: "9", nome: "Prisioneiro", bonus: "Máscara da Apatia. Nunca rola dados para esconder emoções ou resistir a magias de leitura corporal/intimidação. Poker face absoluta.", burden: "Panela de Pressão. Reprimir instintos acumula pressão. Se sofrer humilhação ou ver aliado morto, testa Vontade ou entra em Frenesi." },
    { seq: "8", nome: "Lunático", bonus: "Motor de Carne. O conceito biológico de dor é deletado. Não sofre penalidades mecânicas por ferimentos, ossos quebrados ou tortura.", burden: "Delírio Sensorial. Sem dor para ancorar a mente, sofre alucinações constantes (correntes se arrastando, insetos sob a pele)." },
    { seq: "7", nome: "Lobisomem", bonus: "DNA Infectado. Não rola Sobrevivência/Acrobacia para rastrear cheiro de sangue, saltar ou escalar. Cheiro de terror é absoluto.", burden: "Maldição da Lua. Sob Lua Cheia, deve gastar Vontade continuamente para não se transformar em monstro irracional e atacar a equipe." },
    { seq: "6", nome: "Zumbi", bonus: "Inexponibilidade Biológica. Coração para. Imune a venenos, gases, asfixia e roubo de vida. Pele densa como aço contra armas mundanas.", burden: "Rigor Mortis da Alma. Exala cheiro de terra de cemitério. Pele cinza e fria; articulações estalam. Intimidade social é impossível pela repulsa." },
    { seq: "5", nome: "Fantasma / Espectro", bonus: "Intangibilidade de Semideus. Desvincula corpo da dimensão física (Movimento). Balas e espadas atravessam como névoa; nunca rola esquiva.", burden: "Fobia do Sol. Luz solar direta derrete a alma (dano agravado massivo). Congela o ambiente; flores morrem e toque drena calor de aliados." },
    { seq: "4", nome: "Fantoche", bonus: "Campo de Supressão. Inimigos (Seq 6-) in 10m sentem movimentos pesados e robóticos, como se amarrados por cordas.", burden: "Pinóquio Reverso. Perda de agência física. Para falar ou piscar, deve dar comandos conscientes ou ficará inerte como um boneco horripilante." },
    { seq: "3", nome: "Discípulo do Silêncio", bonus: "O Voto do Abismo. Proibição de comunicação verbal em combate; falar gera +2 Tensão e arrasta para Frenesi. A Balança da Tensão cobra paz mental e automutilação para expurgar.", burden: "Amálgama de Maldições. Assumir forma mítica de sombras líquidas e apêndices mutáveis injeta +3 Tensão e Símbolos de Corrupção [C]." },
    { seq: "2", nome: "Ameaça Antiga", bonus: "A Prisão Ancestral. A alma vincula-se permanentemente a um Recipiente Ancestral, garantindo imortalidade base e renascimento a partir dele se o corpo for destruído.", burden: "Ressurreição Incompleta. Se obliterado fisicamente, ressurge quase imediatamente no Mundo Espiritual com o corpo letalmente incompleto (ex: sem cabeça), mas com consciência atuante do véu espiritual." },
    { seq: "1", nome: "Abominação", bonus: "Singularidade Biológica. Uma vez por crônica, engolfa e assimila corpo, alma ou feitiço conceitual de qualquer entidade (Anjo ou inferior).", burden: "Apocalipse da Indulgência. Vive em fome perpétua. Se ceder a desejo extremo ou falhar em Vontade, torna-se o Boss Final e fim do personagem." },
    { seq: "2 - Anjo", nome: "Maestria Arcana", desc: "O custo em PE de todas as suas habilidades Beyonder (de qualquer Sequência) é permanentemente reduzido pela metade." }
  ],
  sequences: {},
};

// ════════════════════════════════════════════════════════════════════════════
//  ESTRUTURA DA CONSTELAÇÃO (LAYOUT GEOMÉTRICO)
// ════════════════════════════════════════════════════════════════════════════

const SEQ9: Sequence = {
  id: "s9-acorrentado",
  seqNum: 9,
  label: "O Prisioneiro",
  focus: "Fuga e Violência Contida",
  cx: SEQ_X[0],
  cy: SEQ_CY[0],
  nodes: [
    { id: "ac_core_9", label: "Prisioneiro", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Máscara da Apatia. Nunca rola dados para esconder emoções ou resistir a magias de leitura corporal/intimidação. Poker face absoluta. Fardo: Panela de Pressão. Reprimir instintos acumula pressão. Se sofrer humilhação ou ver aliado morto, testa Vontade ou entra em Frenesi.", dx: 0, dy: 0 },
    // RAMO 1: O FANTASMA DE ALCATRAZ (NW)
    { id: "ac9-r1-1", label: "Destrancar o Impossível", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Abre qualquer fechadura ou algema mundana instantaneamente sem dados. Custo: 1 PE.", dx: -220, dy: -150 },
    { id: "ac9-r1-1a", label: "Sabotagem Silenciosa", tier: "support", cost: 10, requires: ["ac9-r1-1"], description: "Mecanismo quebra apenas no próximo uso pelo inimigo.", dx: -85, dy: -55 },
    { id: "ac9-r1-1b", label: "Dedos de Seda", tier: "support", cost: 10, requires: ["ac9-r1-1"], description: "Furto de item pequeno em combate ou diálogo (Ação Bônus).", dx: 0, dy: -95 },
    { id: "ac9-r1-2", label: "Passos Contidos", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Anula respiração e batimentos. +3 Dados Furtividade na cena. Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "ac9-r1-2a", label: "Corrida do Rato", tier: "support", cost: 10, requires: ["ac9-r1-2"], description: "Mantém bônus de furtividade ao Correr ou escalar.", dx: -85, dy: -55 },
    { id: "ac9-r1-2b", label: "Imobilidade de Cadáver", tier: "support", cost: 10, requires: ["ac9-r1-2"], description: "Desliga biologia se parado; indetectável por calor/faro.", dx: 0, dy: -95 },

    // RAMO 2: O ASSASSINO DE TERNOS (N)
    { id: "ac9-r2-1", label: "A Arma Oculta", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Proficiência arm. improvisadas (1d6 Letal). Primeiro ataque é Surpresa.", dx: -10, dy: -225 },
    { id: "ac9-r2-1a", label: "Golpe Cruel", tier: "support", cost: 10, requires: ["ac9-r2-1"], description: "Crit 19-20 e Sangramento Severo com armas improvisadas.", dx: -85, dy: -55 },
    { id: "ac9-r2-1b", label: "Empalamento Descartável", tier: "support", cost: 10, requires: ["ac9-r2-1"], description: "Destrói objeto p/ causar Dano Duplo. Custo: +1 Tensão.", dx: 0, dy: -95 },
    { id: "ac9-r2-2", label: "Pressão Esmagadora", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Golpe 1d10 + For. Reduz Tensão em 1 se acertar. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "ac9-r2-2a", label: "Fúria Direcionada", tier: "support", cost: 10, requires: ["ac9-r2-2"], description: "Inimigos a 1m do alvo testam Vigor (DT 3) ou Atordoados.", dx: -85, dy: -55 },
    { id: "ac9-r2-2b", label: "Troco do Masoquista", tier: "support", cost: 10, requires: ["ac9-r2-2"], description: "Se Desacorrentado: Ataque ignora 100% de Armadura.", dx: 0, dy: -95 },

    // RAMO 3: O ANARQUISTA DA PÓLVORA (NE)
    { id: "ac9-r3-1", label: "Manufatura Explosiva", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Cria Bomba de Fragmentação (2d8 Fogo/Impacto em 3m). Custo: 3 PE.", dx: 220, dy: -145 },
    { id: "ac9-r3-1a", label: "Carga de Fumaça", tier: "support", cost: 10, requires: ["ac9-r3-1"], description: "Nuvem ácida (5m) causa Cegueira e 1d4 Veneno/turno.", dx: -85, dy: -55 },
    { id: "ac9-r3-1b", label: "Temporizador", tier: "support", cost: 10, requires: ["ac9-r3-1"], description: "Planta bomba p/ explodir em turnos ou fio. Dano +1d8.", dx: 0, dy: -95 },
    { id: "ac9-r3-2", label: "Detonação Tática", tier: "base", cost: 15, requires: ["ac_core_9"], description: "Cola carga em alvo (Movimentação) e detona (Bônus): 1d10 Dano Força. Custo: 2 PE.", dx: 230, dy: 20 },
    { id: "ac9-r3-2a", label: "Estilhaçar Armadura", tier: "support", cost: 10, requires: ["ac9-r3-2"], description: "Destrói 3 pontos de Armadura permanentemente em vez de dano.", dx: -85, dy: -55 },
    { id: "ac9-r3-2b", label: "Concussão", tier: "support", cost: 10, requires: ["ac9-r3-2"], description: "Arremessa inimigo 3m; aplica condição Caído e Surdo.", dx: 0, dy: -95 }
  ]
};

const SEQ8: Sequence = {
  id: "s8-acorrentado",
  seqNum: 8,
  label: "O Lunático",
  focus: "Resiliência e Caos Mental",
  cx: SEQ_X[1],
  cy: SEQ_CY[1],
  nodes: [
    { id: "ac_core_8", label: "Lunático", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: Motor de Carne. O conceito biológico de dor é deletado. Não sofre penalidades mecânicas por ferimentos, ossos quebrados ou tortura. Fardo: Delírio Sensorial. Sem dor para ancorar a mente, sofre alucinações constantes (correntes se arrastando, insetos sob a pele).", dx: 0, dy: 0 },
    // RAMO 1: O MOTOR DA CARNIFICINA (NW)
    { id: "ac8-r1-1", label: "Interruptor da Razão", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Estado Berserk: +2 Tensão, +3 dados Físicos, Imunidade Mental. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "ac8-r1-1a", label: "Anestesia da Agonia", tier: "support", cost: 10, requires: ["ac8-r1-1"], description: "Em Berserk: Luta com 0 PV até o fim da cena.", dx: -85, dy: -55 },
    { id: "ac8-r1-1b", label: "Impacto do Maníaco", tier: "support", cost: 10, requires: ["ac8-r1-1"], description: "Acertos físicos deixam inimigos (3m) Abalados.", dx: 0, dy: -95 },
    { id: "ac8-r1-2", label: "Romper Amarras", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Explode Agarrado/Lento via Força (Vantagem). Custo: 1 PE.", dx: -130, dy: -230 },
    { id: "ac8-r1-2a", label: "Estilhaços de Tensão", tier: "support", cost: 10, requires: ["ac8-r1-2"], description: "Retaliação: Retrasa 1d8 + Força de dano a quem tentou prender.", dx: -85, dy: -55 },
    { id: "ac8-r1-2b", label: "Avanço Incontrolável", tier: "support", cost: 10, requires: ["ac8-r1-2"], description: "Investe e ataca agressor. Custo: +1 Tensão (Livre).", dx: 0, dy: -95 },

    // RAMO 2: A CELA ESPIRITUAL (N)
    { id: "ac8-r2-1", label: "O Peso da Corrente", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Ancora alvo a 10m: Perde Intangibilidade/Voo/Teleporte. Custo: 3 PE.", dx: -10, dy: -225 },
    { id: "ac8-r2-1a", label: "Algemas de Chumbo", tier: "support", cost: 10, requires: ["ac8-r2-1"], description: "Deslocamento cortado e impede Ações Bônus de agilidade.", dx: -85, dy: -55 },
    { id: "ac8-r2-1b", label: "Selar a Boca", tier: "support", cost: 10, requires: ["ac8-r2-1"], description: "Causa Silenciado no alvo, impedindo magias com voz.", dx: 0, dy: -95 },
    { id: "ac8-r2-2", label: "Camisa de Força", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Postura defensiva: Prende inimigo que te atacar (Agarrar). Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "ac8-r2-2a", label: "Punição Proximidade", tier: "support", cost: 10, requires: ["ac8-r2-2"], description: "Cabeçadas/Joelhadas em alvo agarrado ganham Crítico a menos.", dx: -85, dy: -55 },
    { id: "ac8-r2-2b", label: "Sangria Catártica", tier: "support", cost: 10, requires: ["ac8-r2-2"], description: "Reduz 2 de Tensão após matar/esmagar alvo agarrado.", dx: 0, dy: -95 },

    // RAMO 3: A MALDIÇÃO ARMADA (NE)
    { id: "ac8-r3-1", label: "Contágio do Delírio", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Projeta loucura em alvo a 10m; testa Vontade ou Confuso (-2). Custo: 2 PE.", dx: 220, dy: -145 },
    { id: "ac8-r3-1a", label: "Falso Inimigo", tier: "support", cost: 10, requires: ["ac8-r3-1"], description: "Alvo é forçado a atacar o próprio parceiro por 1 turno.", dx: -85, dy: -55 },
    { id: "ac8-r3-1b", label: "Partilhar a Pressão", tier: "support", cost: 10, requires: ["ac8-r3-1"], description: "Sucesso no contágio reduz sua Tensão em 1.", dx: 0, dy: -95 },
    { id: "ac8-r3-2", label: "Sangria da Maldição", tier: "base", cost: 15, requires: ["ac_core_8"], description: "Passivo: Sangue causa 1d6 Sanidade contínuo em atacantes corpo a corpo.", dx: 230, dy: 20 },
    { id: "ac8-r3-2a", label: "Sangue Corrosivo", tier: "support", cost: 10, requires: ["ac8-r3-2"], description: "Degrada metal: -2 Armadura Permanente em quem te ferir.", dx: -85, dy: -55 },
    { id: "ac8-r3-2b", label: "Marca do Maníaco", tier: "support", cost: 10, requires: ["ac8-r3-2"], description: "+3 Dados contra inimigo marcado. Custo: +1 Tensão.", dx: 0, dy: -95 }
  ]
};

const SEQ7: Sequence = {
  id: "s7-acorrentado",
  seqNum: 7,
  label: "O Lobisomem",
  focus: "Predação e Mutações",
  cx: SEQ_X[2],
  cy: SEQ_CY[2],
  nodes: [
    { id: "ac_core_7", label: "Lobisomem", tier: "core", cost: 0, requires: [], description: "Poder Inato: Bonus: DNA Infectado. Não rola Sobrevivência/Acrobacia para rastrear cheiro de sangue, saltar ou escalar. Cheiro de terror é absoluto. Fardo: Maldição da Lua. Sob Lua Cheia, deve gastar Vontade continuamente para não se transformar em monstro irracional e atacar a equipe.", dx: 0, dy: 0 },
    // RAMO 1: A PRAGA DA MATILHA (NW)
    { id: "ac7-r1-1", label: "O Veneno da Besta", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Aplica Confuso e Envenenado (1d4 Letal); ataca alvo próximo. Custo: 2 PE.", dx: -220, dy: -150 },
    { id: "ac7-r1-1a", label: "Fervor Tóxico", tier: "support", cost: 10, requires: ["ac7-r1-1"], description: "Inimigos envenenados não podem usar Esquiva ou Bloqueio.", dx: -85, dy: -55 },
    { id: "ac7-r1-1b", label: "Sangue Necrosante", tier: "support", cost: 10, requires: ["ac7-r1-1"], description: "Toda cura recebida pelo alvo envenenado é cortada pela metade.", dx: 0, dy: -95 },
    { id: "ac7-r1-2", label: "Crias Efêmeras", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Levanta morto infectado como Marionete-Lobisomem (3 rd). Custo: 3 PE.", dx: -130, dy: -230 },
    { id: "ac7-r1-2a", label: "Frenesi da Matilha", tier: "support", cost: 10, requires: ["ac7-r1-2"], description: "Vantagem Absoluta (Flanqueamento) se lutar com Cria.", dx: -85, dy: -55 },
    { id: "ac7-r1-2b", label: "Detonação Sangue", tier: "support", cost: 10, requires: ["ac7-r1-2"], description: "Cria explode ao morrer: 1d8 Dano Corrupção/Veneno (2m).", dx: 0, dy: -95 },

    // RAMO 2: A FÍSICA DO TERROR (N)
    { id: "ac7-r2-1", label: "Passo de Vulto", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Vultos residuais: 50% de chance de tiros/magias errarem. Custo: 2 PE.", dx: -10, dy: -225 },
    { id: "ac7-r2-1a", label: "Predador Ponto Cego", tier: "support", cost: 10, requires: ["ac7-r2-1"], description: "Terminar movimento atrás do alvo garante Dano Máximo.", dx: -85, dy: -55 },
    { id: "ac7-r2-1b", label: "Reflexo Fatiador", tier: "support", cost: 10, requires: ["ac7-r2-1"], description: "Reação: Contra-ataque imediato se inimigo errar o Vulto.", dx: 0, dy: -95 },
    { id: "ac7-r2-2", label: "Rasgar o Aço", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Ataque ignora 100% AR e reduz AR permanentemente em -2. Custo: 2 PE.", dx: 120, dy: -210 },
    { id: "ac7-r2-2a", label: "Fissura de Armas", tier: "support", cost: 10, requires: ["ac7-r2-2"], description: "Ataque aplica Desarmado e danifica arma mundana do alvo.", dx: -85, dy: -55 },
    { id: "ac7-r2-2b", label: "Estilhaço Doloroso", tier: "support", cost: 10, requires: ["ac7-r2-2"], description: "Cacos da armadura aplicam Sangramento (1d4 Letal/turno).", dx: 0, dy: -95 },

    // RAMO 3: O TERROR DA MEIA-NOITE (NE)
    { id: "ac7-r3-1", label: "Repelir a Luz", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Escuridão Total num raio de 10m (Bloqueia Visão/Lua Carmesim). Custo: 3 PE.", dx: 220, dy: -145 },
    { id: "ac7-r3-1a", label: "Escuridão Gélida", tier: "support", cost: 10, requires: ["ac7-r3-1"], description: "Frio sobrenatural aplica -1 Dado em magias inimigas na área.", dx: -85, dy: -55 },
    { id: "ac7-r3-1b", label: "Predador Não Visto", tier: "support", cost: 10, requires: ["ac7-r3-1"], description: "Dano Duplo ao sair da escuridão e atacar. Custo: 1 Tensão.", dx: 0, dy: -95 },
    { id: "ac7-r3-2", label: "Horror Sombrio", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Sombra nos órgãos: 1d8 Frio + Amedrontado e Lento (2 rd). Custo: 4 PE.", dx: 230, dy: 20 },
    { id: "ac7-r3-2a", label: "Fobia Paralisante", tier: "support", cost: 10, requires: ["ac7-r3-2"], description: "Alvo fica Paralisado por 1 rodada se falhar por muito.", dx: -85, dy: -55 },
    { id: "ac7-r3-2b", label: "Ecos de Geada", tier: "support", cost: 10, requires: ["ac7-r3-2"], description: "Inimigos a 2m do alvo têm deslocamento cortado ao meio.", dx: 0, dy: -95 },

    // RAMO 4: A MÁQUINA DE CARNE (SE)
    { id: "ac7-r4-1", label: "Ignorar a Destruição", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Reação a área: Testa Vigor e sofre apenas o dano mínimo. Custo: 2 PE.", dx: 170, dy: 145 },
    { id: "ac7-r4-1a", label: "Fúria do Revide", tier: "support", cost: 10, requires: ["ac7-r4-1"], description: "Move-se 6m rumo ao atacante após explosão. Custo: 1 Tensão.", dx: -85, dy: -55 },
    { id: "ac7-r4-1b", label: "Pelagem Isolante", tier: "support", cost: 10, requires: ["ac7-r4-1"], description: "+3 Dados de Absorção vs Fogo e Frio em formas mutantes.", dx: 0, dy: -95 },
    { id: "ac7-r4-2", label: "A Caçada Implacável", tier: "base", cost: 15, requires: ["ac_core_7"], description: "Modo Caçador: Deslocamento dobrado e Vantagem em Percepção. Custo: 1 PE.", dx: 45, dy: 220 },
    { id: "ac7-r4-2a", label: "Bote do Predador", tier: "support", cost: 10, requires: ["ac7-r4-2"], description: "Correr 6m garante ataque Destruidor (-2 AR Permanente).", dx: -85, dy: -55 },
    { id: "ac7-r4-2b", label: "Cheiro do Pavor", tier: "support", cost: 10, requires: ["ac7-r4-2"], description: "+2 Dados contra alvos Amedrontados sob Modo Caçador. Custo: 1 PE.", dx: 0, dy: -95 }
  ]
};

const SEQ6: Sequence = {
  id: "s6-acorrentado",
  seqNum: 6,
  label: "O Zumbi",
  focus: "Invulnerabilidade, Frio e Reanimação",
  cx: SEQ_X[3],
  cy: SEQ_CY[3],
  nodes: [
    { id: "ac_core_6", label: "Zumbi", tier: "core", cost: 0, requires: [], description: "Poder Inato - Imunidade Biológica: imune a asfixia, venenos, doenças e roubo de vida. Carne de Aço: Redução de Dano à metade contra ataques físicos mundanos. Fardo - Rigor Mortis e Sede de Sangue: Se Tensão for 0 por 2+ turnos em combate, deslocamento cai pela metade e -2 Iniciativa. Cheiro de sangue exige Vontade DT 3 para não atacar o ferido.", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O COLOSSO DE AÇO NEGRO
    { id: "ac6-r1-1", label: "Endurecimento Cadavérico", tier: "base", cost: 15, requires: ["ac_core_6"], description: "+6 Armadura por 3 turnos. Ataque físico inimigo que não supere a Armadura desarma o atacante ou quebra armas não-mágicas. Custo: 1 Tensão.", dx: -220, dy: -150, branchId: "colosso" },
    { id: "ac6-r1-1a", label: "Inércia Imparável", tier: "support", cost: 10, requires: ["ac6-r1-1"], description: "Imune a Caído, Arremessado ou Agarrado enquanto o Endurecimento estiver ativo.", dx: -85, dy: -55, branchId: "colosso" },
    { id: "ac6-r1-1b", label: "Retorno de Impacto", tier: "support", cost: 10, requires: ["ac6-r1-1"], description: "Ataques corpo a corpo recebidos sob Endurecimento causam 1d6 de Dano de Impacto/Força de retaliação ao atacante.", dx: 0, dy: -95, branchId: "colosso" },

    { id: "ac6-r1-2", label: "O Soco do Submundo", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Ataque desarmado causa 2d10 Dano Letal. Ignora escudos mágicos de mitigação. Causa Dano Destruidor contra barreiras físicas (porta, cofre). Custo: 2 PE + 1 Tensão.", dx: -130, dy: -230, branchId: "colosso" },
    { id: "ac6-r1-2a", label: "Ruptura de Órgãos", tier: "support", cost: 10, requires: ["ac6-r1-2"], description: "Alvo atingido testa Vigor DT 3 ou sofre Sangramento Interno (1d8 de Dano contínuo por 2 turnos) e Condição Enjoado.", dx: -85, dy: -55, branchId: "colosso" },
    { id: "ac6-r1-2b", label: "Estilhaço de Osso", tier: "support", cost: 10, requires: ["ac6-r1-2"], description: "Ataque vira cone de 3m. Atinge até 3 inimigos com 1d8 de Dano Perfurante de estilhaços ósseos.", dx: 0, dy: -95, branchId: "colosso" },

    { id: "ac6-r1-3", label: "Anular a Existência", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Reação (ao ser atingido por dano letal/mágico): Converte dano em Vida Temporária Fantasma por 1 rodada. Custo: 2 Tensão.", dx: -240, dy: 50, branchId: "colosso" },
    { id: "ac6-r1-3a", label: "Fúria Atrasada", tier: "support", cost: 10, requires: ["ac6-r1-3"], description: "Enquanto durar a Vida Fantasma, seus ataques corpo a corpo causam Dano Máximo automático.", dx: -85, dy: -55, branchId: "colosso" },
    { id: "ac6-r1-3b", label: "Catarse Sanguinária", tier: "support", cost: 10, requires: ["ac6-r1-3"], description: "Se abater o causador do dano enquanto mantido pela Vida Fantasma, cura a ferida permanentemente e evita a perda de PVs.", dx: 0, dy: -95, branchId: "colosso" },

    { id: "ac6-r1-4", label: "Passo de Chumbo", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Avança deslocamento máximo em linha reta. Ignora 100% de dano ou debuffs do terreno. Custo: 1 PE.", dx: -150, dy: 180, branchId: "colosso" },
    { id: "ac6-r1-4a", label: "Pisão Sísmico", tier: "support", cost: 10, requires: ["ac6-r1-4"], description: "Trilha percorrida vira Terreno Difícil severo para inimigos.", dx: -85, dy: -55, branchId: "colosso" },
    { id: "ac6-r1-4b", label: "Agarrão da Cova", tier: "support", cost: 10, requires: ["ac6-r1-4"], description: "Emergir adjacente concede tentativa de Agarrar (Grapple) livre.", dx: 0, dy: -95, branchId: "colosso" },

    // RAMO 2: O ARAUTO DO INVERNO SOMBRIO
    { id: "ac6-r2-1", label: "Fôlego do Túmulo", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Cone de 10m. Alvos testam Vigor DT 3 ou sofrem 2d8 de Dano de Frio e Condição Congelado (perde Ação de Movimento, -2 dados de Destreza). Custo: 3 PE + 1 Tensão.", dx: -10, dy: -225, branchId: "inverno" },
    { id: "ac6-r2-1a", label: "Congelamento Sanguíneo", tier: "support", cost: 10, requires: ["ac6-r2-1"], description: "Alvo congelado sofre 1d6 de Dano de Frio e PE/turno até passar em Vigor DT 3 para descongelar.", dx: -85, dy: -55, branchId: "inverno" },
    { id: "ac6-r2-1b", label: "Escultor de Cristal", tier: "support", cost: 10, requires: ["ac6-r2-1"], description: "Atira fôlego para criar Cobertura Total de gelo (20 PV) ou rampa/ponte permanente no solo.", dx: 0, dy: -95, branchId: "inverno" },

    { id: "ac6-r2-2", label: "Lâmina do Inverno Branco", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Arma envolta em gelo por 1 cena. +1d8 de Dano de Frio, alcance estendido e ignora escudos baseados em Fogo ou Calor. Custo: 2 PE.", dx: 120, dy: -210, branchId: "inverno" },
    { id: "ac6-r2-2a", label: "Estilhaçamento Fatal", tier: "support", cost: 10, requires: ["ac6-r2-2"], description: "Acerto Crítico explode a lâmina em estilhaços, causando 2d6 Dano Perfurante e de Frio ao alvo e adjacentes.", dx: -85, dy: -55, branchId: "inverno" },
    { id: "ac6-r2-2b", label: "Cauterização Gélida", tier: "support", cost: 10, requires: ["ac6-r2-2"], description: "Feridas da Lâmina do Inverno impedem que o alvo receba cura biológica ou poções de cura por 2 turnos.", dx: 0, dy: -95, branchId: "inverno" },

    { id: "ac6-r2-3", label: "O Caixão de Vidro", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Contém alvo a até 15m em bloco de gelo (Destreza com Desvantagem evita). Imobiliza alvo e concede 30 PV de proteção. Custo: 4 PE + 1 Tensão.", dx: -10, dy: 225, branchId: "inverno" },
    { id: "ac6-r2-3a", label: "Esquife Sufocante", tier: "support", cost: 10, requires: ["ac6-r2-3"], description: "Alvo no bloco sofre 1d6 Dano de Asfixia (ignora armadura) por turno. Custo: +1 Tensão.", dx: -85, dy: -55, branchId: "inverno" },
    { id: "ac6-r2-3b", label: "Frio Explosivo", tier: "support", cost: 10, requires: ["ac6-r2-3"], description: "Quando o bloco de gelo quebra, explode causando 2d8 Dano de Frio e Impacto em 3m.", dx: 0, dy: -95, branchId: "inverno" },

    { id: "ac6-r2-4", label: "Nevasca Fúnebre", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Névoa de 20m de raio por 3 turnos. Terreno Difícil extremo, visão de 2m. Causa 1d4 de Dano de Frio/turno. Custo: 6 PE.", dx: 120, dy: 210, branchId: "inverno" },
    { id: "ac6-r2-4a", label: "Frio Perfurante", tier: "support", cost: 10, requires: ["ac6-r2-4"], description: "Permanecer mais de 1 turno na nevasca concede Vulnerabilidade a ataques cortantes e de impacto.", dx: -85, dy: -55, branchId: "inverno" },
    { id: "ac6-r2-4b", label: "Cegueira Branca", tier: "support", cost: 10, requires: ["ac6-r2-4"], description: "Inimigos na área testam Vigor DT 3 a cada turno ou sofrem Condição Cego.", dx: 0, dy: -95, branchId: "inverno" },

    // RAMO 3: O SENHOR DA COVA
    { id: "ac6-r3-1", label: "O Despertar da Carne", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Ergue até 2 cadáveres recentes como Zumbis com alta Força e Vigor pela cena inteira. Custo: 3 PE + 1 Tensão.", dx: 220, dy: -145, branchId: "cova" },
    { id: "ac6-r3-1a", label: "Zumbis de Gelo Negro", tier: "support", cost: 10, requires: ["ac6-r3-1"], description: "Zumbis emitem aura de Lento e causam +1d4 de Dano de Frio.", dx: -85, dy: -55, branchId: "cova" },
    { id: "ac6-r3-1b", label: "Detonação Necrótica", tier: "support", cost: 10, requires: ["ac6-r3-1"], description: "Ao morrer, Zumbis explodem causando 2d6 de Dano de Corrupção em 2m.", dx: 0, dy: -95, branchId: "cova" },

    { id: "ac6-r3-2", label: "O Rugido do Túmulo", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Cone 10m. Testa Vontade DT 3 ou sofre 2d10 de Dano Psíquico e Condição Apavorado (foge). Custo: 4 PE.", dx: 230, dy: 20, branchId: "cova" },
    { id: "ac6-r3-2a", label: "Exorcismo Violento", tier: "support", cost: 10, requires: ["ac6-r3-2"], description: "Dano dobrado contra espíritos/fantasmas e força corporalidade por 1 rodada.", dx: -85, dy: -55, branchId: "cova" },
    { id: "ac6-r3-2b", label: "Sugador de Coragem", tier: "support", cost: 10, requires: ["ac6-r3-2"], description: "Cada inimigo que falhar e ficar Apavorado pelo uivo reduz sua Tensão em -1.", dx: 0, dy: -95, branchId: "cova" },

    { id: "ac6-r3-3", label: "Canalização do Abismo", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Alvo ou cadáver recente testa Vigor DT 3 or sofre 2d8 Dano Necrótico; você recupera PE igual a 50% do dano. Custo: 1 Tensão.", dx: 220, dy: 150, branchId: "cova" },
    { id: "ac6-r3-3a", label: "Transferência Cúmplice", tier: "support", cost: 10, requires: ["ac6-r3-3"], description: "Pode transferir a energia roubada para um aliado a até 5m de distância.", dx: -85, dy: -55, branchId: "cova" },
    { id: "ac6-r3-3b", label: "Drenagem de Virtude", tier: "support", cost: 10, requires: ["ac6-r3-3"], description: "Alvo do dreno sofre redução de -1 Dado em Força até o final do combate.", dx: 0, dy: -95, branchId: "cova" },

    { id: "ac6-r3-4", label: "Passo de Sepultura", tier: "base", cost: 15, requires: ["ac_core_6"], description: "Mergulha no solo, ficando invisível e invulnerável sob o chão. Move-se e emerge em qualquer ponto. Custo: 2 PE.", dx: 130, dy: 240, branchId: "cova" },
    { id: "ac6-r3-4a", label: "Emboscada Morta", tier: "support", cost: 10, requires: ["ac6-r3-4"], description: "Emergir adjacente garante Ataque Surpresa (Crítico 18-20) e ignora a Defesa Base do alvo.", dx: -85, dy: -55, branchId: "cova" },
    { id: "ac6-r3-4b", label: "Puxar para o Caixão", tier: "support", cost: 10, requires: ["ac6-r3-4"], description: "Disputa de Força: Puxa inimigo para o solo, deixando-o Imobilizado até cavar. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "cova" }
  ]
};

const SEQ5: Sequence = {
  id: "s5-acorrentado",
  seqNum: 5,
  label: "O Fantasma / Espectro",
  focus: "Intangibilidade, Possessão e Ondas de Choque",
  cx: SEQ_X[4],
  cy: SEQ_CY[4],
  nodes: [
    { id: "ac_core_5", label: "Fantasma", tier: "core", cost: 0, requires: [], description: "Poder Inato - Fusão Carne-Espírito: imune a ataques físicos mundanos, fogo comum, veneno. Sobrevive sem cabeça/coração. Luz/Raios causam Dano Agravado. Fardo - Lua Cheia: obrigado a devorar almas humanas, ou perde metade de PV/dano por 24h. Devorar gera Frenesi (Tensão Máxima).", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O INVASOR DO REFLEXO E DO GELO
    { id: "ac5-r1-1", label: "Forma Espectral", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Fica Intangível e Invisível. Pode flutuar, atravessar paredes e ver no escuro. Fios/cheiro espiritual não são ocultos. Custo: 3 PE.", dx: -220, dy: -150, branchId: "invasor" },
    { id: "ac5-r1-1a", label: "Silêncio Ectoplásmico", tier: "support", cost: 20, requires: ["ac5-r1-1"], description: "Oculta cheiro e assinatura espiritual. Apenas deuses e semideuses puros podem detectá-lo. Custo: +2 PE.", dx: -85, dy: -55, branchId: "invasor" },
    { id: "ac5-r1-1b", label: "O Assalto de Fase", tier: "support", cost: 20, requires: ["ac5-r1-1"], description: "Emerge do espaço milimétrico do inimigo, forçando-o a agir com Desvantagem Absoluta pelo pânico. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "invasor" },

    { id: "ac5-r1-2", label: "O Salto do Espelho", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Desliza em superfície refletora e se teleporta para outro reflexo a até 300m. Custo: 4 PE.", dx: -130, dy: -230, branchId: "invasor" },
    { id: "ac5-r1-2a", label: "Cintilação do Carrasco", tier: "support", cost: 20, requires: ["ac5-r1-2"], description: "Executa múltiplos saltos na mesma rodada, garantindo Vantagem Absoluta no próximo ataque. Custo: +3 PE.", dx: -85, dy: -55, branchId: "invasor" },
    { id: "ac5-r1-2b", label: "O Assalto Ocular", tier: "support", cost: 20, requires: ["ac5-r1-2"], description: "Emerge do olho do alvo, causando 2d8 de Dano de Corrupção e Cegueira por 1 rodada. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "invasor" },

    { id: "ac5-r1-3", label: "Criocinese Espectral", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Dispara estalactites finas translúcidas (50m), causando Dano Perfurante/Frio. Extingue fogos mágicos e murcha tecidos. Custo: 5 PE.", dx: -240, dy: 50, branchId: "invasor" },
    { id: "ac5-r1-3a", label: "Criar Pontos de Salto", tier: "support", cost: 20, requires: ["ac5-r1-3"], description: "Usa estalactites como rede de espelhos de gelo para Salto do Espelho.", dx: -85, dy: -55, branchId: "invasor" },
    { id: "ac5-r1-3b", label: "Frio Apagador", tier: "support", cost: 20, requires: ["ac5-r1-3"], description: "Apaga e absorve feitiços de fogo em área no ar antes de detonarem. Custo: +3 PE.", dx: 0, dy: -95, branchId: "invasor" },

    { id: "ac5-r1-4", label: "Barreira Psíquica", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Reação: Bloqueia feitiço mental/ilusão inimiga e reflete 100% do efeito contra o agressor. Custo: 4 PE + 1 Tensão.", dx: -150, dy: 180, branchId: "invasor" },
    { id: "ac5-r1-4a", label: "Invasão Reversa", tier: "support", cost: 20, requires: ["ac5-r1-4"], description: "Revela fraquezas do invasor mental e concede Vantagem Absoluta no próximo ataque.", dx: -85, dy: -55, branchId: "invasor" },
    { id: "ac5-r1-4b", label: "Traumatismo Gélido", tier: "support", cost: 20, requires: ["ac5-r1-4"], description: "Infunde ricochete com Frio Sepulcral, aplicando as Condições Atordoado e Silenciado por 1 rodada. Custo: +2 PE.", dx: 0, dy: -95, branchId: "invasor" },

    { id: "ac5-r1-5", label: "Mergulho Espiritual", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Mergulha de corpo inteiro no Mundo Espiritual. Imune a ataques/magias físicas da dimensão material. Custo: 5 PE + 1 Tensão.", dx: -280, dy: -60, branchId: "invasor" },
    { id: "ac5-r1-5a", label: "Predador de Duas Dimensões", tier: "support", cost: 20, requires: ["ac5-r1-5"], description: "Conjura estalactites do Mundo Espiritual e as atira na dimensão física sem sair do refúgio. Custo: +4 PE.", dx: -85, dy: -55, branchId: "invasor" },
    { id: "ac5-r1-5b", label: "Arrastar para a Névoa", tier: "support", cost: 20, requires: ["ac5-r1-5"], description: "Força DT 4. Arraste inimigo para Mundo Espiritual; causa 3d10 Dano Psíquico e Condição Atordoado. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "invasor" },

    // RAMO 2: O POSSESSOR DE ALMAS
    { id: "ac5-r2-1", label: "A Invasão Ocular", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Possui corpo inimigo (Vontade disputada). Exorcismos/Luz/Raios na casca causam dano duplo à sua alma. Custo: 6 PE + 2 Tensão.", dx: -10, dy: -225, branchId: "possessor" },
    { id: "ac5-r2-1a", label: "Intangibilidade Compartilhada", tier: "support", cost: 20, requires: ["ac5-r2-1"], description: "Torna hospedeiro e a si intangíveis para atravessar paredes e fugir. Custo: +3 PE.", dx: -85, dy: -55, branchId: "possessor" },
    { id: "ac5-r2-1b", label: "O Feixe de Luz Reveladora", tier: "support", cost: 20, requires: ["ac5-r2-1"], description: "Abandona a casca explodindo pelas órbitas oculares do hospedeiro, causando Dano Psíquico massivo e Cegueira Permanente. Custo: +2 PE.", dx: 0, dy: -95, branchId: "possessor" },

    { id: "ac5-r2-2", label: "O Suicídio Guiado", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Hospedeiro é forçado a torcer a própria nuca ou pescoço, atacando-se com Acerto Crítico Automático. Custo: 8 PE + 3 Tensão.", dx: 120, dy: -210, branchId: "possessor" },
    { id: "ac5-r2-2a", label: "Auto-Empalamento", tier: "support", cost: 20, requires: ["ac5-r2-2"], description: "Obriga hospedeiro a cravar a própria arma no coração, anulando armadura/absorção.", dx: -85, dy: -55, branchId: "possessor" },
    { id: "ac5-r2-2b", label: "Escudo Humano Voluntário", tier: "support", cost: 20, requires: ["ac5-r2-2"], description: "Reação: Obriga corpo possessed a saltar na frente de feitiços/ataques em área para proteger aliados.", dx: 0, dy: -95, branchId: "possessor" },

    { id: "ac5-r2-3", label: "Extração Prematura", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Arranca poção/alma de inimigo recém-morto, impedindo qualquer ressurreição. Custo: 4 PE.", dx: -10, dy: 225, branchId: "possessor" },
    { id: "ac5-r2-3a", label: "Retenção de Combate", tier: "support", cost: 20, requires: ["ac5-r2-3"], description: "Devora alma extraída para restaurar 100% PE e reduzir Tensão em -2.", dx: -85, dy: -55, branchId: "possessor" },
    { id: "ac5-r2-3b", label: "Absorção Agonizante", tier: "support", cost: 20, requires: ["ac5-r2-3"], description: "Estilhaça a alma extraída, causando explosão de Dano Psíquico em área e Amedrontado. Custo: +2 PE.", dx: 0, dy: -95, branchId: "possessor" },

    { id: "ac5-r2-4", label: "Evitar o Submundo", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Reação: Se sofrer exílio/morte instantânea, transfere alma para cadáver de morto-vivo aliado. Custo: 5 PE.", dx: 120, dy: 210, branchId: "possessor" },
    { id: "ac5-r2-4a", label: "Filactéria Furtiva", tier: "support", cost: 20, requires: ["ac5-r2-4"], description: "Cadáver oculta assinatura espiritual; inimigo crê no seu extermínio.", dx: -85, dy: -55, branchId: "possessor" },
    { id: "ac5-r2-4b", label: "Casca Explosiva", tier: "support", cost: 20, requires: ["ac5-r2-4"], description: "Ao desocupar cadáver, explode-o em Dano Necrótico Absoluto. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "possessor" },

    { id: "ac5-r2-5", label: "O Ritual do Desenhista", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Ritual 10 min. Obriga refém a transcrever senhas, mapas ou feições com 100% de fidelidade fotográfica. Custo: 6 PE.", dx: 80, dy: -290, branchId: "possessor" },
    { id: "ac5-r2-5a", label: "Confissão Involuntária", tier: "support", cost: 20, requires: ["ac5-r2-5"], description: "Obriga cultistas/arcanos a escrever rituais e fórmulas privadas.", dx: -85, dy: -55, branchId: "possessor" },
    { id: "ac5-r2-5b", label: "Trauma Residual", tier: "support", cost: 20, requires: ["ac5-r2-5"], description: "Vítima perde memória do escrito e ganha fobia extrema a papel, escrita ou penas. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "possessor" },

    // RAMO 3: A ECOLOCALIZAÇÃO DO TÚMULO
    { id: "ac5-r3-1", label: "O Grito do Espectro", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Cone de 20m. Vontade DT 3. Causa desmaio (falha crítica) ou 4d10 Dano Psíquico/Sônico e Atordoado+Lento. Custo: 6 PE + 2 Tensão.", dx: 220, dy: -145, branchId: "ecolocalizacao" },
    { id: "ac5-r3-1a", label: "Grito de Vidros", tier: "support", cost: 20, requires: ["ac5-r3-1"], description: "Destrói espelhos/barreiras na área causando +2d8 Dano de Sangramento. Custo: +3 PE.", dx: -85, dy: -55, branchId: "ecolocalizacao" },
    { id: "ac5-r3-1b", label: "Terapia de Choque", tier: "support", cost: 20, requires: ["ac5-r3-1"], description: "Afetar inimigos reduz sua Tensão em -2.", dx: 0, dy: -95, branchId: "ecolocalizacao" },

    { id: "ac5-r3-2", label: "Emaranhado do Espectro Vingativo", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Área de 10m. Braços cadavéricos agarram inimigos. Testa Destreza+Ocultismo ou Condição Paralisado. Custo: 8 PE + 1 Tensão.", dx: 230, dy: 20, branchId: "ecolocalizacao" },
    { id: "ac5-r3-2a", label: "Asfixia Sepulcral", tier: "support", cost: 20, requires: ["ac5-r3-2"], description: "Inimigos presos sofrem 1d10 Dano Necrótico por rodada e Condição Silenciado. Custo: +3 PE.", dx: -85, dy: -55, branchId: "ecolocalizacao" },
    { id: "ac5-r3-2b", label: "Sacrifício Ectoplasmático", tier: "support", cost: 20, requires: ["ac5-r3-2"], description: "Reação: Cria cobertura de cadáveres que mitiga 50% de Dano em Área.", dx: 0, dy: -95, branchId: "ecolocalizacao" },

    { id: "ac5-r3-3", label: "A Ressurreição Sombria", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Ao morrer, ressurge como Espírito com 50% PV/PE. Exige ritual posterior.", dx: 220, dy: 150, branchId: "ecolocalizacao" },
    { id: "ac5-r3-3a", label: "Vingança do Túmulo", tier: "support", cost: 20, requires: ["ac5-r3-3"], description: "Reação: Ataque Furtivo Surpresa Inescapável contra seu assassino. Custo: +3 PE.", dx: -85, dy: -55, branchId: "ecolocalizacao" },
    { id: "ac5-r3-3b", label: "Fome Pós-Morte", tier: "support", cost: 20, requires: ["ac5-r3-3"], description: "Drena PE de inimigos próximos à carcaça desfalecida. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "ecolocalizacao" },

    { id: "ac5-r3-4", label: "O Rastreio de Meio-Ano", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Investiga local, revelando ações espirituais e identidades nos últimos 6 meses. Custo: 4 PE.", dx: 130, dy: 240, branchId: "ecolocalizacao" },
    { id: "ac5-r3-4a", label: "O Eco da Vítima", tier: "support", cost: 20, requires: ["ac5-r3-4"], description: "Recupera 10s de memórias de cadáveres, colhendo segredos e rostos.", dx: -85, dy: -55, branchId: "ecolocalizacao" },
    { id: "ac5-r3-4b", label: "Marca de Sangue Inapagável", tier: "support", cost: 20, requires: ["ac5-r3-4"], description: "+3 dados contra alvo investigado pelos próximos 7 dias.", dx: 0, dy: -95, branchId: "ecolocalizacao" },

    { id: "ac5-r3-5", label: "O Comandante Intangível", tier: "base", cost: 30, requires: ["ac_core_5"], description: "Zumbis lutam enquanto você fica intangível/invulnerável no solo. Custo: 2 PE/turno.", dx: 290, dy: 80, branchId: "ecolocalizacao" },
    { id: "ac5-r3-5a", label: "Canalização de Grito Zumbi", tier: "support", cost: 20, requires: ["ac5-r3-5"], description: "Comanda seus zumbis a emitirem Grito do Espectro simultaneamente. Custo: +4 PE.", dx: -85, dy: -55, branchId: "ecolocalizacao" },
    { id: "ac5-r3-5b", label: "Possessão de Cadáver Blindado", tier: "support", cost: 20, requires: ["ac5-r3-5"], description: "Possui seu zumbi de elite, fundindo intangibilidade com Carne de Aço. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "ecolocalizacao" }
  ]
};

const SEQ4: Sequence = {
  id: "s4-acorrentado",
  seqNum: 4,
  label: "O Fantoche",
  focus: "Mente Trancada, Poltergeist e Vodu",
  cx: SEQ_X[5],
  cy: SEQ_CY[5],
  nodes: [
    { id: "ac_core_4", label: "Fantoche", tier: "core", cost: 0, requires: [], description: "Poder Inato - Intuição da Mente Trancada: Intuição Espiritual intransponível, bloqueia passivamente cenas indesejadas, resistente a ataques telepáticos, implantação de medos e ilusões da via dos Espectadores. Acorrentar a Convergência: Restringe atração que a mágica exerce, ocultando a própria Característica Beyonder, bloqueando rituais de rastreio de Anjos e Deuses. Custo: 0 PA.", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O POLTERGEIST
    { id: "ac4-r1-1", label: "O Despertar da Matéria", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Estilhaça violentamente janelas, escombros e lustres num raio de 20m. Converte em tempestade de balas de alta velocidade. Causa 4d10 de Dano Perfurante/Impacto (Destreza Mítica reduz à metade). Criaturas voadoras atingidas caem com a Condição Derrubado. Custo: 6 PE + 1 Tensão.", dx: -220, dy: -150, branchId: "poltergeist" },
    { id: "ac4-r1-1a", label: "Nuvem de Estilhaços Orbital", tier: "support", cost: 20, requires: ["ac4-r1-1"], description: "Metade dos estilhaços orbitam seu corpo. Ataques à distância sofrem Desvantagem Absoluta; oponentes que engajarem em combate corpo a corpo sofrem 1d6 de Dano de Sangramento automático por rodada. Custo: +2 PE.", dx: -85, dy: -55, branchId: "poltergeist" },
    { id: "ac4-r1-1b", label: "Munição de Maldição", tier: "support", cost: 20, requires: ["ac4-r1-1"], description: "Estilhaços inanimados são saturados por frio espectral. Inimigos que falharem na Esquiva contra a nuvem adquirem Sangramento Inestancável e a Condição Lento (velocidade e iniciativa reduzidas) por 2 turnos. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "poltergeist" },

    { id: "ac4-r1-2", label: "A Traição do Tecido", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Foca atenção em roupas, armaduras ou mantos a até 15m. O tecido se contrai como prensa industrial (Força Mítica evita). Alvo fica Imobilizado e sofre 3d10 de Dano de Esmagamento a cada turno em que permanecer vestido. Custo: 8 PE + 2 Tensão.", dx: -130, dy: -230, branchId: "poltergeist" },
    { id: "ac4-r1-2a", label: "Asfixia de Papel", tier: "support", cost: 20, requires: ["ac4-r1-2"], description: "Estende a animação a golas, cachecóis ou pergaminhos para chacoalhar/chicotear o rosto do alvo, aplicando as Condições Cego e Silenciado (impossibilitado de invocar magias verbais). Custo: +3 PE.", dx: -85, dy: -55, branchId: "poltergeist" },

    { id: "ac4-r1-3", label: "Motim Mecânico", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Domínio sobre balística, vapor e tecnologia não-mágica num raio de 30m. Força rifles, revólveres e canhões a atirarem nas pernas dos donos ou aliados (Vontade DT 4 evita). Usurpa autômatos mecânicos ou carruagens. Custo: 4 PE + 1 Tensão.", dx: -240, dy: 50, branchId: "poltergeist" },
    { id: "ac4-r1-3a", label: "Sobrecarga de Pressão", tier: "support", cost: 20, requires: ["ac4-r1-3"], description: "Caldeira ou cano de disparo do maquinário possuído sobrecarrega e explode, causando 4d8 de Dano de Fogo e Estilhaços (Em Área), aplicando um desarmamento permanente e irreversível. Custo: +2 PE.", dx: -85, dy: -55, branchId: "poltergeist" },
    { id: "ac4-r1-3b", label: "Fogo de Cobertura Autônomo", tier: "support", cost: 20, requires: ["ac4-r1-3"], description: "Armas de aliados flutuam sobre seus ombros, atirando sozinhos como sentinelas. Aliados ganham a liberdade total de usar as duas mãos para espadas grandes ou feitiços. Custo: Nenhum.", dx: 0, dy: -95, branchId: "poltergeist" },

    { id: "ac4-r1-4", label: "Usurpação do Artefato", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Desperta a alma artificial de item fora de contato (poções, varinhas, artefatos caídos/arremessados). Item adquire lealdade exclusiva, podendo rebater granadas ou fazer varinhas caídas curarem você. Custo: 5 PE + 1 Tensão.", dx: -150, dy: 180, branchId: "poltergeist" },
    { id: "ac4-r1-4a", label: "O Vínculo Corrompido", tier: "support", cost: 20, requires: ["ac4-r1-4"], description: "Usurpação atinge Artefatos Maiores. Lâminas santificadas ou relíquias outrora empunhadas pelo oponente se revoltam, compelindo o antigo portador a combater a própria arma. Custo: +4 PE.", dx: -85, dy: -55, branchId: "poltergeist" },
    { id: "ac4-r1-4b", label: "O Abate do Desarmado", tier: "support", cost: 20, requires: ["ac4-r1-4"], description: "Se usar Motim Mecânico ou desarmamentos, a arma que toca o solo é imediatamente trancafiada por sua usurpação, impedindo o resgate pelo inimigo. Custo: Nenhum.", dx: 0, dy: -95, branchId: "poltergeist" },

    // RAMO 2: A FONTE DAS MALDIÇÕES E A COISIFICACIÓN
    { id: "ac4-r2-1", label: "A Maldição do Vodu Mútuo", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Requer elo material com o alvo (possuído, cabelo/sangue). Você se torna um Boneco Místico idêntico ao alvo. Se sua equipe golpear seu corpo ou se você se esfaquear, o oponente recebe 100% do Dano (alvo também reflete nele para você). Custo: 10 PE + 3 Tensão.", dx: -10, dy: -225, branchId: "fontemaldicoes" },
    { id: "ac4-r2-1a", label: "A Farsa da Dor", tier: "support", cost: 20, requires: ["ac4-r2-1"], description: "Automutilação não causa penalidades em suas rolagens. A cada ferida que se inflige, o alvo entra em pânico agonizante, quebrando a concentração de magias inimigas. Custo: +2 Tensão.", dx: -85, dy: -55, branchId: "fontemaldicoes" },
    { id: "ac4-r2-1b", label: "Transferência Sanguinária", tier: "support", cost: 20, requires: ["ac4-r2-1"], description: "Ao arrancar membros ou cabelos do boneco, o oponente sofre a mutilação fisicamente, recebendo Dano de Sanidade crítico e reduzindo permanentemente seus atributos de conjuração/defesa mágica. Custo: +4 PE.", dx: 0, dy: -95, branchId: "fontemaldicoes" },

    { id: "ac4-r2-2", label: "O Selo da Coisificação", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Zera Tensão imediatamente, transmutando sua carne inanimada em um Verdadeiro Boneco indestrutível. Pausa Morte ou Perda de Controle em 100%. Você fica incapaz de se mover, atacar ou interagir. Custo: 0 PE.", dx: 120, dy: -210, branchId: "fontemaldicoes" },
    { id: "ac4-r2-2a", label: "Boneco Comandante", tier: "support", cost: 20, requires: ["ac4-r2-2"], description: "Mesmo inerte, sua consciência rege os feitiços do Despertar da Matéria por pura telecinese, sem expor sua mente verdadeira a danos psíquicos. Custo: +3 PE por turno.", dx: -85, dy: -55, branchId: "fontemaldicoes" },

    { id: "ac4-r2-3", label: "O Salvador de Madeira", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Toque: Transforma aliado que acabou de sofrer ferimento fatal ou Perda de Controle em um boneco de pano, congelando progressão de veneno, loucura e sangramento. Custo: 6 PE.", dx: -10, dy: 225, branchId: "fontemaldicoes" },
    { id: "ac4-r2-3a", label: "Arremesso Seguro", tier: "support", cost: 20, requires: ["ac4-r2-3"], description: "Aliado boneco assume as propriedades de item de inventário comum, podendo ser guardado no bolso por outros guerreiros aliados. Custo: Nenhum.", dx: -85, dy: -55, branchId: "fontemaldicoes" },
    { id: "ac4-r2-3b", label: "O Reparo do Marceneiro", tier: "support", cost: 20, requires: ["ac4-r2-3"], description: "Fora de combate, você 'conserta' o boneco. Ao cancelar a magia, a restoration passa para a carne: o aliado desperta curado em 50% dos PV máximos e com a Sanidade purificada. Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "fontemaldicoes" },

    { id: "ac4-r2-4", label: "Maldição Engatilhada", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Antes de coisificar, ancora praga ao solo ou madeira do seu corpo. Se um adversário se aproximar ou tocar seu corpo inerte, detona causando 3d10 Dano de Corrupção Mítica e Condição Exausto. Custo: 6 PE.", dx: 120, dy: 210, branchId: "fontemaldicoes" },
    { id: "ac4-r2-4a", label: "Engatilhar Possessão", tier: "support", cost: 20, requires: ["ac4-r2-4"], description: "Toque no boneco aciona Possessão Maligna (Seq. 5) instantaneamente no agressor, sem permitir testes prévios de defesa, roubando a biologia inimiga. Custo: Nenhum.", dx: -85, dy: -55, branchId: "fontemaldicoes" },
    { id: "ac4-r2-4b", label: "Dreno de Tensão", tier: "support", cost: 20, requires: ["ac4-r2-4"], description: "O pânico alheio da detonação cura sua casca em 1d10 PV no instante em que você reassume a forma humana. Custo: Nenhum.", dx: 0, dy: -95, branchId: "fontemaldicoes" },

    // RAMO 3: O ATOR DIVINO E O ESPÍRITO MALIGNO
    { id: "ac4-r3-1", label: "A Atuação de Semideus", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Atua sob a identidade de Sequências anteriores (Prisioneiro, Lobisomem, Zumbi, Espectro) banhado por Divindade Fraca. DTs sobem; garras ignoram imunidades; Zumbi ganha Dano de Cerco Absoluto. Custo: 5 PE + 2 Tensão.", dx: 220, dy: -145, branchId: "atordivino" },
    { id: "ac4-r3-1a", label: "O Ator Múltiplo", tier: "support", cost: 20, requires: ["ac4-r3-1"], description: "Funde dois papéis simultaneamente (ex: Zumbi + Lobisomem), acumulando os bônus físicos e mecânicos de ambos os estados. Custo: +2 Tensão.", dx: -85, dy: -55, branchId: "atordivino" },

    { id: "ac4-r3-2", label: "Ascensão do Espírito Maligno", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Vira Espírito Maligno intangível. Campo congela sob Gelo Negro (causa Dano de Frio e Corrupção na área a cada turno). Toques físicos devoram Sanidade alheia. Custo: 8 PE + 3 Tensão.", dx: 230, dy: 20, branchId: "atordivino" },
    { id: "ac4-r3-2a", label: "Invulnerabilidade Pura", tier: "support", cost: 20, requires: ["ac4-r3-2"], description: "Ataques que normalmente ferem almas intangíveis (como Dano Psíquico comum) são dissipados silenciosamente sem causar danos. Custo: Nenhum.", dx: -85, dy: -55, branchId: "atordivino" },
    { id: "ac4-r3-2b", label: "O Rastro da Maldição", tier: "support", cost: 20, requires: ["ac4-r3-2"], description: "Ao transpassar matéria, ela fica 'Amaldiçoada'. Empunhar espada transpassada irradia podridão, causando 1d8 Dano Necrótico nos tendões da mão. Custo: Nenhum.", dx: 0, dy: -95, branchId: "atordivino" },

    { id: "ac4-r3-3", label: "Possessão de Relíquias", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Sob forma de Espírito Maligno, entra em Artefato Selado Divino (Grau 1 ou 2), silenciando fardos passivos. Se dono ataca, arma se curva contra ele. Custo: 8 PE + 2 Tensão.", dx: 220, dy: 150, branchId: "atordivino" },
    { id: "ac4-r3-3a", label: "Sobrecarga de Maldição", tier: "support", cost: 20, requires: ["ac4-r3-3"], description: "Ao desocupar a relíquia, força o pior estágio de sua maldição contra o dono, gerando um Estouro de Corrupção violento contra a sua sanidade. Custo: Nenhum.", dx: -85, dy: -55, branchId: "atordivino" },
    { id: "ac4-r3-3b", label: "Blindagem Mítica", tier: "support", cost: 20, requires: ["ac4-r3-3"], description: "Seu corpo físico inativo na retaguarda é recoberto por cúpula inquebrável de aço cadavérico Zumbi, imunizando sua casca. Custo: Nenhum.", dx: 0, dy: -95, branchId: "atordivino" },

    { id: "ac4-r3-4", label: "Acorrentar o Destino", tier: "base", cost: 30, requires: ["ac_core_4"], description: "Cobre a equipe com correntes da alma. Todos adquirem Furtividade Mítica e tornam-se inrastreáveis por Clarividência ou profecias de divindades vizinhas. Custo: 5 PE.", dx: 130, dy: 240, branchId: "atordivino" },
    { id: "ac4-r3-4a", label: "Falso Positivo (Spoofing)", tier: "support", cost: 20, requires: ["ac4-r3-4"], description: "Clarividências inimigas contra o grupo apontam coordenadas falsas redirecionadas para bases de rivais deles, semeando o caos diplomático. Custo: +2 PE.", dx: -85, dy: -55, branchId: "atordivino" },
    { id: "ac4-r3-4b", label: "Prender a Invocação Inimiga", tier: "support", cost: 20, requires: ["ac4-r3-4"], description: "Bloqueio dimensional na câmara por 3 rodadas. Inimigos ficam impedidos de conjurar demônios de socorro, projeções históricas ou portais. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "atordivino" }
  ]
};

const SEQ3: Sequence = {
  id: "s3-acorrentado",
  seqNum: 3,
  label: "O Discípulo do Silêncio",
  focus: "Silêncio, Transfiguração e Sacrifícios",
  cx: SEQ_X[6],
  cy: SEQ_CY[6],
  nodes: [
    { id: "ac_core_3", label: "Discípulo do Silêncio", tier: "core", cost: 0, requires: [], description: "Poder Inato - O Voto do Abismo: Proibido comunicação verbal em combate (falar gera +2 Tensão). A Balança da Tensão: Habilidades cobram paz mental (Tensão 0-5). Tensão 5 ativa Frenesi Cego. Reduz Tensão com Automutilação (Dano Letal). Forma Mítica: Injeta +3 Tensão e Símbolos [C]. Custo: 0 PA.", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O TITEREIRO MACABRO
    { id: "ac3-r1-1", label: "O Grito Mudo", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Principal (8 PE + 2 Tensão). Raio 20m. Vontade DT 5 ou Boss vira animal inofensivo por 1d3 rodadas. Perde RD, feitiços, Ultimates e Passivas.", dx: -220, dy: -150, branchId: "titereiro" },
    { id: "ac3-r1-1a", label: "A Simetria do Espelho", tier: "support", cost: 20, requires: ["ac3-r1-1"], description: "Modificador (+3 PE). A transfiguração do Grito Mudo mimetiza e converte 100% dos Clones, Marionetes e Sub-Bosses simultaneamente.", dx: -85, dy: -55, branchId: "titereiro" },
    { id: "ac3-r1-1b", label: "Falsa Cadeia Alimentar", tier: "support", cost: 20, requires: ["ac3-r1-1"], description: "Passiva. Ataques na presa transfigurada causam Dano Direto sem barreiras; cada Sucesso Mítico reduz o PV Máximo original do Boss.", dx: 0, dy: -95, branchId: "titereiro" },

    { id: "ac3-r1-2", label: "A Prisão Simpática", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Reação (6 PE + 1 Tensão). Paralisa seu corpo em Gelo Negro; Boss inimigo é sumariamente congelado e paralisado (Stunned) sem esquiva.", dx: -130, dy: -230, branchId: "titereiro" },
    { id: "ac3-r1-2a", label: "O Fardo Sincronizado", tier: "support", cost: 20, requires: ["ac3-r1-2"], description: "Modificador (+2 PE). Dano desferido pela sua equipe contra o seu gelo é refletido e multiplicado 100% no Boss bypassando armaduras.", dx: -85, dy: -55, branchId: "titereiro" },
    { id: "ac3-r1-2b", label: "Despertar Sangrento", tier: "support", cost: 20, requires: ["ac3-r1-2"], description: "Ação Livre (1d6 Dano Letal autoinfligido). Ao cancelar voluntariamente a Prisão, a dor da ruptura reduz sua Tensão em -2 Pontos.", dx: 0, dy: -95, branchId: "titereiro" },

    { id: "ac3-r1-3", label: "Possessão de Relíquia", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Movimento (4 PE + 1 Tensão). 30m. Possui o interior de arma/artefato do Boss. Ao atacar com o item, Arcano vs Boss faz o ataque acertar o próprio Boss.", dx: -240, dy: 50, branchId: "titereiro" },
    { id: "ac3-r1-3a", label: "Maldição do Parasita", tier: "support", cost: 20, requires: ["ac3-r1-3"], description: "Passiva. O Boss empunhando o artefato possuído recebe imediatamente as condições Exausto e Lento, fatigando atributos.", dx: -85, dy: -55, branchId: "titereiro" },
    { id: "ac3-r1-3b", label: "Ejeção Explosiva", tier: "support", cost: 20, requires: ["ac3-r1-3"], description: "Reação (Injeta Corrupção C). Detona o metal do artefato na mão do Boss: 30 + 6d12 Dano de Estilhaços e aplica Desarmado Absoluto.", dx: 0, dy: -95, branchId: "titereiro" },

    { id: "ac3-r1-4", label: "Banimento pelo Sacrifício", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Completa (8 PE). Automutila-se (extirpa olho/dedos), zera 100% a Barra de Tensão (-3 dados Percepção). Exila Boss no Mundo Espiritual por 2t (5d12 dano/t).", dx: -150, dy: 180, branchId: "titereiro" },
    { id: "ac3-r1-4a", label: "O Roteador Sombrio", tier: "support", cost: 20, requires: ["ac3-r1-4"], description: "Passiva. Com o líder exilado, todos os tenentes e lacaios ficam Confusos e atacam com Desvantagem Absoluta.", dx: -85, dy: -55, branchId: "titereiro" },
    { id: "ac3-r1-4b", label: "A Cicatriz do Caos", tier: "support", cost: 20, requires: ["ac3-r1-4"], description: "Modificador. Boss retorna do exílio com 2 Símbolos de Corrupção [C] inevitáveis e perde a primeira Ação Principal do turno.", dx: 0, dy: -95, branchId: "titereiro" },

    // RAMO 2: A FERMENTAÇÃO DO VÁCUO
    { id: "ac3-r2-1", label: "A Fermentação do Silêncio", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Passiva (+1 Tensão/t em silêncio). Gasta 3 Cálices de Mudez acumulados para tornar uma Maldição/Transfiguração Irresistível (sem teste de defesa).", dx: -10, dy: -225, branchId: "vacuo" },
    { id: "ac3-r2-1a", label: "O Vácuo Acústico", tier: "support", cost: 20, requires: ["ac3-r2-1"], description: "Passiva de Área (20m). Aura de Vácuo cancela instantaneamente feitiços com componente verbal e ordens táticas orais do Boss.", dx: -85, dy: -55, branchId: "vacuo" },
    { id: "ac3-r2-1b", label: "O Grito Retido", tier: "support", cost: 20, requires: ["ac3-r2-1"], description: "Reação (Tensão 5). Entra em Frenesi mas libera 8d12 Dano Sônico Perfurante em cone de 20m, varrendo defesas frontais.", dx: 0, dy: -95, branchId: "vacuo" },

    { id: "ac3-r2-2", label: "Vínculo Assintomático", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Principal (6 PE + 1 Tensão). Arcano d12. Dobra o custo de Mana (PE) de magias/esquivas do Boss e impõe -2 dados fixos nas defesas.", dx: 120, dy: -210, branchId: "vacuo" },
    { id: "ac3-r2-2a", label: "O Vodu Espelhado", tier: "support", cost: 20, requires: ["ac3-r2-2"], description: "Reação. Se o Boss desferir ataque letal em você, 100% do dano sofrido é clonado e refletido na face do Chefe, ignorando armadura.", dx: -85, dy: -55, branchId: "vacuo" },
    { id: "ac3-r2-2b", label: "A Aposta Sádica", tier: "support", cost: 20, requires: ["ac3-r2-2"], description: "Modificador (2d10 Dano autoinfligido). Sangue sela a maldição: aplica a Tag Incurável no Boss por 3 rodadas (anula curas divinas).", dx: 0, dy: -95, branchId: "vacuo" },

    { id: "ac3-r2-3", label: "O Caçador de Passivas", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Reação (8 PE + 2 Tensão). Anula no ar qualquer Passiva Oculta de Ressurreição, Fase 2 ou Renascimento do Boss, matando-o definitivamente.", dx: -10, dy: 225, branchId: "vacuo" },
    { id: "ac3-r2-3a", label: "Roubo de Sobrevivência", tier: "support", cost: 20, requires: ["ac3-r2-3"], description: "Modificador. Ao anular a Passiva de ressurreição do Boss, você a absorve por 2 rodadas (ganha as imunidades/renascimento cancelados).", dx: -85, dy: -55, branchId: "vacuo" },
    { id: "ac3-r2-3b", label: "Fissão do Privilégio", tier: "support", cost: 20, requires: ["ac3-r2-3"], description: "Passiva. Se o Mestre gastar PA para forçar a passiva bloqueada, sofre 6d12 Dano Profano/Sanidade irrevogável por tentar burlar o selo.", dx: 0, dy: -95, branchId: "vacuo" },

    { id: "ac3-r2-4", label: "A Letargia Congelante", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Bônus (4 PE + 1 Tensão). 3 Rodadas. Aplica a Condição Imobilizado (Enraizado) no Boss, proibindo teleporte, dashes ou deslocamento.", dx: 120, dy: 210, branchId: "vacuo" },
    { id: "ac3-r2-4a", label: "O Coma Abissal", tier: "support", cost: 20, requires: ["ac3-r2-4"], description: "Modificador. Se o Boss já estiver Imobilizado, mergulha em Sono Mítico Irreversível (só acorda ao sofrer Dano Letal Direto).", dx: -85, dy: -55, branchId: "vacuo" },
    { id: "ac3-r2-4b", label: "Estilhaço Neural", tier: "support", cost: 20, requires: ["ac3-r2-4"], description: "Reação. Se o Boss tentar lançar Magia de Ataque enquanto Imobilizado, o feitiço é cancelado e ele sofre 3d10 Dano de Laceração/Frio.", dx: 0, dy: -95, branchId: "vacuo" },

    // RAMO 3: O ESPÍRITO MALIGNO INCONTIDO
    { id: "ac3-r3-1", label: "A Simetria Amaldiçoada", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Bônus (4 PE + 1 Tensão). Maldição/Controle/Transfiguração aplicada em 1 alvo é replicada instantaneamente em TODOS os alvos conectados por elos.", dx: 220, dy: -145, branchId: "espirito" },
    { id: "ac3-r3-1a", label: "A Extorsão Simétrica", tier: "support", cost: 20, requires: ["ac3-r3-1"], description: "Passiva. Qualquer Cura ou Buff conjurado por curandeiro inimigo no Boss é interceptado e redirecionado 100% para a sua Ficha.", dx: -85, dy: -55, branchId: "espirito" },
    { id: "ac3-r3-1b", label: "O Colapso em Dominó", tier: "support", cost: 20, requires: ["ac3-r3-1"], description: "Modificador. Quando a sua equipe destrói uma Ilusão/Clone do Boss, o Corpo Original sofre 20 + 4d12 Dano Psíquico no cérebro.", dx: 0, dy: -95, branchId: "espirito" },

    { id: "ac3-r3-2", label: "O Poltergeist Geométrico", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Principal (8 PE + 2 Tensão). Raio 30m. Projeta consciência na arquitetura da arena; carne repousa em casulo com RD Absoluta. Torna-se incapturável.", dx: 230, dy: 20, branchId: "espirito" },
    { id: "ac3-r3-2a", label: "O Chão Voraz", tier: "support", cost: 20, requires: ["ac3-r3-2"], description: "Passiva. Arena vira Terreno Dificílimo para inimigos, que perdem Reações e Ataques de Oportunidade por garras invisíveis.", dx: -85, dy: -55, branchId: "espirito" },
    { id: "ac3-r3-2b", label: "A Sala Assassina", tier: "support", cost: 20, requires: ["ac3-r3-2"], description: "Reação (+2 PE). Se o Boss usar Magias em Área no cenário, a sala revida estilhaçando escombros que causam 6d10 Dano Perfurante/Sangramento.", dx: 0, dy: -95, branchId: "espirito" },

    { id: "ac3-r3-3", label: "A Caixa de Brinquedos", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Ação Completa (10 PE + 3 Tensão). Raio 20m. Vontade DT 5 ou Capangas/Tenentes viram brinquedos/animais inofensivos de 1 PV por 1d4 rodadas.", dx: 220, dy: 150, branchId: "espirito" },
    { id: "ac3-r3-3a", label: "Limpeza de Tabuleiro", tier: "support", cost: 20, requires: ["ac3-r3-3"], description: "Passiva. Cancela todas as ações dos monstros transfigurados, liberando o grupo para focar ataque exclusivamente no Boss.", dx: -85, dy: -55, branchId: "espirito" },
    { id: "ac3-r3-3b", label: "O Abate do Gado", tier: "support", cost: 20, requires: ["ac3-r3-3"], description: "Ação Bônus. Esmagar um animal transfigurado causa Morte Imediata no lacaio e inflige 2d12 Dano Entrópico no Chefe Inimigo.", dx: 0, dy: -95, branchId: "espirito" },

    { id: "ac3-r3-4", label: "O Fantasma Descartável", tier: "base", cost: 30, requires: ["ac_core_3"], description: "Reação (4 PE + 1 Tensão). Ejeta a alma intangível antes do impacto letal. O ataque atinge o Corpo de Carne (Zumbi com RD Absoluta); alma age livremente.", dx: 130, dy: 240, branchId: "espirito" },
    { id: "ac3-r3-4a", label: "A Sombra Autônoma", tier: "support", cost: 20, requires: ["ac3-r3-4"], description: "Passiva. O Corpo de Carne ejetado atua como Zumbi autônomo. Você controla 2 miniaturas (Carne no corpo a corpo e Alma nas maldições).", dx: -85, dy: -55, branchId: "espirito" },
    { id: "ac3-r3-4b", label: "Reintegração Explosiva", tier: "support", cost: 20, requires: ["ac3-r3-4"], description: "Modificador (+2 PE). Ao puxar a Alma de volta para o corpo, a velocidade estala onda cinetica: 5d12 Dano de Frio/Impacto e empurra 10m.", dx: 0, dy: -95, branchId: "espirito" }
  ]
};

const SEQ2: Sequence = {
  id: "s2-acorrentado",
  seqNum: 2,
  label: "A Ameaça Antiga",
  focus: "Transfiguração e Vodu",
  cx: SEQ_X[7],
  cy: SEQ_CY[7],
  nodes: [
    { id: "ac_core_2", label: "O Chassi Divino", tier: "core", cost: 0, requires: [], description: "Poder Inato: A sua alma reside em um Recipiente Ancestral intransponível. A morte do corpo projetado não é o fim. A Gula do Abismo: Pode aceitar Símbolos [C] voluntariamente para ativar dano crítico. Aura do Flagelo: Inimigos (10m) adquirem 1 Símbolo [C] devido à aura adoecedora. Custo: 0 PA.", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O OLHAR DA BONECA
    { id: "ac2-r1-1", label: "O Olhar da Transfiguração", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação Principal (6 PE + 2 Tensão). Linha de Visão. Alvo testa Vontade (DT 5). Sob falha: Boss transfigurado irreversivelmente em animal inofensivo (lacaio nv 0).", dx: -220, dy: -150, branchId: "olharquimera" },
    { id: "ac2-r1-1a", label: "Mutilação do Código", tier: "support", cost: 25, requires: ["ac2-r1-1"], description: "Passiva. A massa excedente não some; é decepada. O Mestre perde incondicionalmente acesso à Habilidade Suprema daquele membro.", dx: -85, dy: -55, branchId: "olharquimera" },
    { id: "ac2-r1-1b", label: "Rejeição Biológica", tier: "support", cost: 25, requires: ["ac2-r1-1"], description: "Modificador. Convulsão no instante da metamorfose inflige 6d12 Dano de Mutação Irredutível simultâneo à desfiguração.", dx: 0, dy: -95, branchId: "olharquimera" },

    { id: "ac2-r1-2", label: "Sorvedouro de Espíritos", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação Bônus (4 PE + 1 Tensão). Cone 30m. Intangíveis, ocultos e sombras são sugados pro descampado perdendo 100% da Furtividade e Blinks.", dx: -130, dy: -230, branchId: "olharquimera" },
    { id: "ac2-r1-2a", label: "O Frio Sepulcral", tier: "support", cost: 25, requires: ["ac2-r1-2"], description: "Modificador (+2 PE). Inimigos inalados rolam 4d10 Dano Frio Absoluto, ficam Lentos e perdem Ação de Movimento da próxima rodada.", dx: -85, dy: -55, branchId: "olharquimera" },
    { id: "ac2-r1-2b", label: "Desconexão Astral", tier: "support", cost: 25, requires: ["ac2-r1-2"], description: "Passiva. O atrito congela fios de dominação. Magos de marionetes/espectrais perdem elo; invocações tornam-se inoperantes.", dx: 0, dy: -95, branchId: "olharquimera" },

    { id: "ac2-r1-3", label: "Fonte de Maldições Vodu", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ritual Rápido (8 PE). Necessita Assinatura. Alvo isolado. Vontade (DT 5)/turno: se falhar, vetado de Ultimates na cena. Corta comunicação.", dx: -240, dy: 50, branchId: "olharquimera" },
    { id: "ac2-r1-3a", label: "Morte Súbita", tier: "support", cost: 25, requires: ["ac2-r1-3"], description: "Modificador (+4 PE + 2 Tensão). Atire d12 arcano. Alvo sofre 8d12 Dano Ruptura cegos ignorando armaduras/barreiras.", dx: -85, dy: -55, branchId: "olharquimera" },
    { id: "ac2-r1-3b", label: "Amplificação pela Mutilação", tier: "support", cost: 25, requires: ["ac2-r1-3"], description: "Reação Divina. Sofre 30 Dano Irredutível (mutilando-se). Zera Tensão. Bane e ejeta o Boss por 2 Rodadas invisíveis sem fuga.", dx: 0, dy: -95, branchId: "olharquimera" },

    // RAMO 2: O CARCEREIRO DA HISTÓRIA E DA IRA
    { id: "ac2-r2-1", label: "Invasão da Névoa Histórica", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação de Movimento (5 PE + 1 Tensão). Se Boss usar Santuário Histórico, arromba as fendas removendo Intangibilidade Temporal dele e permitindo ataques frontais no Mestre.", dx: -10, dy: -225, branchId: "gaiolahistoria" },
    { id: "ac2-r2-1a", label: "Ponto Cego Temporal", tier: "support", cost: 25, requires: ["ac2-r2-1"], description: "Passiva. No regresso temporal da névoa, surge nas costas do Boss. Próximo ataque recebe Vantagem (+2d12) + Acerto Furtivo livre de respostas.", dx: -85, dy: -55, branchId: "gaiolahistoria" },
    { id: "ac2-r2-1b", label: "Maldição Retroativa", tier: "support", cost: 25, requires: ["ac2-r2-1"], description: "Modificador (+3 PE). Destruir Invocação do Passado reverbera no conjurador: Boss sofre 5d12 Dano Entrópico punitivo.", dx: 0, dy: -95, branchId: "gaiolahistoria" },

    { id: "ac2-r2-2", label: "Maldição do Ressentimento", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Reação Divina (8 PE). Repelente perante combo letal. Anula absorção e cancela a sequência de ataques. O repelente inflige Atordoado no Mestre.", dx: 120, dy: -210, branchId: "gaiolahistoria" },
    { id: "ac2-r2-2a", label: "Ódio Cristalizado", tier: "support", cost: 25, requires: ["ac2-r2-2"], description: "Modificador (+2 PE). No rompimento atordoante, o Boss sorve 6d10 Dano Contusão Profano impulsionado pela brutalidade original.", dx: -85, dy: -55, branchId: "gaiolahistoria" },
    { id: "ac2-r2-2b", label: "Desarme Físico", tier: "support", cost: 25, requires: ["ac2-r2-2"], description: "Passiva. Se ataque foi com arma de aço, a repulsa estraçalha tendões e a Arma do Lorde é atirada a 10m (Desarmado absoluto).", dx: 0, dy: -95, branchId: "gaiolahistoria" },

    { id: "ac2-r2-3", label: "Domínio da Relíquia", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação Principal (8 PE + 1 Tensão). Raio 50m. Solo apodrece. Oponentes perdem -3 Dados em TODAS rolagens ofensivas/defensivas; feitiços perdem a mira.", dx: -10, dy: 225, branchId: "gaiolahistoria" },
    { id: "ac2-r2-3a", label: "Ponto Cego da Relíquia", tier: "support", cost: 25, requires: ["ac2-r2-3"], description: "Passiva. Ataques conjurados de fora (50m+) contra alvos no Domínio têm 50% chance de Falha Automática em escudo de ressentimento.", dx: -85, dy: -55, branchId: "gaiolahistoria" },
    { id: "ac2-r2-3b", label: "Tábuas Podres", tier: "support", cost: 25, requires: ["ac2-r2-3"], description: "Modificador (+2 PE). Inimigos no Domínio que Andarem testam Destreza; sob falha solo inflige 3d10 Dano Perfurante por quadrado cruzado.", dx: 0, dy: -95, branchId: "gaiolahistoria" },

    // RAMO 3: O SOBERANO DO RECIPIENTE
    { id: "ac2-r3-1", label: "Paradoxo da Carne Incompleta", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Reação Mítica (6 PE + 2 Tensão). Amputa membro no golpe fatal, sofre 0 Dano Real; desliza para o Mundo Espiritual e revida: 8d12 de sucessos de Dano Sombras.", dx: 220, dy: -145, branchId: "espectrovessel" },
    { id: "ac2-r3-1a", label: "Membro Amaldiçoado", tier: "support", cost: 25, requires: ["ac2-r3-1"], description: "Passiva. A carne ejetada vira mina: iniciar turno adjacente à poça aplica Atordoado e Lento.", dx: -85, dy: -55, branchId: "espectrovessel" },
    { id: "ac2-r3-1b", label: "Devorar para Completar", tier: "support", cost: 25, requires: ["ac2-r3-1"], description: "Modificador. Se seu contra-ataque perfurar alvo, drena 4d10 PVs, reconstrói o membro perdido e acalma Tensão em -1.", dx: 0, dy: -95, branchId: "espectrovessel" },

    { id: "ac2-r3-2", label: "Parasita de Artefatos", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação Principal (10 PE + 1 Tensão). Subjuga a Arma Divina inimiga. Buffs do artefato zeram e ele vira peso inútil nas mãos do Mestre.", dx: 230, dy: 20, branchId: "espectrovessel" },
    { id: "ac2-r3-2a", label: "Fardo Maximizado", tier: "support", cost: 25, requires: ["ac2-r3-2"], description: "Modificador (+2 Tensão). Ativa maldição orgânica do item contra o próprio Boss: sofre 6d12 Dano Psíquico e Corrupção.", dx: -85, dy: -55, branchId: "espectrovessel" },
    { id: "ac2-r3-2b", label: "Veto da Largada", tier: "support", cost: 25, requires: ["ac2-r3-2"], description: "Reação Passiva. Se Boss tentar largar arma corrompida, correntes soldam empunhadura no pulso. Proibido desarmar o fardo pelo embate inteiro.", dx: 0, dy: -95, branchId: "espectrovessel" },

    { id: "ac2-r3-3", label: "Acorrentar o Destino", tier: "base", cost: 40, requires: ["ac_core_2"], description: "Ação Bônus (6 PE). 30m. Ata Sombra do Boss. Teleporte, Salto ou Invisibilidade inimiga falha, gasta PE/Ação e ele é catapultado de volta.", dx: 220, dy: 150, branchId: "espectrovessel" },
    { id: "ac2-r3-3a", label: "Guilhotina da Corrente", tier: "support", cost: 25, requires: ["ac2-r3-3"], description: "Modificador (+2 PE). Se Chefe arrebentar com força bruta ou purificação, as correntes arrebentam a alma junto: 5d12 Dano Irredutível instantâneo.", dx: -85, dy: -55, branchId: "espectrovessel" },
    { id: "ac2-r3-3b", label: "Ninho Invisível", tier: "support", cost: 25, requires: ["ac2-r3-3"], description: "Modificador (+4 PE). Aterra sua Party na ausência cósmica. A Furtividade do grupo torna-se Divina Intocável por horas (anula vidência inimiga).", dx: 0, dy: -95, branchId: "espectrovessel" }
  ]
};

const SEQ1: Sequence = {
  id: "s1-acorrentado",
  seqNum: 1,
  label: "A Abominação",
  focus: "Mutação, Maldições Absolutas e Dissonância",
  cx: SEQ_X[8],
  cy: SEQ_CY[8],
  nodes: [
    { id: "ac_core_1", label: "Abominação", tier: "core", cost: 0, requires: [], description: "Poder Inato: Apocalipse da Indulgência (Aura de Malícia Extrema sob Tensão 5). Singularidade Biológica (engolfa/assimila 1x/crônica). Fardo: Fome perpétua.", dx: 0, dy: 0, branchId: "core" },

    // RAMO 1: O ESCULTOR DE ABERRAÇÕES
    { id: "ac1-r1-1", label: "Transmutação Aberrante", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Raio 20m. Testa Vigor DT 4. Alvos viram servos controlados por 3t. Ao fim, derretem e morrem. Custo: 10 PE + 2 Tensão.", dx: -220, dy: -150, branchId: "escultor" },
    { id: "ac1-r1-1a", label: "Contágio do Caos", tier: "support", cost: 35, requires: ["ac1-r1-1"], description: "Poça de carne derretida emite fumaça de loucura; inimigos que pisam testam mutação imediata. Custo: +4 PE.", dx: -85, dy: -55, branchId: "escultor" },
    { id: "ac1-r1-1b", label: "O Titereiro de Anjos", tier: "support", cost: 35, requires: ["ac1-r1-1"], description: "Chefes Semideuses perdem 30% HP máx e adquirem a Condição Horrorizado (fogem). Custo: +1 Tensão.", dx: 0, dy: -95, branchId: "escultor" },

    { id: "ac1-r1-2", label: "O Rugido do Vazio", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Raio 50m. Testa Vontade DT 5. Alvos ficam Atordoados, Paralisados e Silenciados por 1 a 2 turnos. Custo: 12 PE.", dx: -130, dy: -230, branchId: "escultor" },
    { id: "ac1-r1-2a", label: "Estilhaçamento de Ego", tier: "support", cost: 35, requires: ["ac1-r1-2"], description: "Inimigos afetados esquecem permanentemente a fórmula da última magia tentada até fim da cena. Custo: +5 PE.", dx: -85, dy: -55, branchId: "escultor" },
    { id: "ac1-r1-2b", label: "Abertura da Carnificina", tier: "support", cost: 35, requires: ["ac1-r1-2"], description: "Seu próximo ataque físico contra alvos afetados ganha +3 Dados e Crítico Automático. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "escultor" },

    { id: "ac1-r1-3", label: "A Forma Verdadeira", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Massa negra com alcance corpo-a-corpo de 15m. Ganha +100 PV Temp e causa loucura na área. Custo: 8 PE + 3 Tensão.", dx: -240, dy: 50, branchId: "escultor" },
    { id: "ac1-r1-3a", label: "Os Olhos do Abismo", tier: "support", cost: 35, requires: ["ac1-r1-3"], description: "Reação: Olhos reagem a ataques por trás disparando Transmutação Aberrante sem gastar ações. Custo: +1 Tensão.", dx: -85, dy: -55, branchId: "escultor" },
    { id: "ac1-r1-3b", label: "Línguas Devoradoras", tier: "support", cost: 35, requires: ["ac1-r1-3"], description: "Inimigo a menos de 5m fica Agarrado por línguas profanas e sofre dano de ácido e corrupção por turno. Custo: +4 PE.", dx: 0, dy: -95, branchId: "escultor" },

    { id: "ac1-r1-4", label: "A Infecção da Consciência", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Aura 50m. Inimigos sem defesa divina rolam 1d6/turno: mutação nociva, frenesi amigo ou morte súbita. Custo: 0 PE.", dx: -150, dy: 180, branchId: "escultor" },
    { id: "ac1-r1-4a", label: "Solo Estéril", tier: "support", cost: 35, requires: ["ac1-r1-4"], description: "Eficácia de cura, regeneração ou purificação divina lançada por inimigos na área é cortada pela metade. Custo: Nenhum.", dx: -85, dy: -55, branchId: "escultor" },
    { id: "ac1-r1-4b", label: "Desespero do Falso Deus", tier: "support", cost: 35, requires: ["ac1-r1-4"], description: "Chefes nível Anjo+ perdem regeneração de PV/PE e o custo de suas Magias Supremas é dobrado. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "escultor" },

    // RAMO 2: O ARQUITETO DAS MALDIÇÕES ABSOLUTAS
    { id: "ac1-r2-1", label: "A Maldição Indetectável", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Instala praga silenciosa que explode no turno seguinte causando 6d10 Dano Agravado. Custo: 12 PE.", dx: -10, dy: -225, branchId: "arquiteto" },
    { id: "ac1-r2-1a", label: "Fio Kármico", tier: "support", cost: 35, requires: ["ac1-r2-1"], description: "Se lançada em clone/marionete, viaja pela magia e detona no corpo principal do conjurador real. Custo: Nenhum.", dx: -85, dy: -55, branchId: "arquiteto" },
    { id: "ac1-r2-1b", label: "O Gatilho da Execução", tier: "support", cost: 35, requires: ["ac1-r2-1"], description: "Se o dano reduzir o alvo a menos de 20% da Vida Máxima, causa Morte Imediata automática. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "arquiteto" },

    { id: "ac1-r2-2", label: "Barreira de Espiritualidade", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Cria barreiras invisíveis na pele do alvo; impede voo/investidas e vira magias dele contra si. Custo: 6 PE.", dx: 120, dy: -210, branchId: "arquiteto" },
    { id: "ac1-r2-2a", label: "Asfixia de Movimento", tier: "support", cost: 35, requires: ["ac1-r2-2"], description: "Para cada metro que o alvo forçar seus passos contra a gravidade, sofre 1d8 de Dano de Esmagamento. Custo: +4 PE.", dx: -85, dy: -55, branchId: "arquiteto" },
    { id: "ac1-r2-2b", label: "Silêncio Esmagador", tier: "support", cost: 35, requires: ["ac1-r2-2"], description: "O peso invisível espreme pulmões, aplicando a Condição Silenciado inquebrável por 2 rodadas. Custo: Nenhum.", dx: 0, dy: -95, branchId: "arquiteto" },

    { id: "ac1-r2-3", label: "O Vazio Fervente", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Gosma negra (50m) ferve e corrói o vácuo. Teleportes sofrem 1t de atraso e causam dano de corrupção. Custo: 10 PE + 2 Tensão.", dx: -10, dy: 225, branchId: "arquiteto" },
    { id: "ac1-r2-3a", label: "Poça Cáustica", tier: "support", cost: 35, requires: ["ac1-r2-3"], description: "Inimigos sobre a poça fervem vivos, sofrendo 2d10 de Dano de Ácido/Corrupção no início do turno. Custo: +5 PE.", dx: -85, dy: -55, branchId: "arquiteto" },
    { id: "ac1-r2-3b", label: "Congelamento Dimensional", tier: "support", cost: 35, requires: ["ac1-r2-3"], description: "No terceiro turno, a área bloqueia 100% de qualquer tentativa de fuga ou tráfego dimensional. Custo: +2 Tensão.", dx: 0, dy: -95, branchId: "arquiteto" },

    { id: "ac1-r2-4", label: "Vodu Escalonado", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Vincula efígie a Anjo inimigo sem elos. Fraturar boneco causa amputação mítica e dano de ferimento. Custo: 8 PE + 3 Tensão.", dx: 120, dy: 210, branchId: "arquiteto" },
    { id: "ac1-r2-4a", label: "Rebote Reverso", tier: "support", cost: 35, requires: ["ac1-r2-4"], description: "Purificar o vodu via magia sagrada faz a cura detonar em Chamas Negras nas veias do alvo. Custo: Nenhum.", dx: -85, dy: -55, branchId: "arquiteto" },
    { id: "ac1-r2-4b", label: "O Boneco Coletivo", tier: "support", cost: 35, requires: ["ac1-r2-4"], description: "Quebrar o boneco esmaga simultaneamente o tórax de até 5 alvos vinculados à mesma facção. Custo: +4 PE.", dx: 0, dy: -95, branchId: "arquiteto" },

    // RAMO 3: O CARCEREIRO DO ÉTER E DA CARNE
    { id: "ac1-r3-1", label: "Dissonância Corpo-Alma", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Desalinha alma/carne: alvo perde 50% Iniciativa, deslocamento vai a zero e exige Destreza DT 5 para agir. Custo: 12 PE + 2 Tensão.", dx: 220, dy: -145, branchId: "carcereiro" },
    { id: "ac1-r3-1a", label: "Trava de Conjuração", tier: "support", cost: 35, requires: ["ac1-r3-1"], description: "Se o alvo tentar conjurar magia gestual, ossos travam, falhando a magia e causando dano de ruptura. Custo: +5 PE.", dx: -85, dy: -55, branchId: "carcereiro" },
    { id: "ac1-r3-1b", label: "Asfixia da Alma", tier: "support", cost: 35, requires: ["ac1-r3-1"], description: "A cada turno sob a dissonância, o alvo sofre penalidade cumulativa de -1 Dado em todas as rolagens. Custo: Nenhum.", dx: 0, dy: -95, branchId: "carcereiro" },

    { id: "ac1-r3-2", label: "Erosão Inconsciente", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Aura 100m. Inimigos ganham 1 Marcador de Corrupção/turno; decai sua resistência e chance de acerto. Custo: 0 PE.", dx: 230, dy: 20, branchId: "carcereiro" },
    { id: "ac1-r3-2a", label: "Acúmulo de Tumores", tier: "support", cost: 35, requires: ["ac1-r3-2"], description: "Com 3 Marcadores, alvo perde 20% HP máx permanentemente e fica imune a efeitos benéficos de cura. Custo: Nenhum.", dx: -85, dy: -55, branchId: "carcereiro" },
    { id: "ac1-r3-2b", label: "O Gatilho do Fim", tier: "support", cost: 35, requires: ["ac1-r3-2"], description: "Ação Livre: ativa a corrupção acumulada, detonando-a em Dano Agravado massivo sem aviso. Custo: +4 Tensão.", dx: 0, dy: -95, branchId: "carcereiro" },

    { id: "ac1-r3-3", label: "Desvio de Espiritualidade", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Petrifica o ar ao redor do alvo, isolando-o em redoma perfeita que bloqueia movimento e 100% de magias/ataques. Custo: 10 PE.", dx: 220, dy: 150, branchId: "carcereiro" },
    { id: "ac1-r3-3a", label: "Parede Reflexiva", tier: "support", cost: 35, requires: ["ac1-r3-3"], description: "Se o alvo atacar a barreira, ela absorve a força e a devolve como um feixe de Fogo Negro retaliativo. Custo: +5 PE.", dx: -85, dy: -55, branchId: "carcereiro" },
    { id: "ac1-r3-3b", label: "Estrangulamento Dimensional", tier: "support", cost: 35, requires: ["ac1-r3-3"], description: "O cubo encolhe a cada turno, infligindo 2d10 de Dano Contundente Mítico por rodada. Custo: Nenhum.", dx: 0, dy: -95, branchId: "carcereiro" },

    { id: "ac1-r3-4", label: "A Seca do Mal Extremo", tier: "base", cost: 50, requires: ["ac_core_1"], description: "Raio 100m vira deserto. Alvos testam Vontade DT 5 ou sofrem mutação/frenesi atacando aliados. Custo: 15 PE + 3 Tensão.", dx: 130, dy: 240, branchId: "carcereiro" },
    { id: "ac1-r3-4a", label: "Desidratação Mágica", tier: "support", cost: 35, requires: ["ac1-r3-4"], description: "Inimigos na seca não regeneram PE. Elixires/poções viram pó inútil nos frascos. Custo: Nenhum.", dx: -85, dy: -55, branchId: "carcereiro" },
    { id: "ac1-r3-4b", label: "Poeira do Caos", tier: "support", cost: 35, requires: ["ac1-r3-4"], description: "Ergue tempestade de areia que causa Ocultação Pesada. Você ganha Vantagem nos ataques. Custo: Nenhum.", dx: 0, dy: -95, branchId: "carcereiro" }
  ]
};

export const ACORRENTADO_PATH: Path = {
  id: "acorrentado",
  label: "Caminho do Acorrentado",
  god: "Father of Devils",
  description: "A magia da Mutação, da Maldição e da Fúria bestial. O corpo é uma prisão e uma arma.",
  color: "#795548",
  dimColor: "rgba(121, 85, 72, 0.2)",
  sequences: [SEQ9, SEQ8, SEQ7, SEQ6, SEQ5, SEQ4, SEQ3, SEQ2, SEQ1],
  keystones: [
    { id: "kac9-k1", label: "SÍNDROME DE HOUDINI", cost: 20, requires: ["ac9-r1-1", "ac9-r1-2"], description: "Gaste +1 Tensão p/ se libertar instantaneamente de Agarrado/Enredado.", dxOffset: 150, dyOffset: -400 },
    { id: "kac9-k2", label: "BESTA NA COLEIRA", cost: 20, requires: ["ac9-r2-1"], description: "Gera Tensão ao apanhar; se Desacorrentado, vira assassino frio sem debuffs.", dxOffset: 150, dyOffset: -400 },
    { id: "kac9-k3", label: "SORRISO DO SABOTADOR", cost: 20, requires: ["ac9-r3-1", "ac9-r3-2"], description: "Imune a próprias bombas. Detonação no pé gera Rocket Jump de 10m.", dxOffset: 150, dyOffset: -400 },

    { id: "kac8-k1", label: "SOBRECARGA PERFEITA", cost: 20, requires: ["ac8-r1-1", "ac8-r3-1"], description: "Inverte penalidades mentais: Inimigos que te atacarem sofrem Dano de Sanidade.", dxOffset: 150, dyOffset: -400 },
    { id: "kac8-k2", label: "COFRE VIVO", cost: 20, requires: ["ac8-r2-1", "ac8-r2-2"], description: "Pausa debuffs em si e os 'injeta' no inimigo via ataque corpo a corpo.", dxOffset: 150, dyOffset: -400 },
    { id: "kac8-k3", label: "EXPLOSÃO DIRECIONADA", cost: 20, requires: ["ac8-r3-1"], description: "Controla o alvo do Frenesi (Tensão 5) com Dano Duplo e Ondas de Loucura.", dxOffset: 150, dyOffset: -400 },

    { id: "kac7-k1", label: "HERANÇA DO ALFA", cost: 20, requires: ["ac7-r1-1"], description: "Ataques em formas mutantes aplicam Veneno automaticamente sem custo.", dxOffset: 150, dyOffset: -400 },
    { id: "kac7-k2", label: "FÚRIA AUTOSSUSTENTÁVEL", cost: 20, requires: ["ac7-r2-1"], description: "Expurgo Violento activa Passo de Vulto Grátis por 1 rodada.", dxOffset: 150, dyOffset: -400 },
    { id: "kac7-k3", label: "TEMPESTADE DE SOMBRAS", cost: 20, requires: ["ac7-r3-1"], description: "Forma Bestial Completa ativa Repelir a Luz como aura móvel grátis.", dxOffset: 150, dyOffset: -400 },
    { id: "kac7-k4", label: "REMENDO BIOLÓGICO", cost: 20, requires: ["ac7-r4-1"], description: "Regenera 3d10 + Vig em combate se reduzido a 0 PV. Custo: 2 Tensão.", dxOffset: 150, dyOffset: -400 },

    { id: "kac6-k1", label: "O INVERNO INEVITÁVEL", cost: 20, requires: ["ac6-r1-1", "ac7-r4-1b"], description: "Endurecimento Cadavérico: Custo +2 Tensão concede Imunidade a Fogo/Calor, -50% Dano Físico recebido e aplica Lento nos ataques.", dxOffset: 150, dyOffset: -400 },
    { id: "kac6-k2", label: "O REI DO PÓ", cost: 20, requires: ["ac6-r3-1", "ac7-r1-2"], description: "Seus zumbis/crias ganham Carne de Aço, Imunidades. Ação Bônus (4 PE) comanda todos a usar Soco do Submundo.", dxOffset: 150, dyOffset: -400 },
    { id: "kac6-k3", label: "A FOME ABAIXO DE ZERO", cost: 20, requires: ["ac6-r2-1", "ac7-r4-2"], description: "Dano de Frio regenera recursos: cura 1 PV e 1 PE a cada 10 pontos de Dano de Frio causados.", dxOffset: 150, dyOffset: -400 },
    { id: "kac6-k4", label: "O JUGGERNAUT DO ABISMO", cost: 20, requires: ["ac6-r1-3", "ac8-r1-1"], description: "No Frenesi (Tensão 5), foca no Boss com Vantagem Absoluta (+3 dados) e imunidade a controle/atordoamento.", dxOffset: 150, dyOffset: -400 },
    { id: "kac6-k5", label: "O INVERNO DA MORTE FINAL", cost: 20, requires: ["ac6-r2-4", "ac9-r1-2"], description: "Nevasca Fúnebre expande para 50m; mortos viram zumbis de gelo gratuitos e permite teleporte invisível entre lápides.", dxOffset: 150, dyOffset: -400 },

    { id: "kac5-k1", label: "O MAESTRO DO MASSACRE", cost: 40, requires: ["ac5-r2-1", "ac5-r2-2", "ac8-r1-1"], description: "Invasão Ocular + Suicídio + Interruptor da Razão: Hospedeiro ganha bônus do Lunático (+Força/Vigor, +4 dados). Ao morrer, aciona Suicídio para explodir em dano.", dxOffset: 150, dyOffset: -400 },
    { id: "kac5-k2", label: "A TEMPESTADE DE VIDRO E GRITOS", cost: 40, requires: ["ac5-r3-1", "ac5-r1-2", "ac6-r2-1"], description: "Grito do Espectro + Salto do Espelho + Criogenia: Reflete o Grito do Espectro em espelhos de gelo, criando onda sônica incontestável em área.", dxOffset: 150, dyOffset: -400 },
    { id: "kac5-k3", label: "O ENTERRO DO POLTERGEIST", cost: 40, requires: ["ac5-r3-2", "ac6-r3-4"], description: "Emaranhado do Espectro + Passo de Sepultura: Ao submergir sob a terra, conjura Emaranhado de 30m para arrastar inimigos ao abismo mineral, soterrando-os.", dxOffset: 150, dyOffset: -400 },
    { id: "kac5-k4", label: "O ASSASSINO DE OUTRO MUNDO", cost: 40, requires: ["ac5-r1-5", "ac5-r2-5", "ac5-r1-2"], description: "Mergulho Espiritual + Salto do Espelho: Estando no Mundo Espiritual, arremessa objetos telecineticamente pelas frestas das dimensões contra alvos na Terra com vantagem.", dxOffset: 150, dyOffset: -400 },
    { id: "kac5-k5", label: "A SINFONIA DA CARNE ESCRAVIZADA", cost: 40, requires: ["ac5-r2-1", "ac5-r3-5", "ac5-r2-2"], description: "Possessão + Comandante Intangível + Suicídio: Possui aliado/líder inimigo e, a cada abate feito por ele, ergue a vítima como Zumbi imediatamente. Finaliza com Suicídio.", dxOffset: 150, dyOffset: -400 },

    { id: "kac4-k1", label: "A DONZELA DE FERRO INVISÍVEL", cost: 40, requires: ["ac4-r1-2", "ac6-r1-1", "ac4-r3-1"], description: "A Traição do Tecido + Endurecimento Cadavérico Zumbi + Atuação de Semideus: Envenena capa/traje inimigo com Carne de Aço e peso de chumbo. Causa Dano Esmagador Agravado Inesquivável, destruindo a caixa torácica e prendendo o alvo. Custo: 8 PE + 4 Tensão.", dxOffset: 150, dyOffset: -400 },
    { id: "kac4-k2", label: "O MÁRTIR DA BONECA DE SANGUE", cost: 40, requires: ["ac4-r2-1", "ac5-r3-1", "ac8-r1-1"], description: "Vodu Mútuo + Grito do Espectro + Abertura Inesperada (Lunático): Sob Vodu, vira o Grito do Espectro de Semideus contra sua própria cabeça sob Tensão Máxima, matando a si e ao alvo (100% dano sem escudos). A passiva do Espectro revive você em seguida. Custo: 15 PE + Tensão Máxima.", dxOffset: 150, dyOffset: -400 },
    { id: "kac4-k3", label: "O FESTIVAL DO POLTERGEIST VINGATIVO", cost: 40, requires: ["ac4-r1-1", "ac4-r3-2"], description: "Despertar da Matéria + Espírito Maligno: Transforma área de 50m em ecossistema hostil de Gelo Negro e objetos assassinos frenéticos, flagelando inimigos com Dano Físico Extremo e Frio a cada rodada. Aliados imunes. Custo: 12 PE + 5 Tensão.", dxOffset: 150, dyOffset: -400 },
    { id: "kac4-k4", label: "A MENTE TRANCADA A SETE CHAVES", cost: 40, requires: ["ac4-r2-2", "ac5-r3-1"], description: "Selo da Coisificação + Grito do Espectro: Invasões mentais inimigas são presas na sua mente vazia acorrentada; você dispara o Grito do Espectro de dentro do labirinto psíquico, causando Dano Psíquico Agravado de Morte Cerebral. Custo: 10 PE.", dxOffset: 150, dyOffset: -400 },
    { id: "kac4-k5", label: "A FORJA DOS ESPECTROS DE AÇO", cost: 40, requires: ["ac4-r1-1", "ac4-r3-2"], description: "Despertar da Matéria + Espírito Maligno: Anima 5 armaduras de metal do cenário como Cavaleiros Fantasmas Imparáveis de nível Semideus, mesclando poltergeist, intangibilidade, aço cadavérico e frio negro. Custo: 15 PE + 5 Tensão.", dxOffset: 150, dyOffset: -400 },

    { id: "kac3-k1", label: "O SACRIFÍCIO DO OLHO DE SHARRON", cost: 40, requires: ["ac3-r1-4", "ac3-r1-2"], description: "Banimento pelo Sacrifício + Prisão Simpática: Sofre mutilação física (-4 dados Percepção). Exila o Boss no Mundo Espiritual por 4 rodadas sem defesas, infligindo 8 Símbolos de Corrupção [C] e 25d12 de Dano Profano/Sanidade.", dxOffset: 150, dyOffset: -400 },
    { id: "kac3-k2", label: "A ROLETA DA INSANIDADE", cost: 40, requires: ["ac_core_3", "ac3-r2-1"], description: "Balança da Tensão + Frenesi: Em Tensão 5, transfere a condição de Frenesi Cego Incontrolável diretamente para o Boss por 1 turno e zera sua Tensão, forçando o Chefe a atacar lacaios.", dxOffset: 150, dyOffset: -400 },
    { id: "kac3-k3", label: "O MÁRTIR DE PAPEL", cost: 40, requires: ["ac3-r1-2", "ac3-r2-2"], description: "Substituto de Sombra + Fonte das Maldições: Reação (4 PE + 2 Tensão). Sombra absorve 100% do Dano/Sucessos de feitiço letal do Boss (Aliados tomam 0 Dano). Explosão aplica Incurável, Imobilizado e 12d12 de Dano Irredutível no Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "kac3-k4", label: "A PANDEMIA DA LINHAGEM", cost: 40, requires: ["ac3-r3-1", "ac3-r1-1"], description: "Simetria Amaldiçoada + Grito Mudo: Ação Completa (15 PE + 3 Tensão). Contagia toda a facção/linhagem de lacaios do Boss no mapa, causando 6d12 Dano Ácido, anulação de curas e quebra de armas.", dxOffset: 150, dyOffset: -400 },
    { id: "kac3-k5", label: "O HOLOCAUSTO DO SILÊNCIO", cost: 40, requires: ["ac_core_3", "ac3-r2-1"], description: "Voto do Abismo + Fermentação: Quebra voluntariamente o silêncio após 4+ turnos. Causa 20d12 Dano Mental/Sônico Irredutível em 50m, estilhaça armaduras e aplica Stun/Catatonia Mítica no Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "kac3-k6", label: "A ANULAÇÃO DO MILAGRE", cost: 40, requires: ["ac3-r2-3", "ac3-r3-4"], description: "Caçador de Passivas: Reação (Todos PE + Tensão Máxima). Ao atingir 0 PV do Boss, impede a transição para Fase 2/Ressurreição Mítica. O Boss renasce com 1 PV e sem Ultimates/Passivas Míticas.", dxOffset: 150, dyOffset: -400 },

    { id: "kac2-k1", label: "O ZOOLÓGICO DO DESESPERO", cost: 50, requires: ["ac2-r1-1", "ac3-r1-1"], description: "Ação Completa Suprema (10 PE + 3 Tensão). Raio 50m. Varre o tabuleiro transfigurando todo o batalhão inimigo (invocações/elementais/tenentes) em sapinhos de 1 PV, sobrando apenas o Boss isolado.", dxOffset: 150, dyOffset: -400 },
    { id: "kac2-k2", label: "O VODU INTRA-HISTÓRICO", cost: 50, requires: ["ac2-r1-3", "ac2-r2-1"], description: "Ação Principal (12 PE + 2 Tensão). Perfura a imunidade/santuário do tempo presente e retalha o efígie no passado, infligindo Dano Letal Temporal Massivo irrevogável ignorando escudos do Boss.", dxOffset: 150, dyOffset: -400 },
    { id: "kac2-k3", label: "A RETALIAÇÃO DA CARNE IMORTAL", cost: 50, requires: ["ac2-r3-1", "ac2-r2-2"], description: "Reação Morte Suprema (Zera PE). Ao ser morto (0 PV), parte decepada emite supernova de Ódio: atordoa o atacante, causa Dano Psíquico Agravado e ressurge imaculado ao fim.", dxOffset: 150, dyOffset: -400 },
    { id: "kac2-k4", label: "O CASTELO DA ABERRAÇÃO", cost: 50, requires: ["ac2-r2-3", "ac4-r2-2"], description: "Ritual Rápido (Todos PE + Tensão fixada em 4). Domínio 100m. Inimigos ganham desvantagens colossais; sua Tensão congela em 4 (livre de Frenesi 5) para usar maldições ilimitadas e brutais.", dxOffset: 150, dyOffset: -400 },
    { id: "kac2-k5", label: "O POLTERGEIST DIVINO", cost: 50, requires: ["ac2-r3-2", "ac3-r3-2"], description: "Ação Completa Extrema (15 PE + 2 Tensão). Morre para hospedar a Arma do Boss: arma não ataca mais e cobra Símbolo Corrupção [C] dobrado por cada ação do Mestre, esgotando sanidade inimiga.", dxOffset: 150, dyOffset: -400 },
    { id: "kac2-k6", label: "A ROLETA DA BESTA", cost: 50, requires: ["ac_core_2", "ac3-r2-1"], description: "Reação Metagame Livre (Tensão 5). Ao invés de seu Frenesi, transfere 100% da perda de controle ao Boss. O Mestre perde a deidade, forçado a destruir lacaios num Estouro de Mutação e Sanidade.", dxOffset: 150, dyOffset: -400 },

    // KEYSTONES SEQUÊNCIA 1
    { id: "kac1-k1", label: "O JULGAMENTO DA LINHA DE CONEXÃO", cost: 60, requires: ["ac1-r2-1", "ac1-r1-2"], description: "Reação Mítica (15 PE + 5 Tensão). Rastreia atalho de controle de clones/marionetes ocultas e atinge o Corpo Original com 30 + 15d12 Dano Entrópico Verdadeiro, Mente em Branco e Morte Imediata se <20% HP.", dxOffset: 150, dyOffset: -400 },
    { id: "kac1-k2", label: "A PRISÃO DO DEUS AFOGADO", cost: 60, requires: ["ac1-r2-3", "ac1-r3-3"], description: "Ação Completa (12 PE + 4 Tensão). Sela o Boss em cubo hermético de lama asfáltica (bloqueia teleporte/fuga): 8d12 Dano de Corrosão Ácida/turno e reduz Armadura (RD) em -3 permanente.", dxOffset: 150, dyOffset: -400 },
    { id: "kac1-k3", label: "A PRISÃO DO ABISMO DEVORADOR", cost: 60, requires: ["ac1-r2-3", "ac1-r1-3"], description: "Ação Completa (20 PE + 5 Tensão). Na Forma Verdadeira, dobra o espaço em Caixa Selada Escura (100m): invalida voos/teleportes, drena movimento, causa 10d10 Dano de Trevas/turno e dá +3 Sucessos Automáticos nos ataques.", dxOffset: 150, dyOffset: -400 },
    { id: "kac1-k4", label: "A ÁRVORE DA SANGUESSUGA CÓSMICA", cost: 60, requires: ["ac1-r1-1", "ac1-r3-4"], description: "Ritual Defensivo (Zera Tensão). Transmuta em Árvore Aberrante enraizada: converte tropa Seq 4- em zumbis/mutantes aliados e retalia ataques corpo a corpo com 10d12 Dano Agravado, curando PV/PE.", dxOffset: 150, dyOffset: -400 },
    { id: "kac1-k5", label: "O REGENTE DA INDULGÊNCIA", cost: 60, requires: ["ac1-r1-3", "ac1-r3-4", "ac1-r3-1"], description: "Passiva Suprema em Frenesi (Tensão 5, consome PE restante). Deforma 200m: inimigos falham Vontade (DT 6) e atacam a si/aliados com Críticos Automáticos; magos/deuses ficam Silenciados e sofrem 12d12 Dano Psíquico.", dxOffset: 150, dyOffset: -400 },
    { id: "kac1-k6", label: "A ANARQUIA DO APOCALIPSE", cost: 60, requires: ["ac1-r1-4", "ac3-r1-2"], description: "Ritual Cataclísmico 1x/campanha (Estouro de Sanidade). Dissolve Divindades Seq 2- em mutações decrépitas (Insta-Kill), derrete domínios/campos do Boss, causa 50 + 20d12 Dano Conceitual no Chefe e injeta 5 Símbolos [C] no monstro.", dxOffset: 150, dyOffset: -400 }
  ]
};
