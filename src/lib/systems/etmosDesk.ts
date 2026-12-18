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
// Livro-base pp. 144, 161 e 167–168. Pancada é uma sugestão para modelos sem ataque definido.
export const attacks = {
  Pancada: "1 m · 1 Ferimento",
  "Pancada pesada": "1 m · 2 Ferimentos",
  Constringir: "1 m · 2 Ferimentos e contenção. +1 no começo de cada turno da criatura.",
  "Toque arrepiante": "1 m · 1 Ferimento e +3 Estresse",
  "Explosão elemental": "Área de 5 m · cada alvo testa Corpo, DT 13. 3 Ferimentos.",
  "Grito fúnebre":
    "Ouvintes em 30 m · 2 Ferimentos, surdez e +1 Estresse por magia até o fim do próximo turno.",
};
type Attack = keyof typeof attacks;
export function attackTest(
  b: ReturnType<typeof base>,
  attack: Attack,
  attribute: NonNullable<InitiativeEntry["etmosCombatant"]>,
  dt: number,
  rng = Math.random,
) {
  if (attack === "Explosão elemental" || attack === "Grito fúnebre") return null;
  const bonus = { Corpo: b.body, Mente: b.mind, Alma: b.soul };
  return rollEtmos(b.combatant ? bonus[attribute] : 0, dt, rng);
}

function base(
  name: string,
  body: number,
  mind: number,
  soul: number,
  move: number,
  details = "",
  custom = false,
  attacks: Attack[] = ["Pancada"],
  combatant = false,
) {
  return { name, body, mind, soul, move, details, custom, attacks, combatant, optionalCombatant: !details };
}
const speaker = (name: string, words: string) => base(name, 1, 3, 2, 6, "Grimório · " + words);
export const bestiary = [
  base(
    "Curupira",
    3,
    2,
    2,
    9,
    "Fera intermediária · Ser fantástico, comunicação de intenção, Bruto, Escalador, Habitat natural (florestas), Pés virados, Combatente, Ninho, Imunidade ígnea e Fogo intenso.",
    false,
    ["Pancada pesada", "Constringir", "Explosão elemental"],
    true,
  ),
  base(
    "Corpo Seco",
    5,
    2,
    0,
    8,
    "Morto-vivo avançado · Ser fantástico, Resistência fantástica, Combatente, Imunidade venenosa, Morto vivo, Toque amaldiçoado, Maldição do morto vivo e Presença aterradora.",
    false,
    ["Pancada pesada", "Grito fúnebre", "Toque arrepiante"],
    true,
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
export function creature(
  b: (typeof bestiary)[number],
  id: string,
  rng = Math.random,
  npc?: { id: string; name: string },
  stats?: { body: number; mind: number; soul: number; wounds: number },
): InitiativeEntry {
  const { body, mind, soul } = stats ?? b;
  return {
    id,
    name: npc?.name ?? b.name,
    ...(npc && { npcId: npc.id }),
    etmosModel: b.name,
    ...(stats && { etmosStats: { body, mind, soul } }),
    kind: "npc",
    conditions: [],
    initiative: rollEtmos(body, 0, rng).total,
    notes: "",
    sceneResources: [
      { id: "et-wounds", label: "Ferimentos", current: 0, max: stats?.wounds ?? 4 + body },
      { id: "et-stress", label: "Estresse", current: 0, max: 4 + soul },
    ],
  };
}
export function profile(e: InitiativeEntry) {
  if (!e.sceneResources?.some((r) => r.id === "et-wounds")) return;
  const template = bestiary.find((b) => b.name === (e.etmosModel ?? e.name));
  const model = template && e.etmosStats ? { ...template, ...e.etmosStats } : template;
  if (!model || !e.etmosCombatant || model.combatant) return model;
  return { ...model, combatant: true, details: "Combatente (" + e.etmosCombatant + ") · Variante da mesa" };
}
export const actions = ["Movimento", "Ação", "Interagir", "Reação usada"];
const reset = (e: InitiativeEntry) => ({
  ...e,
  conditions: e.conditions.filter((c) => !actions.includes(c)),
});
export function compareInitiative(a: InitiativeEntry, b: InitiativeEntry) {
  return b.initiative - a.initiative || Number(b.kind === "pc") - Number(a.kind === "pc");
}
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
    .sort(compareInitiative);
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
