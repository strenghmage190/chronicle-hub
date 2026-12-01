export type FormulaRng = () => number;

export interface FormulaValidationResult {
  valid: boolean;
  error?: string;
  normalized: string;
}

export interface RolledDiceTerm {
  count: number;
  sides: number;
  rolls: number[];
  subtotal: number;
}

export interface FormulaEvaluationResult {
  formula: string;
  total: number;
  diceTerms: RolledDiceTerm[];
  flatBonus: number;
  criticalMultiplier: number;
  summary: string;
}

const VALID_VAR_RE = /^[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]*$/;
const DICE_TERM_RE = /^(\d*)d(\d+)$/i;

function splitSignedTokens(raw: string): { sign: 1 | -1; token: string }[] | null {
  const cleaned = raw.replace(/\s+/g, "");
  if (!cleaned) return null;

  const tokens: { sign: 1 | -1; token: string }[] = [];
  let idx = 0;
  let currentSign: 1 | -1 = 1;

  if (cleaned[0] === "+" || cleaned[0] === "-") {
    currentSign = cleaned[0] === "-" ? -1 : 1;
    idx = 1;
  }

  let start = idx;
  for (let i = idx; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === "+" || ch === "-") {
      const part = cleaned.slice(start, i);
      if (!part) return null;
      tokens.push({ sign: currentSign, token: part });
      currentSign = ch === "-" ? -1 : 1;
      start = i + 1;
    }
  }
  const last = cleaned.slice(start);
  if (!last) return null;
  tokens.push({ sign: currentSign, token: last });
  return tokens;
}

/**
 * Validates a dice formula such as `2d8+FOR`, `1d12+2`, `d20-1`, or `5`.
 */
export function validateDiceFormula(formula: string): FormulaValidationResult {
  const trimmed = formula.trim();
  if (!trimmed) {
    return { valid: false, error: "Fórmula vazia.", normalized: "" };
  }

  const parts = splitSignedTokens(trimmed);
  if (!parts || parts.length === 0) {
    return { valid: false, error: "Sintaxe inválida (verifique operadores + / -).", normalized: trimmed };
  }

  const normalizedParts: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const { sign, token } = parts[i];
    const prefix = i === 0 ? (sign === -1 ? "-" : "") : sign === -1 ? " - " : " + ";

    const diceMatch = token.match(DICE_TERM_RE);
    if (diceMatch) {
      const count = diceMatch[1] ? Number.parseInt(diceMatch[1], 10) : 1;
      const sides = Number.parseInt(diceMatch[2], 10);
      if (!Number.isFinite(count) || count < 1 || count > 50) {
        return {
          valid: false,
          error: `Quantidade de dados inválida em "${token}" (use entre 1 e 50).`,
          normalized: trimmed,
        };
      }
      if (!Number.isFinite(sides) || sides < 2 || sides > 1000) {
        return {
          valid: false,
          error: `Lados do dado inválidos em "${token}" (use d2 até d1000).`,
          normalized: trimmed,
        };
      }
      normalizedParts.push(`${prefix}${count}d${sides}`);
      continue;
    }

    if (/^\d+$/.test(token)) {
      const val = Number.parseInt(token, 10);
      if (val > 9999) {
        return { valid: false, error: `Constante muito alta: "${token}".`, normalized: trimmed };
      }
      normalizedParts.push(`${prefix}${val}`);
      continue;
    }

    if (VALID_VAR_RE.test(token)) {
      normalizedParts.push(`${prefix}${token.toUpperCase()}`);
      continue;
    }

    return {
      valid: false,
      error: `Termo não reconhecido: "${token}". Use XdY, números ou siglas de atributo (ex: FOR, AGI).`,
      normalized: trimmed,
    };
  }

  return { valid: true, normalized: normalizedParts.join("") };
}

/**
 * Evaluates a validated dice formula. Multiplies only dice counts when criticalMultiplier > 1.
 */
export function evaluateDiceFormula(
  formula: string,
  options?: {
    variables?: Record<string, number>;
    criticalMultiplier?: number;
    rng?: FormulaRng;
  }
): FormulaEvaluationResult {
  const check = validateDiceFormula(formula);
  if (!check.valid) {
    throw new Error(check.error ?? "Fórmula inválida.");
  }

  const rng = options?.rng ?? Math.random;
  const critMult = Math.max(1, Math.min(5, Math.trunc(options?.criticalMultiplier ?? 1)));
  const rawVars = options?.variables ?? {};
  const vars: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawVars)) {
    vars[k.toUpperCase()] = Number.isFinite(v) ? Math.trunc(v) : 0;
  }

  const parts = splitSignedTokens(check.normalized)!;
  const diceTerms: RolledDiceTerm[] = [];
  let flatBonus = 0;
  let diceTotal = 0;

  for (const { sign, token } of parts) {
    const diceMatch = token.match(DICE_TERM_RE);
    if (diceMatch) {
      const baseCount = diceMatch[1] ? Number.parseInt(diceMatch[1], 10) : 1;
      const effectiveCount = baseCount * critMult;
      const sides = Number.parseInt(diceMatch[2], 10);
      const rolls = Array.from({ length: effectiveCount }, () => Math.floor(rng() * sides) + 1);
      const subtotal = rolls.reduce((acc, r) => acc + r, 0) * sign;
      diceTotal += subtotal;
      diceTerms.push({ count: effectiveCount, sides, rolls, subtotal });
    } else if (/^\d+$/.test(token)) {
      flatBonus += Number.parseInt(token, 10) * sign;
    } else {
      const varVal = vars[token.toUpperCase()] ?? 0;
      flatBonus += varVal * sign;
    }
  }

  const total = diceTotal + flatBonus;
  const diceStr = diceTerms.map((t) => `${t.count}d${t.sides}[${t.rolls.join(",")}]`).join(" + ");
  const flatStr =
    flatBonus === 0 ? "" : flatBonus > 0 ? ` + ${flatBonus}` : ` - ${Math.abs(flatBonus)}`;
  const critTag = critMult > 1 ? ` (Crítico ×${critMult})` : "";

  return {
    formula: check.normalized,
    total,
    diceTerms,
    flatBonus,
    criticalMultiplier: critMult,
    summary: `${diceStr || "0"}${flatStr} = ${total}${critTag}`.trim(),
  };
}
