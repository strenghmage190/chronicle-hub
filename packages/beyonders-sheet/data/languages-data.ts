import { LanguageDefinition } from '../types';

export const LANGUAGES_DATA: LanguageDefinition[] = [
  {
    id: 'feysac-antigo',
    name: 'Feysac Antigo',
    category: 'common',
    description: 'Lingua ancestral do Imperio Feysac, com tons pesados e guturais.',
    mysticalUse: 'Rituais de terra, sacrificio e invocacao ancestral ficam mais estaveis.',
    effects: [
      { type: 'resistance_bonus', value: 1, target: 'medo', note: '+1 dado para resistir medo ou praga.' },
      { type: 'resistance_bonus', value: 1, target: 'praga', note: '+1 dado para resistir medo ou praga.' },
    ],
  },
  {
    id: 'hermes-antigo',
    name: 'Hermes Antigo',
    category: 'common',
    description: 'Lingua ritualistica da Segunda Epoca, direta e poderosa.',
    mysticalUse: 'Ritual com componente vocal em Hermes Antigo ganha maior precisao arcana.',
    effects: [
      { type: 'ritual_difficulty_reduction', value: 1, note: 'Reducao de 1 na dificuldade de rituais/feiticos vocais.' },
    ],
  },
  {
    id: 'hermes-moderno',
    name: 'Hermes',
    category: 'common',
    description: 'Versao simplificada do Hermes Antigo.',
    mysticalUse: 'Facilita encantamentos basicos e preparos alquimicos.',
    effects: [
      { type: 'skill_bonus', value: 1, target: 'oficios', note: '+1 dado em testes de Oficios para criar pocoes.' },
    ],
  },
  {
    id: 'loen',
    name: 'Loen',
    category: 'common',
    description: 'Lingua comum de Loen, pratica e flexivel.',
    mysticalUse: 'Favorece adaptar intencoes verbais em interacoes sociais.',
    effects: [
      { type: 'skill_bonus', value: 1, target: 'labia', note: '+1 dado para dobrar intencao verbal com Labia.' },
      { type: 'skill_bonus', value: 1, target: 'manipulacao', note: '+1 dado para dobrar intencao verbal com Manipulacao.' },
    ],
  },
  {
    id: 'intis',
    name: 'Intis',
    category: 'common',
    description: 'Lingua formal e militarista da Republica Intis.',
    mysticalUse: 'Fortalece rituais de disciplina, guerra e autoridade.',
    effects: [
      { type: 'ritual_activation_bonus', value: 1, note: '+1 dado no teste de ativacao de rituais de autoridade.' },
    ],
  },
  {
    id: 'feysac',
    name: 'Feysac',
    category: 'common',
    description: 'Lingua comum do Imperio Feysac.',
    mysticalUse: 'Base de cantos xamanicos simples.',
    effects: [],
  },
  {
    id: 'highlander',
    name: 'Highlander',
    category: 'common',
    description: 'Lingua tribal do Continente Sul, ligada a natureza.',
    mysticalUse: 'Usada em cura natural, xamanismo e invocacao de espiritos naturais.',
    effects: [
      { type: 'material_discount', value: 1, target: 'naturais', note: 'Reduz custo de materiais naturais em 1.' },
    ],
  },
  {
    id: 'dutanes',
    name: 'Dutanes',
    category: 'common',
    description: 'Lingua dos antigos imperios do submundo.',
    mysticalUse: 'Rituais de morte, sacrificio de almas e invocacao ctonica.',
    effects: [
      { type: 'resistance_bonus', value: -1, target: 'vigor-degeneracao', note: '-1 dado em Vigor para resistir degeneracao ritualistica.' },
    ],
  },
  {
    id: 'elfico',
    name: 'Elfico',
    category: 'beyonder',
    description: 'Lingua ancestral melodica, ligada a vida e as estrelas.',
    mysticalUse: 'Amplifica curas, buffs e harmonizacao ritual.',
    effects: [
      { type: 'positive_effect_multiplier', value: 50, note: 'Efeitos positivos de cura/buff aumentados em 50%.' },
      { type: 'resistance_bonus', value: 2, target: 'veneno', note: '+2 dados contra veneno.' },
      { type: 'resistance_bonus', value: 2, target: 'corrupcao', note: '+2 dados contra corrupcao.' },
    ],
  },
  {
    id: 'dragones',
    name: 'Dragones',
    category: 'beyonder',
    description: 'Lingua primordial trovejante, ligada a furia elemental.',
    mysticalUse: 'Fortalece dano elemental e controle de clima.',
    effects: [
      { type: 'damage_bonus', value: 2, target: 'elemental', note: '+2 dados de dano elemental.' },
      { type: 'armor_penetration', value: 1, note: 'Ignora 1 ponto de armadura.' },
      { type: 'skill_bonus', value: 1, target: 'intimidacao', note: '+1 dado em Intimidacao.' },
      { type: 'resistance_bonus', value: 2, target: 'fogo', note: '+2 dados contra fogo.' },
      { type: 'resistance_bonus', value: 2, target: 'raio', note: '+2 dados contra raio.' },
    ],
  },
  {
    id: 'jotun',
    name: 'Jotun',
    category: 'beyonder',
    description: 'Lingua ancestral dos gigantes, com peso de gravidade.',
    mysticalUse: 'Facilita manipulacao estrutural, massa e terreno.',
    effects: [
      { type: 'ritual_difficulty_reduction', value: 2, target: 'terra-corpo', note: 'Reducao de 2 na dificuldade com catalisador de terra/corpo.' },
      { type: 'resistance_bonus', value: 2, target: 'gravidade', note: '+2 dados contra deslocamento/gravidade.' },
    ],
  },
  {
    id: 'linguagem-dos-mortos',
    name: 'Linguagem dos Mortos',
    category: 'beyonder',
    description: 'Lingua necromantica fria e entropica.',
    mysticalUse: 'Eleva necromancia, maldicoes e interacao com espiritos.',
    effects: [
      { type: 'positive_effect_multiplier', value: 50, target: 'mortos-vivos-espiritos', note: '+50% de eficacia contra mortos-vivos e espiritos.' },
    ],
  },
  {
    id: 'linguagem-do-diabo',
    name: 'Linguagem do Diabo',
    category: 'beyonder',
    description: 'Lingua sedutora e sombria, ligada a pecados e barganhas.',
    mysticalUse: 'Reforca maldicoes e manipulacao de desejos.',
    effects: [
      { type: 'resistance_bonus', value: 2, target: 'ordem-purificacao', note: '+2 dados contra ordem e purificacao.' },
    ],
  },
];

export const LANGUAGES_BY_ID = LANGUAGES_DATA.reduce<Record<string, LanguageDefinition>>((acc, lang) => {
  acc[lang.id] = lang;
  return acc;
}, {});
