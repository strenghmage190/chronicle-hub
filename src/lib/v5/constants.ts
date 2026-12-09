import type { AttributeKey, SkillKey } from "./types";

export interface AttributeDef {
  key: AttributeKey;
  label: string;
  aliases?: readonly string[];
  category: "physical" | "social" | "mental";
}

export interface SkillDef {
  key: SkillKey;
  label: string;
  aliases?: readonly string[];
  category: "physical" | "social" | "mental";
}

export interface ClanDef {
  name: string;
  disciplines: string[];
  summary: string;
}

export interface BloodPotencyLevel {
  level: number;
  bloodSurge: string;
  mending: string;
  powerBonus: string;
  rouseReroll: string;
  baneSeverity: number;
  feedingPenalty: string;
}

export const ATTRIBUTES: AttributeDef[] = [
  { key: "strength", label: "Força", category: "physical" },
  { key: "dexterity", label: "Destreza", category: "physical" },
  { key: "stamina", label: "Vigor", category: "physical" },
  { key: "charisma", label: "Carisma", category: "social" },
  { key: "manipulation", label: "Manipulação", category: "social" },
  { key: "composure", label: "Autocontrole", category: "social" },
  { key: "intelligence", label: "Inteligência", category: "mental" },
  { key: "wits", label: "Raciocínio", category: "mental" },
  { key: "resolve", label: "Determinação", aliases: ["Perseverança"], category: "mental" },
];

export const ATTRIBUTE_CATEGORY_LABELS = {
  physical: "Físicos",
  social: "Sociais",
  mental: "Mentais",
} as const;

export const SKILLS: SkillDef[] = [
  // Físicas
  { key: "athletics", label: "Atletismo", category: "physical" },
  { key: "brawl", label: "Briga", category: "physical" },
  { key: "craft", label: "Ofícios", category: "physical" },
  { key: "drive", label: "Condução", category: "physical" },
  { key: "firearms", label: "Armas de Fogo", category: "physical" },
  { key: "melee", label: "Armas Brancas", category: "physical" },
  { key: "larceny", label: "Ladroagem", aliases: ["Furto"], category: "physical" },
  { key: "stealth", label: "Furtividade", category: "physical" },
  { key: "survival", label: "Sobrevivência", category: "physical" },
  // Sociais
  { key: "animal_ken", label: "Empatia com Animais", category: "social" },
  { key: "etiquette", label: "Etiqueta", category: "social" },
  { key: "insight", label: "Sagacidade", category: "social" },
  { key: "intimidation", label: "Intimidação", category: "social" },
  { key: "leadership", label: "Liderança", category: "social" },
  { key: "performance", label: "Performance", category: "social" },
  { key: "persuasion", label: "Persuasão", category: "social" },
  { key: "streetwise", label: "Manha", category: "social" },
  { key: "subterfuge", label: "Subterfúgio", category: "social" },
  // Mentais
  { key: "academics", label: "Erudição", aliases: ["Acadêmicos"], category: "mental" },
  { key: "awareness", label: "Percepção", aliases: ["Prontidão"], category: "mental" },
  { key: "finance", label: "Finanças", category: "mental" },
  { key: "investigation", label: "Investigação", category: "mental" },
  { key: "medicine", label: "Medicina", category: "mental" },
  { key: "occult", label: "Ocultismo", category: "mental" },
  { key: "politics", label: "Política", category: "mental" },
  { key: "science", label: "Ciência", aliases: ["Ciências"], category: "mental" },
  { key: "technology", label: "Tecnologia", category: "mental" },
];

