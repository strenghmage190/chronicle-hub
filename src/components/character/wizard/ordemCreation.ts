import {
  legacyLimits,
  ORDEM_SKILLS,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemSkillName,
} from "@/lib/systems/ordem";
import { ORDEM_ORIGIN_DETAILS } from "@/lib/systems/ordemCatalogData";
import { getOrdemSkillRules } from "@/lib/systems/wizardRules";
import { ordemEditions, type Edition } from "@/lib/systems/ordemEdition";
import { vocations } from "../gamma";
import { legacyOrigins, trailOptions } from "../../devkit/ordemIdentity";
import { catalog } from "../../devkit/ordemInventory";
import { skillCatalog } from "../../devkit/ordemSkillCatalog";

export type Variant = Exclude<Edition, "arquivo">;
export const dieSizes = [4, 6, 8, 10, 12];
export const VIGILIA_VOCATIONS = vocations;
export const VIGILIA_PROFILES = ["Analista", "Executor", "Vigilante"] as const;
export type VigiliaProfile = (typeof VIGILIA_PROFILES)[number];

export function newAgent(edition: Variant) {
  return {
    name: "", role: "", origin: "", trail: "", level: 1, rank: 0, nex: 5,
    pv: 0, pd: 0, powers: "", gear: [] as string[], photo: "", player: "", private: false,
    values: Object.fromEntries(skillCatalog(edition).attrs.map(a => [a.key, edition === "vigilia" ? 4 : 1])),
  };
}

export type AgentDraft = ReturnType<typeof newAgent>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const asString = (value: unknown, fallback: string) => (typeof value === "string" ? value : fallback);
const asNumber = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** Hidrata rascunho parcial ou corrompido com os valores padrão da edição. */
export function hydrateAgentDraft(edition: Variant, raw: unknown): AgentDraft {
  const base = newAgent(edition);
  if (!isRecord(raw)) return base;

  const values: Record<string, number> = { ...base.values };
  if (isRecord(raw.values)) {
    for (const [key, val] of Object.entries(raw.values)) {
      if (
        key !== "__proto__" &&
        key !== "constructor" &&
        key !== "prototype" &&
        typeof val === "number" &&
        Number.isFinite(val)
      ) {
        values[key] = val;
      }
    }
  }

  return {
    name: asString(raw.name, base.name),
    role: asString(raw.role, base.role),
    origin: asString(raw.origin, base.origin),
    trail: asString(raw.trail, base.trail),
    level: asNumber(raw.level, base.level),
    rank: asNumber(raw.rank, base.rank),
    nex: asNumber(raw.nex, base.nex),
    pv: asNumber(raw.pv, base.pv),
    pd: asNumber(raw.pd, base.pd),
    powers: asString(raw.powers, base.powers),
    gear: Array.isArray(raw.gear) ? raw.gear.filter((item): item is string => typeof item === "string") : base.gear,
    photo: asString(raw.photo, base.photo),
    player: asString(raw.player, base.player),
    private: typeof raw.private === "boolean" ? raw.private : base.private,
    values,
  };
}

/** Cria um rascunho inicial válido e pronto para envio na edição informada. */
export function quickAgent(edition: Variant): AgentDraft {
  const base = newAgent(edition);
  if (edition === "vigilia") {
    return {
      ...base,
      name: "Agente da Vigília",
      role: "Analista",
      origin: "Observador",
      pv: 18,
      pd: 14,
      values: { ...base.values, fis: 6, men: 8, emo: 6, Inspecionar: 8, Percepção: 6 },
    };
  }
  return {
    ...base,
    name: "Agente do Legado",
    origin: legacyOrigins[0] ?? "Acadêmico",
    trail: trailOptions("legado", "")[0] ?? "Adestrador",
    nex: 5,
    values: {
      ...base.values,
      agi: 1,
      for: 1,
      int: 3,
      pre: 2,
      vig: 2,
      Investigação: 10,
      Ocultismo: 10,
      Percepção: 10,
      Vontade: 10,
    },
  };
}

