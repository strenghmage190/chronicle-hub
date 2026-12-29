import { classNex, experienceLevelPath } from "@/lib/systems/ordemEffort";
import { skillCatalog } from "../devkit/ordemSkillCatalog";
import {
  calcOrdemFullStats,
  changeOrdemAttribute,
  changeOrdemNex,
  getOrdemExposureSteps,
  getOrdemMaxRitualCircle,
  legacyLimits,
  normalizeOrdemData,
  ORDEM_ATTRIBUTES,
} from "@/lib/systems/ordem";
import { changedSheetFields } from "@/lib/systems/sheetPatch";
import type { Edition } from "@/lib/systems/ordemEdition";
import { readOrdemDossier } from "./ordemDossierData";

type Data = Record<string, unknown>;
type Progress = { start?: number; spent?: Record<string, string[]> };
type Choice = {
  kind: "attribute" | "skill" | "new";
  at: number;
  count: number;
  cap: number;
  id: string;
  used: string[];
};

function current(data: Data, edition: Edition) {
  const {
    stored: m,
    values,
    basePE, experience, progressionNex,
  } = readOrdemDossier({ name: "", personalNotes: "", systemData: data }, edition);
  const sheet = normalizeOrdemData(data);
  const survivor = edition === "arquivo" && sheet.classe === "Sobrevivente";
  const scope = survivor ? "stages" : "exposure";
  const progress = (data.ordemDossiers as Record<string, Record<string, Progress>>)?.[edition]?.[scope] ?? {};
  const level = survivor ? (sheet.survivorStage ?? 1) : progressionNex;
  const prefix = "ordemDossiers." + edition + ".";
  return { m, values, basePE, sheet, survivor, experience, progress, level, prefix, path: prefix + scope + "." };
}

// Sobrevivendo ao Horror, pp. 30–32. O nome anterior é mantido para fichas salvas.
export function toughBonus(trail: string, stage: number) {
  return ["Durão", "Indomável"].includes(trail) && stage >= 2 ? (stage >= 3 ? 6 : 4) : 0;
}

function legacyChange(state: ReturnType<typeof current>, nex: number, vig: number, pre: number) {
  const { m, values, basePE, prefix } = state;
  const before = legacyLimits(m.nex, values.vig, values.pre),
    after = legacyLimits(nex, vig, pre);
  const patch: Data = {};
  for (const key of ["pv", "san", "pe"] as const) {
    if (after[key] === before[key]) continue;
    const old = key === "pe" ? basePE : m[key === "pv" ? "pvMax" : "sanMax"];
    const max = Math.max(1, old + after[key] - before[key]);
    patch[prefix + (key === "pe" ? "peLimit" : "meters." + key + "Max")] = max;
    if (m[key] > max) patch[prefix + "meters." + key] = max;
  }
  return patch;
}

export function advanceFields(data: Data, edition: Edition, target: number): Data {
  if (edition === "vigilia" || !Number.isInteger(target)) return {};
  const state = current(data, edition);
  const { level, survivor, sheet, values, prefix, path, progress, experience } = state;
  if (experience !== undefined) return target >= 0 && target <= 99 && target !== sheet.nex ? { nex: target } : {};
  if (
    target === level ||
    (survivor ? target < 1 || target > 5 : target < 0 || target > 99 || (target !== 99 && target % 5 !== 0))
  )
    return {};
  const patch: Data = {};
  // Não conceder aumentos retroativos a quem já distribuiu os pontos.
  if (progress.start === undefined) patch[path + "start"] = level;
  if (edition === "legado")
    return {
      ...patch,
      [prefix + "meters.nex"]: target,
      ...legacyChange(state, target, values.vig, values.pre),
    };
  if (!survivor) return { ...patch, ...changedSheetFields(sheet, changeOrdemNex(sheet, target)) };
  const stats = (n: number) => calcOrdemFullStats("Sobrevivente", 0, values.vig, values.pre, n);
  const before = stats(level),
    after = stats(target);
  patch.survivorStage = target;
  patch.nex = 0;
  for (const key of ["pv", "pe", "san", "pd"] as const) {
    const maxKey = `${key}Max` as const,
      now = `${key}Current` as const;
    const bonus = key === "pv" ? toughBonus(sheet.trilha, target) - toughBonus(sheet.trilha, level) : 0;
    const max = Math.max(1, (sheet[maxKey] ?? before[maxKey]) + after[maxKey] - before[maxKey] + bonus);
    patch[maxKey] = max;
    if ((sheet[now] ?? 0) > max) patch[now] = max;
  }
  return patch;
}

