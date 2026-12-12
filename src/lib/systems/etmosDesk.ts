import type { CampaignInitiativeState, CharacterData, InitiativeEntry } from "../v5/types";
import { initiativeBonus, normalizeEtmos, thresholds, grades } from "./etmos";
import { markDue } from "./conditionTurns";
import { rollEtmos } from "../dice/etmos";

export const complexity = (mind: number) => grades[thresholds.filter((n) => mind >= n).length - 1];
export const periods: Record<string, number[]> = {
  Aulas: [1, 1, 2],
  Exames: [2, 1, 1],
  "Férias / feriado": [0, 1, 3],
  Excursão: [1, 0, 1],
  Festival: [1, 2, 1],
  Torneio: [1, 2, 1],
  "Semana de palestras": [1, 0, 2],
};
export const segments = ["Aula", "Extracurricular", "Tempo livre"];
export const schedule = (period: string) =>
  periods[period].flatMap((n, i) => Array.from({ length: n }, () => ({ name: segments[i], done: false })));
export const bands = ["Simples", "Mediano", "Avançado", "Letal"];
// Livro-base pp. 185 e 204. Índices preservam a numeração dos encontros.
export const encounters = [
  [
    "O clima muda por magia.",
    "Um mascote fantástico fugiu.",
    "Um aluno ferido pede socorro.",
    "Surge um Portal do Meio no Mundano.",
    "Um vendedor oferece contrabando mágico.",
    "Combate com uma criatura simples.",
  ],
  [
    "A gravidade ou os sentidos se invertem.",
    "Um estudante conduz um ritual perigoso.",
    "O fantasma de um ex-aluno aparece.",
    "A turma entra em um jardim de plantas predatórias.",
    "Uma antiga sala abandonada se revela.",
    "Um Buscador revista a turma em busca de artigos mágicos ilegais.",
    "Combate com uma criatura intermediária.",
  ],
  [
    "Um espírito vingativo possui um estudante.",
    "Um professor teve a sala saqueada.",
    "A criação de um Totem sai do controle.",
    "Um estudante tenta arrombar a sala de um professor.",
    "Um mundano descobre o Fantástico.",
    "Um Santuário espontâneo abriga uma criatura.",
    "Combate com uma criatura avançada.",
  ],
  [
    "Quatro Oradores rivais invadem o local.",
    "O tempo se distorce.",
    "Um Buscador persegue o dono de um Totem ilegal.",
    "A turma invade o território de um ser perigoso.",
    "Alguém da escola contrabandeia artigos mágicos.",
    "Uma testemunha vê magia no Mundano.",
    "Combate contra criaturas de graus variados.",
  ],
];
export function eventRoll(count: number, rng = Math.random) {
  const dice = Array.from({ length: count }, () => rollEtmos(0, 0, rng).dice);
  const hits = [0, 0, 0, 0, 0, 0];
  for (const v of dice.flat()) hits[v - 1]++;
  const matches = Math.max(...hits);
  return { dice, matches, band: Math.min(3, matches - 2) };
}
// Livro pp. 160 e 202–203. As lacunas da tabela são variantes da mesa.
function base(
  name: string,
  body: number,
  mind: number,
  soul: number,
  move: number,
  details = "",
  custom = false,
) {
  return { name, body, mind, soul, move, details, custom };
}
const speaker = (name: string, words: string) => base(name, 1, 3, 2, 6, "Grimório · " + words);
export const bestiary = [
  base(
    "Curupira",
    3,
    2,
    2,
    9,
    "Fera intermediária · Ser fantástico, comunicação de intenção, Bruto, Escalador, Habitat natural (florestas), Pés virados, Combatente, Ninho, Imunidade ígnea e Fogo intenso. Ataques · Pancada pesada, Constringir e Explosão elemental.",
  ),
  base(
    "Corpo Seco",
    5,
    2,
    0,
    8,
    "Morto-vivo avançado · Ser fantástico, Resistência fantástica, Combatente, Imunidade venenosa, Morto vivo, Toque amaldiçoado, Maldição do morto vivo e Presença aterradora. Ataques · Pancada pesada, Grito fúnebre e Toque arrepiante.",
  ),
  base("Morto-vivo simples", 2, 0, 0, 6, "", true),
  base("Morto-vivo intermediário", 3, 1, 0, 7),
  base("Morto-vivo avançado", 5, 2, 0, 8),
  base("Planta predatória simples", 2, 0, 0, 0, "", true),
  base("Planta predatória intermediária", 4, 0, 0, 0),
  base("Planta predatória avançada", 6, 0, 0, 0),
  base("Fera simples", 2, 1, 1, 8),
  base("Fera intermediária", 3, 2, 2, 9, "", true),
  base("Fera avançada", 4, 2, 3, 10),
  base("Elemental simples", 2, 2, 2, 8),
  base("Elemental intermediário", 3, 3, 4, 9, "", true),
  base("Elemental avançado", 4, 4, 6, 10),
  base("Humanoide fantástico simples", 1, 3, 2, 6),
  base("Humanoide fantástico intermediário", 2, 5, 4, 6),
  base("Humanoide fantástico avançado", 3, 6, 5, 6, "", true),
  speaker("Elementalista", "Ev · Eli, Ora · Quan, Ig, Roc"),
  speaker("Guerreiro mágico", "Em · Ivi, Exa · Impe, Vib, Phys"),
  speaker("Necromante", "In · Ivi, Eva · Phys, Bhas, Necro"),
  speaker("Encantriz", "Et · Ala, Azi · Med, Bhas, Ocul"),
];
export function creature(b: (typeof bestiary)[number], id: string): InitiativeEntry {
  return {
    id,
    name: b.name,
    kind: "npc",
    conditions: [],
    initiative: 0,
    notes: "",
    sceneResources: [
      { id: "et-wounds", label: "Ferimentos", current: 0, max: 4 + b.body },
      { id: "et-stress", label: "Estresse", current: 0, max: 4 + b.soul },
    ],
  };
}
export function profile(e: InitiativeEntry) {
  return e.sceneResources?.some((r) => r.id === "et-wounds")
    ? bestiary.find((b) => b.name === e.name)
    : undefined;
}
export const actions = ["Movimento", "Ação", "Interagir", "Reação usada"];
const reset = (e: InitiativeEntry) => ({
  ...e,
  conditions: e.conditions.filter((c) => !actions.includes(c)),
});
export function rollOrder(
  entries: InitiativeEntry[],
  chars: Pick<CharacterData, "id" | "systemData">[],
  rng = Math.random,
) {
  return entries
    .map((e) => {
      const pc = chars.find((c) => c.id === e.characterId);
      const bonus = pc ? initiativeBonus(normalizeEtmos(pc.systemData)) : profile(e)?.body;
      return { ...reset(e), initiative: bonus === undefined ? e.initiative : rollEtmos(bonus, 0, rng).total };
    })
    .sort((a, b) => b.initiative - a.initiative || Number(b.kind === "pc") - Number(a.kind === "pc"));
}
export function advanceTurn(s: CampaignInitiativeState) {
  if (!s.entries.length) return s;
  const turnIndex = (s.turnIndex + 1) % s.entries.length,
    round = s.round + Number(!turnIndex);
  return {
    ...s,
    turnIndex,
    round,
    entries: s.entries.map((e, i) => markDue(i === turnIndex ? reset(e) : e, round, s.entries[turnIndex].id)),
  };
}
