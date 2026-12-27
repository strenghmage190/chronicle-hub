import type { Edition } from "./ordemRoll";

type Form = {
  label: string;
  cost: number;
  text: string;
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
  forms: Form[];
};
export type CastingStats = {
  pe: number; pd: number; san: number; sanMax: number; pv: number; pvMax: number;
  determination: boolean; used: string[]; cursed?: boolean; nex?: number;
};

const heal: Art = {
  name: "Cicatrização", kind: "Ritual", circle: 1, detail: "Morte · Padrão · Toque",
  forms: [
    { label: "Base", cost: 1, dice: [3, 8, 3], restore: "pv", text: "Recupere 3d8 + 3 PV. Seu corpo envelhece um ano." },
    { label: "Discente", cost: 3, dice: [5, 8, 5], restore: "pv", text: "Recupere 5d8 + 5 PV e envelheça um ano. Requer acesso ao 2º círculo." },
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
    forms: [{ label: "Base", cost: 1, dice: [3, 6, 0],
      text: "Um alvo sofre 3d6 de eletricidade. Fortitude reduz à metade e evita a vulnerabilidade de uma rodada." }],
  }, surge, guide],
  legado: [{
    name: "Translocação Sanguínea", kind: "Ritual", circle: 2, detail: "Sangue · Movimento", glyph: "Teletransporte",
    forms: [
      { label: "Base", cost: 3, text: "Surja junto a um aliado visível em alcance curto, marcado no interlúdio." },
      { label: "Discente", cost: 6, text: "Alcance médio. Escolha um aliado visível entre os marcados no interlúdio." },
    ],
  }, heal, surge, {
    name: "Golpes Amaldiçoados", kind: "Habilidade", detail: "Ocultista · NEX 35%", glyph: "Amaldiçoar Arma com Sangue", curse: true,
    forms: [{ label: "Ativar", cost: 2, text: "Substitua Luta ou Pontaria por Ocultismo no próximo ataque. O efeito termina após a rolagem." }],
  }],
  vigilia: [{
    name: "Runa de Brenna", kind: "Ritual", detail: "Ação livre · Uso único", once: "missão",
    forms: [
      { label: "Vida", cost: 0, restore: "pv", dice: [1, 10, 0], text: "Apague a runa na testa para recuperar 1d10 PV." },
      { label: "Determinação", cost: 0, restore: "pd", dice: [1, 10, 0], text: "Apague a runa na testa para recuperar 1d10 PD." },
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

export function cast(art: Art, index: number, stats: CastingStats, check: { total: number; outcome: string } | null, roll: (sides: number) => number) {
  const { dice, cost, restore, label } = art.forms[index];
  const patch: Partial<CastingStats> = {};
  const lines: string[] = [];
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
    lines.push(stats.determination ? `−${stats.pd - patch.pd!} PD` : `−${cost} PE`);
    if (patch.san !== undefined) lines.push(`−${stats.san - patch.san} SAN`);
    if (patch.sanMax !== undefined) lines.push("−1 SAN máxima");
  }
  if (dice) {
    const [count, sides, bonus] = dice;
    const results = Array.from({ length: count }, () => roll(sides));
    const total = results.reduce((sum, n) => sum + n, bonus);
    const formula = [...results, ...(bonus ? [bonus] : [])].join(" + ");
    if (restore) {
      const gain = Math.min(total, (restore === "pv" ? stats.pvMax : 20) - stats[restore]);
      patch[restore] = stats[restore] + gain;
      lines.push(`+${gain} ${restore.toUpperCase()} · Dados ${formula}`);
    } else {
      const effect = art.kind === "Relação" ? "PD para o aliado" : label === "Esconderijo" ? label : "Dano";
      lines.push(`${effect} · ${formula} = ${total}`);
    }
  }
  return { patch, lines, failure };
}
