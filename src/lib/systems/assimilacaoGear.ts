import type { AssimilacaoEquipmentItem as Item } from "./assimilacao";
import { defaultUses, grade, inventory, place, size, uses } from "./assimilacaoField";
import type { DiceRollRequest } from "../dice/dispatch";

export type Location = "body" | "bag" | "discrete";
type Strike = NonNullable<Item["strike"]>;
export const locations = { body: "Corpo", bag: "Mochila", discrete: "Discreto" };
export const locationOf = (item: Item): Location => (size(item) ? place(item) : "discrete");

// Livro Base, pp. 96–98. Só Espaçoso pode se acumular.
export const traits = {
  Frágil: -1,
  Improvisado: -1,
  Pesado: -1,
  "Uso Único": -1,
  Ágil: 1,
  Discreto: 1,
  Espaçoso: 1,
  Iluminador: 1,
  Letal: 1,
  Protetivo: 1,
  Restaurador: 1,
  Eficiente: 2,
  Durável: 2,
  Adrenalina: 3,
  Armadura: 3,
  Explosivo: 4,
  Inflamável: 4,
  Medicinal: 4,
} as const;
type Trait = keyof typeof traits;
export const tagsOf = (i: Item) => i.perfilArsenal?.tags ?? [];
export const scarcity = (i: Item) =>
  [...new Set(tagsOf(i))].reduce(
    (n, t) => n + (t !== "Espaçoso" && Object.hasOwn(traits, t) ? traits[t as Trait] : 0),
    i.room ?? 0,
  );
export const blankStrike: Strike = { instinct: "potencia", range: "Corpo a corpo", count: 1, die: "d10" };
// Valores de jogo sugeridos para a mesa. O livro não fixa o dano individual de cada arma.
function artifact(name: string, category: Item["category"], tags: Trait[], count = 0, room = 0): Item {
  const ranged = ["Revólver", "Granada", "Lança-chamas"].includes(name);
  return {
    id: name,
    name,
    category,
    quality: "Intacto",
    grade: 3,
    notes: "",
    room,
    perfilArsenal: { tags },
    uses: defaultUses(tags),
    strike: count
      ? {
          ...blankStrike,
          count,
          instinct: tags.includes("Ágil") ? "reacao" : ranged ? "percepcao" : "potencia",
          range: ranged ? "Distância" : "Corpo a corpo",
        }
      : null,
  };
}
export const artifacts = [
  artifact("Faca de Combate", "Arma", ["Ágil"], 1),
  artifact("Machado de Guerra", "Arma", ["Letal"], 2),
  artifact("Katana", "Arma", ["Ágil", "Eficiente"], 2),
  artifact("Revólver", "Arma", ["Letal", "Eficiente"], 2),
  artifact("Taco de Baseball com Pregos", "Arma", ["Improvisado", "Letal"], 1),
  artifact("Escudo Anti-tumulto", "Proteção", ["Protetivo"]),
  artifact("Escudo Tático", "Proteção", ["Protetivo", "Durável"]),
  artifact("Colete Tático", "Proteção", ["Armadura"]),
  artifact("Cota de Malha Longa", "Proteção", ["Armadura", "Pesado"]),
  artifact("Lanterna", "Equipamento", ["Iluminador", "Discreto"]),
  artifact("Mochila de Acampamento", "Equipamento", ["Espaçoso"], 0, 2),
  artifact("Caneta de Adrenalina", "Consumível/Médico", ["Adrenalina"]),
  artifact("Barras de Nutrientes Especiais", "Consumível/Médico", ["Restaurador"]),
  artifact("Kit de Primeiros Socorros", "Consumível/Médico", ["Uso Único", "Medicinal"]),
  artifact("Mala de Médico de Combate", "Consumível/Médico", ["Medicinal"]),
  artifact("Granada", "Arma", ["Explosivo"], 4),
  artifact("Lança-chamas", "Arma", ["Inflamável"], 3),
];
export function strikeOf(i: Item): Strike | null {
  if (i.strike !== undefined) return i.strike;
  const profile = i.perfilArsenal;
  if (!profile?.arma && i.category !== "Arma" && profile?.categoria !== "Arma") return null;
  const match = profile?.arma?.formula?.trim().match(/^(\d+)d(10|12)$/i);
  return {
    ...blankStrike,
    instinct: tagsOf(i).includes("Ágil") ? "reacao" : "potencia",
    count: Math.min(15, Math.max(1, Number(match?.[1] ?? 1))),
    die: match?.[2] === "12" ? "d12" : "d10",
  };
}
export function relocate(i: Item, where: Location): Item {
  return {
    ...i,
    place: where === "body" ? "body" : "bag",
    size: where === "discrete" ? 0 : tagsOf(i).includes("Pesado") || size(i) === 2 ? 2 : 1,
    notes: i.place ? (i.notes ?? "") : (i.notes ?? "").replace(/^(Corpo|Mochila)\s*·\s*/i, ""),
  };
}
export function storeItem(items: Item[], item: Item) {
  if (size(item) !== 2 && tagsOf(item).includes("Pesado")) return items;
  const next = items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [...items, item];
  const before = inventory(items),
    after = inventory(next);
  if (
    after.body > Math.max(3, before.body) ||
    after.bag - after.capacity > Math.max(0, before.bag - before.capacity)
  )
    return items;
  return next;
}
export function consume(item: Item) {
  const left = uses(item);
  return left ? { ...item, uses: Math.max(0, left - 1) } : item;
}
export function gearRoll(item: Item, characterId: string, damage: boolean): DiceRollRequest {
  const strike = strikeOf(item)!;
  const { count, die, instinct } = strike;
  const tags = [...tagsOf(item)];
  if (grade(item) > 3) tags.push("Qualidade " + grade(item));
  const base = { characterId, assimGear: { name: item.name, tags, range: strike.range } };
  if (!damage)
    return { ...base, label: item.name + " · Armas", assimInstinct: instinct, assimAptitude: "armas" };
  return {
    ...base,
    label: "Dano · " + item.name + " · " + count + die,
    assimDamage: { count, die },
    autoRoll: die !== "fixo",
  };
}
