import { coreBook, luckyRoll, requiredNex } from "./ordemCatalogEffects";
import { bonus, activeEffect, effectChoices, type EffectTarget } from "./ordemBonuses";
import { powerActivation, type ActivePower } from "./ordemPowers";
import { ritualEffectFromField, rollRitualEffect, type RitualEffect } from "@/lib/systems/ordemRitualEffects";
import { getOrdemMaxRitualCircle } from "@/lib/systems/ordem";
import { resolve, type Edition, type pool } from "./ordemRoll";

export type RitualFacts = Partial<Record<"execution" | "range" | "target" | "duration" | "resistance" | "damage" | "healing" | "reduction", string>>;

export type GrimoireForm = {
  label: string;
  cost: number;
  text: string;
  facts?: RitualFacts;
  reference?: boolean;
  costLabel?: string;
  effects?: RitualEffect[];
  dice?: [number, number, number];
  restore?: "pv" | "pd";
};
export type Art = {
  name: string;
  kind: "Ritual" | "Poder" | "Habilidade" | "Pavor" | "Relação";
  detail: string;
  glyph?: string;
  group?: string;
  book?: string;
  branch?: string;
  reference?: boolean;
  circle?: number;
  curse?: boolean;
  once?: "cena" | "missão" | "turno";
  facts?: RitualFacts;
  forms: GrimoireForm[];
};
export type CastingStats = {
  pdLimit?:number; healingBonus?:number;
  pe: number; pd: number; san: number; sanMax: number; pv: number; pvMax: number;
  powerElements?: Record<string,string>;
  activePowers?: ActivePower[]; turnUses?: string[];
  determination: boolean; used: string[]; cursed?: boolean; affinity?: string; nex?: number; progressionNex?: number;
};

const heal: Art = {
  name: "Cicatrização", kind: "Ritual", circle: 1, detail: "Morte · Padrão · Toque", facts: { execution: "Padrão", range: "Toque" },
  forms: [
    { label: "Base", cost: 1, dice: [3, 8, 3], facts: { healing: "3d8 + 3 PV" }, restore: "pv", text: "Recupere 3d8 + 3 PV. Seu corpo envelhece um ano." },
    { label: "Discente", cost: 3, dice: [5, 8, 5], facts: { healing: "5d8 + 5 PV" }, restore: "pv", text: "Recupere 5d8 + 5 PV e envelheça um ano. Requer acesso ao 2º círculo." },
    { label: "Verdadeiro", cost: 10, reference: true,
      facts: { range: "Curto", target: "Seres escolhidos", healing: "7d8 + 7 PV" },
      text: "Recupera PV dos seres escolhidos, que envelhecem um ano. Requer 4º círculo e afinidade com Morte." },
  ],
};
const surge: Art = {
  name: "Surto Temporal", kind: "Poder", detail: "Morte · No seu turno", glyph: "Eco Espiral", once: "cena",
  forms: [{ label: "Ativar", cost: 3, text: "Pré-requisitos: Morte 2\nGanhe uma ação padrão adicional neste turno.\nAfinidade: O limite passa de uma vez por cena para uma vez por turno." }],
};
const guide: Art = {
  name: "Guiado pelo Paranormal", kind: "Habilidade", detail: "Ocultista · Investigação", glyph: "Terceiro Olho", once: "cena",
  forms: [{ label: "Ativar", cost: 2, text: "Realize uma ação de investigação adicional nesta cena." }],
};

