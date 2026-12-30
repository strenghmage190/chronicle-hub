import { ORDEM_CONDITIONS } from "@/lib/systems/ordemRules";
import type { Effect } from "./ordemEffects";
import type { ActivePower } from "./ordemPowers";

// Livro Básico 1.3, pp. 310–312. Mantém as correções desta edição na bancada.
export const conditions = ORDEM_CONDITIONS.map(({name,summary:note}) => ({ name, note, kind: "condition" as const }))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
export const aggravation: Record<string, string> = {
  Abalado: "Apavorado", Fraco: "Debilitado", Debilitado: "Inconsciente", Frustrado: "Esmorecido",
  Fatigado: "Exausto", Exausto: "Inconsciente",
};
export const vitalNames = ["Machucado", "Morrendo", "Perturbado", "Enlouquecendo"];
export function vitalConditions(v: { pv: number; pvMax: number; san: number; sanMax: number;
  determination: boolean; danger: { dying: boolean; mad: boolean } }) {
  const flags = [v.pv * 2 <= v.pvMax, v.danger.dying, !v.determination && v.san * 2 < v.sanMax, v.danger.mad];
  return conditions.filter(c => flags[vitalNames.indexOf(c.name)]);
}

export function addCondition(effects: Effect[], name: string, duration: "Cena" | "Manual" | number): Effect[] {
  const keep = [...effects];
  while (true) {
    const index = keep.findIndex(e => e.kind === "condition" && e.name === name);
    if (index < 0) break;
    if (!aggravation[name]) return keep;
    keep.splice(index, 1);
    name = aggravation[name];
  }
  const condition = conditions.find(c => c.name === name);
  if (!condition || vitalNames.includes(name)) return effects;
  return [...keep, { ...condition, scene: duration !== "Manual", ...(typeof duration === "number" && {rounds:duration}) }];
}

export function tickConditions(effects: Effect[]): Effect[] {
  return effects.flatMap(e => {
    if (!e.rounds) return [e];
    if (e.rounds > 1) return [{...e,rounds:e.rounds-1}];
    if (e.fear==="Paralisia" || e.fear==="Trauma") return [{...e,rounds:0,name:"Abalado",note:"Abalado após a paralisia."}];
    return [];
  });
}

export function conditionState(effects: Effect[]) {
  const names = new Set(effects.filter(e => e.kind === "condition").map(e => e.name));
  const has = (...keys: string[]) => keys.some(k => names.has(k));
  const helpless = has("Indefeso", "Paralisado", "Inconsciente", "Petrificado");
  const exposed = helpless || has("Desprevenido", "Agarrado", "Atordoado", "Cego", "Surpreendido");
  const vulnerable = has("Vulnerável", "Enredado", "Fatigado", "Exausto");
  const physical = has("Debilitado", "Exausto") ? -2 : has("Fraco", "Fatigado") ? -1 : 0;
  const mental = has("Esmorecido") ? -2 : has("Frustrado") ? -1 : 0;
  const wounds:Record<string,number>={};
  for (const {wound} of effects) if (wound) {
    const key=wound+"Wound";
    wounds[key]=(wounds[key]??0)-1;
  }
  const penalty: ActivePower = { name: "Condições", note: "", duration: "Cena", affinity: "", bonuses: {
    ...wounds, ...(has("Medo · Surto de adrenalina") && {attack:5,damage:5}),
    testDice: has("Abalado","Medo · Histeria") ? -1 : 0, pairedDice: has("Apavorado") ? -2 : 0,
    forDice: physical, agiDice: physical, vigDice: physical,
    forSkillDice: has("Cego") ? -2 : 0, agiSkillDice: has("Cego") ? -2 : 0,
    intDice: mental, preDice: mental, ReflexosDice: exposed ? -1 : 0, IniciativaDice: has("Surdo") ? -2 : 0,
    PercepçãoDice: has("Fascinado") ? -2 : has("Ofuscado") ? -1 : 0,
    attackDice: has("Agarrado", "Enredado", "Ofuscado") ? -1 : 0, meleeDice: has("Caído") ? -2 : 0,
  } };
  return {
    penalty, defense: helpless ? -10 : exposed ? -5 : vulnerable ? -2 : 0,
    movement(speed: number) {
      if (has("Imóvel", "Agarrado", "Paralisado")) return 0;
      if (has("Caído")) return 1.5;
      return has("Lento", "Cego", "Enredado", "Exausto") ? Math.floor(speed / 3) * 1.5 : speed;
    },
  };
}
