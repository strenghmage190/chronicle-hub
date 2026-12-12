import { rollEtmos } from "../dice/etmos";
import { normalizeEtmos } from "./etmos";
import { rollOrdemCheck } from "@/lib/dice/engine";
import { normalizeV20Data, getV20WoundPenalty } from "./v20";
import { normalizeOrdemData } from "./ordem";
import { normalizeGenericData } from "./generic";
import type { CampaignSystem } from "./types";
import type { CharacterData, InitiativeEntry } from "@/lib/v5/types";

export type InitiativeMethod = "manual" | "sheet" | "roll" | "players" | "narrator";
export function initiativeOptions(system: CampaignSystem): [InitiativeMethod, string][] {
  const manual: [InitiativeMethod, string] = ["manual", "Valores manuais"];
  switch (system) {
    case "vtm_v5":
      return [["sheet", "Autocontrole + Prontidão (ordem opcional V5)"], manual];
    case "vtm_v20":
      return [["roll", "Destreza + Raciocínio + 1d10"], ["sheet", "Iniciativa fixa (+6)"], manual];
    case "ordem_paranormal":
      return [["roll", "Teste de Iniciativa (Agilidade + perícia)"], manual];
    case "assimilacao":
      return [["players", "Infectados iniciam"], ["narrator", "Assimilador inicia"], manual];
    case "etmos": return [["roll","Teste de Corpo · 2d6"],manual];
    case "generic":
      return [manual, ["sheet", "Atributo Iniciativa da ficha"], ["roll", "1d20 da mesa"]];
    default:
      return [manual];
  }
}
export function prepareInitiative(
  entries: InitiativeEntry[],
  characters: CharacterData[],
  system: CampaignSystem,
  method: InitiativeMethod,
  rng = Math.random,
) {
  const ranked = entries.map((entry) => {
    const c = characters.find(
      (c) =>
        entry.characterId === c.id || (!entry.characterId && entry.kind === "pc" && entry.name === c.name),
    );
    let value = entry.initiative,
      tie = 0;
    if (method === "players" || method === "narrator")
      value = Number((entry.kind === "pc") === (method === "players"));
    else if (method === "roll" && system === "etmos" && c) {
      const d = normalizeEtmos(c.systemData);
      value = rollEtmos(d.Corpo + (d.practice.includes("Pronto para ação") ? 3 : 0), 6, rng).total;
    }
    else if (method === "roll" && system === "generic") value = 1 + Math.floor(rng() * 20);
    else if (c && method !== "manual") {
      if (system === "vtm_v5") {
        const composure = c.attributes?.composure ?? 0;
        value = composure + (c.skills?.awareness ?? 0);
        tie = composure;
      } else if (system === "vtm_v20") {
        const v = normalizeV20Data(c.systemData, c.generation);
        tie = v.attributes.dexterity + v.attributes.wits + (getV20WoundPenalty(v.healthBoxes) ?? 0);
        value = tie + (method === "roll" ? 1 + Math.floor(rng() * 10) : 6);
      } else if (system === "ordem_paranormal") {
        const o = normalizeOrdemData(c.systemData);
        value = rollOrdemCheck(o.attributes.agi, o.skills.Iniciativa, rng).total;
      } else if (system === "generic") {
        const raw = normalizeGenericData(c.systemData).attributes.find(
          (a) => a.label.trim().toLowerCase() === "iniciativa",
        )?.value;
        if (raw?.trim() && Number.isFinite(Number(raw))) value = Math.trunc(Number(raw));
      }
    }
    return { entry: { ...entry, initiative: value }, tie };
  });
  return ranked
    .sort(
      (a, b) =>
        b.entry.initiative - a.entry.initiative ||
        ((system === "vtm_v5" && method === "sheet") || (system==="etmos" && method==="roll")
          ? Number(b.entry.kind === "pc") - Number(a.entry.kind === "pc")
          : 0) ||
        b.tie - a.tie,
    )
    .map((x) => x.entry);
}

/** Preserva as posições manuais de NPCs e a prioridade dos outros totais. */
export function resolveOrdemTies(rows: InitiativeEntry[], characters: CharacterData[], rng = Math.random) {
  const sheets = new Map(characters.map((c) => [c.id, c]));
  const groups = new Map<number, number[]>();
  rows.forEach((row, index) => {
    if (!row.characterId || !sheets.has(row.characterId)) return;
    const group = groups.get(row.initiative) ?? [];
    group.push(index);
    groups.set(row.initiative, group);
  });
  const result = [...rows];
  for (const positions of groups.values()) {
    if (positions.length < 2) continue;
    const scores = positions
      .map((index) => {
        const row = rows[index],
          c = sheets.get(row.characterId!)!;
        const sheet = normalizeOrdemData(c.systemData);
        return { row, score: rollOrdemCheck(sheet.attributes.agi, sheet.skills.Iniciativa, rng).total };
      })
      .sort((a, b) => b.score - a.score);
    positions.forEach((index, i) => {
      result[index] = scores[i].row;
    });
  }
  return result;
}
