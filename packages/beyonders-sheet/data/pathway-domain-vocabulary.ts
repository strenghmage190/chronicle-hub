import PATHWAYS_DATA from './pathways';

export type DomainUnlockSequence = 9 | 7 | 5;

export interface PathwayDomainParticle {
  name: string;
  translation: string;
  type: string;
  pathway: string;
  sequence: DomainUnlockSequence;
}

const DOMAIN_SEQUENCE_ORDER: DomainUnlockSequence[] = [9, 7, 5];

// ─── Estrutura de múltiplas partículas por sequência ─────────────────────────

type ParticleEntry = { name: string; translation: string; type: string };
type MultiDomainVocabulary = Partial<Record<DomainUnlockSequence, ParticleEntry[]>>;

/**
 * Vocabulário explícito de domínio: 5 partículas por sequência.
 * Chave = nome exato do Caminho (uppercase).
 */
const PATHWAY_DOMAIN_VOCABULARY: Record<string, MultiDomainVocabulary> = {

  // 1 ─ CAMINHO DO TOLO
  'CAMINHO DO TOLO': {
    9: [
      { name: 'Il',    translation: 'Revelar',    type: 'Função' },
      { name: 'Azi',   translation: 'Informação', type: 'Objeto' },
      { name: 'Ocul',  translation: 'Visão',      type: 'Característica' },
      { name: 'Imu',   translation: 'Mente',      type: 'Objeto' },
      { name: 'Pneuma',translation: 'Espírito',   type: 'Objeto' },
    ],
    7: [
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
      { name: 'Im',   translation: 'Atacar',     type: 'Função' },
      { name: 'Tum',  translation: 'Movimento',  type: 'Função' },
      { name: 'Ig',   translation: 'Fogo',       type: 'Objeto' },
      { name: 'Quan', translation: 'Água',       type: 'Objeto' },
    ],
    5: [
      { name: 'Et',    translation: 'Controlar', type: 'Função' },
      { name: 'Ar',    translation: 'Aprisionar',type: 'Função' },
      { name: 'Ivi',   translation: 'Pessoa',    type: 'Objeto' },
      { name: 'Phys',  translation: 'Corpo',     type: 'Objeto' },
      { name: 'Eva',   translation: 'Cadáver',   type: 'Objeto' },
    ],
  },

  // 2 ─ CAMINHO DA PORTA
  'CAMINHO DA PORTA': {
    9: [
      { name: 'Al',    translation: 'Alterar',     type: 'Função' },
      { name: 'Exa',   translation: 'Inanimado',   type: 'Objeto' },
      { name: 'Locus', translation: 'Lugar',       type: 'Objeto' },
      { name: 'Omu',   translation: 'Construção',  type: 'Objeto' },
      { name: 'Tum',   translation: 'Movimento',   type: 'Função' },
    ],
    7: [
      { name: 'Il',   translation: 'Revelar',   type: 'Função' },
      { name: 'Azi',  translation: 'Informação',type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',     type: 'Característica' },
      { name: 'Lum',  translation: 'Luz',       type: 'Objeto' },
      { name: 'Ala',  translation: 'Abstrato',  type: 'Característica' },
    ],
    5: [
      { name: 'It',    translation: 'Transportar', type: 'Função' },
      { name: 'Ev',    translation: 'Invocar',     type: 'Função' },
      { name: 'Eli',   translation: 'Elemento',    type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',      type: 'Objeto' },
      { name: 'Ast',   translation: 'Velocidade',  type: 'Característica' },
    ],
  },

  // 3 ─ CAMINHO DO ERRO
  'CAMINHO DO ERRO': {
    9: [
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
      { name: 'Ast',  translation: 'Velocidade', type: 'Característica' },
      { name: 'Ivi',  translation: 'Pessoa',     type: 'Objeto' },
      { name: 'Exa',  translation: 'Inanimado',  type: 'Objeto' },
      { name: 'Ten',  translation: 'Escuridão',  type: 'Objeto' },
    ],
    7: [
      { name: 'Il',   translation: 'Revelar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Hin',  translation: 'Idioma',     type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',      type: 'Característica' },
    ],
    5: [
      { name: 'Un',    translation: 'Juntar/Conectar', type: 'Função' },
      { name: 'Cysg',  translation: 'Sono',            type: 'Objeto' },
      { name: 'Pneuma',translation: 'Espírito',        type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',          type: 'Objeto' },
      { name: 'Ala',   translation: 'Abstrato',        type: 'Característica' },
    ],
  },

  // 4 ─ CAMINHO DO VISIONÁRIO
  'CAMINHO DO VISIONÁRIO': {
    9: [
      { name: 'Il',    translation: 'Revelar', type: 'Função' },
      { name: 'Imu',   translation: 'Mente',  type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção', type: 'Objeto' },
      { name: 'Iro',   translation: 'Aura',   type: 'Objeto' },
      { name: 'Ocul',  translation: 'Visão',  type: 'Característica' },
    ],
    7: [
      { name: 'An',     translation: 'Restaurar',        type: 'Função' },
      { name: 'In',     translation: 'Enfraquecer',      type: 'Função' },
      { name: 'Mok',    translation: 'Loucura',          type: 'Objeto' },
      { name: 'Morbus', translation: 'Doença/Aflição',   type: 'Objeto' },
      { name: 'Ani',    translation: 'Alma',             type: 'Objeto' },
    ],
    5: [
      { name: 'Et',    translation: 'Controlar',  type: 'Função' },
      { name: 'Cysg',  translation: 'Sono',       type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',     type: 'Objeto' },
      { name: 'Al',    translation: 'Alterar',    type: 'Função' },
      { name: 'Azi',   translation: 'Informação', type: 'Objeto' },
    ],
  },

  // 5 ─ CAMINHO DA MÃE
  'CAMINHO DA MÃE': {
    9: [
      { name: 'An',   translation: 'Restaurar',  type: 'Função' },
      { name: 'Ora',  translation: 'Vegetação',  type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Mun',  translation: 'Terra',      type: 'Objeto' },
      { name: 'Gus',  translation: 'Paladar',    type: 'Objeto' },
    ],
    7: [
      { name: 'Al',     translation: 'Alterar',          type: 'Função' },
      { name: 'Ibo',    translation: 'Substância/Comida', type: 'Objeto' },
      { name: 'Morbus', translation: 'Doença',            type: 'Objeto' },
      { name: 'Lum',    translation: 'Luz',               type: 'Objeto' },
      { name: 'Vib',    translation: 'Força',             type: 'Objeto' },
    ],
    5: [
      { name: 'Ev',    translation: 'Invocar/Criar',  type: 'Função' },
      { name: 'Ali',   translation: 'Besta',          type: 'Objeto' },
      { name: 'Et',    translation: 'Controlar',      type: 'Função' },
      { name: 'Locus', translation: 'Lugar',          type: 'Objeto' },
      { name: 'Dum',   translation: 'Ácido/Veneno',   type: 'Objeto' },
    ],
  },

  // 6 ─ CAMINHO DA LUA
  'CAMINHO DA LUA': {
    9: [
      { name: 'An',   translation: 'Restaurar',  type: 'Função' },
      { name: 'Ibo',  translation: 'Substância', type: 'Objeto' },
      { name: 'Ali',  translation: 'Besta',      type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Ora',  translation: 'Vegetação',  type: 'Objeto' },
    ],
    7: [
      { name: 'Im',   translation: 'Atacar',    type: 'Função' },
      { name: 'Hem',  translation: 'Sangue',    type: 'Objeto' },
      { name: 'Ten',  translation: 'Escuridão', type: 'Objeto' },
      { name: 'Ast',  translation: 'Velocidade',type: 'Característica' },
      { name: 'Ocul', translation: 'Visão',     type: 'Característica' },
    ],
    5: [
      { name: 'Ev',    translation: 'Invocar',          type: 'Função' },
      { name: 'Pneuma',translation: 'Espírito',         type: 'Objeto' },
      { name: 'Dum',   translation: 'Ácido/Corrosão',   type: 'Objeto' },
      { name: 'In',    translation: 'Enfraquecer',      type: 'Função' },
      { name: 'Ani',   translation: 'Alma',             type: 'Objeto' },
    ],
  },

  // 7 ─ CAMINHO DO PADRE VERMELHO
  'CAMINHO DO PADRE VERMELHO': {
    9: [
      { name: 'Es',    translation: 'Marcar', type: 'Função' },
      { name: 'Impe',  translation: 'Armas',  type: 'Objeto' },
      { name: 'Kar',   translation: 'Cheiro', type: 'Objeto' },
      { name: 'Locus', translation: 'Lugar',  type: 'Objeto' },
      { name: 'Ali',   translation: 'Besta',  type: 'Objeto' },
    ],
    7: [
      { name: 'Im',   translation: 'Atacar',   type: 'Função' },
      { name: 'Ev',   translation: 'Invocar',  type: 'Função' },
      { name: 'Ig',   translation: 'Fogo',     type: 'Objeto' },
      { name: 'Eli',  translation: 'Elemento', type: 'Objeto' },
      { name: 'Exa',  translation: 'Inanimado',type: 'Objeto' },
    ],
    5: [
      { name: 'As',   translation: 'Destruir',   type: 'Função' },
      { name: 'In',   translation: 'Enfraquecer',type: 'Função' },
      { name: 'Ivi',  translation: 'Pessoa',     type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Vib',  translation: 'Força',      type: 'Objeto' },
    ],
  },

  // 8 ─ CAMINHO DO DEMÔNIO
  'CAMINHO DO DEMÔNIO': {
    9: [
      { name: 'Im',   translation: 'Atacar',    type: 'Função' },
      { name: 'Ten',  translation: 'Escuridão', type: 'Objeto' },
      { name: 'Ast',  translation: 'Velocidade',type: 'Característica' },
      { name: 'Phys', translation: 'Corpo',     type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',     type: 'Característica' },
    ],
    7: [
      { name: 'Al',   translation: 'Alterar',         type: 'Função' },
      { name: 'Ig',   translation: 'Fogo',             type: 'Objeto' },
      { name: 'Ibo',  translation: 'Substância',       type: 'Objeto' },
      { name: 'Dum',  translation: 'Ácido/Corrosão',   type: 'Objeto' },
      { name: 'Una',  translation: 'Sentidos',         type: 'Objeto' },
    ],
    5: [
      { name: 'In',     translation: 'Enfraquecer',     type: 'Função' },
      { name: 'Ivi',    translation: 'Pessoa',          type: 'Objeto' },
      { name: 'Morbus', translation: 'Doença',          type: 'Objeto' },
      { name: 'Un',     translation: 'Juntar/Conectar', type: 'Função' },
      { name: 'Bhas-',  translation: 'Emoção',          type: 'Objeto' },
    ],
  },

  // 9 ─ CAMINHO DA TORRE BRANCA
  'CAMINHO DA TORRE BRANCA': {
    9: [
      { name: 'Il',   translation: 'Revelar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Hin',  translation: 'Idioma',     type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',      type: 'Característica' },
    ],
    7: [
      { name: 'Es',    translation: 'Marcar',  type: 'Função' },
      { name: 'Locus', translation: 'Lugar',   type: 'Objeto' },
      { name: 'Exa',   translation: 'Inanimado',type: 'Objeto' },
      { name: 'Pneuma',translation: 'Espírito', type: 'Objeto' },
      { name: 'Kar',   translation: 'Cheiro',  type: 'Objeto' },
    ],
    5: [
      { name: 'Al',  translation: 'Alterar',  type: 'Função' },
      { name: 'Et',  translation: 'Controlar',type: 'Função' },
      { name: 'Eli', translation: 'Elemento', type: 'Objeto' },
      { name: 'Ev',  translation: 'Invocar',  type: 'Função' },
      { name: 'Ani', translation: 'Alma',     type: 'Objeto' },
    ],
  },

  // 10 ─ CAMINHO DO EREMITA
  'CAMINHO DO EREMITA': {
    9: [
      { name: 'Il',    translation: 'Revelar',    type: 'Função' },
      { name: 'Pneuma',translation: 'Espírito',   type: 'Objeto' },
      { name: 'Azi',   translation: 'Informação', type: 'Objeto' },
      { name: 'Iro',   translation: 'Aura',       type: 'Objeto' },
      { name: 'Mul',   translation: 'Som',        type: 'Objeto' },
    ],
    7: [
      { name: 'Ev',   translation: 'Invocar', type: 'Função' },
      { name: 'Eli',  translation: 'Elemento',type: 'Objeto' },
      { name: 'Quan', translation: 'Água',    type: 'Objeto' },
      { name: 'Ig',   translation: 'Fogo',    type: 'Objeto' },
      { name: 'Mun',  translation: 'Terra',   type: 'Objeto' },
    ],
    5: [
      { name: 'Et',    translation: 'Controlar',  type: 'Função' },
      { name: 'Locus', translation: 'Lugar',      type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',     type: 'Objeto' },
      { name: 'Ala',   translation: 'Abstrato',   type: 'Característica' },
      { name: 'Omu',   translation: 'Construção', type: 'Objeto' },
    ],
  },

  // 11 ─ CAMINHO DA RODA DA FORTUNA
  'CAMINHO DA RODA DA FORTUNA': {
    9: [
      { name: 'Il',    translation: 'Revelar',  type: 'Função' },
      { name: 'Ala',   translation: 'Abstrato', type: 'Característica' },
      { name: 'Una',   translation: 'Sentidos', type: 'Objeto' },
      { name: 'Iro',   translation: 'Aura',     type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',   type: 'Objeto' },
    ],
    7: [
      { name: 'Am',    translation: 'Proteger',  type: 'Função' },
      { name: 'Ivi',   translation: 'Pessoa',    type: 'Objeto' },
      { name: 'Locus', translation: 'Lugar',     type: 'Objeto' },
      { name: 'Ast',   translation: 'Velocidade',type: 'Característica' },
      { name: 'Tum',   translation: 'Movimento', type: 'Função' },
    ],
    5: [
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Exa',  translation: 'Inanimado',  type: 'Objeto' },
      { name: 'Impe', translation: 'Armas',      type: 'Objeto' },
      { name: 'Sag',  translation: 'Munição',    type: 'Objeto' },
    ],
  },

  // 12 ─ CAMINHO DO GIGANTE (variações de nome)
  'CAMINHO DO GIGANTE DO CREPÚSCULO': {
    9: [
      { name: 'Im',   translation: 'Atacar',   type: 'Função' },
      { name: 'Impe', translation: 'Armas',    type: 'Objeto' },
      { name: 'Vib',  translation: 'Força',    type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',    type: 'Objeto' },
      { name: 'Sag',  translation: 'Munição',  type: 'Objeto' },
    ],
    7: [
      { name: 'Am',   translation: 'Proteger',  type: 'Função' },
      { name: 'Mun',  translation: 'Terra',     type: 'Objeto' },
      { name: 'Roc',  translation: 'Pedra',     type: 'Objeto' },
      { name: 'Exa',  translation: 'Inanimado', type: 'Objeto' },
      { name: 'Ast',  translation: 'Velocidade',type: 'Característica' },
    ],
    5: [
      { name: 'Ar',    translation: 'Aprisionar', type: 'Função' },
      { name: 'Locus', translation: 'Lugar',      type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',     type: 'Objeto' },
      { name: 'Lum',   translation: 'Luz',        type: 'Objeto' },
      { name: 'Omu',   translation: 'Construção', type: 'Objeto' },
    ],
  },

  // 13 ─ CAMINHO DA MORTE
  'CAMINHO DA MORTE': {
    9: [
      { name: 'Il',     translation: 'Revelar',  type: 'Função' },
      { name: 'Eva',    translation: 'Cadáver',  type: 'Objeto' },
      { name: 'Pneuma', translation: 'Espírito', type: 'Objeto' },
      { name: 'Morbus', translation: 'Doença',   type: 'Objeto' },
      { name: 'Kar',    translation: 'Cheiro',   type: 'Objeto' },
    ],
    7: [
      { name: 'Et',    translation: 'Controlar', type: 'Função' },
      { name: 'Ani',   translation: 'Alma',      type: 'Objeto' },
      { name: 'Cysg',  translation: 'Sono',      type: 'Objeto' },
      { name: 'Ten',   translation: 'Escuridão', type: 'Objeto' },
      { name: 'Imu',   translation: 'Mente',     type: 'Objeto' },
    ],
    5: [
      { name: 'Ar',    translation: 'Aprisionar', type: 'Função' },
      { name: 'Locus', translation: 'Lugar',      type: 'Objeto' },
      { name: 'Ev',    translation: 'Invocar',    type: 'Função' },
      { name: 'Exa',   translation: 'Inanimado',  type: 'Objeto' },
      { name: 'Omu',   translation: 'Construção', type: 'Objeto' },
    ],
  },

  // 14 ─ CAMINHO DO ENFORCADO
  'CAMINHO DO ENFORCADO': {
    9: [
      { name: 'Il',   translation: 'Revelar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Mul',  translation: 'Som',        type: 'Objeto' },
      { name: 'Mok',  translation: 'Loucura',    type: 'Objeto' },
    ],
    7: [
      { name: 'Ev',   translation: 'Invocar',    type: 'Função' },
      { name: 'Ten',  translation: 'Escuridão',  type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Ibo',  translation: 'Substância', type: 'Objeto' },
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
    ],
    5: [
      { name: 'Un',  translation: 'Juntar/Conectar', type: 'Função' },
      { name: 'Ani', translation: 'Alma',            type: 'Objeto' },
      { name: 'Ali', translation: 'Besta',           type: 'Objeto' },
      { name: 'Et',  translation: 'Controlar',       type: 'Função' },
      { name: 'Ivi', translation: 'Pessoa',          type: 'Objeto' },
    ],
  },

  // 15 ─ CAMINHO DAS TREVAS
  'CAMINHO DAS TREVAS': {
    9: [
      { name: 'Il',   translation: 'Revelar',    type: 'Função' },
      { name: 'Ten',  translation: 'Escuridão',  type: 'Objeto' },
      { name: 'Cysg', translation: 'Sono',       type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',      type: 'Característica' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
    ],
    7: [
      { name: 'Et',    translation: 'Controlar', type: 'Função' },
      { name: 'Imu',   translation: 'Mente',     type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',    type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',    type: 'Objeto' },
      { name: 'Locus', translation: 'Lugar',     type: 'Objeto' },
    ],
    5: [
      { name: 'Ev',    translation: 'Invocar',   type: 'Função' },
      { name: 'Pneuma',translation: 'Espírito',  type: 'Objeto' },
      { name: 'Ani',   translation: 'Alma',      type: 'Objeto' },
      { name: 'Ar',    translation: 'Aprisionar',type: 'Função' },
      { name: 'Eva',   translation: 'Cadáver',   type: 'Objeto' },
    ],
  },

  // 16 ─ CAMINHO DO TIRANO
  'CAMINHO DO TIRANO': {
    9: [
      { name: 'Am',   translation: 'Proteger',  type: 'Função' },
      { name: 'Quan', translation: 'Água',      type: 'Objeto' },
      { name: 'Vib',  translation: 'Força',     type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',     type: 'Objeto' },
      { name: 'Tum',  translation: 'Movimento', type: 'Função' },
    ],
    7: [
      { name: 'Im',   translation: 'Atacar',    type: 'Função' },
      { name: 'Aer',  translation: 'Ar',        type: 'Objeto' },
      { name: 'Triz', translation: 'Elétrico',  type: 'Objeto' },
      { name: 'Ast',  translation: 'Velocidade',type: 'Característica' },
      { name: 'Ayu',  translation: 'Clima',     type: 'Objeto' },
    ],
    5: [
      { name: 'Ev',    translation: 'Invocar',  type: 'Função' },
      { name: 'Mul',   translation: 'Som',      type: 'Objeto' },
      { name: 'Eli',   translation: 'Elemento', type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',   type: 'Objeto' },
      { name: 'Locus', translation: 'Lugar',    type: 'Objeto' },
    ],
  },

  // 17 ─ CAMINHO DO SOL
  'CAMINHO DO SOL': {
    9: [
      { name: 'Am',    translation: 'Proteger', type: 'Função' },
      { name: 'Lum',   translation: 'Luz',      type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',   type: 'Objeto' },
      { name: 'Mul',   translation: 'Som',      type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',   type: 'Objeto' },
    ],
    7: [
      { name: 'An',     translation: 'Restaurar', type: 'Função' },
      { name: 'Phys',   translation: 'Corpo',     type: 'Objeto' },
      { name: 'Pneuma', translation: 'Espírito',  type: 'Objeto' },
      { name: 'As',     translation: 'Destruir',  type: 'Função' },
      { name: 'Morbus', translation: 'Doença',    type: 'Objeto' },
    ],
    5: [
      { name: 'Im',   translation: 'Atacar',  type: 'Função' },
      { name: 'Ig',   translation: 'Fogo',    type: 'Objeto' },
      { name: 'Eli',  translation: 'Elemento',type: 'Objeto' },
      { name: 'Impe', translation: 'Armas',   type: 'Objeto' },
      { name: 'Ani',  translation: 'Alma',    type: 'Objeto' },
    ],
  },

  // 18 ─ CAMINHO DO JUSTICEIRO
  'CAMINHO DO JUSTICEIRO': {
    9: [
      { name: 'Et',    translation: 'Controlar', type: 'Função' },
      { name: 'Ivi',   translation: 'Pessoa',    type: 'Objeto' },
      { name: 'Bhas-', translation: 'Emoção',    type: 'Objeto' },
      { name: 'Vib',   translation: 'Força',     type: 'Objeto' },
      { name: 'Mul',   translation: 'Som',       type: 'Objeto' },
    ],
    7: [
      { name: 'Il',   translation: 'Revelar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Kar',  translation: 'Cheiro',     type: 'Objeto' },
    ],
    5: [
      { name: 'Ar',    translation: 'Aprisionar', type: 'Função' },
      { name: 'Locus', translation: 'Lugar',      type: 'Objeto' },
      { name: 'Ala',   translation: 'Abstrato',   type: 'Característica' },
      { name: 'Im',    translation: 'Atacar',     type: 'Função' },
      { name: 'Exa',   translation: 'Inanimado',  type: 'Objeto' },
    ],
  },

  // 19 ─ CAMINHO DO IMPERADOR NEGRO
  'CAMINHO DO IMPERADOR NEGRO': {
    9: [
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
      { name: 'Azi',  translation: 'Informação', type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Hin',  translation: 'Idioma',     type: 'Objeto' },
      { name: 'Ivi',  translation: 'Pessoa',     type: 'Objeto' },
    ],
    7: [
      { name: 'Un',    translation: 'Juntar/Conectar', type: 'Função' },
      { name: 'Bhas-', translation: 'Emoção',          type: 'Objeto' },
      { name: 'Exa',   translation: 'Inanimado',       type: 'Objeto' },
      { name: 'Tum',   translation: 'Movimento',       type: 'Função' },
      { name: 'Ast',   translation: 'Velocidade',      type: 'Característica' },
    ],
    5: [
      { name: 'In',    translation: 'Enfraquecer', type: 'Função' },
      { name: 'Phys',  translation: 'Corpo',       type: 'Objeto' },
      { name: 'Impe',  translation: 'Armas',       type: 'Objeto' },
      { name: 'Am',    translation: 'Proteger',    type: 'Função' },
      { name: 'Locus', translation: 'Lugar',       type: 'Objeto' },
    ],
  },

  // 20 ─ CAMINHO DO ABISMO
  'CAMINHO DO ABISMO': {
    9: [
      { name: 'Im',   translation: 'Atacar',   type: 'Função' },
      { name: 'Phys', translation: 'Corpo',    type: 'Objeto' },
      { name: 'Vib',  translation: 'Força',    type: 'Objeto' },
      { name: 'Impe', translation: 'Armas',    type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',    type: 'Característica' },
    ],
    7: [
      { name: 'Es',   translation: 'Marcar',    type: 'Função' },
      { name: 'Ten',  translation: 'Escuridão', type: 'Objeto' },
      { name: 'Kar',  translation: 'Cheiro',    type: 'Objeto' },
      { name: 'Ivi',  translation: 'Pessoa',    type: 'Objeto' },
      { name: 'Ast',  translation: 'Velocidade',type: 'Característica' },
    ],
    5: [
      { name: 'Et',     translation: 'Controlar',  type: 'Função' },
      { name: 'Imu',    translation: 'Mente',      type: 'Objeto' },
      { name: 'Bhas-',  translation: 'Emoção',     type: 'Objeto' },
      { name: 'In',     translation: 'Enfraquecer',type: 'Função' },
      { name: 'Morbus', translation: 'Doença',     type: 'Objeto' },
    ],
  },

  // 21 ─ CAMINHO DO ACORRENTADO
  'CAMINHO DO ACORRENTADO': {
    9: [
      { name: 'Ar',   translation: 'Aprisionar', type: 'Função' },
      { name: 'Phys', translation: 'Corpo',      type: 'Objeto' },
      { name: 'Imu',  translation: 'Mente',      type: 'Objeto' },
      { name: 'Ten',  translation: 'Escuridão',  type: 'Objeto' },
      { name: 'Una',  translation: 'Sentidos',   type: 'Objeto' },
    ],
    7: [
      { name: 'Al',  translation: 'Alterar',        type: 'Função' },
      { name: 'Ali', translation: 'Besta',          type: 'Objeto' },
      { name: 'Ast', translation: 'Velocidade',     type: 'Característica' },
      { name: 'Dum', translation: 'Ácido/Corrosão', type: 'Objeto' },
      { name: 'An',  translation: 'Restaurar',      type: 'Função' },
    ],
    5: [
      { name: 'Ev',    translation: 'Invocar',  type: 'Função' },
      { name: 'Pneuma',translation: 'Espírito', type: 'Objeto' },
      { name: 'Mul',   translation: 'Som',      type: 'Objeto' },
      { name: 'Et',    translation: 'Controlar',type: 'Função' },
      { name: 'Ani',   translation: 'Alma',     type: 'Objeto' },
    ],
  },

  // 22 ─ CAMINHO DO PARAGON
  'CAMINHO DO PARAGON': {
    9: [
      { name: 'Il',   translation: 'Revelar',     type: 'Função' },
      { name: 'Ina',  translation: 'Tecnologia',  type: 'Objeto' },
      { name: 'Azi',  translation: 'Informação',  type: 'Objeto' },
      { name: 'Exa',  translation: 'Inanimado',   type: 'Objeto' },
      { name: 'Ocul', translation: 'Visão',       type: 'Característica' },
    ],
    7: [
      { name: 'An',   translation: 'Restaurar',  type: 'Função' },
      { name: 'Omu',  translation: 'Construção', type: 'Objeto' },
      { name: 'Tuni', translation: 'Tecido',     type: 'Objeto' },
      { name: 'Al',   translation: 'Alterar',    type: 'Função' },
      { name: 'Mun',  translation: 'Terra',      type: 'Objeto' },
    ],
    5: [
      { name: 'Ev',   translation: 'Invocar/Criar',  type: 'Função' },
      { name: 'Dum',  translation: 'Ácido/Corrosão', type: 'Objeto' },
      { name: 'Eli',  translation: 'Elemento',       type: 'Objeto' },
      { name: 'Ibo',  translation: 'Substância',     type: 'Objeto' },
      { name: 'Ig',   translation: 'Fogo',           type: 'Objeto' },
    ],
  },

  // 23 ─ CAMINHO DO PATRIARCA
  'CAMINHO DO PATRIARCA': {
    9: [
      { name: 'Ir',    translation: 'Atrair-Repelir', type: 'Função' },
      { name: 'Bhas-', translation: 'Emoção',         type: 'Objeto' },
      { name: 'Ivi',   translation: 'Pessoa',         type: 'Objeto' },
      { name: 'Mul',   translation: 'Som',            type: 'Objeto' },
      { name: 'Exa',   translation: 'Inanimado',      type: 'Objeto' },
    ],
    7: [
      { name: 'Al',    translation: 'Alterar',        type: 'Função' },
      { name: 'Imu',   translation: 'Mente',          type: 'Objeto' },
      { name: 'Una',   translation: 'Sentidos',       type: 'Objeto' },
      { name: 'Kar',   translation: 'Cheiro',         type: 'Objeto' },
      { name: 'Un',    translation: 'Juntar/Conectar',type: 'Função' },
    ],
    5: [
      { name: 'Et',    translation: 'Controlar',      type: 'Função' },
      { name: 'Phys',  translation: 'Corpo',          type: 'Objeto' },
      { name: 'Mok',   translation: 'Loucura',        type: 'Objeto' },
      { name: 'Ora',   translation: 'Vegetação',      type: 'Objeto' },
      { name: 'Ani',   translation: 'Alma',           type: 'Objeto' },
    ],
  },

  // 24 ─ CAMINHO DO DEVORADOR
  'CAMINHO DO DEVORADOR': {
    9: [
      { name: 'An',    translation: 'Restaurar',      type: 'Função' },
      { name: 'Ibo',   translation: 'Substância/Comida', type: 'Objeto' },
      { name: 'Phys',  translation: 'Corpo',          type: 'Objeto' },
      { name: 'Gus',   translation: 'Paladar',        type: 'Objeto' },
      { name: 'As',    translation: 'Destruir',       type: 'Função' },
    ],
    7: [
      { name: 'Il',    translation: 'Revelar',        type: 'Função' },
      { name: 'Dum',   translation: 'Ácido/Corrosão', type: 'Objeto' },
      { name: 'Ir',    translation: 'Atrair-Repelir', type: 'Função' },
      { name: 'Exa',   translation: 'Inanimado',      type: 'Objeto' },
      { name: 'Vib',   translation: 'Força',          type: 'Objeto' },
    ],
    5: [
      { name: 'In',    translation: 'Enfraquecer',    type: 'Função' },
      { name: 'Et',    translation: 'Controlar',      type: 'Função' },
      { name: 'Eli',   translation: 'Elemento',       type: 'Objeto' },
      { name: 'Ala',   translation: 'Abstrato',       type: 'Característica' },
      { name: 'Locus', translation: 'Lugar',          type: 'Objeto' },
    ],
  },
};

// ─── Aliases de nome para compatibilidade com dados legados ──────────────────

const NAME_ALIASES: Record<string, string> = {
  'CAMINHO DO GIGANTE':             'CAMINHO DO GIGANTE DO CREPÚSCULO',
  'CAMINHO DO CAÇADOR':             'CAMINHO DO PADRE VERMELHO',
  'CAMINHO DO AEON ETERNO':         'CAMINHO DO ABISMO',   // fallback antigo
  'CAMINHO DO ÉON ETERNO':          'CAMINHO DO ABISMO',
};

function resolveKey(pathwayName: string): string {
  const upper = (pathwayName ?? '').toUpperCase().trim();
  return NAME_ALIASES[upper] ?? upper;
}

// ─── Funções exportadas ───────────────────────────────────────────────────────

/**
 * Retorna TODAS as partículas do domínio de um Caminho,
 * agrupadas por sequência (9 → 7 → 5).
 */
export const getPathwayDomainVocabulary = (pathwayName: string): PathwayDomainParticle[] => {
  const key = resolveKey(pathwayName);
  const vocab = PATHWAY_DOMAIN_VOCABULARY[key];

  if (vocab) {
    const result: PathwayDomainParticle[] = [];
    for (const seq of DOMAIN_SEQUENCE_ORDER) {
      const particles = vocab[seq] ?? [];
      for (const p of particles) {
        result.push({ ...p, pathway: pathwayName, sequence: seq });
      }
    }
    return result;
  }

  // Fallback: PATHWAYS_DATA (dados de pathways individuais)
  const pathwayData = PATHWAYS_DATA[key] ?? PATHWAYS_DATA[pathwayName];
  const particulas = pathwayData?.domain?.particulas;
  if (!Array.isArray(particulas)) return [];

  return particulas
    .filter((p: any) => p?.name)
    .map((p: any, idx: number) => ({
      name: p.name,
      translation: p.translation || '',
      type: p.type || 'Função',
      pathway: pathwayName,
      sequence: DOMAIN_SEQUENCE_ORDER[Math.floor(idx / 5)] ?? (9 as DomainUnlockSequence),
    }));
};

/**
 * Retorna as partículas de uma sequência específica de um Caminho.
 */
export const getPathwayDomainParticlesForSeq = (
  pathwayName: string,
  sequence: DomainUnlockSequence,
): PathwayDomainParticle[] => {
  return getPathwayDomainVocabulary(pathwayName).filter(p => p.sequence === sequence);
};

/**
 * Compat: retorna a primeira partícula da sequência (legado).
 */
export const getPathwayDomainParticle = (
  pathwayName: string,
  sequence: DomainUnlockSequence,
): PathwayDomainParticle | null => {
  return getPathwayDomainParticlesForSeq(pathwayName, sequence)[0] ?? null;
};
