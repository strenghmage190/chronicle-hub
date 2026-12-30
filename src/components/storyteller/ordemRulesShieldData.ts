import { getOrdemExposureSteps } from "@/lib/systems/ordem";
import { type Edition } from "@/lib/systems/ordemEdition";
import {
  ORDEM_CONDITIONS,
  ORDEM_DIFFICULTY_TABLE,
  ORDEM_MEMBRANE_RULES,
} from "@/lib/systems/ordemRules";

export interface OrdemShieldRulesTable {
  edition: Edition;
  difficulties: ReadonlyArray<{ label: string; dt: number }>;
  conditions: ReadonlyArray<{ name: string; summary: string }>;
  exposureRows: ReadonlyArray<{ nex: number; peLimit: number }>;
  membrane: ReadonlyArray<{ state: string; effect: string }>;
  notes: ReadonlyArray<{ title: string; summary: string }>;
}

const EXPOSURE_MILESTONES = [5, 15, 30, 50, 75, 99] as const;
const CONDITION_IDS = new Set([
  "sangrando",
  "machucado",
  "abalado",
  "desprevenido",
  "vulneravel",
]);

export function getOrdemShieldRulesTable(edition: Edition): OrdemShieldRulesTable {
  const difficulties = ORDEM_DIFFICULTY_TABLE.map(({ label, dt }) => ({ label, dt }));
  const conditions = ORDEM_CONDITIONS.filter((c) => edition === "arquivo" || CONDITION_IDS.has(c.id)).map(
    ({ name, summary }) => ({ name, summary }),
  );
  const exposureRows = EXPOSURE_MILESTONES.map((nex) => ({
    nex,
    peLimit: getOrdemExposureSteps(nex),
  }));
  const membrane = ORDEM_MEMBRANE_RULES.map(({ label, summary }) => ({
    state: label,
    effect: summary,
  }));

  if (edition === "vigilia") {
    return {
      edition,
      difficulties,
      conditions,
      exposureRows,
      membrane,
      notes: [
        { title: "Parada da Vigília", summary: "Atributos e perícias usam dados d4 a d12; sem treino usa d4." },
        { title: "Pavor & PD", summary: "Testes incluem o dado de Pavor; opções de 1 ou 5 PD alteram o risco." },
        { title: "Vocações", summary: "10 vocações em patamares de nível 1–10; Energia/Esforço via PD." },
      ],
    };
  }

  if (edition === "legado") {
    return {
      edition,
      difficulties,
      conditions,
      exposureRows,
      membrane,
      notes: [
        { title: "Trilhas Renascidas", summary: "Marcos de trilha seguem a ordem de aquisição; multi-trilha exige NEX." },
        { title: "NEX & PE/Turno", summary: "Limite escala por NEX (5%=1 · 50%=10 · 75%=15 · 99%=20 PE/turno)." },
        { title: "Treinamento", summary: "Graus +0, +5, +10, +15; experiência pode avançar separada do NEX." },
      ],
    };
  }

  return {
    edition: "arquivo",
    difficulties,
    conditions,
    exposureRows,
    membrane,
    notes: [
      { title: "Alcances", summary: "Adjacente 1,5m · Curto 9m · Médio 18m · Longo 36m · Extremo 90m." },
      { title: "PE / Turno", summary: "Limite de PE/turno escala por NEX (5%=1 · 50%=10 · 75%=15 · 99%=20)." },
    ],
  };
}
