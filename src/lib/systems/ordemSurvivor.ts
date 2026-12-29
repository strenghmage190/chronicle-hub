import type { Edition } from "./ordemEdition";
import { normalizeOrdemData, ORDEM_SKILLS } from "./ordem";

export const survivorChoicesPath = "ordemDossiers.arquivo.survivorTalents";
export type SurvivorChoices = { understood?: string[]; danger?: string; scarUsed?: boolean; initiated?: string };
export type ScarTrigger = "physical" | "mental" | "effort";

export function survivorTalents(data: Record<string, unknown>, edition: Edition) {
  const sheet = normalizeOrdemData(data);
  const state = (data.ordemDossiers as {arquivo?: {survivorTalents?: SurvivorChoices}} | undefined)
    ?.arquivo?.survivorTalents;
  const stage = edition === "arquivo" && sheet.classe === "Sobrevivente" ? sheet.survivorStage ?? 1 : 0;
  const canUnderstand = stage >= 4 && sheet.trilha === "Esperto";
  const eligible = ORDEM_SKILLS.filter(skill => skill !== "Luta" && skill !== "Pontaria" && sheet.skills[skill] >= 5);
  const understood = canUnderstand ? [...new Set(state?.understood ?? [])]
    .filter(skill => eligible.some(name => name === skill)).slice(0, 2) : [];
  const esoteric = sheet.trilha === "Esotérico" ? stage : 0;
  return { canUnderstand, understood, eligible, scarred: stage >= 5, danger: state?.danger ?? "", used: state?.scarUsed === true,
    esoteric, canInitiate: esoteric >= 4, initiated: state?.initiated ?? "" };
}

export function scarCost(trigger: ScarTrigger, state: { pvMax:number; pv:number; effortMax:number; effort:number; used:boolean; danger:string }) {
  if (state.used || !state.danger.trim()) return;
  if (trigger === "physical") {
    if (state.effortMax <= 1) return;
    const effortMax = state.effortMax - 1;
    return { effortMax, effort: Math.min(effortMax, state.effort) };
  }
  if (state.pvMax <= 1) return;
  const pvMax = state.pvMax - 1;
  return { pvMax, pv: Math.min(pvMax, state.pv) };
}