export const grimoire: Record<Edition, Art[]> = {
  arquivo: [heal, {
    name: "Eletrocussão", kind: "Ritual", circle: 1, detail: "Energia · Padrão · Curto",
    facts: { execution: "Padrão", range: "Curto", target: "Um alvo", resistance: "Fortitude reduz à metade", damage: "3d6 de eletricidade" },
    forms: [
      { label: "Base", cost: 1, dice: [3, 6, 0],
        text: "Um alvo sofre 3d6 de eletricidade. Fortitude reduz à metade e evita a vulnerabilidade de uma rodada." },
      { label: "Discente", cost: 3, reference: true, facts: { target: "Linha de 30 m", damage: "6d6 de Energia" },
        text: "O raio atinge seres e objetos livres na linha. Requer 2º círculo." },
      { label: "Verdadeiro", cost: 6, reference: true,
        facts: { target: "Alvos escolhidos", damage: "8d6 de Energia por alvo" },
        text: "Dispara um relâmpago contra cada alvo escolhido. Requer 3º círculo." },
    ],
  }, surge, guide],
  legado: [{
    name: "Translocação Sanguínea", kind: "Ritual", circle: 2, detail: "Sangue · Movimento", glyph: "Teletransporte",
    facts: { execution: "Movimento", target: "Aliado visível marcado no interlúdio" },
    forms: [
      { label: "Base", cost: 3, facts: { range: "Curto" }, text: "Surja junto a um aliado visível em alcance curto, marcado no interlúdio." },
      { label: "Discente", cost: 6, facts: { range: "Médio" }, text: "Surja junto a um aliado visível em alcance médio. Escolha um entre os marcados no interlúdio." },
      { label: "Verdadeiro", cost: 8, reference: true,
        facts: { execution: "Reação", range: "Curto", target: "Você · junto a um aliado marcado" },
        text: "Transloque-se para um espaço adjacente a um aliado marcado no interlúdio, mesmo sem vê-lo. Requer 3º círculo e afinidade com Sangue." },
    ],
  }, heal, surge, {
    name: "Golpes Amaldiçoados", kind: "Habilidade", detail: "Ocultista · NEX 35%", glyph: "Amaldiçoar Arma com Sangue", curse: true,
    forms: [{ label: "Ativar", cost: 2, text: "Substitua Luta ou Pontaria por Ocultismo no próximo ataque. O efeito termina após a rolagem." }],
  }],
  vigilia: [{
    name: "Runa de Brenna", kind: "Ritual", detail: "Ação livre · Uso único", once: "missão", facts: { execution: "Ação livre" },
    forms: [
      { label: "Vida", cost: 0, restore: "pv", dice: [1, 10, 0], facts: { healing: "1d10 PV" }, text: "Apague a runa na testa para recuperar 1d10 PV." },
      { label: "Determinação", cost: 0, restore: "pd", dice: [1, 10, 0], facts: { healing: "1d10 PD" }, text: "Apague a runa na testa para recuperar 1d10 PD." },
      { label: "Esconderijo", cost: 0, dice: [1, 10, 0], text: "Apague a runa e obtenha um dado de esconderijo de 1d10." },
    ],
  }, {
    name: "Controlando o Pavor", kind: "Pavor", detail: "Antes do teste", glyph: "Cinerária",
    forms: [{ label: "Ativar", cost: 1, text: "Reduza o dado de pavor em um passo antes de testar." }],
  }, {
    name: "Abraçando o Pavor", kind: "Pavor", detail: "Antes do teste", glyph: "Espirais da Perdição",
    forms: [{ label: "Ativar", cost: 5, text: "Converta seu dado de pavor em um dado bônus para o teste." }],
  }, {
    name: "Vínculo", kind: "Relação", detail: "Grau 2 · Motivação", glyph: "Vínculo de Sangue 1", once: "missão",
    forms: [{ label: "Invocar", cost: 0, dice: [2, 4, 0], text: "Descreva a relação e gaste uma ação. A outra pessoa recupera 2d4 PD." }],
  }],
};

export function consultationReason(art: Art, form: GrimoireForm, stats: CastingStats) {
  if (art.reference) return "Custo ou recurso a confirmar na mesa";
  if (!form.reference) return "";
  const requirement = form.text.match(/Re\s*quer[^.\n]*/i)?.[0].replace("°", "º").replace(/^Re\s*quer/i, "Requer").trim();
  const circle = requirement?.match(/([1-4])º círculo/i)?.[1];
  const affinity = requirement?.match(/afinidade com (\p{L}+)/iu)?.[1] ??
    (/e afinidade$/i.test(requirement ?? "") ? art.detail.split(" · ")[0] : undefined);
  const fixed = /^\d+ (PE|PD)$/.test(form.costLabel ?? "");
  const meetsAffinity = (element: string) => ((stats.nex ?? 0) >= 50 && stats.affinity?.toLowerCase() === element.toLowerCase()) ||
    !!stats.activePowers?.some(e => e.bonuses?.["affection" + element]);
  if (fixed && /^Requer afinidade(?: com \p{L}+)?$/iu.test(requirement ?? "") &&
      meetsAffinity(affinity ?? art.detail.split(" · ")[0])) return "";
  if (!requirement && fixed && ((art.book?.endsWith("Sobrevivendo ao Horror") && art.name === "Mutar") ||
      (art.book === "Biblioteca Ritualística" && ["Limpeza Prática","Olhar Estático","Manto Cadavérico","Ritmo de Combate"].includes(art.name)))) return "";
  if (!requirement && fixed && art.kind === "Ritual" && coreBook.test(art.book ?? "") &&
      art.book !== "Ficha clássica" && !/permanentemente|pré-requisito|afinidade|círculo/i.test(form.text)) return "";
  if (circle && getOrdemMaxRitualCircle(stats.progressionNex ?? stats.nex ?? 0) >= Number(circle) &&
      (!affinity || meetsAffinity(affinity)) &&
      (!form.costLabel || /^\d+ (PE|PD)$/.test(form.costLabel)) &&
      /^Requer (?:acesso ao )?[1-4]º círculo(?: e afinidade(?: com \p{L}+)?)?$/iu.test(requirement!)) return "";
  return requirement || "Resolva os requisitos e o custo na mesa";
}

