// Índice de regras, Módulos pp. 16–37. Nome, PP e página do PDF.
export const recipes: [string, number, number][] = [
  ["Copião", 5, 16],
  ["Audição Amplificada", 5, 16],
  ["Chama Aderente", 10, 16],
  ["Conjuração Partilhada", 15, 17],
  ["Visão Noturna", 5, 17],
  ["Cura Menor", 10, 17],
  ["Desaparecimento", 10, 18],
  ["Sorte Engarrafada", 10, 18],
  ["Replicação", 15, 18],
  ["Proteção Ígnea", 10, 19],
  ["Chuva Engarrafada", 10, 19],
  ["Impacto Explosivo", 5, 19],
  ["Forma Animada", 10, 20],
  ["Transposição de Matéria", 15, 20],
  ["Líquido Infindável", 5, 21],
  ["Melodia Dominadora", 15, 21],
  ["Janela-Além", 25, 22],
  ["Amplificação", 10, 22],
  ["Repulsão", 10, 22],
  ["Desfase", 15, 23],
  ["Corte Espacial", 15, 23],
  ["Conversão de Dor", 10, 24],
  ["Muitas Faces", 10, 24],
  ["Mão Fantasma", 10, 25],
  ["Voo", 10, 25],
  ["Voo Temporário", 5, 26],
  ["Umbrocinesia", 15, 26],
  ["Celeridade", 10, 27],
  ["Percepção de Falsidade", 15, 27],
  ["Psicometria", 15, 28],
  ["Cornucópia", 15, 29],
  ["Passo Silente", 5, 29],
  ["Ventania Engarrafada", 10, 30],
  ["Revelação Invisível", 10, 30],
  ["Rastreamento Parcial", 10, 31],
  ["Respiração Aquática", 5, 31],
  ["Passos de Aranha", 5, 31],
  ["Marca Vinculada", 15, 32],
  ["Silêncio Contido", 5, 32],
  ["Traço Animado", 15, 33],
  ["Partícula Acrescida", 15, 33],
  ["Campo de Distorção Mágica", 15, 34],
  ["Refluxo Arcano", 20, 34],
  ["Retrocesso Breve", 15, 35],
  ["Eco Particulado", 25, 35],
  ["Ventania Heroica", 5, 36],
  ["Som Elogioso", 5, 36],
  ["Avaliação Absurda", 5, 37],
  ["Trivia Inútil", 5, 37],
];
import { type Etmos, type Enchantment, limits } from "./etmos";
import { skills } from "./etmosLexicon";
import { earn } from "./etmosModules";

