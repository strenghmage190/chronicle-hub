import { gearStats } from "./arsenal";
import type { CampaignSystem } from "@/lib/systems/types";
import { rollAssimilacaoPool, rollV20Pool } from "@/lib/dice/engine";
import { evaluateDiceFormula } from "@/lib/dice/formula";
import { createEmptyHomebrewItem, type CompendiumItem } from "./schema";

export const weaponModels = ["Faca", "Bastão", "Pistola"] as const;
type Model = (typeof weaponModels)[number];

export function createWeapon(
  system: CampaignSystem,
  model: Model = "Faca",
): CompendiumItem {
  const item = createEmptyHomebrewItem(system);
  const ranged = model === "Pistola";
  const blunt = model === "Bastão";
  let attribute = ranged ? "AGI" : "FOR";
  let skill = ranged ? "Pontaria" : "Luta";
  let base = 1;
  let type = "Físico";
  switch (system) {
    case "vtm_v5":
      attribute = ranged ? "Destreza" : "Força";
      skill = ranged ? "Armas de Fogo" : "Armas Brancas";
      base = ranged ? 2 : 1;
      type = "Superficial";
      break;
    case "vtm_v20":
      attribute = "Destreza";
      skill = ranged ? "Armas de Fogo" : "Armas Brancas";
      base = ranged ? 4 : 1;
      type = blunt ? "Contundente" : "Letal";
      break;
    case "etmos":
      attribute="Corpo";
      skill=ranged?"Armas de Longo Alcance":"Armas Brancas";
      type="Ferimentos";
      break;
    case "assimilacao":
      attribute = ranged ? "Percepção" : "Potência";
      skill = "Armas";
      break;
    case "beyonders":
      attribute = ranged ? "Destreza" : "Força";
      skill = ranged ? "Armas de Fogo" : "Armas Brancas";
      break;
    case "ordem_paranormal":
      type = ranged ? "Balístico" : blunt ? "Impacto" : "Corte";
      break;
  }
  return {
    ...item,
    nome: model,
    categoria: "Arma",
    icone: "Swords",
    alcance: ranged ? "À distância" : "Corpo a corpo",
    rolagem: {
      ...item.rolagem,
      exigeTeste: true,
      atributo: attribute,
      pericia: skill,
    },
    arma: {
      danoBase: base,
      somaForca: system === "vtm_v20" && !ranged,
      tipoDano: type,
      formula: ranged ? "2d6" : "1d6",
    },
  };
}

export function assimilationDamageDice(item: CompendiumItem) {
  if (item.sistema !== "assimilacao" || !item.equipamento?.campos["Efeito no conflito"]) return 0;
  const match = item.arma?.formula.match(/^(\d+)d10$/i);
  return match ? Number(match[1]) : 0;
}

export function resolveWeaponDamage(
  item: CompendiumItem,
  margin: number,
  strength: number,
  critical: boolean,
  rng = Math.random,
) {
  const weapon = item.arma;
  if (!weapon) throw new Error("Arma sem perfil de dano.");
  const base = weapon.danoBase;
  const dice = assimilationDamageDice(item);
  if (dice) {
    const roll = rollAssimilacaoPool({ d10Count: dice, keepAll: true, rng });
    const total = roll.totalAdaptacao + roll.totalPressao + roll.totalSucesso;
    return { total, summary: `${total} de dano em ${dice}d10 (${roll.totalSucesso} Sucessos, ${roll.totalAdaptacao} Adaptações, ${roll.totalPressao} Pressões)` };
  }
  if (item.equipamento?.campos["Efeito no conflito"]) throw new Error(item.equipamento.campos["Efeito no conflito"]);
  if (item.sistema === "vtm_v5")
    return {
      total: margin + base,
      summary: `${margin + base} (${margin} de margem + ${base} da arma)`,
    };
  if (item.sistema === "vtm_v20") {
    const pool = base + margin + (weapon.somaForca ? strength : 0);
    const { dice, successes } = rollV20Pool(pool, 6, false, rng);
    return {
      total: successes,
      summary: `${successes} sucesso(s) em ${dice.length}d10 [${dice.join(", ")}], antes da absorção`,
    };
  }
  if (item.sistema === "assimilacao" || item.sistema === "etmos")
    return { total: base, summary: String(base) };
  const formula = gearStats(item).formula + (item.sistema === "ordem_paranormal" && weapon.somaForca ? "+" + strength : "");
  const result = evaluateDiceFormula(formula, {
    criticalMultiplier: critical ? gearStats(item).multiplier : 1,
    rng,
  });
  if (item.sistema === "ordem_paranormal" && item.equipamento?.campos["Munição equipada"] === "Explosiva") {
    const extra = evaluateDiceFormula("2d6",{rng});
    return {...result,total:result.total+extra.total,summary:result.summary+" · Munição " + extra.summary + " · Total " + (result.total+extra.total)};
  }
  return result;
}