export function prepareAgent(edition: Variant, draft: AgentDraft) {
  const beta = edition === "vigilia";
  const { attrs, list } = skillCatalog(edition);
  const { nex, level, rank, pv, pd } = draft;
  const profile = { origin: draft.origin.trim(), role: beta ? draft.role : "", trail: beta ? "" : draft.trail };
  const values: Record<string, number> = {};
  const errors: Record<string, string[]> = { identity: [], attributes: [], skills: [], resources: [] };
  if (!draft.name.trim()) errors.identity.push("Informe o nome do agente.");
  if (!profile.origin || !(beta ? profile.role : profile.trail)) errors.identity.push(beta
    ? "Preencha o perfil e a vocação." : "Escolha a origem e a trilha.");
  const attributes = attrs.map(({ key }) => values[key] = draft.values[key] ?? (beta ? 4 : 1));
  const points = 9 - attributes.reduce((sum, n) => sum + n, 0);
  const initial = nex === 5;
  if (beta) {
    if (!attributes.every(n => dieSizes.includes(n))) errors.attributes.push("Confira os dados de atributo.");
    if (![pv, pd].every(n => Number.isInteger(n) && n > 0 && n <= 999)) errors.resources.push("Informe os máximos de PV e PD da ficha do playtest.");
  } else if (initial) {
    if (points !== 0) errors.attributes.push(points > 0 ? `Distribua mais ${points} ponto(s).` : `Retire ${-points} ponto(s).`);
    if (attributes.filter(n => !n).length > 1 || attributes.some(n => n > 4)) errors.attributes.push("No início, apenas um atributo pode ser zero e o máximo é 4.");
  }
  let spent = 0;
  for (const { name } of list) {
    const n = draft.values[name] ?? (beta ? 4 : 0);
    values[name] = n;
    if (!(beta ? dieSizes : [0, 5, 10, 15]).includes(n)) errors.skills.push("Confira " + name + ".");
    spent += n / 5;
  }
  // Renascimento Legado, pp. 9 e 11. A progressão posterior depende da trilha.
  const training = beta ? 0 : 2 + 2 * values.int - spent;
  if (!beta && initial && training) errors.skills.push(training > 0 ? `Distribua mais ${training} grau(s).` : `Retire ${-training} grau(s).`);
  const legacy = legacyLimits(nex, values.vig, values.pre);
  const limits = beta ? { pv, pd } : legacy;
  const records = draft.powers.split("\n").map(s => s.trim()).filter(Boolean).map((name, i) => ({
    id: "initial-" + i, section: "powers", name, kind: "Habilidade", book: ordemEditions[edition], text: "",
  }));
  const resources = beta ? { pdLimit: pd, meters: { profile, level, rank, pv, pvMax: pv, pd, determination: true } }
    : { peLimit: legacy.pe, meters: { profile, nex, pv: legacy.pv, pvMax: legacy.pv,
        san: legacy.san, sanMax: legacy.san, pe: legacy.pe, determination: false } };
  const bag = Object.fromEntries(catalog[edition].filter(item => draft.gear.includes(item.name))
    .map(item => [item.name, { quantity: 1, equipped: item.kind === "Arma" }]));
  const data = { ordemEdition: edition, ordemDossiers: { [edition]: { ...resources, values, records, bag } } };
  return { data, limits, points, training, errors };
}

export function quickArquivoPreset(): {
  origem: string;
  classe: OrdemClass;
  nex: number;
  patente: string;
  attributes: Record<OrdemAttributeKey, number>;
  manualSkills: OrdemSkillName[];
} {
  const firstOrigin = ORDEM_ORIGIN_DETAILS[0];
  const originSet = new Set<string>(firstOrigin?.skills ?? []);
  const classe: OrdemClass = "Especialista";
  const attributes: Record<OrdemAttributeKey, number> = {
    agi: 2,
    for: 1,
    int: 2,
    pre: 2,
    vig: 2,
  };
  const { totalNonOriginTarget, mandatoryFixed, mandatoryGroups } = getOrdemSkillRules(
    classe,
    attributes.int,
  );
  const picked = new Set<OrdemSkillName>();
  for (const sk of mandatoryFixed) {
    if (!originSet.has(sk)) picked.add(sk);
  }
  for (const group of mandatoryGroups) {
    const first = group.find((sk) => !originSet.has(sk));
    if (first && !group.some((sk) => originSet.has(sk))) picked.add(first);
  }
  for (const name of ORDEM_SKILLS) {
    if (picked.size >= totalNonOriginTarget) break;
    if (!originSet.has(name)) picked.add(name);
  }
  const manualSkills = [...picked].slice(0, totalNonOriginTarget);
  return {
    origem: firstOrigin?.name ?? "Acadêmico",
    classe,
    nex: 5,
    patente: "Recruta",
    attributes,
    manualSkills,
  };
}
