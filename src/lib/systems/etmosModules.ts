import { damage, casting, composedRule, type Etmos, attributes } from "./etmos";
import { skills, vocabulary } from "./etmosLexicon";

// Livro-base 77–79, 181, 186. Gabarito incide só sobre o primeiro segmento.
export function earn(d: Etmos, count = 1, lesson = true) {
  const missed = d.exam === "Reprovado" && !d.dedicated;
  const amount =
    count +
    Number(!d.dedicated && skills(d).includes("Dedicado")) +
    Number(lesson && !d.classReceived && d.exam === "Gabarito");
  return {
    ...d,
    effort: d.effort + (missed ? 0 : amount),
    dedicated: true,
    classReceived: lesson || d.classReceived,
  };
}
export function nextDay(d: Etmos) {
  const petDays = d.petDamage >= petLimit(d) ? d.petDays + 1 : 0;
  const revive = petDays >= 3 && d.gifts.includes("Reinvocação espontânea");
  return {
    ...d,
    effort: 0,
    lucky: false,
    dedicated: false,
    exceeded: false,
    classReceived: false,
    calm: false,
    inspired: false,
    concert: false,
    todayClasses: 0,
    studied: false,
    reactions: 0,
    petAction: "",
    interaction: false,
    strike: 0,
    senseMinutes: 0,
    shareLeft: 0,
    sharedBy: [],
    accept: 0,
    drained: [],
    fed: false,
    petDays: revive ? 0 : petDays,
    petDamage: revive ? 0 : d.petDamage,
    items: d.items.map((x) =>
      x.effect === "Eco Particulado"
        ? { ...x, particle: "" }
        : x.effect === "Cornucópia"
          ? { ...x, charges: 3 }
          : x,
    ),
  };
}
// Módulos 7–11
export const gifts = [
  "Grimório compartilhado",
  "Golpe simples",
  "Corpo fechado",
  "Presença calmante",
  "Extensão de sentidos",
  "Reinvocação espontânea",
  "Familiar totêmico",
  "Fala",
  "Voo",
  "Fôlego sem fim",
  "Robustez",
  ...["Fogo", "Gelo", "Veneno", "Ácido", "Eletricidade"].map((k) => "Resistência · " + k),
  ...attributes.map((k) => "Treinado · " + k),
];
export const petLimit = (d: Etmos) => (d.gifts.includes("Robustez") ? 4 : 2);
export const alive = (d: Etmos) => !!d.familiar && d.petDamage < petLimit(d);
export const totemic = (d: Etmos) => alive(d) && d.bond >= 3 && d.gifts.includes("Familiar totêmico");
export const petAttribute = (d: Etmos, k: string) =>
  Math.min(5, 1 + 2 * d.gifts.filter((x) => x === "Treinado · " + k).length);
export function pact(d: Etmos, name: string, bond: number, choices: string[]) {
  if (
    !name.trim() ||
    bond < 1 ||
    bond > 4 ||
    !Number.isInteger(bond) ||
    choices.length !== bond + 2 ||
    choices.some((x, i) => !gifts.includes(x) || (!x.startsWith("Treinado") && choices.indexOf(x) !== i))
  )
    throw Error("Escolha as aptidões do pacto. Só Treinado pode se repetir.");
  return { ...d, familiar: name.trim(), bond, gifts: choices };
}
export function soothe(d: Etmos) {
  if (!alive(d) || d.calm || !d.stress || !d.gifts.includes("Presença calmante"))
    throw Error("Presença calmante indisponível.");
  return { ...d, stress: Math.max(0, d.stress - 3), calm: true };
}
// Módulos 64–65. A mesa valida as evidências narrativas.
export const stages = [
  ["Estudo ou mentoria", "Ecos do Diálogo", "Intuição"],
  ["Uso observado", "Fenômeno reconhecido", "Reação do mundo", "Variação de intenção"],
  ["Prática de pronúncia", "Conjuração bem-sucedida", "Conversa sobre usos"],
];
export const phase = (d: Etmos) =>
  stages.findIndex((list, i) => list.filter((x) => d.evidence.includes(x)).length < [1, 3, 2][i]);
export const categories = ["actions", "objects", "traits"] as const;
export function study(d: Etmos, step: string) {
  const key = categories.find((k) => vocabulary[k].includes(d.studying));
  if (
    !key ||
    d[key].includes(d.studying) ||
    !stages[phase(d)]?.includes(step) ||
    d.evidence.includes(step)
  )
    throw Error("Etapa de estudo inválida.");
  const n = { ...d, evidence: [...d.evidence, step] };
  return phase(n) === -1 ? { ...n, [key]: [...d[key], d.studying], studying: "", evidence: [] } : n;
}
export const defaults = {
  place: "Fantástico",
  rank: 0,
  channel: false,
  indirect: false,
  field: false,
  support: false,
};
export function contextual(
  d: Etmos,
  grade: number,
  options: typeof defaults,
  learning: boolean,
  compound: boolean,
  silent: boolean,
  proezas: boolean,
  parts?: [number, number, boolean],
) {
  const base = parts
    ? composedRule(d, parts[0], false, parts[1], parts[2])
    : casting(d, grade, proezas, compound, silent);
  if (parts && silent) base.cost++;
  const { place, rank, channel, indirect, field } = options;
  const local = place === "Fantástico" ? 0 : place === "Familiar" ? 2 : rank;
  const blocked =
    place === "Sem proteção" ||
    (place === "Familiar" && !totemic(d)) ||
    (channel && !alive(d)) ||
    (indirect && (!alive(d) || d.gifts.includes("Corpo fechado"))) ||
    !Number.isSafeInteger(local) ||
    local < 0;
  const surcharge = (grade ? local + Number(field) : 0) + Number(channel) + 2 * Number(indirect);
  const refund = Number(grade > 0 && d.items.some((x) => x.active && x.effect === "Refluxo Arcano"));
  return {
    ...base,
    allowed: base.allowed && !blocked,
    cost:
      Math.max(
        0,
        base.cost +
          surcharge -
          Number(options.support && skills(d).includes("Técnicas de apoio") && base.cost + surcharge > 1),
      ) *
        (learning ? 3 : 1) -
      refund,
    refund,
    blocked,
  };
}

export const braceUses = (d: Etmos) =>
  skills(d).includes("Aperfeiçoamento corporal") ? Math.max(0, d.Corpo - 1 - d.braced) : 0;
export function receiveHit(
  d: Etmos,
  hits: number,
  proezas: boolean,
  fire: boolean,
  brace: boolean,
  element = fire ? "Fogo" : "",
) {
  const reduced =
    fire && d.items.some((x) => x.active && x.effect === "Proteção Ígnea") ? Math.max(0, hits - 2) : hits;
  if (!reduced) return d;
  const affinity = Number(
    !!element &&
      d.origins.includes("Afinidade natural") &&
      d.extras[d.origins.indexOf("Afinidade natural")] === element,
  );
  const result = damage(d, reduced, proezas, affinity);
  if (!brace || result.wounds - d.wounds <= 1) return result;
  if (!braceUses(d)) throw Error("Sem usos de Aperfeiçoamento corporal.");
  return { ...damage(d, reduced, proezas, affinity + 1), braced: d.braced + 1 };
}
export function divine(d: Etmos) {
  if (!skills(d).includes("Rituais de adivinhação") || d.ritual || d.dead)
    throw Error("Ritual indisponível nesta sessão.");
  return { ...d, ritual: true, stress: d.stress + 4 };
}
