import { TRAIL_NEX } from "@/lib/systems/ordemLegado";
import { ORDEM_TRILHAS_BY_CLASS, type OrdemClass } from "@/lib/systems/ordem";

export type Edition = "arquivo" | "legado" | "vigilia";
export const ranks = ["Iniciante", "Veterano +1", "Elite +2", "Lenda +3"];
export const legacyOrigins = [
  "Acadêmico", "Atleta", "Chef", "Artista", "Agente de Saúde", "Amnésico", "Criminoso",
  "Cultista", "Desgarrado", "Engenheiro", "Investigador", "Lutador", "Magnata", "Religioso",
  "Soldado", "T.I.", "Profetizado", "Teórico da Conspiração", "Trabalhador", "Amigo dos Animais",
  "Astronauta", "Explorador", "Legista", "Mergulhador", "Motorista", "Psicólogo", "Feto Paranormal",
  "Político", "Zero de NEX", "Blaster", "Amaldiçoado", "Boneco",
].sort((a, b) => a.localeCompare(b, "pt-BR"));

// Renascimento Legado, p. 85. A lista inclui as trilhas reformuladas.
const legacyTrails = [
  "Aniquilador", "Comandante de Campo", "Guerreiro", "Operações Especiais", "Tropa de Choque",
  "Atirador de Elite", "Infiltrador", "Médico de Campo", "Negociador", "Técnico",
  "Conduíte", "Flagelador", "Graduado", "Lâmina Paranormal", "Intuitivo", "Agente Secreto", "Caçador",
  "Bibliotecário", "Perseverante", "Muambeiro", "Exorcista", "Possuído", "Adestrador", "Alquimista", "Ventríloquo",
].sort((a, b) => a.localeCompare(b, "pt-BR"));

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
