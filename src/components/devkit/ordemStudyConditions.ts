import { ORDEM_CONDITIONS } from "@/lib/systems/ordemRules";
import type { Effect } from "./ordemEffects";
import type { ActivePower } from "./ordemPowers";

// Livro Básico 1.3, pp. 310–312. Mantém as correções desta edição na bancada.
const book = new Map(ORDEM_CONDITIONS.map(c => [c.name, c.summary]));
for (const [name, note] of Object.entries({
  Asfixiado: "Prenda o ar por VIG rodadas. Depois, Fortitude DT 5 (+5 por teste anterior). Falha causa inconsciência e perda de 1d6 PV por rodada.",
  Caído: "1,5 m de movimento e −2d20 em ataques corpo a corpo. Defesa −5 contra corpo a corpo e +5 contra disparos.",
  Confuso: "No turno, role 1d6. 1 anda em direção aleatória, 2–3 balbucia, 4–5 ataca o mais próximo ou a si mesmo, 6 se recupera.",
  Doente: "Aplique os efeitos da doença contraída.",
  "Em chamas": "1d6 de fogo no início do turno. Apague com ação padrão ou imersão em água.",
  Enlouquecendo: "Três inícios de turno na cena levam à insanidade. Use Socorro ou recupere SAN.",
  Enredado: "Lento, vulnerável e −1d20 em ataques.",
  Envenenado: "Consulte o veneno para efeito e duração. Os danos recorrentes se acumulam.",
  Esmorecido: "−2d20 em testes de INT e PRE.",
  Fascinado: "−2d20 em Percepção. Só pode observar o foco até ser sacudido ou sofrer uma ação hostil.",
  Fatigado: "Fraco e vulnerável. Uma nova aplicação causa exaustão.",
  Imóvel: "Todo deslocamento cai a zero.",
  Inconsciente: "Indefeso e sem ações ou reações. Sacudir para acordar exige uma ação padrão.",
  Morrendo: "Três inícios de turno na cena levam à morte. Use Medicina em Socorro.",
  Ofuscado: "−1d20 em ataques e em Percepção.",
  Pasmo: "Não pode realizar ações.",
  Perturbado: "Abaixo da metade da SAN. Sofre um efeito de insanidade na primeira ocorrência da cena.",
  Petrificado: "Inconsciente e com resistência a dano 10.",
  Sangrando: "No início do turno, Vigor DT 20. Sucesso estabiliza. Falha custa 1d6 PV. Medicina DT 20 também estabiliza.",
  Surdo: "Sem percepção auditiva, −2d20 em Iniciativa e condição ruim para conjurar.",
  Surpreendido: "Desprevenido e sem ações.",
})) book.set(name, note);

export const conditions = [...book].map(([name, note]) => ({ name, note, kind: "condition" as const }))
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
  return [...keep, { ...condition, scene: duration !== "Manual", rounds: typeof duration === "number" ? duration : undefined }];
}

export function tickConditions(effects: Effect[]): Effect[] {
  return effects.flatMap(e => !e.rounds ? [e] : e.rounds > 1 ? [{ ...e, rounds: e.rounds - 1 }] : []);
}

export function conditionState(effects: Effect[]) {
  const names = new Set(effects.filter(e => e.kind === "condition").map(e => e.name));
  const has = (...keys: string[]) => keys.some(k => names.has(k));
  const helpless = has("Indefeso", "Paralisado", "Inconsciente", "Petrificado");
  const exposed = helpless || has("Desprevenido", "Agarrado", "Atordoado", "Cego", "Surpreendido");
  const vulnerable = has("Vulnerável", "Enredado", "Fatigado", "Exausto");
  const physical = has("Debilitado", "Exausto") ? -2 : has("Fraco", "Fatigado") ? -1 : 0;
  const mental = has("Esmorecido") ? -2 : has("Frustrado") ? -1 : 0;
  const penalty: ActivePower = { name: "Condições", note: "", duration: "Cena", affinity: "", bonuses: {
    testDice: has("Abalado") ? -1 : 0, pairedDice: has("Apavorado") ? -2 : 0,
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
