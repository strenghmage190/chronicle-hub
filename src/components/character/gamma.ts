import type {FearMode} from "./gammaFear";
// Playtest Gamma v1.0, pp. 52–56, 61, 90–95 e 101–110.
export const dice = [4, 6, 8, 10, 12];
export const grades = ["Destreinado", "Treinado", "Especialista", "Mestre", "Grão-mestre"];
export const vocations = [
  "Cativante",
  "Curandeiro",
  "Focado",
  "Marcial",
  "Mentor",
  "Observador",
  "Perito",
  "Resoluto",
  "Robusto",
  "Talentoso",
];
export const attributes = { fis: "Físico", men: "Mente", emo: "Emoção" };
export const skills = Object.entries({
  fis: ["Acrobacia", "Atletismo", "Crime", "Furtividade", "Luta", "Pontaria", "Vigor"],
  men: ["Aptidão", "Inspecionar", "Máquinas", "Medicina", "Ocultismo", "Percepção", "Sobrevivência", "Tecnologia"],
  emo: ["Carisma", "Disciplina", "Enganação", "Intimidar", "Intuição"],
}).flatMap(([attr, list]) => list.map((name) => ({ name, attr })));
export const aptitudeFields = ["Artes","Atualidades","Burocracia","Erudição","Exatas","Folclore","Guerra","Humanas","Nobreza","Religião","Tática"];
export const legacySkills = [
  { name: "Bruxaria", attr: "men" },
  { name: "Metalurgia", attr: "men" },
  { name: "Animais", attr: "emo" },
  { name: "Persuasão", attr: "emo" },
];
export const defaults = { attr: 0, training: 0, bonus1: 0, bonus2: 0, mod: 0, damage: 0 };
export type Bond = { uid?:string; id: string; name: string; note: string; degree: number; used: boolean };
export type Phase = "rodada" | "cena" | "missão" | "descanso";
export type Attempt = {
  id: string;
  name: string;
  attr: string;
  dt: number;
  faces: number[];
  raw: number[];
  rolls: number[];
  fear: number;
  fearDie?:number; fearBonus?:number; criticalDie?:number;
  modifier: number;
  attack: boolean;
  damage: number;
  helpSteps?:number;
  mentorAid?: MentorAid;
  clueDT?:number;
  passive?:number;
  condition?:"injuries"|"traumas";
  consequence?:string;
  sources?: string[];
  rerolled: boolean;
  cost: number;
};
export type Result = ReturnType<typeof evaluate> &
  Attempt & { relevant: boolean; claimed: boolean; potential: number; discard: number };
export type MentorAid = { id:string; source:string; steps:number; amount:number };
export type Offer = {
  steps?:number;
  id: string;
  target: string;
  test: string;
  kind: "Prontidão" | "Mentor" | "Motivação";
  bond: string;
  amount: number;
  delivered: boolean;
  index: number;
};
export type Receipt = { success?:boolean; relevant?:boolean; source: string; id: string; status: "aceita" | "recusada" | "aplicada"; index: number };
export const initial = {
  offer: null as Offer | null,
  receipt: null as Receipt | null,
  mentorTest: "",
  mentorReports: [] as Receipt[],
  mentorAid: null as MentorAid | null,
  trainingPoints: 0,
  trainingTier: 0,
  levelPowers: [] as string[],
  specializations: [] as string[],
  talentEffects: {} as Record<string,string>,
  settings: defaults,
  readySheet: false,
  rev: 0,
  round: 1,
  scene: 1,
  analysis: 0,
  impulse: 0,
  readyUsed: false,
  actionsUsed: 0,
  extraAction: false,
  raised: "",
  fear: 0,
  fearMode:"" as FearMode,
  tempPV: 0,
  tempPD: 0,
  vocation: "",
  specialty: "",
  nature: "",
  talent1: "",
  talent2: "",
  access:{} as Record<string,number>,
  bonds: [] as Bond[],
  pending: null as Attempt | null,
  last: null as Result | null,
  warn: "",
};
export type Gamma = typeof initial;
export const tier = (level: number) => (level < 3 ? 0 : level < 6 ? 1 : level < 9 ? 2 : 3);
export const step = (die: number, delta: number) =>
  dice[Math.min(4, Math.max(0, Math.min(4,Math.floor((die - 4) / 2)) + delta))];
export const skillCap = (rank: number, expert: boolean) => Math.min(12, 6 + rank * 2 + (expert ? 2 : 0));
export const budget = (emotion: number, vocation: string, rank: number) =>
  emotion / 2 + (vocation === "Cativante" ? rank + 1 : 0);
