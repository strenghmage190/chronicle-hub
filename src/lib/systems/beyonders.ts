import { createBeyondersAgent } from "../../../packages/beyonders-sheet/model";

function normalizePathway(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizePathway);
  if (typeof value !== "string") return value;
  const name = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (["MUNDANO", "SEM CAMINHO", "NONE"].includes(name)) return "";
  return name.includes("AEON") || name.includes("EON ETERNO") ? "CAMINHO DO ÉON ETERNO" : value;
}

/** Legacy exports encode unlimited assimilation dice as a string. */
export function decodeAgent(value: Record<string, unknown>): Record<string, unknown> {
  const agent = JSON.parse(JSON.stringify(value, (_key, item) => item === Infinity ? "__INFINITY__" : item),
    (_key, item) => item === "__INFINITY__" ? Infinity : item);
  const character = agent.character;
  if (character?.pathway) character.pathway = normalizePathway(character.pathway);
  if (character?.pathways) {
    for (const key of ["primary", "secondary"]) {
      if (key in character.pathways) character.pathways[key] = normalizePathway(character.pathways[key]);
    }
  }
  return agent;
}

/** Strip undefined properties and preserve the Beyonders representation of infinity. */
export function cleanSheetValue(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (_key, item) => item === Infinity ? "__INFINITY__" : item));
}

export function initialBeyondersSheet(name: string, playerName: string, imported?: Record<string, unknown>) {
  const agent = imported ?? createBeyondersAgent(name, playerName);
  return { agent: cleanSheetValue(agent) };
}