// Livro-base 171–177. O último patamar atingido substitui o anterior.
export const quality = {
  Veículo: ["Inferior", "Mediano", "Alto", "Ideal"],
  Ferramentas: ["Ruins", "Medianas", "Boas", "Excelentes"],
  Afinidade: ["Nenhuma", "Pouca", "Bastante", "Completa"],
};
export function artisan(d: Etmos) {
  return Math.min(3, skills(d).filter((s) => s === "Artesão").length);
}
export function preparation(item: Enchantment) {
  const thresholds = [1, 2, 3, 4, 5, 6, 7, 9, 12, 20, 30];
  return (
    item.base +
    ([-15, -12, -7, -3, 0, 1, 2, 3, 4, 5, 6][thresholds.filter((n) => item.sessions >= n).length - 1] ??
      0)
  );
}
export function complete(item: Enchantment) {
  return item.received === true || (item.sessions > 0 && preparation(item) >= item.target);
}
export function draftItem(
  d: Etmos,
  id: string,
  name: string,
  effect: string,
  phrase: string,
  grade: number,
  consumable: boolean,
  target: number,
  factors: number[],
): Enchantment {
  const rank = artisan(d);
  const base =
    (consumable ? 1 : -2) +
    [-2, 0, 2, 3][factors[0]] +
    [-2, 0, 1, 3][factors[1]] +
    [-15, -5, 2, 5][factors[2]] +
    (d.specialty === (consumable ? "Alquimista" : "Artífice") ? rank : 0);
  if (
    !name.trim() ||
    !phrase.trim() ||
    !effect.trim() ||
    !rank ||
    !d.specialty ||
    rank < ([1, 1, 2, 3, 3][grade] ?? 4) ||
    !Number.isInteger(base) ||
    !Number.isSafeInteger(target) ||
    target < 1
  )
    throw Error("Confira os fatores, a especialização e o nível de Artesão.");
  return {
    id,
    name: name.trim(),
    effect,
    phrase,
    consumable,
    target,
    base,
    sessions: 0,
    charges: stock(effect, consumable),
    active: false,
  };
}
export function session(d: Etmos, item: Enchantment, hours: number, sameDay: boolean) {
  if (!Number.isSafeInteger(hours) || hours < 3 || complete(item) || item.sessions === 30)
    throw Error("Confira o intervalo entre sessões.");
  const expired = item.sessions > 0 && hours > 24;
  return {
    ...d,
    stress: d.stress + (sameDay ? 2 : 0),
    items: [
      ...d.items.filter((x) => x.id !== item.id),
      { ...item, sessions: expired ? 1 : item.sessions + 1 },
    ],
  };
}
function stock(effect: string, consumable: boolean) {
  if (effect === "Cura Menor") return 10;
  if (["Desaparecimento", "Cornucópia", "Ventania Engarrafada"].includes(effect)) return 3;
  return Number(consumable);
}
export function receivedItem(
  id: string,
  name: string,
  effect: string,
  consumable: boolean,
  particle: string,
): Enchantment {
  const recipe = recipes.find((r) => r[0] === effect);
  if (!recipe || !name.trim() || (effect === "Partícula Acrescida" && !particle))
    throw Error("Informe o item e sua partícula.");
  return {
    id,
    name: name.trim(),
    effect,
    consumable,
    phrase: "Recebido em aventura",
    target: recipe[1],
    base: 0,
    sessions: 0,
    charges: stock(effect, consumable),
    received: true,
    active: false,
    particle: effect === "Partícula Acrescida" ? particle : "",
  };
}
export const charges = [
  "Desaparecimento",
  "Partícula Acrescida",
  "Voo Temporário",
  "Cura Menor",
  "Cornucópia",
  "Ventania Engarrafada",
  "Sorte Engarrafada",
];
export const uses: Record<string, number[]> = {
  "Audição Amplificada": [1],
  "Chama Aderente": [1],
  "Conjuração Partilhada": [1, 2],
  Replicação: [5],
  "Melodia Dominadora": [2],
  Amplificação: [1],
  Repulsão: [1],
  Desfase: [2, 1],
  "Corte Espacial": [2],
  "Muitas Faces": [1],
  Umbrocinesia: [0, 1, 3],
  Psicometria: [1, 2, 3, 5, 8, 13, 21],
  "Marca Vinculada": [1, 3],
  "Silêncio Contido": [2],
  "Traço Animado": [1],
  "Campo de Distorção Mágica": [2],
  "Retrocesso Breve": [1],
  "Eco Particulado": [3],
};
export const choices = (effect: string) => (Object.hasOwn(uses, effect) ? uses[effect] : [0]);
export const carried = (d: Etmos) =>
  d.items.filter(
    (x) =>
      complete(x) &&
      x.particle &&
      ((x.effect === "Partícula Acrescida" && x.charges > 0) || x.effect === "Eco Particulado"),
  );
export function consumeParticles(d: Etmos, terms: string[]) {
  const spent = new Set<string>();
  const known = new Set([...d.actions, ...d.objects, ...d.traits]);
  const pending = carried(d);
  for (const t of terms) {
    if (known.has(t) || pending.some((x) => x.particle === t && x.effect === "Eco Particulado")) continue;
    const item = pending.find((x) => x.particle === t);
    if (!item) throw Error("Partícula indisponível. Confira os itens.");
    spent.add(item.id);
  }
  return { ...d, items: d.items.map((x) => (spent.has(x.id) ? { ...x, charges: 0 } : x)) };
}
export function activateItem(d: Etmos, item: Enchantment, cost: number) {
  const e = item.effect;
  if (!complete(item) || !choices(e).includes(cost) || d.dead) throw Error("Uso indisponível.");
  let next = { ...d, stress: d.stress + cost };
  if (e === "Cura Menor") {
    if (!d.wounds || d.healing >= 2)
      throw Error("Sem ferimentos ou duas curas já usadas até o próximo descanso completo.");
    const wounds = d.wounds - 1;
    next = {
      ...next,
      wounds,
      stress: next.stress + 3 * Number(wounds === limits(d).wounds),
      healing: d.healing + 1,
    };
  }
  if (e === "Sorte Engarrafada") next = earn(next, 3, false);
  const finite = item.consumable || charges.includes(e);
  if (finite && !item.charges) throw Error("Sem cargas.");
  return {
    ...next,
    items: d.items.map((x) =>
      x.id !== item.id ? x : { ...x, charges: x.charges - Number(finite), active: !finite && !x.active },
    ),
  };
}
