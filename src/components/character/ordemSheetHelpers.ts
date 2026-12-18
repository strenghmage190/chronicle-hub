import type { OrdemAttributeKey, OrdemSkillName } from "@/lib/systems/ordem";

export type OrdemAffinityKey =
  | "sangue"
  | "morte"
  | "conhecimento"
  | "energia"
  | "medo";

const AFFINITY_MAP: Record<string, OrdemAffinityKey> = {
  sangue: "sangue",
  morte: "morte",
  conhecimento: "conhecimento",
  energia: "energia",
  medo: "medo",
};

/**
 * Normaliza a afinidade elemental para slug CSS; retorna undefined quando ausente ou "Nenhum".
 */
export function getOrdemAffinityKey(
  affinity?: string | null
): OrdemAffinityKey | undefined {
  if (!affinity) return undefined;
  return AFFINITY_MAP[affinity.trim().toLowerCase()];
}

export interface OrdemVitalStatus {
  isBloodied: boolean;
  isDying: boolean;
  isMaddening: boolean;
  isDisturbed: boolean;
  mentalCritical: boolean;
}

/**
 * Calcula os carimbos automáticos de condição física e mental (PV, SAN ou PD).
 */
export function computeOrdemVitalStatus(input: {
  pvCurrent: number;
  pvMax: number;
  sanCurrent: number;
  sanMax: number;
  pdCurrent: number;
  pdMax: number;
  usePd: boolean;
}): OrdemVitalStatus {
  const isDying = input.pvCurrent <= 0;
  const isBloodied = !isDying && input.pvCurrent <= Math.floor(input.pvMax / 2);

  if (input.usePd) {
    const isMaddening = input.pdCurrent <= 0;
    const isDisturbed =
      !isMaddening && input.pdCurrent <= Math.floor(input.pdMax / 2);
    const mentalCritical =
      input.pdCurrent <= Math.max(1, Math.floor(input.pdMax * 0.25));
    return {
      isBloodied,
      isDying,
      isMaddening,
      isDisturbed,
      mentalCritical,
    };
  }

  const isMaddening = input.sanCurrent <= 0;
  const isDisturbed =
    !isMaddening && input.sanCurrent <= Math.floor(input.sanMax / 2);
  const mentalCritical =
    input.sanCurrent <= Math.max(1, Math.floor(input.sanMax * 0.25));

  return {
    isBloodied,
    isDying,
    isMaddening,
    isDisturbed,
    mentalCritical,
  };
}

/**
 * Resolve o modo efetivo de filtro de perícias ("auto" prioriza treinadas quando houver).
 */
export function resolveOrdemSkillFilter(
  mode: "auto" | "trained" | "all",
  trainedCount: number
): "trained" | "all" {
  if (mode === "auto") {
    return trainedCount > 0 ? "trained" : "all";
  }
  return mode;
}

/**
 * Filtra as perícias por treinamento, atributo-base e busca textual.
 */
export function filterOrdemSkills(
  allSkills: readonly OrdemSkillName[],
  skillValues: Record<string, number>,
  skillAttrMap: Record<string, OrdemAttributeKey>,
  opts: {
    mode: "trained" | "all";
    attr: OrdemAttributeKey | "all";
    query: string;
  }
): OrdemSkillName[] {
  const q = opts.query.trim().toLowerCase();
  return allSkills.filter((skill) => {
    const bonus = skillValues[skill] ?? 0;
    if (opts.mode === "trained" && bonus <= 0) return false;
    if (opts.attr !== "all" && (skillAttrMap[skill] ?? "int") !== opts.attr) {
      return false;
    }
    if (q && !skill.toLowerCase().includes(q)) return false;
    return true;
  });
}
