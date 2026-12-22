import type { CharacterData, AttributeKey, SkillKey, V5ActiveResonance } from "./types";
import { ATTRIBUTES, SKILLS } from "./constants";
const hunts: [RegExp, AttributeKey, SkillKey][] = [
  [/beco|alleycat/i, "strength", "brawl"],
  [/bolsista|bagger/i, "intelligence", "streetwise"],
  [/sanguessuga|blood leech/i, "wits", "stealth"],
  [/cortador|cleaver/i, "manipulation", "subterfuge"],
  [/consens/i, "manipulation", "persuasion"],
  [/fazendeiro|farmer/i, "composure", "animal_ken"],
  [/os[ií]ris/i, "manipulation", "subterfuge"],
  [/sandman|sono/i, "dexterity", "stealth"],
  [/rainha|scene queen/i, "manipulation", "persuasion"],
  [/sereia|siren/i, "charisma", "subterfuge"],
];
export function huntingPool(pc: Pick<CharacterData, "predatorType" | "attributes" | "skills">) {
  const hunt = hunts.find(([pattern]) => pattern.test(pc.predatorType));
  if (!hunt) return { pool: 1, label: "Defina a parada com o Narrador" };
  const [, a, b] = hunt;
  return {
    pool: Math.max(1, (pc.attributes[a] ?? 0) + (pc.skills[b] ?? 0)),
    label: ATTRIBUTES.find((o) => o.key === a)?.label + " + " + SKILLS.find((o) => o.key === b)?.label,
  };
}
export function resonance(rng = Math.random): V5ActiveResonance {
  const [humor, disciplines] = [
    ["Colérico", "Potência e Rapidez"],
    ["Melancólico", "Fortitude e Ofuscação"],
    ["Fleumático", "Auspícios e Dominação"],
    ["Sanguíneo", "Presença e Feitiçaria de Sangue"],
  ][Math.floor(rng() * 4)];
  const intensity = ["Efêmera", "Intensa", "Aguda"][Math.floor(rng() * 3)];
  return {
    humor,
    disciplines,
    intensity,
    bonus: intensity === "Efêmera" ? "Sem bônus" : "+1 dado até a próxima alimentação",
  };
}
export function pairedDice(normal: number[], hunger: number[]) {
  const dice = [
    ...hunger.map((face, index) => ({ face, index, hunger: true })),
    ...normal.map((face, index) => ({ face, index, hunger: false })),
  ];
  const tens = dice.filter((d) => d.face === 10);
  const pairs = Array.from({ length: Math.floor(tens.length / 2) }, (_, i) => tens.slice(i * 2, i * 2 + 2));
  return [...pairs, ...dice.filter((d) => d.face !== 10 || d === tens[pairs.length * 2]).map((d) => [d])];
}