export function rollEffects(art: Art, index: number, roll: (sides: number) => number, maximize = false) {
  const form = art.forms[index];
  const facts = { ...art.facts, ...form.facts };
  if (effectChoices(art).weapon) return [];
  const specs = form.effects ?? [];
  if (art.name === "Deflagração de Energia" && coreBook.test(art.book ?? "")) {
    const spec = { formula: "3d10", damageType: "Energia", half: true };
    const result = rollRitualEffect(spec, maximize ? sides => sides : roll)!;
    const total = result.total * 10;
    return [{ ...result, total, half: total / 2, spec: { ...spec, formula: "3d10 × 10" },
      text: "Dano de Energia · 3d10 × 10 = " + total + " · Metade " + total / 2 }];
  }
  if (!form.effects && form.dice) {
    const [n, sides, bonus] = form.dice;
    specs.push({ formula: n + "d" + sides + (bonus ? (bonus > 0 ? "+" : "") + bonus : ""),
      resource: form.restore === "pv" ? "PV" : form.restore === "pd" ? "PD" : undefined,
      damageType: facts.damage?.split(/ de /)[1] });
  } else if (!form.effects && art.kind === "Ritual") {
    for (const key of ["damage", "healing"] as const) {
      if (key === "damage" && facts.damage?.startsWith("+") && !/instantâne/i.test(facts.duration ?? "")) continue;
      const spec = ritualEffectFromField(facts[key] ?? "", key === "healing");
      if (spec) specs.push(spec);
    }
  }
  return specs.map(spec => rollRitualEffect(spec.resource ? spec : {
    ...spec, half: spec.half ?? (/metade/i.test(facts.resistance ?? "") && !/resistência para .nenhuma/i.test(form.text)),
    drainRatio: spec.drainRatio ?? (/^Hemofagia$/i.test(art.name) && !facts.healing ? 0.5 : undefined),
  }, maximize && !spec.resource ? sides => sides : roll)).filter(effect => effect != null);
}

export function restriction(art: Art, index: number, stats: CastingStats) {
  const nex = requiredNex(art);
  const availableNex = /paranormal/i.test(art.group ?? "") ? stats.nex : stats.progressionNex ?? stats.nex;
  if ((coreBook.test(art.book ?? "") || art.book === "Renascimento" || art.book === "Sobrevivendo ao Horror")
      && nex > (availableNex ?? 0)) return "Requer NEX " + nex + "%";
  if (coreBook.test(art.book ?? "") && art.name === "Sangue Fervente" && (!stats.pv || stats.pv * 2 > stats.pvMax)) return "Requer estar machucado";
  if (art.kind === "Pavor" && stats.activePowers?.some(p => p.preparedFear)) return "Pavor já preparado";
  if (art.curse && stats.cursed) return "Preparado para o próximo ataque";
  if (art.curse && (stats.nex ?? 0) < 35) return "Requer NEX 35%";
  const power = powerActivation(art, index, stats);
  if (power?.effect?.protectiveField && stats.activePowers?.some(effect => effect.protectiveField)) return "Campo Protetor ativo";
  if (stats.turnUses?.includes(art.name)) return "Usado neste turno";
  if (stats.used.includes(art.name)) return (power?.once ?? art.once) !== "missão" ? "Usado nesta cena" : "Usado nesta missão";
  if ((power?.cost ?? art.forms[index].cost) > (stats.determination ? stats.pd : stats.pe)) return stats.determination ? "PD insuficientes" : "PE insuficientes";
  return "";
}

export function conjurationDifficulty(form: GrimoireForm) {
  return 20 + form.cost;
}

export function conjure(art: Art, index: number, stats: CastingStats, check: ReturnType<typeof pool>, roll: (sides: number) => number, target?: EffectTarget) {
  let test = null;
  if (art.circle) {
    const dt = conjurationDifficulty(art.forms[index]);
    const rolls = check.faces.map(luckyRoll(roll, stats.activePowers ?? [], !!target?.lucky, true));
    test = { ...check, dt, rolls, result: resolve(check, rolls, dt) };
  }
  return { ...cast(art, index, stats, test?.result ?? null, roll, target), test };
}