export function limits(level: number, body: number, mind: number, nature: string, vocation: string) {
  const bonus = 3 * (1 + tier(level));
  const weight = nature === "Física" ? 4 : nature === "Emocional" ? 2 : 3;
  return [
    body + level * weight + (vocation === "Robusto" ? bonus : 0),
    mind + level * (6 - weight) + (vocation === "Resoluto" ? bonus : 0),
  ];
}
export function loss(current: number, temp: number, amount: number, armor = false) {
  const hit = Math.max(0, amount - (armor ? 10 : 0));
  return { current: Math.max(0, current - Math.max(0, hit - temp)), temp: Math.max(0, temp - hit) };
}
export function advance(g: Gamma, phase: Phase): Gamma {
  if (phase === "descanso") return { ...g, bonds: g.bonds.map((b) => ({ ...b, used: false })) };
  const next = {
    ...g,
    round: g.round + 1,
    offer: g.offer?.delivered || g.offer?.steps ? g.offer : null,
    readyUsed: false,
    actionsUsed: 0,
    extraAction: false,
  };
  if (phase === "rodada") return next;
  return {
    ...next,
    round: 1,
    scene: g.scene + 1,
    analysis: 0,
    impulse: 0,
    raised: "",
    warn: "",
    last: g.last ? { ...g.last, claimed: true } : null,
    ...(phase === "missão" ? { tempPV: 0, tempPD: 0 } : {}),
  };
}
export function prepare(attr: number, skill: number, bonuses: number[], a: number, s: number, nonlethal?: 0 | 1 | 2, untrained?: number) {
  if (Math.max(0, a) + Math.max(0, s) > 2) throw Error("Escolha até dois aumentos de passo.");
  if (bonuses.length > 2) throw Error("Escolha apenas dois dados bônus.");
  const attributePenalty = (nonlethal ?? 0) + (untrained ?? 0);
  const trainingPenalty = (nonlethal === undefined ? 0 : 2-nonlethal) + (untrained === undefined ? 0 : 2-untrained);
  return [step(attr, a - attributePenalty), step(skill, s - trainingPenalty), ...bonuses];
}
export function evaluate(rolls: number[], fear: number, modifier: number, dt: number, discard = -1) {
  const kept = rolls.filter((v, i) => i !== discard && v >= fear);
  const total = kept.length ? kept.reduce((a, b) => a + b, modifier) : 0;
  const critical = rolls.some((v, i) => v >= 6 && rolls.indexOf(v) !== i);
  const outcome =
    !kept.length || rolls.every((v) => v === 1)
      ? "Falha crítica"
      : critical
        ? "Sucesso crítico"
        : total >= dt
          ? "Sucesso"
          : "Falha";
  return { total, outcome, high: Math.max(...rolls), low: Math.min(...rolls) };
}
export function finish(a: Attempt, rolls: number[], discard: number, relevant: boolean): Result {
  const r = evaluate(rolls, a.fear, a.modifier, a.dt, discard);
  const second = [...rolls].sort((x, y) => y - x)[1];
  const potential =
    a.attack && r.outcome.startsWith("Sucesso")
      ? Math.max(0, r.high + a.damage + (r.outcome === "Sucesso crítico" ? second : 0))
      : 0;
  return { ...a, ...r, rolls, discard, relevant, potential, claimed: false };
}
export const rollFace = (faces: number) => 1 + Math.floor(Math.random() * faces);

// Playtest Gamma pp. 94–95, 110. Ficha sem natureza mantém os limites definidos pela mesa.
export function progression(g: Gamma, m: {level:number; pv:number; pd:number}, values: Record<string,number>) {
  if (!g.nature) return {};
  const [pv,pd] = limits(m.level, values.fis ?? 4, values.emo ?? 4, g.nature, g.vocation);
  return {
    "meters.pvMax": pv, pdLimit: pd,
    ...(m.pv > pv && {"meters.pv":pv}),
    ...(m.pd > pd && {"meters.pd":pd}),
  };
}

export function vocationEffect(g: Gamma, level: number, attr = "", context: "ataque"|"examinar"|"teste" = "teste") {
  const rank = tier(level), v = g.vocation;
  const die = v === "Marcial" && context === "ataque" ? 6 + 2*rank
    : ((v === "Focado" && attr && attr === g.specialty) || (v === "Observador" && context === "examinar"))
      ? 4 + 2*rank : 0;
  return {
    die, cost: die && v !== "Observador" ? rank+2 : 0,
    expert: v === "Perito" ? Math.min(12, 8+2*rank) : 0,
    heal: v === "Curandeiro" ? rank+2 : 0,
    slots: v === "Talentoso" ? (rank >= 2 ? 2 : 1) : 0,
    mentor: v === "Mentor" ? rank : 0,
  };
}

export function trainingPenalty(category:string, proficiency:string, other:boolean) {
  return !!category && category !== "Simples" && category !== proficiency && !other;
}
export function mentorEligible(test: {name:string;dt:number;outcome:string}) {
  return test.name.startsWith("Ajudar · ") && test.dt === 7 && test.outcome.startsWith("Sucesso");
}

export function vocationSummary(g:Gamma, level:number) {
  const rank = tier(level), v = vocationEffect(g,level,g.specialty,"ataque");
  switch(g.vocation){
    case "Robusto": return "+"+3*(rank+1)+" PV máximos";
    case "Resoluto": return "+"+3*(rank+1)+" PD máximos";
    case "Cativante": return "+"+(rank+1)+" em relações";
    case "Curandeiro": return "Cura +"+v.heal+" PV ou PD";
    case "Observador": return "Examinar +d"+(4+2*rank)+" · investigar com duas perícias";
    case "Focado": return g.specialty ? attributes[g.specialty as keyof typeof attributes]+" +d"+v.die+" por "+v.cost+" PD" : "Escolha um atributo";
    case "Marcial": return "Ataque +d"+v.die+" por "+v.cost+" PD · "+(g.specialty||"Escolha a proficiência");
    case "Mentor": return "Ajudar DT 7 · oferecer RA"+(rank?" · recuperar "+rank+" PD em sucesso relevante":"");
    case "Perito": return g.specialty ? g.specialty+" d"+v.expert+(rank===3?" +1":"") : "Escolha uma perícia";
    case "Talentoso": return [g.talent1,g.talent2].slice(0,v.slots).map(n=>n||"Escolha um poder").join(" · ");
    default: return "";
  }
}
