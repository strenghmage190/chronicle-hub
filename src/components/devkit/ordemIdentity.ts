import { LEGADO_ORIGINS, LEGADO_TRAILS } from "./legadoCatalog";
import { TRAIL_NEX } from "@/lib/systems/ordemLegado";
import { ORDEM_TRILHAS_BY_CLASS, type OrdemClass } from "@/lib/systems/ordem";

export type Edition = "arquivo" | "legado" | "vigilia";
export const ranks = ["Iniciante", "Veterano +1", "Elite +2", "Lenda +3"];
export const legacyOrigins = LEGADO_ORIGINS.map(o => o.name).sort((a, b) => a.localeCompare(b, "pt-BR"));
const legacyTrails = LEGADO_TRAILS.map(t => t.name).sort((a, b) => a.localeCompare(b, "pt-BR"));

export function trailOptions(edition: Edition, role: string) {
  if (edition === "legado") return legacyTrails;
  return edition === "arquivo" ? ORDEM_TRILHAS_BY_CLASS[role as OrdemClass] ?? [] : [];
}

export function milestones(edition: Edition, role: string) {
  if (edition === "legado") return [...TRAIL_NEX];
  return edition === "arquivo" && role && role !== "Sobrevivente" ? [10,40,65,99] : [];
}

export function sampleIdentity(edition: Edition, empty = false, long = false) {
  return {
    name: empty ? "" : long ? "Helena de Albuquerque Figueiredo" : "Helena Prado",
    origin: empty ? "" : edition === "vigilia" ? "Decifrar enigmas" : "Investigador",
    role: empty || edition === "legado" ? "" : edition === "vigilia" ? "Analista" : "Especialista",
    trail: empty || edition === "vigilia" ? "" : edition === "legado" ? "Exorcista" : "Infiltrador",
    photo: empty ? null : "drawing" as File | "drawing" | null,
  };
}
export type Identity = ReturnType<typeof sampleIdentity>;
