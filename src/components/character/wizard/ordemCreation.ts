import { getOrdemExposureSteps } from "@/lib/systems/ordem";
import { ordemEditions, type Edition } from "@/lib/systems/ordemEdition";
import { catalog } from "../../devkit/ordemInventory";
import { skillCatalog } from "../../devkit/ordemSkillCatalog";

export type Variant = Exclude<Edition, "arquivo">;
export const dieSizes = [4, 6, 8, 10, 12];

export function newAgent(edition: Variant) {
  return {
    name: "", role: "", origin: "", trail: "", level: 1, rank: 0, nex: 5,
    pv: 0, pd: 0, powers: "", gear: [] as string[], photo: "", player: "", private: false,
    values: Object.fromEntries(skillCatalog(edition).attrs.map(a => [a.key, edition === "vigilia" ? 4 : 1])),
  };
}

export type AgentDraft = ReturnType<typeof newAgent>;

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
  const advances = getOrdemExposureSteps(nex) - 1;
  const limits = beta ? { pv, pd } : {
    pv: 10 + 2 * values.vig + advances * (2 + 2 * values.vig),
    pe: 2 + 2 * values.pre + advances * (1 + 2 * values.pre),
    san: 15 + 3 * advances,
  };
  const records = draft.powers.split("\n").map(s => s.trim()).filter(Boolean).map((name, i) => ({
    id: "initial-" + i, section: "powers", name, kind: "Habilidade", book: ordemEditions[edition], text: "",
  }));
  const resources = beta ? { pdLimit: pd, meters: { profile, level, rank, pv, pvMax: pv, pd, determination: true } }
    : { peLimit: limits.pe, meters: { profile, nex, pv: limits.pv, pvMax: limits.pv,
        san: limits.san, sanMax: limits.san, pe: limits.pe, determination: false } };
  const bag = Object.fromEntries(catalog[edition].filter(item => draft.gear.includes(item.name))
    .map(item => [item.name, { quantity: 1, equipped: item.kind === "Arma" }]));
  const data = { ordemEdition: edition, ordemDossiers: { [edition]: { ...resources, values, records, bag } } };
  return { data, limits, points, training, errors };
}
