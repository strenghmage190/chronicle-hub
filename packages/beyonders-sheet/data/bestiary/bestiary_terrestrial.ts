export type ForgeModifier = {
  slot?: 'base' | 'catalyst' | 'spiritual'
  instabilityPct?: number
  description?: string
  minigameEffect?: string
}

export type ResourceSpec = {
  id: string
  name: string
  type: 'base' | 'catalyst' | 'spiritual' | 'organic' | 'metal' | 'unique'
  forge: ForgeModifier
  notes?: string
  fromCreature?: string
}

export type AttributesBlock = {
  physical?: { strength?: number; dexterity?: number; vigor?: number }
  mental?: { intelligence?: number; perception?: number; reasoning?: number; will?: number }
  social?: { charisma?: number; manipulation?: number; composure?: number }
  spiritual?: { spirituality?: number }
  vitality?: number
  defense?: number
  absorption?: number
  // legacy Portuguese aliases
  forca?: number
  destreza?: number
  vigor?: number
  inteligencia?: number
  percepcao?: number
  raciocinio?: number
  carisma?: number
  manipulacao?: number
  autocontrole?: number
  espiritualidade?: number
}

export type Ability = {
  id?: string
  name: string
  type?: 'passive' | 'reaction' | 'action' | 'movement' | 'aura' | 'legendary' | 'special'
  description?: string
  attack?: string
  damage?: string
  range?: string
  effect?: string
}

export type Creature = {
  id: string
  name: string
  short: string
  threat?: string
  attributes?: AttributesBlock
  abilities?: Ability[]
  habitat?: string
  tactics?: string
  harvest?: ResourceSpec[]
  harvestTest?: string
  description?: string
}

