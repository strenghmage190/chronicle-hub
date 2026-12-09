import {
  rollOrdemCheck,
  rollV20Pool,
  rollV5Pool,
  type OrdemRollResult,
  type V20RollResult,
  type V5RollResult,
} from "@/lib/dice/engine";
import { evaluateDiceFormula, type FormulaEvaluationResult } from "@/lib/dice/formula";
import type { CompendiumItem } from "@/lib/compendium/schema";

export interface RolledInstanceOutput {
  id: string;
  tipoInstancia: "dano" | "cura";
  tipoDano: string;
  ignoraResistencia: boolean;
  result: Pick<FormulaEvaluationResult, "summary" | "total">;
}

export interface CompendiumItemRollReport {
  itemNome: string;
  isCritical: boolean;
  testSummary: string | null;
  v5Result?: V5RollResult;
  v20Result?: V20RollResult;
  ordemResult?: OrdemRollResult;
  formulaResult?: FormulaEvaluationResult;
  instances: RolledInstanceOutput[];
  resistanceSummary: string | null;
  costsSummary: string | null;
}

export function executeCompendiumItemRoll(
  item: CompendiumItem,
  options?: {
    variables?: Record<string, number>;
    poolSize?: number;
    hunger?: number;
    difficulty?: number;
    rng?: () => number;
  }
): CompendiumItemRollReport {
  const rng = options?.rng ?? Math.random;
  const vars = options?.variables ?? {};
  const rollCfg = item.rolagem;

  let isCritical = false;
  let testSummary: string | null = null;
  let v5Result: V5RollResult | undefined;
  let v20Result: V20RollResult | undefined;
  let ordemResult: OrdemRollResult | undefined;
  let formulaResult: FormulaEvaluationResult | undefined;

  if (rollCfg.exigeTeste) {
    const mode = rollCfg.modoRolagem;
    if (mode === "pool_v5") {
      const pool = Math.max(1, options?.poolSize ?? (4 + rollCfg.bonusFixo));
      const hunger = Math.max(0, Math.min(5, options?.hunger ?? 1));
      const diff = Math.max(1, options?.difficulty ?? 2);
      v5Result = rollV5Pool(pool, hunger, diff, rng);
      isCritical = v5Result.outcome === "critical" || v5Result.outcome === "messy_critical";
      testSummary = v5Result.summary;
    } else if (mode === "pool_v20") {
      const pool = Math.max(1, options?.poolSize ?? (5 + rollCfg.bonusFixo));
      const diff = Math.max(2, options?.difficulty ?? 6);
      v20Result = rollV20Pool(pool, diff, false, rng);
      isCritical = v20Result.outcome === "critical";
      testSummary = v20Result.summary;
    } else if (mode === "ordem_d20") {
      const attrDice = options?.poolSize ?? (vars[rollCfg.atributo.toUpperCase()] ?? 2);
      const bonus = rollCfg.bonusFixo;
      ordemResult = rollOrdemCheck(attrDice, bonus, rng);
      isCritical = ordemResult.chosen >= rollCfg.margemCritico;
      testSummary = ordemResult.summary;
    } else {
      const expr = rollCfg.formulaDados.trim() || `1d20+${rollCfg.bonusFixo}`;
      formulaResult = evaluateDiceFormula(expr, { variables: vars, rng });
      const firstD20 = formulaResult.diceTerms.find((t) => t.sides === 20)?.rolls[0];
      if (firstD20 !== undefined && firstD20 >= rollCfg.margemCritico) {
        isCritical = true;
      }
      testSummary = formulaResult.summary;
    }
  }

  const critMult = isCritical ? Math.max(1, rollCfg.multiplicadorCritico || 2) : 1;
  const instances: RolledInstanceOutput[] = item.instanciasDanoCura.map((inst) => ({
    id: inst.id,
    tipoInstancia: inst.tipoInstancia,
    tipoDano: inst.tipoDano,
    ignoraResistencia: inst.ignoraResistencia,
    result: evaluateDiceFormula(inst.formula, {
      variables: vars,
      criticalMultiplier: inst.multiplicaCritico ? critMult : 1,
      rng,
    }),
  }));

  const res = rollCfg.resistencia;
  const resistanceSummary =
    res && res.habilitado
      ? `Resistência: ${res.atributoOuPericia || "Teste"} (DT ${res.dtValorOuFormula}) — Sucesso: ${res.efeitoSucesso} | Falha: ${res.efeitoFalha}`
      : null;

  const costsSummary =
    item.custos.length > 0
      ? item.custos.map((c) => `${c.quantidade} ${c.recurso} (${c.porUsoOuTurno})`).join(" · ")
      : null;

  return {
    itemNome: item.nome || "Item sem nome",
    isCritical,
    testSummary,
    v5Result,
    v20Result,
    ordemResult,
    formulaResult,
    instances,
    resistanceSummary,
    costsSummary,
  };
}