export function cast(art: Art, index: number, stats: CastingStats, check: { total: number; outcome: string } | null, roll: (sides: number) => number, target?: EffectTarget) {
  const { restore, label } = art.forms[index];
  const power = powerActivation(art, index, stats);
  const cost = power?.cost ?? art.forms[index].cost;
  const patch: Partial<CastingStats> = {};
  const expenses: { amount: number; resource: string }[] = [];
  const failure = check !== null && check.outcome.startsWith("Falha");
  if (art.curse) patch.cursed = true;
  if (art.book === "Projeto Achromatopsia" && art.name === "Absorver Hemoglobina" && !target?.other) {
    const gain = Math.max(0, Math.trunc(target?.vigor ?? 0)) * (power?.linked ? 2 : 1);
    patch.pv = Math.min(stats.pvMax, stats.pv + gain);
  }
  if (art.kind === "Pavor") {
    patch.activePowers = [...(stats.activePowers ?? []).filter(p => !p.preparedFear), {
      name: art.name, note: art.forms[index].text, duration: "Próximo ataque", affinity: "",
      preparedFear: art.name === "Controlando o Pavor" ? "control" : "embrace",
    }];
  }
  const applied = activeEffect(art, index, power, target);
  if (applied?.duration === "1d4 rodadas") {
    applied.rounds = roll(4);
    applied.duration = applied.rounds === 1 ? "1 rodada" : applied.rounds + " rodadas";
  }
  if (applied?.bonuses?.shieldDice) {
    const dice = Array.from({ length: applied.bonuses.shieldDice }, () => roll(6));
    applied.shield = dice.reduce((sum, n) => sum + n, 0);
    applied.note += "\nPV temporários · " + dice.join(" + ");
    delete applied.bonuses.shieldDice;
  }
  if (applied) patch.activePowers = [...(stats.activePowers ?? []).filter(item =>
    item.passive || item.name !== applied.name || !!item.singleHit !== !!applied.singleHit || item.weapon !== applied.weapon || !!item.ritual !== !!applied.ritual), applied];
  if (power?.once === "turno") patch.turnUses = [...(stats.turnUses ?? []), art.name];
  else if (art.once || power?.once) patch.used = [...stats.used, art.name];
  if (cost) {
    if (stats.determination) patch.pd = Math.max(0, stats.pd - cost * (failure ? 2 : 1));
    else {
      patch.pe = stats.pe - cost;
      if (failure) {
        patch.san = Math.max(0, stats.san - cost);
        if (check.total <= 15 + cost && stats.sanMax > 1) patch.sanMax = Math.max(1, stats.sanMax - 1);
      }
    }
    expenses.push(stats.determination ? { amount: stats.pd - patch.pd!, resource: "PD" } : { amount: cost, resource: "PE" });
    if (patch.san !== undefined) expenses.push({ amount: stats.san - patch.san, resource: "SAN" });
    if (patch.sanMax !== undefined) expenses.push({ amount: stats.sanMax - patch.sanMax, resource: "SAN máxima" });
  }
  const effects = rollEffects(art, index, luckyRoll(roll, stats.activePowers ?? [], !!target?.lucky, false), art.kind === "Ritual" && bonus(stats.activePowers ?? [], ["maxDamage"]) > 0);
  const effect = effects[0] ?? null;
  if (effect && (restore || (!art.circle && !art.forms[index].effects))) {
    const { total, rolls, bonus } = effect;
    const formula = [...rolls, ...(bonus ? [bonus] : [])].join(" + ");
    let text;
    if (restore) {
      const gain = Math.max(0, Math.min(total+(stats.healingBonus??0), (restore === "pv" ? stats.pvMax : stats.pdLimit??20) - stats[restore]));
      patch[restore] = stats[restore] + gain;
      text = `+${gain} ${restore.toUpperCase()} · Dados ${formula}${stats.healingBonus?" + "+stats.healingBonus+" de Curandeiro":""}`;
    } else {
      const effectName = art.kind === "Relação" ? "PD para o aliado" : label === "Esconderijo" ? label : "Dano";
      text = `${effectName} · ${formula} = ${total}`;
    }
    effect.text = text;
  }
  const lines = expenses.map(({ amount, resource }) => `−${amount} ${resource}`);
  lines.push(...effects.map(item => item.text));
  return { patch, lines, failure, applied, power, effect, effects, restored: patch.pv == null ? 0 : patch.pv - stats.pv, expenses: expenses.filter(({ amount }) => amount > 0) };
}