export const V5_CLANS: ClanDef[] = [
  {
    name: "Brujah",
    disciplines: ["Rapidez", "Potência", "Presença"],
    summary: "Rebeldes e iconoclastas movidos por paixão e fúria difícil de conter.",
  },
  {
    name: "Gangrel",
    disciplines: ["Animalismo", "Fortitude", "Metamorfose"],
    summary: "Sobreviventes ferais próximos à Besta e às terras selvagens.",
  },
  {
    name: "Malkavian",
    disciplines: ["Auspícios", "Dominação", "Ofuscação"],
    summary: "Oráculos fraturados pela Rede de Loucura, enxergando verdades ocultas.",
  },
  {
    name: "Nosferatu",
    disciplines: ["Animalismo", "Ofuscação", "Potência"],
    summary: "Corretores de segredos deformados que dominam as sombras e o submundo.",
  },
  {
    name: "Toreador",
    disciplines: ["Auspícios", "Rapidez", "Presença"],
    summary: "Estetas obcecados por beleza, arte, sedução e alta sociedade.",
  },
  {
    name: "Tremere",
    disciplines: ["Auspícios", "Feitiçaria de Sangue", "Dominação"],
    summary: "Feiticeiros do Sangue em busca de poder arcano após a queda da Pirâmide.",
  },
  {
    name: "Ventrue",
    disciplines: ["Dominação", "Fortitude", "Presença"],
    summary: "Líderes e aristocratas obcecados por controle, linhagem e domínio.",
  },
  {
    name: "Caitiff",
    disciplines: ["Livre"],
    summary: "Sem clã definido; párias versáteis sem fraqueza de sangue específica.",
  },
  {
    name: "Sangue-Ralo",
    disciplines: ["Alquimia Sangue-Ralo"],
    summary: "Vampiros da 14ª+ geração que caminham entre humanos e o crepúsculo.",
  },
  {
    name: "Banu Haqim",
    disciplines: ["Feitiçaria de Sangue", "Rapidez", "Ofuscação"],
    summary: "Juízes e assassinos guiados por códigos severos de justiça e sangue.",
  },
  {
    name: "Ministério",
    disciplines: ["Ofuscação", "Presença", "Metamorfose"],
    summary: "Tentadores e conspiradores que oferecem libertação através do vício.",
  },
  {
    name: "Lasombra",
    disciplines: ["Dominação", "Oblívio", "Potência"],
    summary: "Mestres implacáveis das sombras e do darwinismo social noturno.",
  },
  {
    name: "Hecata",
    disciplines: ["Auspícios", "Fortitude", "Oblívio"],
    summary: "O Clã da Morte unido por necromancia, laços familiares e o Beijo doloroso.",
  },
  {
    name: "Ravnos",
    disciplines: ["Animalismo", "Ofuscação", "Presença"],
    summary: "Ilusionistas nômades perseguidos pela ruína se permanecerem parados.",
  },
  {
    name: "Salubri",
    disciplines: ["Auspícios", "Dominação", "Fortitude"],
    summary: "Raros buscadores da Golconda perseguidos pelo sangue precioso e terceiro olho.",
  },
  {
    name: "Tzimisce",
    disciplines: ["Animalismo", "Dominação", "Metamorfose"],
    summary: "Senhores territoriais possessivos e escultores da carne (Vicissitude).",
  },
];

export const PREDATOR_TYPES = [
  "Beco (Alleycat)",
  "Bolsista (Bagger)",
  "Sanguessuga (Blood Leech)",
  "Cortador (Cleaver)",
  "Consensualista (Consensualist)",
  "Fazendeiro (Farmer)",
  "Osíris (Osiris)",
  "Sandman",
  "Rainha da Cena (Scene Queen)",
  "Sereia (Siren)",
  "Extorsionário",
  "Outro",
] as const;

export const V5_DISCIPLINES = [
  "Animalismo",
  "Auspícios",
  "Feitiçaria de Sangue",
  "Rapidez",
  "Dominação",
  "Fortitude",
  "Ofuscação",
  "Oblívio",
  "Potência",
  "Presença",
  "Metamorfose",
  "Alquimia Sangue-Ralo",
] as const;

