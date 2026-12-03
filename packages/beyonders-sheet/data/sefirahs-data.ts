import type { SefirahMasteryLevel } from '../types';

export interface SefirahLevelEffect {
  title: string;
  description: string;
}

export interface SefirahData {
  id: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  restrictedByWhitelist: boolean;
  effectsByLevel: Record<SefirahMasteryLevel, SefirahLevelEffect[]>;
}

export const SEFIRAHS: SefirahData[] = [
  {
    id: 'chaos_sea',
    name: 'O Mar do Caos',
    shortDescription: 'Sefirah da Equidade e do Paradoxo (grupo God Almighty).',
    longDescription:
      'Um oceano primordial de criação e dissolução. Concede unificação de recursos, manipulação de paradoxos e soberania sobre conflitos entre Caminhos opostos.',
    restrictedByWhitelist: true,
    effectsByLevel: {
      1: [
        {
          title: 'O Solvente Universal',
          description: 'Converte recursos específicos em PE extra (1 recurso especifico = 2 PE).',
        },
        {
          title: 'Sussurros dos Outros',
          description: 'Uma vez por sessão, permite conjurar habilidade de Caminho ainda bloqueado com custo dobrado.',
        },
      ],
      2: [
        {
          title: 'A Balanca Niveladora',
          description: 'Dissolve um efeito benefico magico de um alvo sem teste.',
        },
        {
          title: 'Sintese Instavel',
          description: 'Ao fundir opostos, pode gerar perda de Sanidade conforme regra da mesa.',
        },
      ],
      3: [
        {
          title: 'Disturbio Astral',
          description: 'Pulso caotico que prejudica conjuracao inimiga na area por curto periodo.',
        },
      ],
      4: [
        {
          title: 'A Palavra da Certeza',
          description: 'Uma vez por arco, escreve o destino de um alvo com custo elevado.',
        },
        {
          title: 'Atencao Cosmica',
          description: 'Poderes Beyonder passam a adicionar corrupcao automatica.',
        },
      ],
      5: [
        {
          title: 'Soberania sobre o Paradoxo',
          description: 'Remove penalidades de conflito entre Caminhos opostos.',
        },
        {
          title: 'A Balanca Final',
          description: 'Uma vez por campanha, reduz temporariamente uma divindade para nivel ferivel.',
        },
      ],
    },
  },
  {
    id: 'river_of_eternal_darkness',
    name: 'Rio da Escuridao Eterna',
    shortDescription: 'Estrutura pronta para expansao futura.',
    longDescription: 'Sefirah reservada para futuras campanhas e design mecanico.',
    restrictedByWhitelist: true,
    effectsByLevel: {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    },
  },
  {
    id: 'city_of_calamity',
    name: 'Cidade da Calamidade',
    shortDescription: 'Estrutura pronta para expansao futura.',
    longDescription: 'Sefirah reservada para futuras campanhas e design mecanico.',
    restrictedByWhitelist: true,
    effectsByLevel: {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    },
  },
];

export const getSefirahById = (id?: string | null): SefirahData | null => {
  if (!id) return null;
  return SEFIRAHS.find((sefirah) => sefirah.id === id) || null;
};


export function availableSefirahs(enabled: boolean, ids: readonly string[] = []): SefirahData[] {
  if (!enabled) return [];
  if (!ids.length) return SEFIRAHS;
  const allowed = new Set(ids.map(id => id.trim().toLowerCase()));
  return SEFIRAHS.filter(sefirah => allowed.has(sefirah.id));
}
