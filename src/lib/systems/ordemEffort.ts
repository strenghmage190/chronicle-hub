import { getOrdemExposureSteps } from "./ordem";

export function effortLimit(nex: number, role: string, name: string, experience?: number) {
  if (role === "Sobrevivente") return 1;
  const level = experience ?? getOrdemExposureSteps(nex);
  const dedicated = name === "Universitário";
  return level + Number(dedicated);
}

// Livro Básico, p. 23. A exceção só vale para a primeira habilidade e no custo mínimo.
export function permitsEffort(limit: number, spent: number, cost: number, minimum: number) {
  return cost === 0 || spent + cost <= limit || (spent === 0 && cost === minimum);
}

export function peritoOptions(nex: number) {
  return [{ cost: 2, sides: 6, at: 5 }, { cost: 3, sides: 8, at: 25 },
    { cost: 4, sides: 10, at: 55 }, { cost: 5, sides: 12, at: 85 }].filter(option => nex >= option.at);
}

export function eclecticOptions(nex: number, training: number) {
  return [{ cost: 2, training: 5, at: 5 }, { cost: 4, training: 10, at: 40 },
    { cost: 6, training: 15, at: 75 }].filter(option => nex >= option.at && training < option.training);
}

export const peritoPath = "ordemDossiers.arquivo.perito";

export function peritoSkills(data: Record<string, unknown>, values: Record<string, number>) {
  const dossiers = data.ordemDossiers as { arquivo?: { perito?: unknown } } | undefined;
  const choices = dossiers?.arquivo?.perito;
  return Array.isArray(choices) ? [...new Set(choices.filter((skill): skill is string =>
    typeof skill === "string" && skill !== "Luta" && skill !== "Pontaria" && (values[skill] ?? 0) >= 5))].slice(0, 2) : [];
}

const experiencePath = "ordemDossiers.arquivo";
export const experienceLevelPath = experiencePath + ".experienceLevel";
export function experienceLevel(data?: Record<string, unknown>) {
  const dossiers = data?.ordemDossiers as { arquivo?: { experienceLevel?: unknown } } | undefined;
  const level = dossiers?.arquivo?.experienceLevel;
  return typeof level === "number" && Number.isInteger(level) && level >= 1 && level <= 20 ? level : undefined;
}

export function classNex(nex: number, level?: number) {
  return level === undefined ? nex : level === 20 ? 99 : level * 5;
}

// Os PD do prato favorito já fazem parte do saldo. São gastos antes dos permanentes.
export function remainingTemp(m:{pd:number;tempPD:number}, after:number) {
  return Math.max(0, m.tempPD - Math.max(0,m.pd-after));
}
