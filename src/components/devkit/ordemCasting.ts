import { resolve, type Edition, type pool } from "./ordemRoll";

export type RitualFacts = Partial<Record<"execution" | "range" | "target" | "duration" | "resistance" | "damage" | "healing" | "reduction", string>>;

export type GrimoireForm = {
  label: string;
  cost: number;
  text: string;
  facts?: RitualFacts;
  reference?: boolean;
  costLabel?: string;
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
  once?: "cena" | "missão";
  facts?: RitualFacts;
  forms: GrimoireForm[];
};
export type CastingStats = {
  pe: number; pd: number; san: number; sanMax: number; pv: number; pvMax: number;
  determination: boolean; used: string[]; cursed?: boolean; nex?: number;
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
  forms: [{ label: "Ativar", cost: 3, text: "Ganhe uma ação padrão adicional neste turno. Requer dois poderes de Morte." }],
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

export function restriction(art: Art, index: number, stats: CastingStats) {
  if (art.curse && stats.cursed) return "Preparado para o próximo ataque";
  if (art.curse && (stats.nex ?? 0) < 35) return "Requer NEX 35%";
  if (stats.used.includes(art.name)) return art.once === "cena" ? "Usado nesta cena" : "Usado nesta missão";
  if (art.forms[index].cost > (stats.determination ? stats.pd : stats.pe)) return stats.determination ? "PD insuficientes" : "PE insuficientes";
  return "";
}

export function conjurationDifficulty(form: GrimoireForm) {
  return 20 + form.cost;
}

export function conjure(art: Art, index: number, stats: CastingStats, check: ReturnType<typeof pool>, roll: (sides: number) => number) {
  let test = null;
  if (art.circle) {
    const dt = conjurationDifficulty(art.forms[index]);
    const rolls = check.faces.map(roll);
    test = { ...check, dt, rolls, result: resolve(check, rolls, dt) };
  }
  return { ...cast(art, index, stats, test?.result ?? null, roll), test };
}

export function cast(art: Art, index: number, stats: CastingStats, check: { total: number; outcome: string } | null, roll: (sides: number) => number) {
  const { dice, cost, restore, label } = art.forms[index];
  const patch: Partial<CastingStats> = {};
  const expenses: { amount: number; resource: string }[] = [];
  let effect: { faces: number[]; rolls: number[]; total: number; text: string } | null = null;
  const failure = check !== null && check.outcome.startsWith("Falha");
  if (art.curse) patch.cursed = true;
  if (art.once) patch.used = [...stats.used, art.name];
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
  if (dice) {
    const [count, sides, bonus] = dice;
    const results = Array.from({ length: count }, () => roll(sides));
    const total = results.reduce((sum, n) => sum + n, bonus);
    const formula = [...results, ...(bonus ? [bonus] : [])].join(" + ");
    let text;
    if (restore) {
      const gain = Math.min(total, (restore === "pv" ? stats.pvMax : 20) - stats[restore]);
      patch[restore] = stats[restore] + gain;
      text = `+${gain} ${restore.toUpperCase()} · Dados ${formula}`;
    } else {
      const effectName = art.kind === "Relação" ? "PD para o aliado" : label === "Esconderijo" ? label : "Dano";
      text = `${effectName} · ${formula} = ${total}`;
    }
    effect = { faces: results.map(() => sides), rolls: results, total, text };
  }
  const lines = expenses.map(({ amount, resource }) => `−${amount} ${resource}`);
  if (effect) lines.push(effect.text);
  return { patch, lines, failure, effect, expenses: expenses.filter(({ amount }) => amount > 0) };
}