export const TERRESTRIAL_BESTIARY: Creature[] = [
  {
    id: 'black-hunting-spider',
    name: 'Aranha de Caça Negra',
    short: 'Aranha grande com olhos compostos e teias estratégicas.',
    threat: 'Médio',
    description:
      'Do tamanho de um pônei pequeno, coberta por pelos que absorvem luz; olhos compostos que giram independentemente e tecem armadilhas estratégicas em ruínas e cavernas.',
    habitat: 'Ruínas antigas e cavernas profundas, em áreas sem luz natural.',
    tactics: 'Isola alvos com teias, ataca o mais fraco ou isolado; usa paredes para fuga.',
    attributes: {
      physical: { strength: 4, dexterity: 5, vigor: 3 },
      mental: { intelligence: 2, perception: 5, reasoning: 3 },
      vitality: 25,
      defense: 6,
      absorption: 2,
      forca: 4,
      destreza: 5,
      vigor: 3,
      percepcao: 5,
    },
    abilities: [
      { name: 'Olhos Compostos', type: 'passive', description: 'Vê em 360 graus; não pode ser flanqueada ou surpreendida.' },
      { name: 'Teia Estratégica', type: 'reaction', description: 'Ao tentar escapar/investir, dispara teia; Força DT4 ou imobilizado 1 turno.' },
      { name: 'Mordida Paralisante', type: 'action', attack: '8 dados (Destreza + Briga)', damage: '1d8 + Veneno', effect: 'Se causar dano, Vigor DT3 ou ficar Lento.' }
    ],
    harvest: [
      {
        id: 'compound-eye',
        name: 'Olho Composto',
        type: 'catalyst',
        fromCreature: 'Aranha de Caça Negra',
        forge: {
          slot: 'catalyst',
          instabilityPct: 5,
          minigameEffect: 'Multifoco: cursor duplica ou aumenta, facilita cliques rápidos.',
          description: 'Adiciona [Visão Noturna] ou [Alerta] no item final.'
        }
      }
    ]
  },

  {
    id: 'rainbow-salamander',
    name: 'Salamandra Arco-Íris',
    short: 'Lagarto que refrata a luz tornando-se efetivamente invisível.',
    threat: 'Baixo/Médio',
    description:
      'Lagarto de três metros cuja pele refrata a luz, tornando-a invisível; emite uma aura que engana e atrai presas.',
    habitat: 'Ilhas isoladas e zonas de distorção espiritual.',
    tactics: 'Ataca com língua de alcance e usa invisibilidade para recuar; usa aura para evitar confrontos.',
    attributes: {
      physical: { strength: 3, dexterity: 4, vigor: 4 },
      mental: { intelligence: 1, perception: 3, will: 4 },
      vitality: 30,
      defense: 7,
      forca: 3,
      destreza: 4,
      vigor: 4,
    },
    abilities: [
      { name: 'Camuflagem Óptica', type: 'passive', description: 'É invisível a olho nu. Atacar impõe -3 dados salvo Visão Espiritual.' },
      { name: 'Língua Chicote', type: 'action', attack: '7 dados (Destreza + Briga)', damage: '1d6 + Agarrar', range: '5m', effect: 'Puxa o alvo para perto.' },
      { name: 'Aura de Placidez', type: 'action', description: 'Uma vez por combate; 10m: Vontade DT3 ou perde Ação Principal.' }
    ],
    harvest: [
      {
        id: 'pituitary-illusion',
        name: 'Glândula Pituitária da Ilusão',
        type: 'spiritual',
        fromCreature: 'Salamandra Arco-Íris',
        forge: {
          slot: 'spiritual',
          instabilityPct: 12,
          minigameEffect: 'Distorção: a tela do minigame ondula e muda de cor.',
          description: 'Permite criar itens com efeitos [Psíquicos] que miram Vontade.'
        }
      },
      {
        id: 'prismatic-hide',
        name: 'Couro Prismático',
        type: 'base',
        fromCreature: 'Salamandra Arco-Íris',
        forge: { slot: 'base', description: 'Base para armaduras furtivas; padrão no minigame.' }
      }
    ]
  },

  {
    id: 'blue-shadow-falcon',
    name: 'Falcão da Sombra Azul',
    short: 'Elemento de vento rápido e etéreo.',
    threat: 'Alto',
    description: 'Criação elemental do vento; gritos anunciam tempestades; corpo parcialmente etéreo e muito ágil.',
    habitat: 'Correntes de ar, picos de ilhas e litoral tempestuoso.',
    tactics: 'Ataca em mergulhos sônicos; fica fora do alcance corpo-a-corpo usando voo.',
    attributes: { physical: { strength: 2, dexterity: 6, vigor: 2 }, mental: { perception: 5 }, vitality: 15, defense: 9 },
    abilities: [
      { name: 'Mergulho Sônico', type: 'action', attack: '9 dados', damage: '2d10 (Corte de Vento)', effect: 'Crítico causa Surdez temporária.' },
      { name: 'Corpo de Vento', type: 'reaction', description: 'Negar dano de ataque à distância dissolvendo-se em vento.' },
      { name: 'Vendaval', type: 'action', description: 'Cone de vento: Força DT4 ou arremessado 5m e Derrubado.' }
    ],
    harvest: [
      {
        id: 'wind-feather',
        name: 'Pena Cristalina de Vento',
        type: 'catalyst',
        fromCreature: 'Falcão da Sombra Azul',
        forge: {
          slot: 'catalyst',
          instabilityPct: 3,
          minigameEffect: 'Aceleração: reduz tempo por etapa, estabilidade aumenta.',
          description: 'Em armas permite usar Destreza ou aumentar alcance; em armaduras melhora mobilidade.'
        }
      }
    ]
  },

  {
    id: 'werewolf',
    name: 'Lobisomem',
    short: 'Predador humanoide com regeneração e fúria bestial.',
    threat: 'Médio',
    description:
      'Meio humano, meio besta; regeneração rápida, uivo aterrador que ataca a sanidade e garras ferozes.',
    habitat: 'Áreas florestais e regiões isoladas; caçam à noite ou sob luzes lunares especiais.',
    tactics: 'Foco direto no alvo mais próximo; brutal e implacável; explora regeneração para sustain.',
    attributes: { physical: { strength: 5, dexterity: 4, vigor: 5 }, mental: { perception: 4 }, vitality: 40, defense: 6, absorption: 6 },
    abilities: [
      { name: 'Regeneração Lupina', type: 'passive', description: 'Recupera 3 PV no início do turno; não funciona após dano por prata ou fogo.' },
      { name: 'Uivo Aterrador', type: 'action', description: 'Até 20m: Vontade+Autocontrole DT4 ou Amedrontado.' },
      { name: 'Garras Ferozes', type: 'action', attack: '8 dados (Força + Briga)', damage: '1d8 + Sucessos Líquidos', effect: 'Aumenta dificuldade de curas médicas.' }
    ],
    harvest: [
      { id: 'fury-tendon', name: 'Tendão de Fúria Bestial', type: 'base', fromCreature: 'Lobisomem', forge: { slot: 'base', instabilityPct: 10, minigameEffect: 'Impulsivo: timing acelera subitamente.', description: 'Em armas: adiciona [Fúria] — dano cresce com acertos consecutivos.' } },
      { id: 'moon-blood', name: 'Sangue Lunar', type: 'catalyst', fromCreature: 'Lobisomem', forge: { slot: 'catalyst', instabilityPct: 18, minigameEffect: 'Reativo: temperatura oscila violentamente.', description: 'Adiciona tag [selvagem], +1 de dano com penalidade social.' } }
    ]
  },

  {
    id: 'demonic-wolf-fog',
    name: 'Lobo Demoníaco de Névoa',
    short: 'Predador que manipula névoa e cria duplicatas ilusórias.',
    threat: 'Muito Alto',
    description: 'Criatura lendária que cria névoa densa, se teleporta dentro dela e confunde perseguidores.',
    habitat: 'Regiões pantanosas, ruínas e áreas de neblina permanente.',
    tactics: 'Controlador: cria névoa, duplica-se e ataca alvos isolados; evita confronto direto.',
    attributes: { physical: { strength: 4, dexterity: 7, vigor: 5 }, mental: { intelligence: 4, perception: 6, will: 7 }, spiritual: { spirituality: 5 }, vitality: 100, defense: 10, absorption: 4 },
    abilities: [
      { name: 'Anti-Adivinhação e Ocultação', type: 'passive', description: 'Aumenta DT de adivinhação em +4; não deixa rastros.' },
      { name: 'Névoa do Engano', type: 'action', description: 'Raio 50m: visão reduzida, duplicatas e navegação falha.' },
      { name: 'Salto Entre a Névoa', type: 'movement', description: 'Teleportação dentro da névoa.' },
      { name: 'Mordida Ilusória', type: 'action', attack: '11 dados (Destreza + Briga)', damage: '1d12 + Sucessos Líquidos', effect: 'Vontade DT2 ou sentidos enganados 1 turno.' }
    ],
    harvest: [
      { id: 'mist-heart', name: 'Coração de Névoa Cristalizado', type: 'spiritual', fromCreature: 'Lobo Demoníaco de Névoa', forge: { slot: 'spiritual', instabilityPct: 25, minigameEffect: 'Labirinto Mental: runas desaparecem e reaparecem.', description: 'Adiciona [Anti-Adivinhação] em artefatos.' } },
      { id: 'shadow-hide', name: 'Pele de Sombra Dissipadora', type: 'base', fromCreature: 'Lobo Demoníaco de Névoa', forge: { slot: 'base', description: 'Permite itens leves e invisibilidade situacional.' } }
    ]
  },

  {
    id: 'dark-demonic-wolf',
    name: 'Lobo Demoníaco Sombrio',
    short: 'Entidade sádica capaz de reescrever eventos.',
    threat: 'Fim de Jogo',
    description: 'Força existencial que manipula causalidade; ataques conceituais e desejos corrompidos.',
    habitat: 'Regiões corrompidas, locais de poder e fissuras conceituais.',
    tactics: 'Manipula regras, usa ações lendárias e desejos corrompidos; evita confronto direto onde possível.',
    attributes: { physical: { strength: 7, dexterity: 9, vigor: 8 }, mental: { intelligence: 8, perception: 9, reasoning: 10 }, spiritual: { spirituality: 9 }, vitality: 200, defense: 15, absorption: 10 },
    abilities: [
      { name: 'A Piada do Universo', type: 'passive', description: 'Força a rolagem dupla/repita de testes bem sucedidos.' },
      { name: 'Existência Ilusória', type: 'reaction', description: 'Uma vez por cena, revela projeção e reaparece em outro lugar com vida cheia.' },
      { name: 'Conceder Desejo Corrompido', type: 'legendary', description: 'Oferece desejos que se realizam de forma perversa.' }
    ],
    harvest: [
      { id: 'heart-miracles', name: 'Coração de Milagres', type: 'spiritual', fromCreature: 'Lobo Demoníaco Sombrio', forge: { slot: 'spiritual', instabilityPct: 50, minigameEffect: 'Paradoxo: todas as fases quebram a lógica.', description: 'Ingrediente conceitual para artefatos de desejo corrompido.' } },
      { id: 'history-blood', name: 'Sangue da História', type: 'catalyst', fromCreature: 'Lobo Demoníaco Sombrio', forge: { slot: 'catalyst', description: 'Usado em rituais que afetam memórias e realidade.' } }
    ]
  },

  {
    id: 'gray-demonic-wolf',
    name: 'Lobo Demoníaco Cinzento',
    short: 'Matilha marcial, táticas e garras de metal.',
    threat: 'Médio-Alto',
    description: 'Predador tático com garras que ignoram armadura; comportamento de matilha avançado.',
    habitat: 'Territórios de caça abertos e planícies onde matilhas operam.',
    tactics: 'Táticas de matilha, avanço coordenado e foco em alvos com armadura pesada.',
    attributes: { physical: { strength: 6, dexterity: 5, vigor: 6 }, mental: { intelligence: 2, perception: 4 }, spiritual: { spirituality: 3 }, vitality: 70, defense: 7, absorption: 6 },
    abilities: [
      { name: 'Garras de Aço', type: 'passive', description: 'Ignoram 2 pontos de armadura.' },
      { name: 'Avanço da Matilha', type: 'movement', description: 'Move o dobro de velocidade; não pode atacar no mesmo turno.' },
      { name: 'Tática do Ceifador', type: 'action', description: 'Pode fazer dois ataques de garra na mesma ação.' }
    ],
    harvest: [
      { id: 'front-claw', name: 'Garra Frontal do Ceifador', type: 'base', fromCreature: 'Lobo Demoníaco Cinzento', forge: { slot: 'base', instabilityPct: 8, minigameEffect: 'Dureza extrema: zona de acerto menor.', description: 'Concede [Perfurante] em armas.' } },
      { id: 'war-blood', name: 'Sangue de Guerra', type: 'catalyst', fromCreature: 'Lobo Demoníaco Cinzento', forge: { slot: 'catalyst', minigameEffect: 'Frenesi: minigame mais agressivo.', description: 'Adiciona tag [Feroz] em itens.' } }
    ]
  },

  {
    id: 'lesser-devil',
    name: 'Diabo Menor',
    short: 'Manipulador social que oferta atalhos perigosos.',
    threat: 'Médio',
    description: 'Entidade parasitária que oferece favores em troca de pactos, especializada em controle social.',
    habitat: 'Cidades decadentes, círculos de poder e locais de corrupção social.',
    tactics: 'Evita combate direto, manipula socialmente e usa contratos/pactos para controlar alvos.',
    attributes: { physical: { strength: 3, dexterity: 4, vigor: 4 }, mental: { intelligence: 5, perception: 5, will: 4 }, spiritual: { spirituality: 4 }, vitality: 40, defense: 6, absorption: 3 },
    abilities: [
      { name: 'Aura de Desconfiança', type: 'passive', description: 'Penalidade -1 dado em testes sociais de enganação.' },
      { name: 'Contrato Infernal', type: 'action', description: 'Oferece favores via pacto; Manipulação do Diabo vs Vontade+Autocontrole.' },
      { name: 'Sussurro do Abismo', type: 'action', attack: 'Manipulação (13 dados)', damage: '1d8 + Sucessos Líquidos à Sanidade' }
    ],
    harvest: [
      { id: 'whispering-heart', name: 'Coração Sussurrante', type: 'spiritual', fromCreature: 'Diabo Menor', forge: { slot: 'spiritual', instabilityPct: 22, minigameEffect: 'Tentação Auditiva: sussurros que distraem.', description: 'Adiciona propriedade [Psicoativo].' } },
      { id: 'demonic-ichor', name: 'Icor Demoníaco', type: 'catalyst', fromCreature: 'Diabo Menor', forge: { slot: 'catalyst', minigameEffect: 'Corrosivo: reduz tempo das fases.', description: 'Adiciona tag [Corruptor] em itens.' } }
    ]
  },

  {
    id: 'shadow-shifter',
    name: 'Diabo Metamorfo',
    short: 'Parasita sombra que veste corpos; excelente em engano.',
    threat: 'Baixo/Médio',
    description: 'Parasitário; controla hospedeiros para infiltração; revela forma sombria ao ser encurralado.',
    habitat: 'Cidades, túmulos e locais onde o hospedeiro pode ser encontrado.',
    tactics: 'Se infiltra como aliado, ataca surpresa e tenta escapar; usa abandono do receptáculo como último recurso.',
    attributes: { physical: { strength: 3, dexterity: 4, vigor: 3 }, mental: { intelligence: 3, reasoning: 4, will: 3 }, social: { charisma: 4, manipulation: 5, composure: 4 }, spiritual: { spirituality: 3 }, vitality: 30, defense: 6, absorption: 2 },
    abilities: [
      { name: 'Máscara Perfeita', type: 'passive', description: 'Imita hospedeiro; detectar exige Percepção+Empatia DT3 (3 sucessos).' },
      { name: 'Ataque Sombrio', type: 'action', description: 'Ataque com arma leve que causa dano extra e ignora armadura se o alvo não estiver ciente.' },
      { name: 'Abandonar o Receptáculo', type: 'reaction', description: 'Ao cair a 0 PV ou sofrer >15 dano, liberta-se e vira forma de sombra imune a dano físico.' }
    ],
    harvest: [
      { id: 'coagulated-shadow', name: 'Essência de Sombra Coagulada', type: 'spiritual', fromCreature: 'Diabo Metamorfo', forge: { slot: 'spiritual', instabilityPct: 30, minigameEffect: 'Oscilação Espectral: interface pisca.', description: 'Catalisador para itens sombrios; confere [Sombria].' } }
    ]
  },

  {
    id: 'wraith-devil',
    name: 'Diabo Espectral',
    short: 'Predador incorpóreo que rouba identidades e almas.',
    threat: 'Médio-Alto',
    description: 'Incórporeo; domina corpos e consome identidades; perigoso para investigações.',
    habitat: 'Locais onde a véu entre o físico e o espiritual é fino; cemitérios e ruínas antigas.',
    tactics: 'Usa consumo de identidade e alternância de fase para sobreviver; prefere substituir corpos e fugir.',
    attributes: { physical: { strength: 0, dexterity: 7, vigor: 3 }, mental: { intelligence: 4, reasoning: 4, will: 6 }, spiritual: { spirituality: 5 }, vitality: 40, defense: 6 },
    abilities: [
      { name: 'Consumir Identidade', type: 'passive', description: 'Ao derrotar um humano num teste prolongado de vontade, substitui a vítima.' },
      { name: 'Drenar Espírito', type: 'action', attack: 'Espiritualidade+Manipulação', damage: '2d6 Corrupção (ignora armadura)' },
      { name: 'Alternância de Fase', type: 'reaction', description: 'Ao ser alvo de ataque físico, reduz dano pela metade tornando-se parcialmente espectral.' }
    ],
    harvest: [
      { id: 'spectral-core', name: 'Núcleo Espectral Instável', type: 'spiritual', fromCreature: 'Diabo Espectral', forge: { slot: 'spiritual', instabilityPct: 35, minigameEffect: 'Imaterialidade: componentes atravessam a mesa.', description: 'Usado em armas e itens que interagem com o mundo espiritual.' } }
    ]
  },

  {
    id: 'giant-guardian',
    name: 'Gigante Guardião',
    short: 'Paladino do crepúsculo com olho único que julga ações.',
    threat: 'Alto',
    description: 'Gigante de 4m que julga honra; poderoso em ataque concussivo e terremotos.',
    habitat: 'Montanhas isoladas e ruínas guardadas; vigia locais sagrados.',
    tactics: 'Foco em combate honrado; usa postura e ataques de área para controlar inimigos.',
    attributes: { physical: { strength: 10, dexterity: 2, vigor: 8 }, mental: { intelligence: 4, reasoning: 4, will: 7 }, spiritual: { spirituality: 5 }, vitality: 160, defense: 5, absorption: 14 },
    abilities: [
      { name: 'Honra Acima de Tudo', type: 'passive', description: 'Imune a ataques pelas costas; detecta enganos mais facilmente.' },
      { name: 'Golpe do Crepúsculo', type: 'action', damage: '4d12 + Sucessos', effect: 'Terremoto em cone que pode derrubar alvos.' },
      { name: 'Postura Inabalável', type: 'action', description: 'Aumenta Absorção e impede empurrões enquanto enraizado.' }
    ]
  },

  {
    id: 'gray-beast',
    name: 'Besta Cinzenta',
    short: 'Criatura extradimensional cuja carne ancora a mente na realidade.',
    threat: 'Desconhecido',
    description: 'Vem de Darbilla; carne quando assada ancorará a mente contra pesadelos; evita combate direto.',
    habitat: 'Locais onde véu entre sonho e realidade é fino; aparece perto de nexos oníricos.',
    tactics: 'Evita combate; usa Passo Onírico para escapar e confundir perseguidores.',
    attributes: { physical: { strength: 2, dexterity: 5, vigor: 5 }, mental: { intelligence: 1, reasoning: 8, will: 7 }, spiritual: { spirituality: 6 }, vitality: 40, defense: 10, absorption: 4 },
    abilities: [
      { name: 'Passo Onírico', type: 'movement', description: 'Teleportação por sonhos até 30m.' },
      { name: 'Olhar Indiferente', type: 'passive', description: 'Imune a Medo/Sedução e manipulações emocionais.' },
      { name: 'Defesa do Sono', type: 'reaction', description: 'Reflete ataques de sonhadores/visionários.' }
    ]
  },

  {
    id: 'human-skinned-shadow',
    name: 'Sombra de Pele Humana',
    short: 'Sombra senciente que veste peles roubadas.',
    threat: 'Médio',
    description: 'Bidimensional e predadora; rouba sombras e causa degradação sanidade.',
    habitat: 'Locais extremamente escuros, ruínas subterrâneas e frestas nas sombras.',
    tactics: 'Guerrilha: ataca e recua através de sombras; foca em indivíduos isolados.',
    attributes: { physical: { strength: 4, dexterity: 7, vigor: 4 }, mental: { intelligence: 1, perception: 6 }, spiritual: { spirituality: 4 }, vitality: 45, defense: 9, absorption: 2 },
    abilities: [
      { name: 'Mestre das Sombras', type: 'passive', description: 'Invisível em escuridão/penumbra; exige iluminação ou Visão Espiritual para atacar.' },
      { name: 'Roubo de Sombra', type: 'action', description: 'Arranca a sombra do alvo, causando Degradação de Sanidade.' },
      { name: 'Salto Entre Sombras', type: 'movement', description: 'Teleportação entre sombras até 20m.' }
    ]
  }
  ,
  {
    id: 'sanguine-viscount',
    name: 'Visconde Sanguine (Sanguine)',
    short: 'Nobre vampírico, sedutor e predador social (Sequência 5).',
    threat: 'Alto',
    description:
      'Aristocracia da Noite: vampiros verdadeiros, filhos da Ancestral Lilith. Mestres da manipulação social e predadores imortais que operam em salões e cortes. Vulnerável à luz solar e poderes sagrados; sofre penalidades físicas se ficar mais de 3 dias sem sangue.',
    habitat: 'Cidades, mansões antigas, salões e locais com poder sobrenatural concentrado.',
    tactics: 'Usa charme e Olhar Hipnótico para neutralizar a maior ameaça, elimina alvos fracos com Garras Escarlates e recua para Forma de Névoa se em desvantagem.',
    attributes: {
      physical: { strength: 5, dexterity: 6, vigor: 5 },
      mental: { intelligence: 4, perception: 4, reasoning: 4, will: 5 },
      social: { charisma: 8, manipulation: 7, composure: 6 },
      spiritual: { spirituality: 4 },
      vitality: 60,
      defense: 9,
      absorption: 5,
      forca: 5,
      destreza: 6,
      vigor: 5,
      inteligencia: 4,
      percepcao: 4,
      raciocinio: 4,
      carisma: 8,
      manipulacao: 7,
      autocontrole: 6,
      espiritualidade: 4
    },
    abilities: [
      { name: 'Filho da Noite', type: 'passive', description: 'Durante a noite, adiciona +1 a todos os Atributos Físicos.' },
      {
        name: 'Olhar Hipnótico',
        type: 'action',
        description: 'Trava o olhar com um alvo. Teste: Manipulação (13 dados) vs. Vontade do alvo; requer 3 Sucessos para resistir. Se falhar, alvo fica Encantado por 1 minuto (segue comandos simples).'
      },
      { name: 'Forma de Névoa', type: 'action', description: 'Dissolve-se em névoa por até 1 minuto; imune a ataques físicos não mágicos; não pode atacar nessa forma.' },
      {
        name: 'Garras Escarlates',
        type: 'action',
        attack: '11 dados (Destreza + Briga)',
        damage: '1d8 + Sucessos Líquidos (Corte/Letal)',
        effect: 'Causa Sangramento: alvo sofre 1d4 no início de seus turnos até curado.'
      }
    ],
    harvest: [
      {
        id: 'coagulated-black-heart',
        name: 'Coração Negro Coagulado',
        type: 'organic',
        fromCreature: 'Visconde Sanguine',
        forge: {
          slot: 'base',
          instabilityPct: 18,
          minigameEffect: 'Ritmo Sedutor: fases rítmicas não seguem cadência constante, mas sim uma valsa lenta e enganadora.',
          description: 'Adiciona a propriedade [Sanguessuga]: armas recuperam 10% do dano causado como PV.'
        }
      },
      {
        id: 'noble-blood-essence',
        name: 'Essência de Sangue Nobre',
        type: 'catalyst',
        fromCreature: 'Visconde Sanguine',
        forge: {
          slot: 'catalyst',
          instabilityPct: 10,
          minigameEffect: 'Acalma a forja: todos os minigames ficam 15% mais lentos.',
          description: 'Concede a um item a habilidade de conjurar Comando (Olhar Hipnótico) 1x/dia.'
        }
      }
    ],
    harvestTest: 'Inteligência + Medicina (4 Sucessos)'
  },

  {
    id: 'six-winged-gargoyle',
    name: 'Gárgula de Seis Asas',
    short: 'Estátua de guerra viva; pedra com seis asas membranosas.',
    threat: 'Alto',
    description:
      'Estátua viva, guarda amaldiçoados; corpo de pedra com padrões entalhados e seis asas membranosas brancas que permitem voo rápido e silencioso. Olhar lento que reduz a agilidade mental dos que o encaram.',
    habitat: 'Guardas de ruínas e locais amaldiçoados; entradas para planos perigosos.',
    tactics: 'Usa Olhar Lento para neutralizar inimigos ágeis, depois Investida Alada para arremessar e derrubar alvos.',
    attributes: { physical: { strength: 9, dexterity: 5, vigor: 8 }, mental: { intelligence: 2, perception: 6, will: 6 }, spiritual: { spirituality: 5 }, vitality: 100, defense: 6, absorption: 12, forca: 9, destreza: 5, vigor: 8, percepcao: 6, autocontrole: 6 },
    abilities: [
      { name: 'Corpo de Pedra', type: 'passive', description: 'Imune a Dano Perfurante de fontes não-mágicas; RD 10 contra dano físico não-mágico. Vulnerável a armas/efeitos de contusão poderosos.' },
      {
        name: 'Olhar Lento',
        type: 'aura',
        description: 'Qualquer criatura que termine seu turno na linha de visão direta deve fazer teste de Vontade (3 Sucessos para resistir). Falha: sofrer -2 em Destreza e Raciocínio (impactando Defesa e Iniciativa) até quebrar contato visual por um turno completo. Efeito cumulativo.'
      },
      {
        name: 'Investida Alada',
        type: 'action',
        attack: '14 dados (Força + Armas de Haste)',
        damage: '3d12 + Sucessos Líquidos (Concussivo)',
        effect: 'Acerta e arremessa 10m atrás e causa Derrubado.'
      }
    ],
    harvest: [
      {
        id: 'gargoyle-core-crystal',
        name: 'Cristal do Núcleo da Gárgula',
        type: 'spiritual',
        fromCreature: 'Gárgula de Seis Asas',
        forge: { slot: 'spiritual', instabilityPct: 20, minigameEffect: 'Olhar Lento: se errar um clique, a interface inteira congela por 0.5s, quebrando o ritmo.', description: 'Ingrediente para Poção de Marionetista; concede a habilidade [Olhar Lento] (3 PE para aplicar penalidades).' }
      },
      {
        id: 'membrane-wing-fragment',
        name: 'Fragmento de Asa Membranosa',
        type: 'catalyst',
        fromCreature: 'Gárgula de Seis Asas',
        forge: { slot: 'catalyst', instabilityPct: 6, minigameEffect: 'Leveza do material anula a penalidade de peso do Material Base, facilitando o manuseio.', description: 'Permite criar itens que concedem voo limitado (Manto Alado ou Botas de Planagem).' }
      }
    ],
    harvestTest: 'Força + Ofícios (Engenharia/Maçonaria) (4 Sucessos)'
  },

  {
    id: 'stone-golem',
    name: 'Golem de Pedra',
    short: 'Muralha viva; construto resistente com núcleo pulsante.',
    threat: 'Médio',
    description:
      'Construto animado por uma alma elemental ou propósito singular; muito denso e resistente, semelhante a uma parede em forma humanoide. Só pode ser destruído via dano massivo ou atingindo seu núcleo.',
    habitat: 'Túmulos, ruínas, locais com artefatos poderosos; guardiões de locais antigos.',
    tactics: 'Simples e brutal: aproxima-se e usa golpes concussivos para destruir ou derrubar oponentes; usa Terremoto Localizado quando cercado.',
    attributes: { physical: { strength: 9, dexterity: 1, vigor: 9 }, mental: { intelligence: 1, perception: 1, reasoning: 1, will: 8 }, spiritual: { spirituality: 3 }, vitality: 100, defense: 2, absorption: 18, forca: 9, destreza: 1, vigor: 9 },
    abilities: [
      { name: 'Muralha Viva', type: 'passive', description: 'Imune a Dano Agravado, veneno, doenças, paralisia e efeitos mentais; PV só podem ser reduzidos a 0 por dano massivo ou destruindo o núcleo.' },
      { name: 'Núcleo Exposto', type: 'special', description: 'Ponto fraco no abdômen. Um ataque corpo-a-corpo que consiga 3 Sucessos ou mais contra o núcleo ignora totalmente Absorção.' },
      { name: 'Soco Esmagador', type: 'action', attack: '10 dados (Força + Briga)', damage: '3d10 + Sucessos Líquidos (Concussivo)', effect: 'Impacto pode danificar armadura do alvo; Vigor DT3 ou perde 1 ponto de Absorção permanente até reparo.' },
      { name: 'Terremoto Localizado', type: 'action', description: 'Bate no chão criando área de 5m: todos devem fazer teste de Destreza (2 Sucessos) ou ficarão Derrubados por 1 turno; terreno se torna difícil.' }
    ],
    harvest: [
      { id: 'stone-golem-core', name: 'Núcleo de Golem de Pedra', type: 'unique', fromCreature: 'Golem de Pedra', forge: { slot: 'spiritual', instabilityPct: 30, minigameEffect: 'Inércia: fases lentas e pesadas. Tempo de timing maior, mas penalidade por erro maior.', description: 'Ingrediente de Guardião. Armaduras: [Muralha] (Postura Inabalável 1x/dia). Armas: [Destruidor de Armaduras] (-1 Absorção no crítico).' } }
    ],
    harvestTest: 'Inteligência + Ofícios (Engenharia/Alquimia) (4 Sucessos)'
  },

  {
    id: 'ancestral-dragon',
    name: 'Dragão Ancestral',
    short: 'Anomalia viva que distorce a realidade local.',
    threat: 'Lendário',
    description: 'Dragão cuja presença altera tempo, gravidade e cor; ataques conceituais massivos e aura de distorção.',
    habitat: 'Covis em locais anômalos onde a realidade é instável; cavernas de poder.',
    tactics: 'Usa aura de realidade para controlar campo; prefere ataques massivos e rituais; combate é episódico.',
    attributes: { physical: { strength: 9, dexterity: 3, vigor: 9 }, mental: { intelligence: 7, reasoning: 6, will: 10 }, spiritual: { spirituality: 8 }, vitality: 250, defense: 9, absorption: 15 },
    abilities: [
      { name: 'Autoridade Conceitual', type: 'passive', description: 'Imune a certos poderes; aumenta DT para quebrar regras em +4.' },
      { name: 'Sopro da Aniquilação', type: 'action', damage: '6d10 (Agravado, Conceitual)', effect: 'Desintegra armas não-beyonder; Vontade DT5 para evitar perda de habilidade.' },
      { name: 'Campo de Realidade Distorcida', type: 'aura', description: 'Aura 100m: escolhe efeitos ambientais por turno (gravidade, tempo, refração).' }
    ],
    harvest: [
      { id: 'singularity-heart', name: 'Coração de Singularidade Dracônica', type: 'unique', fromCreature: 'Dragão Ancestral', forge: { slot: 'spiritual', instabilityPct: 80, minigameEffect: 'Criação de Nível Divino; processo de forja é uma campanha.', description: 'Ingrediente de rituais e artefatos de alto impacto.' } }
    ]
  },

  {
    id: 'ice-dragon',
    name: 'Dragão de Gelo',
    short: 'Criatura que suga calor e cria entropia gelada ao redor.',
    threat: 'Épico',
    description: 'Cria zonas de frio extremo, sopro desintegrador e efeitos de petrificação; resiste a cura comum.',
    habitat: 'Regiões árticas, cavernas de gelo e latitudes altas.',
    tactics: 'Usa sopro à distância e petrificação; pode se desfazer em nevasca para segurança.',
    attributes: { physical: { strength: 7, dexterity: 6, vigor: 8 }, mental: { intelligence: 6, reasoning: 7, will: 8 }, spiritual: { spirituality: 7 }, vitality: 200, defense: 11, absorption: 10 },
    abilities: [
      { name: 'Aura do Zero Absoluto', type: 'aura', description: '100m: frio passivo que causa dano por turno.' },
      { name: 'Sopro de Entropia Glacial', type: 'action', damage: '5d8 Frio (Agravado)', effect: 'Petrificação parcial se falhar Vigor DT4.' },
      { name: 'Forma de Nevasca', type: 'legendary', description: 'Desfaz-se em nevasca quando crítico; reintegra no próximo turno com vida parcial.' }
    ],
    harvest: [
      { id: 'winter-gland', name: 'Glândula do Inverno Eterno', type: 'catalyst', fromCreature: 'Dragão de Gelo', forge: { slot: 'catalyst', instabilityPct: 60, minigameEffect: 'Calor/Frio extremo: zona muito fina.', description: 'Usada para poções de resistência ao frio e itens entrópicos.' } }
    ]
  },

  {
    id: 'mind-dragon',
    name: 'Dragão Mental',
    short: 'Arquitetor do mundo onírico; domina mentes e pesadelos.',
    threat: 'Épico',
    description: 'Manipula a mente coletiva; ataques que afetam sanidade; pode criar sonhos onde dita as regras.',
    habitat: 'Covis próximos a nexos psíquicos e ruínas de conhecimento; locais com forte atividade onírica.',
    tactics: 'Ataca mentalmente antes de usar físicos; prefere moldar campo mental dos inimigos e usar invasão onírica.',
    attributes: { physical: { strength: 8, dexterity: 4, vigor: 7 }, mental: { intelligence: 7, reasoning: 6, will: 9 }, social: { charisma: 7, manipulation: 8 }, spiritual: { spirituality: 7 }, vitality: 150, defense: 9, absorption: 10 },
    abilities: [
      { name: 'Mente Soberana', type: 'passive', description: 'Imune a poderes mentais de Semideuses/inferiores.' },
      { name: 'Sopro do Pesadelo', type: 'action', description: 'Cone 30m: disputa de Vontade vs Manipulação; falha causa alucinações e degradação de sanidade.' },
      { name: 'Invasão do Mundo Mental', type: 'legendary', description: 'Arrasta consciências para um sonho controlado; exige grande esforço coletivo para escapar.' }
    ],
    harvest: [
      { id: 'mind-heart', name: 'Coração do Dragão da Mente', type: 'unique', fromCreature: 'Dragão Mental', forge: { slot: 'spiritual', instabilityPct: 75, minigameEffect: 'Guerra da Vontade: barra de vontade central.', description: 'Ingrediente para itens psíquicos e armaduras que refletem poderes mentais.' } }
    ]
  }
]

export default TERRESTRIAL_BESTIARY
