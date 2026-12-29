import { evaluateDiceFormula, validateDiceFormula } from "@/lib/dice/formula";
import type { Fighter } from "./ordemEncounter";

export type ThreatAction = {
  type: string; name: string; range: string; count: number; test: string; damage: string; effect: string;
};
export type ThreatProfile = {
  vd: number; type: string; size: string; secondary: string[];
  dt: string; mental: string; immune: string; puzzle: string;
  for: number; int: number; pre: number; vig: number;
  fort: number; reflex: number; will: number; perception: number;
  senses: string; speed: number; movement: string;
  skills: { name: string; attr: string; bonus: number }[];
  resist: string; immunity: string; weak: string; passive: string[]; actions: ThreatAction[];
};

export function profile(row: Fighter): ThreatProfile {
  return row.profile ?? {
    vd: 20, type: "Criatura", size: "Médio", secondary: [],
    dt: row.presence.match(/DT\s*(\d+)/i)?.[1] ?? "",
    mental: row.presence.match(/\d+d\d+(?:\s*[+-]\s*\d+)?/i)?.[0] ?? "",
    immune: "", puzzle: "", for: 2, int: 1, pre: 2, vig: 2,
    fort: 0, reflex: 0, will: 0, perception: 0, senses: "", speed: 9, movement: "",
    skills: [], resist: "", immunity: "", weak: "", passive: [], actions: [],
  };
}
export const wound = (max: number) => Math.floor(max / 2);

// Estimativas de bancada. Referências de PV e defesa no PDF Básico 1.3,
// pp. 252, 261, 275, 253, 284, 207, 281 e 264. Ataque varia por criatura.
const samples = [
  [20,36,13,"1d20+5","1d4+1"], [40,60,19,"2d20+5","2d6"],
  [80,160,25,"3d20+10","2d8+10"], [100,180,22,"3d20+10","2d8+10"],
  [200,360,34,"4d20+15","2d12+10"], [280,750,44,"5d20+30","6d12+20"],
  [340,560,48,"5d20+30","6d12+25"], [400,1200,55,"4d20+35","6d12+30"],
] as const;

export function suggestion(vd: number) {
  const [base, hp, defense, test, damage] = samples.reduce((a,b) =>
    Math.abs(b[0]-vd) < Math.abs(a[0]-vd) ? b : a);
  return { base, hp, defense, test, damage };
}

export function rollAction(text: string, test: boolean, rng = Math.random) {
  const formula = (test ? text : text.replace(/\s+[\p{L} ]+$/u, "")).replace(/\s/g,"");
  if (test ? !/^\d*d20([+-]\d+)?$/i.test(formula) : !/^[\d+dD-]+$/.test(formula)) return null;
  if (!validateDiceFormula(formula).valid) return null;
  const result = evaluateDiceFormula(formula, { rng });
  const rolls = result.diceTerms.flatMap(t => t.rolls);
  const total = test ? Math.max(...rolls) + result.flatBonus : result.total;
  return Number.isSafeInteger(total) ? { total, rolls, formula, bonus: result.flatBonus, faces: result.diceTerms.flatMap(t => t.rolls.map(() => t.sides)) } : null;
}