export function experienceFields(data: Data, next: number): Data {
  const { sheet, experience, level, path, progress } = current(data, "arquivo");
  if (sheet.classe === "Sobrevivente" || !Number.isInteger(next) || next < 1 || next > 20 ||
      sheet.optionalRules?.nexAndXp === false || next === experience) return {};
  const target = classNex(sheet.nex, next);
  const { nex: ignored, ...stats } = changeOrdemNex({ ...sheet, nex: level }, target);
  return {
    [experienceLevelPath]: next,
    ...(progress.start === undefined && { [path + "start"]: level }),
    ...changedSheetFields(sheet, stats),
  };
}

export function improveFields(data: Data, edition: Edition, key: string, n: number): Data {
  const state = current(data, edition);
  const { sheet, prefix, values, level } = state;
  const attr = ORDEM_ATTRIBUTES.find((a) => a.key === key);
  if (edition === "arquivo" && attr)
    return changedSheetFields(sheet, changeOrdemAttribute({ ...sheet, nex: state.survivor ? sheet.nex : state.level }, attr.key, n));
  if (edition === "legado")
    return {
      [prefix + "values." + key]: n,
      ...legacyChange(state, level, key === "vig" ? n : values.vig, key === "pre" ? n : values.pre),
    };
  return edition === "arquivo" ? { ["skills." + key]: n } : {};
}

// Livro Básico pp. 24–35, Sobrevivendo ao Horror pp. 30–32, Legado pp. 11 e 87–169.
export function progressionFor(data: Data, edition: Edition) {
  const { level, progress, sheet, survivor, values, m, path } = current(data, edition);
  const choices: Choice[] = [];
  const marks: string[] = [];
  const add = (kind: Choice["kind"], at: number, count: number, cap: number) => {
    if (at <= (progress.start ?? level) || at > level) return;
    const id = kind + at,
      used = progress.spent?.[id] ?? [];
    if (count > used.length) choices.push({ kind, at, count, cap, id, used });
  };
  const show = (at: number, label: string) => {
    if (at <= level) marks.push((survivor ? "Estágio " + at : at + "%") + " · " + label);
  };
  const trail = m.identity.trail;
  if (edition === "arquivo") {
    for (const at of survivor ? [3] : [20, 50, 80, 95]) {
      if (progress.spent?.["attribute" + at]?.includes("int")) add("new", at, 1, 5);
    }
  }
  if (survivor) {
    add("attribute", 3, 1, 3);
    if (trail === "Esperto") add("new", 2, 1, 5);
    show(1, "Empenho");
    show(2, trail || "Escolha uma trilha");
    show(3, "Aumento de atributo");
    show(
      4,
      (
        {
          Durão: "Pancada Forte",
          Indomável: "Pancada Forte",
          Esperto: "Entendido",
          Esotérico: "Iniciado · ritual de 1º círculo",
        } as Record<string, string>
      )[trail] ?? "Segunda habilidade de trilha",
    );
    show(5, "Cicatrizado");
  } else if (edition === "arquivo") {
    for (const at of [20, 50, 80, 95]) add("attribute", at, 1, 5);
    for (const at of [35, 70])
      add(
        "skill",
        at,
        values.int + { Combatente: 2, Especialista: 5, Ocultista: 3, Sobrevivente: 0 }[sheet.classe],
        at === 35 ? 10 : 15,
      );
    for (const at of [10, 40, 65, 99]) show(at, trail || "Habilidade de trilha");
    for (const at of [15, 30, 45, 60, 75, 90]) show(at, "Poder de " + sheet.classe);
    show(50, "Versatilidade");
    if (level >= 5 && sheet.classe !== "Ocultista") {
      const grade = getOrdemMaxRitualCircle(level);
      const ability =
        sheet.classe === "Combatente" ? "Ataque especial +" + 5 * grade : "Perito +d" + (4 + 2 * grade);
      marks.push(ability + " · " + (grade + 1) + " PE");
    }
    if (sheet.classe === "Ocultista" && level >= 5)
      marks.push(
        getOrdemExposureSteps(level) +
          2 +
          " rituais de classe · até o " +
          getOrdemMaxRitualCircle(level) +
          "º círculo",
      );
  } else if (edition === "legado") {
    for (const at of [5, 25, 45, 75, 95]) show(at, "Origem · " + (m.identity.origin || "a escolher"));
    for (const at of [15, 35, 55, 65, 85]) show(at, "Treinamento geral");
    for (const at of [10, 20, 30, 40, 50, 60, 70, 80, 90, 99]) show(at, trail || "Poder de trilha");
    show(50, "Afinidade");
    if (trail) {
      add("attribute", 50, 1, 6);
      const late = [
        "Conduíte",
        "Flagelador",
        "Graduado",
        "Intuitivo",
        "Lâmina Paranormal",
        "Possuído",
        "Exorcista",
        "Ventríloquo",
      ].includes(trail);
      const bonus = ["Aniquilador", "Comandante de Campo", "Infiltrador"].includes(trail) ? 2 : 0;
      if (!late) add("skill", 30, 2 * values.int + bonus, 15);
      if (late || trail === "Bibliotecário" || trail === "Operações Especiais")
        add("skill", 80, 2 * values.int, 15);
    }
  }
  choices.sort((a, b) => a.at - b.at);
  return { choices, marks, level, values, survivor, path };
}

