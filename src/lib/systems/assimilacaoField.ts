import {
  clampTugOfWar,
  getTotalHealthMax,
  type AssimilacaoSheetData as Sheet,
  type AssimilacaoEquipmentItem as Item,
  type AssimilacaoInstinctKey,
  type AssimilacaoAptitude,
} from "./assimilacao";

// Livro Base, p. 62. A escolha e a conclusão formam a mesma alteração da ficha.
export function clarity(d: Sheet, id: string, mutation?: string): Sheet {
  if (!d.purposes.some((p) => p.id === id && p.state === "ativo" && p.text.trim())) return d;
  const purposes = d.purposes.map((p) => (p.id === id ? { ...p, state: "clareza" as const } : p));
  if (mutation) {
    if (!d.mutations.some((m) => m.id === mutation && m.category === "inoportuna" && m.pressures > 0))
      return d;
    return {
      ...d,
      purposes,
      mutations: d.mutations.map((m) =>
        m.id === mutation
          ? {
              ...m,
              pressures: m.pressures - 1,
              neutralized: (m.neutralized ?? 0) + 1,
            }
          : m,
      ),
    };
  }
  if (d.determinationLevel >= 10) return d;
  const tug = clampTugOfWar(d.determinationLevel + 1);
  return {
    ...d,
    ...tug,
    purposes,
    determinationPoints: tug.determinationLevel,
    assimilationPoints: Math.min(d.assimilationPoints, tug.assimilationLevel),
  };
}

export function damage(d: Sheet, value: number): Sheet {
  const healthDamage = Math.min(
    getTotalHealthMax(d.instincts.potencia, d.instincts.resolucao),
    Math.max(0, Math.trunc(value)),
  );
  return {
    ...d,
    healthDamage,
    treatment: healthDamage > d.healthDamage || !healthDamage ? 0 : (d.treatment ?? 0),
  };
}

export type Stat = AssimilacaoInstinctKey | AssimilacaoAptitude;
export function price(d: Sheet, key: Stat) {
  const group = Object.hasOwn(d.instincts, key)
    ? "instincts"
    : Object.hasOwn(d.knowledges, key)
      ? "knowledges"
      : "practices";
  const value = { ...d.instincts, ...d.knowledges, ...d.practices }[key];
  return { value, group, cost: (value + 1) * (group === "instincts" ? 3 : 2) } as const;
}
// Livro Base, p. 248. A mesa confirma a mutação da sessão.
export function advance(d: Sheet, key: Stat, mutated: boolean): Sheet {
  const { value, group, cost } = price(d, key);
  if (value >= 5 || cost > d.xpDisponivel || (group === "instincts" && !mutated)) return d;
  return {
    ...d,
    xpDisponivel: d.xpDisponivel - cost,
    [group]: { ...d[group], [key]: value + 1 },
  };
}

// Livro Base, pp. 94–98. As fichas anteriores guardam o local nas observações.
export const qualities = [
  "Quebrado",
  "Defeituoso",
  "Comprometido",
  "Padrão",
  "Reforçado",
  "Superior",
  "Obra-prima",
];
const legacy = ["Quebrado", "Danificado", "Desgastado", "Intacto"] as const;
export const grade = (i: Item) => i.grade ?? (i.quality ? Math.max(0, legacy.indexOf(i.quality)) : 3);
export function defaultUses(tags: string[]) {
  if (tags.includes("Uso Único") || tags.includes("Explosivo")) return 1;
  if (tags.some((t) => ["Medicinal", "Adrenalina", "Restaurador"].includes(t))) return 6;
  if (tags.includes("Armadura")) return 3;
  return tags.includes("Protetivo") ? 1 : null;
}
export function uses(i: Item) {
  if (i.uses !== undefined) return i.uses;
  const tags = i.perfilArsenal?.tags ?? [];
  const suggested = defaultUses(tags);
  if (suggested !== null) return suggested;
  return [i.name, ...tags].some((label) => /\b(restaurador|medicinal|adrenalina)\b/i.test(label)) ? 6 : null;
}
export const maxUses = (i: Item) =>
  i.maxUses ?? Math.max(uses(i) ?? 0, defaultUses(i.perfilArsenal?.tags ?? []) ?? 6);
export function setGrade(i: Item, n: number): Item {
  return {
    ...i,
    grade: n,
    quality: legacy[Math.min(3, n)],
    wear: 0,
    bonuses: Math.min(i.bonuses ?? 0, Math.max(0, n - 3)),
  };
}
export function wear(i: Item): Item {
  const n = grade(i);
  if (!n) return i;
  const spent = (i.wear ?? 0) + 1;
  return spent >= n ? setGrade(i, n - 1) : { ...i, wear: spent };
}
export const place = (i: Item) => i.place ?? (/^Corpo\s*·/i.test(i.notes) ? "body" : "bag");
export const size = (i: Item) =>
  i.size ??
  (i.perfilArsenal?.tags?.some((t) => /^discreto$/i.test(t))
    ? 0
    : i.perfilArsenal?.tags?.some((t) => /^pesado$/i.test(t))
      ? 2
      : 1);
export function inventory(items: Item[]) {
  const count = (where: string) => items.reduce((n, i) => n + (place(i) === where ? size(i) : 0), 0);
  return {
    body: count("body"),
    bag: count("bag"),
    capacity: 6 + items.reduce((n, i) => n + 2 * (i.room ?? 0), 0),
  };
}
