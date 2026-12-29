import type { CompendiumItem } from "@/lib/compendium/schema";
import type { Edition } from "@/lib/systems/ordemEdition";
import { normalizeSkill } from "../devkit/ordemRoll";
import { fromCatalog, reachedTrailPowers, type RecordEntry } from "./ordemAcervo";

type SlotSelection = { power: string; trail?: string };
type Selections = Record<string, SlotSelection>;
const legacySlots = [15, 35, 55, 65, 85];
const standardSlots = [15, 30, 45, 50, 60, 75, 90];

export function trainingSelections(data: Record<string, unknown>, edition: Edition): Selections {
  const dossiers = data.ordemDossiers as Partial<Record<Edition, { training?: Selections }>> | undefined;
  return dossiers?.[edition]?.training ?? {};
}

// Fichas antigas podiam gastar 85% antes de 15%. Preserve os poderes e ordene os marcos.
export function orderedSecondary(selections: Selections) {
  const choices = Object.entries(selections).flatMap(([at, choice]) =>
    legacySlots.includes(Number(at)) && choice.trail ? [{ at: Number(at), power: choice.power, trail: choice.trail }] : [],
  ).sort((a, b) => a.at - b.at);
  const trail = choices[0]?.trail;
  const same = choices.filter(choice => choice.trail === trail);
  const powers = same.map(choice => choice.power).sort((a, b) =>
    Number(a.match(/^NEX (\d+)%/)?.[1]) - Number(b.match(/^NEX (\d+)%/)?.[1]),
  );
  return same.map((choice, index) => ({ ...choice, power: powers[index] }));
}

export function trailRequirements(item: CompendiumItem, values: Record<string, number>) {
  const text = (item.prerequisitos ?? "").trim();
  if (!text) return true;
  const trained = /Ser treinado em (.+?) (?:e não pode|e pode receber)/i.exec(text)?.[1];
  const forbidden = /não pode receber treinamentos em ([\p{L} ]+)/iu.exec(text)?.[1].trim();
  const training = (name: string) => {
    const normalized = normalizeSkill(name).toLowerCase();
    const aliases: Record<string, string> = { ciencia: "ciencias", eganacao: "enganacao" };
    const key = aliases[normalized] ?? normalized;
    return Object.entries(values).some(([skill, value]) => normalizeSkill(skill).toLowerCase() === key.toLowerCase() && value >= 5);
  };
  return !!trained && trained.split(/,\s*|\s+ou\s+/).some(training) && (!forbidden || !training(forbidden));
}

export function trainingChoices(args: {
  edition: Edition; level: number; role: string; trail: string; values: Record<string, number>;
  slot?: number; items: readonly CompendiumItem[]; records: RecordEntry[]; selections: Selections;
}) {
  const { edition, level, role, trail, values, items, records, selections } = args;
  if (edition === "vigilia" || role === "Sobrevivente") return [];
  const legacy = edition === "legado";
  const slots = legacy ? legacySlots : standardSlots;
  const at = slots.find(mark => mark <= level && !selections[mark] && (args.slot === undefined || args.slot === mark));
  if (!at) return [];
  const book = legacy ? "Renascimento" : "Livro de Regras";
  const source = items.filter(item => item.livro_fonte === book && item.isVisibleToPlayers !== false);
  const taken = new Set([...records.map(record => normalizeSkill(record.name)),
    ...Object.values(selections).map(choice => normalizeSkill(choice.power))]);
  const innate = new Set(["Ataque Especial", "Eclético", "Perito", "Engenhosidade", "Escolhido pelo Outro Lado"]);
  const general = source.filter(item => legacy
    ? /^Poder de (combatente|especialista|ocultista)$/i.test(item.categoria)
    : item.categoria.toLowerCase() === "poder de " + role.toLowerCase() && !innate.has(item.nome));
  const result = general.filter(item => !taken.has(normalizeSkill(item.nome))).map(item => ({
    at, item, power: fromCatalog(item), trail: "",
  }));
  if (!legacy && at !== 50) return result;
  const paths = source.filter(item => item.categoria === "Trilha");
  const primary = paths.find(item => item.nome === trail);
  if (!primary || (legacy && !trailRequirements(primary, values))) return result;
  const chosen = legacy ? orderedSecondary(selections) : [];
  if (chosen.some(choice => choice.at >= at)) return result;
  const secondary = chosen[0]?.trail;
  const earned = chosen.length;
  for (const candidate of paths) {
    if (candidate.nome === trail || (secondary && secondary !== candidate.nome) ||
        (!legacy && candidate.subcategoria !== role) || (legacy && !trailRequirements(candidate, values))) continue;
    const sequence = reachedTrailPowers(edition, candidate.nome, 99, source)
      .sort((a, b) => Number(a.name.match(/\d+/)?.[0]) - Number(b.name.match(/\d+/)?.[0]));
    const power = sequence[earned];
    if (!power) continue;
    result.push({ at, item: candidate, power, trail: candidate.nome });
  }
  return result;
}