export function trailFields(data: Data, trail: string): Data {
  const sheet = normalizeOrdemData(data);
  const stage = sheet.survivorStage ?? 1;
  const bonus = toughBonus(trail, stage) - toughBonus(sheet.trilha, stage);
  if (sheet.classe !== "Sobrevivente" || !bonus) return { trilha: trail };
  const pvMax = Math.max(1, sheet.pvMax + bonus);
  return { trilha: trail, pvMax, pvCurrent: Math.min(pvMax, sheet.pvCurrent) };
}

export function spendChoice(data: Data, edition: Edition, id: string, key: string): Data {
  const { choices, values, path } = progressionFor(data, edition);
  const choice = choices.find((c) => c.id === id);
  if (!choice || choice.used.includes(key)) return {};
  const attr = choice.kind === "attribute";
  const valid = attr
    ? ORDEM_ATTRIBUTES.some((a) => a.key === key)
    : skillCatalog(edition).list.some((s) => s.name === key);
  const before = values[key] ?? 0;
  const next = before + (attr ? 1 : 5);
  if (
    !valid ||
    next > choice.cap ||
    (!attr && before === 0 && choice.kind === "skill" && edition === "arquivo")
  )
    return {};
  return { ...improveFields(data, edition, key, next), [path + "spent." + id]: [...choice.used, key] };
}

export function progressPreview(data: Data, edition: Edition, target: number) {
  const changes = advanceFields(data, edition, target);
  const { m, prefix, basePE, sheet } = current(data, edition);
  const original = edition === "arquivo";
  const stats: [string, number, string][] = [
    ["PV", m.pvMax, original ? "pvMax" : prefix + "meters.pvMax"],
    ["PE", basePE, original ? "peMax" : prefix + "peLimit"],
    ["SAN", m.sanMax, original ? "sanMax" : prefix + "meters.sanMax"],
  ];
  if (original && m.determination) stats.splice(1, 2, ["PD", sheet.pdMax ?? 0, "pdMax"]);
  return stats
    .flatMap(([label, before, key]) =>
      changes[key] === undefined ? [] : [label + " " + before + " → " + changes[key]],
    )
    .join(" · ");
}
