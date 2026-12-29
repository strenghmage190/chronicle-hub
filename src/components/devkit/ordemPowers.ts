import { coreBook, hasAffinity, powerElement } from "./ordemCatalogEffects";
import type { Art, CastingStats } from "./ordemCasting";

export function powerInfo(text: string) {
  const fields = new Map<string, string>();
  const parts = text.replace(/\(\*Afinidade:\* (.*?)\)\.?/i, "\nAfinidade: $1").split(/^\s*(?:\*\*)?Afinidade\s*:(?:\*\*)?\s*/im);
  const body = parts.shift()!.split("\n").filter(line => {
    const match = /^(Pré[- ]?requisitos?|Custo|Execução|Ação|Ativação|Alcance|Alvo \/ Área|Duração|Resistência|Dano|Cura|RD|Trilha|Frequência):\s*(.+)$/i.exec(line.trim());
    if (!match) return true;
    const key = match[1].toLowerCase();
    const label = key.startsWith("pré") ? "Pré-requisitos" : key === "rd" ? "RD" : key[0].toUpperCase() + key.slice(1);
    const value = match[2].trim().replace(/\.$/, "");
    const prior = fields.get(label);
    fields.set(label, prior && prior !== value ? prior + " · " + value : value);
    return false;
  }).join("\n").trim();
  const requirement = fields.get("Pré-requisitos");
  fields.delete("Pré-requisitos");
  const explicitCost = fields.get("Custo");
  const cost = explicitCost ?? body.match(/\b(?:gastar?|gaste|custa|consome)\s+(\d+\s*(?:PE|PD|SAN|PV))\b/i)?.[1];
  fields.delete("Custo");
  return { fields, requirement, body, cost, explicitCost, affinity: parts.join("\nAfinidade: ").trim() };
}

export type ActivePower = import("./ordemBonuses").Modifiers & {
  passive?: boolean;
  preparedFear?: "control" | "embrace";
  singleHit?: boolean;
  shield?: number;
  physicalOnly?: boolean;
  name: string;
  note: string;
  affinity: string;
  duration: string;
  rounds?: number;
  protectiveField?: boolean;
};

export function fieldReflexes(active: ActivePower[]) {
  return active.some(item => item.protectiveField && item.affinity === "Energia") ? 5 : 0;
}

export function advancePowerTurn(stats: Pick<CastingStats, "activePowers">) {
  const activePowers: ActivePower[] = [];
  for (const effect of stats.activePowers ?? []) {
    if (effect.duration === "Turno") continue;
    if (effect.rounds == null) activePowers.push(effect);
    else if (effect.rounds > 1) activePowers.push({ ...effect, rounds: effect.rounds - 1 });
  }
  return { activePowers, turnUses: [] as string[] };
}

export function powerActivation(art: Art, index: number, stats: CastingStats) {
  if (art.kind !== "Poder" && art.kind !== "Habilidade") return;
  const form = art.forms[index];
  const info = powerInfo(form.text);
  const element = powerElement(art, stats) ?? art.detail.split(" · ")[0];
  const linked = !!info.affinity && hasAffinity(art, stats);
  const extra = linked ? powerInfo(info.affinity) : undefined;
  const fields = new Map([...info.fields, ...(extra?.fields ?? [])]);
  if (art.book === "Projeto Achromatopsia") {
    if (art.name === "Campo Energético") fields.set("Dano", linked ? "3d8 de Energia" : "1d8 de Energia");
    if (art.name === "Interior Pútrido") fields.set("Dano", linked ? "4d6 de Morte" : "2d6 de Morte");
    if (art.name === "Estática Dentada") fields.set("Dano", linked ? "2d8 de Energia" : "1d6 de Energia");
  }
  // Fórmulas isoladas de poderes são oferecidas para rolagem no gatilho descrito.
  // Não deduz custo, alvo ou multiplicador de frases condicionais.
  if (!form.effects && !form.dice) {
    const damage = [...info.body.matchAll(/\b(\d+d\d+(?:\s*[+-]\s*\d+)?)(?: pontos?)? (?:de )?dano(?: de (Energia|Morte|Sangue|Conhecimento|Impacto|Corte|Perfuração|Químico|Fogo|Mental))?(?! por )/giu)];
    const healing = /(?:cura|curar|recupera|recuperar) (\d+d\d+(?:\s*[+-]\s*\d+)?) (PV|SAN|PE|PD|pontos de vida)\b(?! tempor)/i.exec(info.body);
    if (damage.length === 1 && !fields.has("Dano") && !/por (?:cada|ponto|nível|círculo)|para cada|dano aumenta/i.test(info.body)) {
      const [, dice, type] = damage[0];
      const upgraded = extra?.body.match(/(?:dano|dado de dano) (?:aumenta|muda) para (\d+d\d+)/i)?.[1];
      fields.set("Dano", (upgraded ?? dice) + (type ? " de " + type : ""));
    }
    if (healing && !fields.has("Cura")) fields.set("Cura", healing[1] + " " + (healing[2].length > 3 ? "PV" : healing[2]));
  }
  if (art.book === "Arsenal dos Agentes" && linked) {
    if (art.name === "Dentes Sanguinários") fields.set("Dano", "1d10 de Perfuração");
    if (art.name === "Abraço do Abismo") fields.set("Dano", "2d10 de Morte");
    if (art.name === "Ódio Indesejado") fields.set("Dano", "2d6 Mental");
    if (art.name === "Aumenta o Som!!!") fields.set("Dano", "5d8");
  }
  if (art.book === "OTA · Ordem x Termina" && art.name === "Necromancia") fields.set("Dano", linked ? "2d6+5" : "1d6+2");
  const override = extra?.explicitCost?.match(/^(\d+) (PE|PD)$/i);
  const cost = override && (override[2].toUpperCase() === "PE" || stats.determination) ? Number(override[1]) : form.cost;
  const baseFrequency = info.fields.get("Frequência") ?? info.body;
  const upgrade = extra?.fields.get("Frequência") ?? extra?.body ?? "";
  const frequency = /uma vez por (turno|cena)|1x\/turno/i.test(upgrade) ? upgrade : baseFrequency;
  const once = /uma vez por turno|1x\/turno/i.test(frequency) ? "turno" : art.once ??
    (/uma vez por cena/i.test(frequency) ? "cena" : undefined);
  if (once) fields.set("Frequência", "Uma vez por " + once);
  const description = [info.body, extra?.body].filter(Boolean).join("\n");
  const protectiveField = art.name === "Campo Protetor" && coreBook.test(art.book ?? "") && element === "Energia";
  const duration = art.name === "Arma de Sangue" && coreBook.test(art.book ?? "") ? "Cena" : fields.get("Duração") ?? (protectiveField || once === "turno" || /neste turno|início de seu próximo turno/i.test(description) ? "Turno" :
    /nesta cena|até o (?:fim|final) da cena/i.test(description) ? "Cena" : "");
  const rounds = duration.match(/^(\d{1,3}) rodadas?$/i);
  const note = [description, ...Array.from(fields, ([key, value]) => key + ": " + value)].filter(Boolean).join("\n");
  const effect: ActivePower | undefined = !duration || /instantâne|permanente/i.test(duration) ? undefined : {
    name: art.name, note, affinity: linked ? element : "",
    duration: /^(?:1 )?turno$/i.test(duration) ? "Turno" : duration,
    ...(rounds && { rounds: Number(rounds[1]) }),
    ...(protectiveField && { protectiveField: true }),
  };
  return { info, element, fields, cost, once, linked, effect, note };
}
