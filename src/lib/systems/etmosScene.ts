import { costs, limits, type Etmos } from "./etmos";
import { composeWords, skills } from "./etmosLexicon";
import { complete } from "./etmosItems";
import { alive, categories, earn, petAttribute, receiveHit, soothe } from "./etmosModules";
import { rollEtmos } from "../dice/etmos";

const awake = (d: Etmos) => !d.dead && d.wounds <= limits(d).wounds;
const has = (d: Etmos, name: string) =>
  d.items.some((i) => i.effect === name && complete(i) && (!i.consumable || i.charges > 0));
export const linked = (d: Etmos) => has(d, "Conjuração Partilhada");
export const effects = [
  "Inspirar",
  "Apresentação",
  "Refeição",
  "Refeição · Estresse",
  "Refeição · Ferimentos",
  "Cura Menor",
  "Sorte Engarrafada",
  "Partilhar",
  "Golpe do familiar",
] as const;
export type Effect = (typeof effects)[number];
export function defense(d: Etmos) {
  return 6 + 2 * skills(d).filter((k) => k === "Aparar").length;
}
// Base pp. 78, 144; Módulos pp. 9, 17–18. O portador fornece a carga, o alvo recebe o efeito.
export function pair(a: Etmos, b: Etmos, e: Effect, amount = 1, targetId = "", proezas = false) {
  if (!awake(a) || b.dead) throw Error("Confira a consciência do orador e a condição do alvo.");
  const actor = { ...a };
  let target = { ...b };
  if (e === "Apresentação") {
    if (!skills(a).includes("Artista") || b.concert)
      throw Error("Requer Artista e espectador sem benefício hoje.");
    target.concert = true;
    target.stress = Math.max(0, b.stress - 3);
  } else if (e === "Inspirar") {
    if (!skills(a).includes("Inspirador") || b.inspired || a.interaction)
      throw Error("Requer Inspirador, interação disponível e alvo ainda não inspirado hoje.");
    actor.interaction = true;
    target = { ...earn(b, 1, false), inspired: true };
  } else if (e.startsWith("Refeição")) {
    if (!skills(a).includes("Culinária") || b.fed || b.meal)
      throw Error("Requer Culinária e um alvo sem refeição pendente ou recebida hoje.");
    target.meal = e.split(" · ")[1] || "Comum";
    target.fed = true;
  } else if (e === "Partilhar") {
    if (
      !targetId ||
      !linked(a) ||
      !linked(b) ||
      !a.link ||
      a.link !== b.link ||
      !awake(b) ||
      ![1, 2].includes(amount) ||
      b.accept < amount ||
      amount > Math.min(a.stress, a.shareLeft) ||
      a.sharedBy.length >= 3 ||
      a.sharedBy.includes(targetId)
    )
      throw Error("Confira a sintonia, a autorização do aliado e o saldo da conjuração.");
    actor.stress -= amount;
    actor.shareLeft -= amount;
    actor.sharedBy = [...a.sharedBy, targetId];
    target.stress += amount;
    target.accept = 0;
  } else if (e === "Golpe do familiar") {
    if (!a.strike || !alive(a) || !a.gifts.includes("Golpe simples"))
      throw Error("Comande o golpe primeiro.");
    if (a.strike < defense(b)) throw Error("O resultado não alcançou a defesa.");
    actor.strike = 0;
    target = receiveHit(b, 1, proezas, false, false);
  } else {
    const item = a.items.find((x) => x.effect === e && complete(x) && x.charges > 0);
    if (!item) throw Error("Sem cargas disponíveis.");
    actor.items = a.items.map((x) => (x === item ? { ...x, charges: x.charges - 1 } : x));
    if (e === "Cura Menor") {
      if (b.healing >= 2 || !b.wounds) throw Error("Limite de cura atingido ou sem ferimentos.");
      target.healing++;
      target.wounds--;
      if (target.wounds === limits(b).wounds) target.stress += 3;
    } else if (e === "Sorte Engarrafada") target = earn(b, 3, false);
    else throw Error("Efeito indisponível.");
  }
  return { actor, target };
}
export const commands = ["Mover", "Golpe", "Trivial", "Regular", "Acalmar", "Sentidos"] as const;
export type Command = (typeof commands)[number];
export function command(d: Etmos, action: Command, dt: number, value: number, rng = Math.random) {
  if (!awake(d) || !alive(d) || d.interaction)
    throw Error("O comando requer vínculo ativo e interação disponível.");
  let data = { ...d, interaction: true, strike: 0 };
  let message: string = action;
  if (action === "Golpe") {
    if (!d.gifts.includes("Golpe simples") || !Number.isFinite(value) || value < 0 || value > 1 || dt < 1)
      throw Error("Golpe simples exige um alvo até 1 m e uma defesa válida.");
    const r = rollEtmos(petAttribute(d, "Corpo"), dt, rng);
    data.strike = r.success ? r.total : 0;
    message =
      "Golpe · " +
      r.dice.join(" + ") +
      " + " +
      r.bonus +
      " = " +
      r.total +
      " × DT " +
      dt +
      (r.success ? " · 1 Ferimento" : " · falha");
  } else if (action === "Regular" || action === "Trivial") {
    if (
      !d.gifts.includes("Grimório compartilhado") ||
      !categories.every((k, i) => d[k].includes(d.shared[i]))
    )
      throw Error("Vincule uma partícula de cada grupo.");
    const [a, b, c] = d.shared;
    data.petStress += Number(action === "Regular");
    message = composeWords(a, b, [c], "").words + " · " + action + " · Estresse " + data.petStress + "/2";
  } else if (action === "Acalmar") {
    data = soothe(data);
    message = "Presença calmante · −3 Estresse";
  } else if (action === "Sentidos") {
    if (!d.gifts.includes("Extensão de sentidos") || !Number.isSafeInteger(value) || value < 1)
      throw Error("Confira a aptidão e os minutos.");
    data.senseMinutes += value;
    if (d.senseMinutes <= 10 && data.senseMinutes > 10) data.stress++;
    message = "Sentidos · " + data.senseMinutes + " min hoje";
  }
  data.petAction = d.familiar + " · " + message;
  return { data, message: data.petAction };
}

