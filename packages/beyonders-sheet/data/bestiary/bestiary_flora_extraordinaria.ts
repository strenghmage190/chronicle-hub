import type { Creature } from './bestiary_terrestrial'

export const FLORA_BESTIARY: Creature[] = [
  {
    id: 'black-faced-grass',
    name: 'Grama de Rosto Negro',
    short: 'Grama escura como cabelo que nasce na Terra Abandonada.',
    threat: 'Nulo',
    description: 'Cresce na Terra Abandonada; manifestação da vontade de uma divindade morta; fornece pão e pó isolante.',
    habitat: 'Frestas de muralhas e pedras da Terra Abandonada dos Deuses.',
    tactics: 'Recurso passivo; sem comportamento hostil.',
    attributes: { physical: { vigor: 1 }, mental: { intelligence: 0 }, vitality: 5, defense: 2 },
    abilities: [
      { name: 'Sustento Essencial', type: 'passive', description: 'Pó pode sustentar uma pessoa por um dia.' },
      { name: 'Propriedades de Selamento', type: 'passive', description: 'Caules impermeabilizam recipientes e isolam umidade.' },
      { name: 'Eco Espiritual', type: 'passive', description: 'Consumo prolongado marca o corpo e confere resiliência à corrupção.' }
    ],
    harvest: [
      {
        id: 'black-faced-grass-powder',
        name: 'Pó de Grama de Rosto Negro',
        type: 'base',
        fromCreature: 'Grama de Rosto Negro',
        forge: {
          slot: 'base',
          minigameEffect: 'Aura de Resiliência: concede um erro grátis sem penalidade na forja.',
          description: 'Em consumíveis: ração para 3 dias (causa melancolia). Em armaduras/contêineres: [Hermeticamente Selado] (imunidade a água/ácido).'
        }
      }
    ]
  },

  {
    id: 'donningsman-tree',
    name: 'Árvore Donningsman',
    short: 'Árvore tropical conhecida por sua seiva impermeabilizante e de crescimento capilar.',
    threat: 'Nulo',
    description: 'Árvore do Continente Sul cuja seiva impermeabiliza e estimula crescimento capilar.',
    habitat: 'Florestas tropicais do Continente Sul.',
    tactics: 'Recurso passivo.',
    attributes: { physical: { vigor: 5 }, vitality: 30, defense: 2 },
    abilities: [
      { name: 'Seiva Impermeabilizante', type: 'passive', description: 'Impermeabiliza superfícies por vários dias.' },
      { name: 'Extrato de Crescimento', type: 'special', description: 'Seiva processada estimula crescimento capilar e combate calvície.' }
    ],
    harvest: [
      {
        id: 'donningsman-sap',
        name: 'Seiva Bruta de Donningsman',
        type: 'base',
        fromCreature: 'Árvore Donningsman',
        forge: {
          slot: 'base',
          minigameEffect: 'Viscosidade: cursor do mouse move 10% mais devagar no minigame.',
          description: 'Em armaduras: [impermeável] (+2 Estabilidade, imune a umidade). Consumíveis: Pasta de regeneração de materiais.'
        }
      }
    ]
  },

  {
    id: 'doom-blood-vine',
    name: 'Videira Sanguinária da Perdição',
    short: 'Videira predatória de cemitérios que se alimenta de cadáveres.',
    threat: 'Baixo',
    description: 'Negra e espinhosa, cresce sobre carne em decomposição e ataca intrusos com chicotes.',
    habitat: 'Campos de batalha antigos, túmulos e cemitérios da Terra Abandonada.',
    tactics: 'Defesa territorial; ataca com chicotes e tenta agarrar oponentes ao alcance.',
    attributes: { physical: { strength: 4, dexterity: 1, vigor: 4 }, vitality: 40, defense: 3, absorption: 2 },
    abilities: [
      { name: 'Chicote de Vinha', type: 'action', attack: '7 dados (Força + Briga)', damage: '1d6 + Sucessos', effect: 'Pode tentar agarrar o alvo.' },
      { name: 'Dependente do Cadáver', type: 'passive', description: 'Se o cadáver for destruído/queimado, a videira morre rapidamente.' }
    ],
    harvest: [
      {
        id: 'doom-fruit',
        name: 'Fruto da Perdição',
        type: 'catalyst',
        fromCreature: 'Videira Sanguinária da Perdição',
        forge: {
          slot: 'catalyst',
          description: 'Usado para neutralizar amargor de poções e dar acabamento estético polido.'
        }
      },
      {
        id: 'doom-blood-fiber',
        name: 'Fibra de Videira Sanguínea',
        type: 'base',
        fromCreature: 'Videira Sanguinária da Perdição',
        forge: {
          slot: 'base',
          minigameEffect: 'Aperto Vigoroso: aumenta força necessária para Acerto Perfeito.',
          description: 'Adiciona [Serrilhado] (+2 DT de cura em alvos agarrados/atingidos).'
        }
      }
    ]
  },

  {
    id: 'illusory-chime-tree',
    name: 'Árvore do Carrilhão Ilusório',
    short: 'Árvore sônica hipnótica cujos carrilhões induzem ao suicídio.',
    threat: 'Médio',
    description: 'Árvore primitiva que produz música hipnótica por carrilhões naturais e atrai presas para a morte.',
    habitat: 'Ilhas primitivas e isoladas.',
    tactics: 'Atrai alvos por hipnose e usa carrilhões; vulnerável ao silêncio.',
    attributes: { physical: { vigor: 7 }, mental: { will: 6 }, spiritual: { spirituality: 5 }, vitality: 80, defense: 2, absorption: 7 },
    abilities: [
      { name: 'Canção Hipnótica', type: 'aura', description: 'Aura sônica de 100m: Vontade DT2 ou hipnotizado (comete suicídio).' },
      { name: 'Vulnerabilidade ao Silêncio', type: 'passive', description: 'Silêncio mágico ou destruir os carrilhões suprime a hipnose.' }
    ],
    harvest: [
      {
        id: 'illusory-chime-fruit',
        name: 'Fruto do Carrilhão Ilusório',
        type: 'base',
        fromCreature: 'Árvore do Carrilhão Ilusório',
        forge: {
          slot: 'base',
          minigameEffect: 'Melodia Desorientadora: erros ao seguir o ritmo causam penalidades.',
          description: 'Ingrediente de Hipnotizador. Itens musicais ganham [Canção Hipnótica] (5 PE); armas ganham propriedade [sônica] (atordoa no crítico).'
        }
      }
    ]
  }
]

export default FLORA_BESTIARY