export const BLOOD_POTENCY_TABLE: BloodPotencyLevel[] = [
  {
    level: 0,
    bloodSurge: "Nenhum",
    mending: "1 dano Superficial por Teste de Sangue",
    powerBonus: "Nenhum",
    rouseReroll: "Nenhum",
    baneSeverity: 0,
    feedingPenalty: "Sem efeito",
  },
  {
    level: 1,
    bloodSurge: "+1 dado",
    mending: "1 dano Superficial por Teste de Sangue",
    powerBonus: "Nenhum",
    rouseReroll: "Nível 1",
    baneSeverity: 1,
    feedingPenalty: "Sem efeito",
  },
  {
    level: 2,
    bloodSurge: "+1 dado",
    mending: "2 danos Superficiais por Teste de Sangue",
    powerBonus: "+1 dado",
    rouseReroll: "Nível 1",
    baneSeverity: 1,
    feedingPenalty: "Sangue animal e em bolsa saciam metade da Fome",
  },
  {
    level: 3,
    bloodSurge: "+2 dados",
    mending: "2 danos Superficiais por Teste de Sangue",
    powerBonus: "+1 dado",
    rouseReroll: "Nível 2 e inferior",
    baneSeverity: 2,
    feedingPenalty: "Sangue animal e em bolsa não saciam Fome",
  },
  {
    level: 4,
    bloodSurge: "+2 dados",
    mending: "3 danos Superficiais por Teste de Sangue",
    powerBonus: "+2 dados",
    rouseReroll: "Nível 2 e inferior",
    baneSeverity: 2,
    feedingPenalty: "Sangue animal/bolsa não saciam; sacia 1 a menos por humano",
  },
  {
    level: 5,
    bloodSurge: "+3 dados",
    mending: "3 danos Superficiais por Teste de Sangue",
    powerBonus: "+2 dados",
    rouseReroll: "Nível 3 e inferior",
    baneSeverity: 3,
    feedingPenalty: "Animal/bolsa não saciam; -1 por humano; precisa matar humano para baixar Fome abaixo de 2",
  },
  {
    level: 6,
    bloodSurge: "+3 dados",
    mending: "3 danos Superficiais por Teste de Sangue",
    powerBonus: "+3 dados",
    rouseReroll: "Nível 3 e inferior",
    baneSeverity: 3,
    feedingPenalty: "Animal/bolsa não saciam; -1 por humano; precisa matar humano para baixar Fome abaixo de 2",
  },
  {
    level: 7,
    bloodSurge: "+4 dados",
    mending: "3 danos Superficiais por Teste de Sangue",
    powerBonus: "+3 dados",
    rouseReroll: "Nível 4 e inferior",
    baneSeverity: 4,
    feedingPenalty: "Animal/bolsa não saciam; sacia 2 a menos por humano; matar para baixar abaixo de 2",
  },
  {
    level: 8,
    bloodSurge: "+4 dados",
    mending: "4 danos Superficiais por Teste de Sangue",
    powerBonus: "+4 dados",
    rouseReroll: "Nível 4 e inferior",
    baneSeverity: 4,
    feedingPenalty: "Animal/bolsa não saciam; sacia 2 a menos por humano; matar para baixar abaixo de 2",
  },
  {
    level: 9,
    bloodSurge: "+5 dados",
    mending: "4 danos Superficiais por Teste de Sangue",
    powerBonus: "+4 dados",
    rouseReroll: "Nível 5 e inferior",
    baneSeverity: 5,
    feedingPenalty: "Animal/bolsa não saciam; sacia 2 a menos por humano; matar para baixar Fome abaixo de 3",
  },
  {
    level: 10,
    bloodSurge: "+5 dados",
    mending: "5 danos Superficiais por Teste de Sangue",
    powerBonus: "+5 dados",
    rouseReroll: "Nível 5 e inferior",
    baneSeverity: 5,
    feedingPenalty: "Animal/bolsa não saciam; sacia 3 a menos por humano; matar para baixar Fome abaixo de 3",
  },
];