// Módulos 70–72 propõe alternativas. Cada convenção é optativa e independente.
export const variants = {
  etmosPrepared: "Magia preparada · limite de Mente",
  etmosFocus: "Totem obrigatório · desgaste até base + Alma",
  etmosSource: "Fonte mágica · uma extração por fonte na cena",
  etmosScarcity: "Magia dificultada · rank também no Fantástico",
};
export type Variants = Partial<Record<keyof typeof variants, boolean>>;
export const sceneDefaults = { key: "", source: "", affinity: false };
export function prepare(d: Etmos, key: string, grade: number) {
  if (
    !awake(d) ||
    !key ||
    d.prepared.includes(key) ||
    d.prepared.length >= d.Mente ||
    !Number.isInteger(costs[grade])
  )
    throw Error("Confira a frase e o limite de Mente.");
  return { ...d, prepared: [...d.prepared, key], stress: d.stress + costs[grade] };
}
export const sourceKey = (s: string) => s.trim().toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
export function scenario(d: Etmos, v: Variants, o: typeof sceneDefaults, grade: number) {
  let error = "";
  if (v.etmosPrepared && !d.prepared.includes(o.key))
    error = "Prepare esta frase com o mesmo efeito e grau.";
  else if (v.etmosFocus && (!d.totem.trim() || d.wear >= d.capacity + d.Alma))
    error = "Defina um totem íntegro e sua capacidade.";
  else if (v.etmosSource && (!sourceKey(o.source) || d.drained.includes(sourceKey(o.source))))
    error = "Indique uma fonte ainda disponível nesta cena.";
  return { error, grade: Math.max(0, grade - Number(!!v.etmosFocus && o.affinity)) };
}
export function settle(d: Etmos, v: Variants, o: typeof sceneDefaults, cost: number) {
  if (scenario(d, v, o, 0).error) throw Error("A cena mudou. Confira a magia.");
  return {
    ...d,
    shareLeft: v.etmosFocus ? 0 : cost,
    sharedBy: [],
    wear: d.wear + (v.etmosFocus ? cost : 0),
    drained: v.etmosSource ? [...d.drained, sourceKey(o.source)] : d.drained,
  };
}
