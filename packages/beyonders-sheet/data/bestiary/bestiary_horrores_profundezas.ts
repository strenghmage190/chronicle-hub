import type { Creature } from './bestiary_terrestrial'

export const AQUATIC_BESTIARY: Creature[] = [
  {
    id: 'armored-monster-fish',
    name: 'Peixe Monstruoso Blindado (Sentinela Ritualística)',
    short: 'Sentinelas astrais invocadas por rituais profanos.',
    threat: 'Médio',
    description: 'Oscilam entre dimensões; liberam bolhas que criam armadilhas espaciais.',
    habitat: 'Ambientes rituais ligados ao mar e nexos dimensionais aquáticos.',
    tactics: 'Flutuam e criam armadilhas temporais; não perseguem agressivamente, complicam o ambiente.',
    attributes: { physical: { strength: 2, dexterity: 1, vigor: 5 }, mental: { intelligence: 1, will: 5 }, spiritual: { spirituality: 4 }, vitality: 40, defense: 7, absorption: 6 },
    abilities: [
      { name: 'Existência Intermitente', type: 'passive', description: '50% de chance de se tornar intangível no início do turno.' },
      { name: 'Bolha-Armadilha', type: 'action', description: 'Libera bolha que explode e aplica penalidades ou dano.' },
      { name: 'Espinhos de Teleporte', type: 'passive', description: 'Qualquer teleporte na área corre risco de dano ao chegar.' }
    ],
    harvest: [
      { id: 'abyss-plate', name: 'Placa de Armadura Abissal', type: 'metal', fromCreature: 'Sentinela Ritualística', forge: { slot: 'base', minigameEffect: 'Intermitência: zona de acerto pisca.', description: 'Usada para forjar armaduras intermitentes.' } }
    ]
  },

  {
    id: 'asmann',
    name: 'Asmann (Cérebro-Mundo)',
    short: 'Cérebro colosal mestre das ilusões e retaliação psíquica.',
    threat: 'Muito Alto',
    description: 'Cérebro vivo que retalia ações hostis telepaticamente; combate é quebra-cabeça mental.',
    habitat: 'Câmaras ermas, templos psíquicos ou locais selados em ouro.',
    tactics: 'Evitar ataques diretos; criar ilusões e retaliação que tornam ataques hostis perigosos.',
    attributes: { physical: { strength: 0, dexterity: 0, vigor: 6 }, mental: { intelligence: 9, reasoning: 7, will: 10 }, spiritual: { spirituality: 7 }, vitality: 100, defense: 0, absorption: 2 },
    abilities: [
      { name: 'Aura Alucinatória', type: 'passive', description: 'Ataca sanidade de quem se aproxima.' },
      { name: 'Retaliação Psíquica', type: 'legendary', description: 'Reflete ou retorce ações hostis contra o agente.' },
      { name: 'Pulso de Loucura', type: 'action', description: 'Libera onda que causa dano de sanidade massivo.' }
    ],
    harvest: [
      { id: 'asmann-brain', name: 'Cérebro Completo de Asmann', type: 'unique', fromCreature: 'Asmann', forge: { slot: 'spiritual', instabilityPct: 95, minigameEffect: 'Paradoxo da Retaliação: cliques invertidos.', description: 'Ingrediente para itens de retaliação e controle mental.' } }
    ]
  },

  {
    id: 'furth-firefish',
    name: 'Peixe-Fogo de Fürth',
    short: 'Forno biológico mutante que queima sangue ao contato.',
    threat: 'Médio',
    description: 'Peixe que metaboliza calor; cardumes são extremamente perigosos.',
    habitat: 'Cavernas aquáticas quentes e subterrâneas onde metabolizam calor.',
    tactics: 'Cardumes atacam freneticamente; indivíduos preferem emboscadas e embates rápidos.',
    attributes: { physical: { strength: 4, dexterity: 5, vigor: 5 }, mental: { intelligence: 1, perception: 4 }, spiritual: { spirituality: 3 }, vitality: 35, defense: 6, absorption: 4 },
    abilities: [
      { name: 'Aura de Calor', type: 'passive', description: 'Água ao redor quente; dano se permanecer adjacente.' },
      { name: 'Sangue Ígneo', type: 'reaction', description: 'Ao sofrer corte/perfuração, sangue espirra causando dano de fogo.' },
      { name: 'Frenesi de Sangue', type: 'passive', description: '+2 dados contra alvos sangrando ou abaixo de 50% PV.' }
    ],
    harvest: [
      { id: 'igneous-fillet', name: 'Filé de Peixe Ígneo', type: 'base', fromCreature: 'Peixe-Fogo de Fürth', forge: { slot: 'base', minigameEffect: 'Calor Extremo: zona roxa fina.', description: 'Usado em armaduras e consumíveis com resistência ao fogo.' } },
      { id: 'incandescent-blood', name: 'Sangue Incandescente', type: 'catalyst', fromCreature: 'Peixe-Fogo de Fürth', forge: { slot: 'catalyst', instabilityPct: 25, description: 'Catalisador volátil para armas flamejantes.' } }
    ]
  },

  {
    id: 'lavos-squid',
    name: 'Lula Lavos',
    short: 'Oráculo líquido cujo sangue revela verdades e vislumbres.',
    threat: 'Nulo/Desafiador',
    description: 'Tinta de bolhas contém imagens do futuro; perigoso para sanidade se exposto sem preparação.',
    habitat: 'Profundezas abissais e locais onde as realidades se tocam; rara e arisca.',
    tactics: 'Evita combate; usa tinta para confundir e fugir; captura é um quebra-cabeça.',
    attributes: { physical: { strength: 1, dexterity: 4, vigor: 2 }, spiritual: { spirituality: 4 }, vitality: 10, defense: 7 },
    abilities: [
      { name: 'Tinta da Vidência', type: 'reaction', description: 'Libera bolhas que expõem imagens que podem fascinar e causar dano à sanidade.' },
      { name: 'Salto Ilusório', type: 'movement', description: 'Teleportação até 20m com rastro ilusório.' }
    ],
    harvest: [
      { id: 'stellar-blood', name: 'Sangue Estelar de Lavos', type: 'catalyst', fromCreature: 'Lula Lavos', forge: { slot: 'catalyst', instabilityPct: 40, minigameEffect: 'Fluxo de Informação: ruídos e runas piscam na tela.', description: 'Ingrediente para poções de clarividência.' } }
    ]
  },

  {
    id: 'siren',
    name: 'Sereia Caçadora',
    short: 'Predadora anfíbia que usa canto para fascinar e atrair vítimas.',
    threat: 'Médio',
    description: 'Vocalização que ataca Vontade; usa canção para atrair e afogar presas.',
    habitat: 'Recifes, praias rochosas e áreas costeiras com correntes perigosas.',
    tactics: 'Atrai alvos com canto, posiciona-os em perigos ambientais (recifes, correntes) e afoga.',
    attributes: { physical: { strength: 4, dexterity: 5, vigor: 4 }, mental: { intelligence: 3, reasoning: 4, will: 5 }, social: { charisma: 8, manipulation: 6 }, spiritual: { spirituality: 4 }, vitality: 45, defense: 7, absorption: 3 },
    abilities: [
      { name: 'Canção da Sereia', type: 'action', description: 'Audível a longo alcance: Vontade+Autocontrole DT3 para resistir; falha = Fascinado.' },
      { name: 'Grito Sônico', type: 'action', attack: 'Manipulação (10 dados)', damage: '1d6 Sanidade; causa Atordoado 1 turno.' },
      { name: 'Golpe de Cauda', type: 'action', attack: '7 dados', damage: '2d6 + Sucessos' }
    ],
    harvest: [
      { id: 'siren-larynx', name: 'Laringe de Sereia', type: 'spiritual', fromCreature: 'Sereia Caçadora', forge: { slot: 'spiritual', instabilityPct: 30, minigameEffect: 'Harmonia Distrativa: melodia que penaliza ritmo se errada.', description: 'Ingrediente para itens sônicos e apitos hipnóticos.' } }
    ]
  },

  {
    id: 'mist-jellyfish',
    name: 'Água-Viva de Névoa',
    short: 'Eco espiritual colossal que controla névoa e clima.',
    threat: 'Alto',
    description: 'Elemento fantasmagórico que cria névoa densa e controla tempestades; encontrar uma viva é quase impossível.',
    habitat: 'Horizontes de névoa, altos níveis de umidade e nexos climáticos.',
    tactics: 'Flutua e controla clima; absorve tempestades e usa tentáculos de vento para afastar invasores.',
    attributes: { physical: { strength: 1, dexterity: 1, vigor: 9 }, spiritual: { spirituality: 7 }, vitality: 120, defense: 5, absorption: 10 },
    abilities: [
      { name: 'Incorpóreo e Elemental', type: 'passive', description: 'Imune a dano físico e veneno; vulnerável a relâmpago e fogo.' },
      { name: 'Aura de Névoa Densa', type: 'aura', description: '200m: visibilidade reduzida e penalidades em percepção.' },
      { name: 'Tentáculos de Vento', type: 'action', description: 'Dano em área e empurrão/derrubada.' }
    ],
    harvest: [
      { id: 'mist-jellyfish-core', name: 'Núcleo de Água-Viva de Névoa', type: 'base', fromCreature: 'Água-Viva de Névoa', forge: { slot: 'base', minigameEffect: 'Clima Instável: névoa esconde tela temporariamente.', description: 'Ingrediente para poções e itens de clima.' } }
    ]
  },

  {
    id: 'murloc',
    name: 'Murloc',
    short: 'Anfíbio tribal que ataca em cardumes.',
    threat: 'Baixo (grupo perigoso)',
    description: 'Tribal e violento, resistente a armas de fogo pequenas; ataca em grupos com fúria do cardume.',
    habitat: 'Recifes costeiros, pântanos e vilas ribeirinhas.',
    tactics: 'Ataca em massa; ganha bônus por número; tenta arrastar alvos para a água.',
    attributes: { physical: { strength: 4, dexterity: 3, vigor: 4 }, mental: { intelligence: 1, perception: 3 }, vitality: 30, defense: 5, absorption: 5 },
    abilities: [
      { name: 'Couraça Natural', type: 'passive', description: 'Resiste a armas de fogo pequenas; só críticos a perfuram.' },
      { name: 'Fúria do Cardume', type: 'passive', description: '+1 dado por Murloc adjacente.' },
      { name: 'Anfíbio', type: 'passive', description: 'Sem penalidade na água; em terra fica mais lento.' }
    ],
    harvest: [
      { id: 'murloc-bladder', name: 'Bexiga de Murloc', type: 'catalyst', fromCreature: 'Murloc', forge: { slot: 'catalyst', minigameEffect: 'Flutuabilidade Instável: componentes flutuam na mesa.', description: 'Usado em poções e equipamentos marítimos.' } }
    ]
  },

  {
    id: 'flag-fish-mutant',
    name: 'Peixe-Bandeira Mutante',
    short: 'Humano transformado em guia ritual que prevê eventos cósmicos.',
    threat: 'Médio',
    description: 'Profeta-apontador: pode sinalizar rituais e interferir em adivinhações; passivo mas narrativamente perigoso.',
    habitat: 'Coordenadas rituais na superfície do mar; aparece próximo a alinhamentos estelares.',
    tactics: 'Passivo; ao ser perturbado pode emitir gritos psíquicos ou entrar em ataque desesperado.',
    attributes: { physical: { strength: 5, dexterity: 4, vigor: 6 }, mental: { intelligence: 2, perception: 7, will: 5 }, spiritual: { spirituality: 5 }, vitality: 60, defense: 6, absorption: 4 },
    abilities: [
      { name: 'Observador Silencioso', type: 'passive', description: 'Quase passivo; só reage a agressões contínuas.' },
      { name: 'Aura de Interferência Divina', type: 'aura', description: '50m: adivinhações exigem 4 sucessos extras.' },
      { name: 'Grito da Estrela Caída', type: 'reaction', description: 'Ao ferido gravemente, transmite visão cósmica que causa dano de sanidade.' }
    ],
    harvest: [
      { id: 'stellar-orb', name: 'Orbe Estelar', type: 'spiritual', fromCreature: 'Peixe-Bandeira Mutante', forge: { slot: 'spiritual', instabilityPct: 33, minigameEffect: 'Interferência Cósmica: estática e piscadas.', description: 'Ingrediente para navegação estelar e rituais.' } }
    ]
  },

  {
    id: 'naga-warrior',
    name: 'Naga Guerreiro de Elite',
    short: 'Guerreiro de seis braços, mestre de tática aquática.',
    threat: 'Alto',
    description: 'Sociedade marcial submersa; ataques coordenados e seis braços para múltiplas ações.',
    habitat: 'Cidades submersas, ruínas marinhas e fortalezas aquáticas.',
    tactics: 'Danças de armas com múltiplas ações; prefere combates aquáticos para aproveitar mobilidade e agarramentos.',
    attributes: { physical: { strength: 5, dexterity: 7, vigor: 6 }, mental: { intelligence: 4, reasoning: 5, will: 5 }, spiritual: { spirituality: 4 }, vitality: 80, defense: 10, absorption: 5 },
    abilities: [
      { name: 'Tempestade de Lâminas', type: 'action', description: 'Ataca até três vezes; penalidade cumulativa nas subsequentes.' },
      { name: 'Aparar e Contra-Atacar', type: 'reaction', description: 'Pode aparar um ataque corpo a corpo e fazer ataque de oportunidade.' },
      { name: 'Constrição da Serpente', type: 'action', description: 'Agarrar com a cauda; dano por turno até escapar.' }
    ],
    harvest: [
      { id: 'naga-hair', name: 'Cacho de Cabelo de Naga', type: 'base', fromCreature: 'Naga Guerreiro de Elite', forge: { slot: 'base', minigameEffect: 'Laços Serpentinos: tentáculos agarram martelo durante fusão.', description: 'Usado para itens de aprisionamento e cordas mágicas.' } }
    ]
  },

  {
    id: 'obninsk',
    name: 'Obninsk (Kraken Domesticado)',
    short: 'Monstro marinho colossal usado como guardião por ordens poderosas.',
    threat: 'Extremo',
    description: 'Criatura colossal que ataca navios; recursos massivos e perigosos de processar.',
    habitat: 'Profundezas oceânicas e rotas marítimas profundas; guardado por ordens que o domesticaram.',
    tactics: 'Ataca navios e estruturas; prioriza destruir embarcações inteiras; usa varredura de tentáculos e esmagamento.',
    attributes: { physical: { strength: 12, dexterity: 2, vigor: 10 }, mental: { intelligence: 1, reasoning: 2 }, spiritual: { spirituality: 4 }, vitality: 400, defense: 3, absorption: 15 },
    abilities: [
      { name: 'Criatura Colossal', type: 'passive', description: 'Dano humano com frequência reduzido; ataques massivos necessários.' },
      { name: 'Varredura de Tentáculos', type: 'action', description: 'Área ampla que causa dano e lança alvos ao mar.' },
      { name: 'Engolir', type: 'legendary', description: 'Tenta engolir alvos do tamanho de pequenos barcos; dentro do estômago aplica dano de ácido.' }
    ],
    harvest: [
      { id: 'abysmal-hide', name: 'Couro Abissal', type: 'base', fromCreature: 'Obninsk', forge: { slot: 'base', instabilityPct: 85, minigameEffect: 'Sobrecarga Massiva: indicadores explodem; tarefa é contê-los.', description: 'Ingrediente de alto nível para artefatos selados e armaduras titânicas.' } },
      { id: 'pulsing-heart', name: 'Coração Pulsante do Abismo', type: 'unique', fromCreature: 'Obninsk', forge: { slot: 'spiritual', instabilityPct: 95, description: 'Usado em rituais de escala para criar artefatos selados.' } }
    ]
  },

  {
    id: 'sea-serpent-adult',
    name: 'Serpente Marinha Adulta',
    short: 'Flecha viva das profundezas; veneno necrosante e velocidade aquática.',
    threat: 'Alto',
    description: 'Predador de 20-30m; venenosa e rápida; foca em leme de navios e caçadores pacientes.',
    habitat: 'Mares abertos e áreas profundas; seguem embarcações por longos períodos.',
    tactics: 'Predação paciente, ataques rápidos e retirada; foca em lemes e alvos isolados; usa veneno para dano prolongado.',
    attributes: { physical: { strength: 7, dexterity: 7, vigor: 6 }, mental: { intelligence: 2, perception: 5 }, spiritual: { spirituality: 3 }, vitality: 120, defense: 9, absorption: 6 },
    abilities: [
      { name: 'Bote Relâmpago', type: 'action', attack: '12 dados (Destreza + Briga)', damage: '2d10 + Sucessos + Veneno', effect: 'Após ataque, pode submergir livremente.' },
      { name: 'Veneno Necrosante', type: 'passive', description: 'Alvo falha Vigor DT3: sofre Necrose Lenta, dificuldades para curar.' },
      { name: 'Quebrar o Leme', type: 'special', description: 'Ataque focalizado que causa dobro do dano à estrutura do leme.' }
    ],
    harvest: [
      { id: 'necrotic-venom-gland', name: 'Glândula de Veneno Necrosante', type: 'catalyst', fromCreature: 'Serpente Marinha Adulta', forge: { slot: 'catalyst', instabilityPct: 20, minigameEffect: 'Contaminação Tóxica: fase de polimento poluída.', description: 'Adiciona [Toque Necrosante] e contaminação em polimento.' } },
      { id: 'sea-hide', name: 'Couro de Serpente Marinha', type: 'base', fromCreature: 'Serpente Marinha Adulta', forge: { slot: 'base', description: 'Aumenta flexibilidade; amplia zona de acerto no minigame.' } }
    ]
  }
]

export default AQUATIC_BESTIARY
