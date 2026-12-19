export type Enchantment = {
  id: string;
  name: string;
  effect: string;
  phrase: string;
  consumable: boolean;
  target: number;
  base: number;
  sessions: number;
  charges: number;
  active: boolean;
  received?: boolean;
  particle?: string;
};
function validItem(v: Enchantment) {
  return (
    v &&
    [v.id, v.name, v.effect, v.phrase].every((x) => typeof x === "string") &&
    [v.target, v.base, v.sessions, v.charges].every(Number.isSafeInteger) &&
    v.target > 0 &&
    v.sessions >= 0 &&
    v.sessions <= 30 &&
    v.charges >= 0 &&
    (v.received === undefined || typeof v.received === "boolean") &&
    (v.particle === undefined || typeof v.particle === "string") &&
    typeof v.active === "boolean" &&
    typeof v.consumable === "boolean"
  );
}
// Livro-base, pp. 52–53. Os polos e a posição podem mudar durante a campanha.
export const conceptFields = () => ({
  age: "",
  appearance: "",
  importantPoints: "",
  future: "",
  valueLeft: "",
  valueRight: "",
  valuePosition: "",
  behaviorLeft: "",
  behaviorRight: "",
  behaviorPosition: "",
});
export const conceptAxes = [
  ["Valores", "valueLeft", "valueRight", "valuePosition"],
  ["Comportamento", "behaviorLeft", "behaviorRight", "behaviorPosition"],
] as const;

// Livro-base, p. 86. A contagem de anos recomeça no Técnico.
export function schoolYear(level: number) {
  const year = level <= 3 ? level : level <= 5 ? level - 3 : null;
  const course = level <= 3 ? "Ensino Médio Mágico" : "Ensino Técnico Superior Mágico";
  return { year, label: year ? `${year}º ano do ${course}` : "Estudos concluídos" };
}

const sceneFields = () => ({
  ...conceptFields(),
  inspired: false,
  concert: false,
  waived: [] as string[],
  exchanged: [] as string[],
  reactions: 0,
  classes: 0,
  studyBonus: 0,
  todayClasses: 0,
  studied: false,
  recovered: false,
  rank: 0,
  marks: [] as string[],
  examResult: "",
  recoveryResult: "",
  memory: false,
  oral: [] as string[],
  interaction: false,
  strike: 0,
  petAction: "",
  shared: [] as string[],
  senseMinutes: 0,
  link: "",
  accept: 0,
  shareLeft: 0,
  sharedBy: [] as string[],
  wear: 0,
  capacity: 0,
  prepared: [] as string[],
  drained: [] as string[],
});
const sceneKeys = new Set(Object.keys(sceneFields()));
export const isSceneField = (key: string) => sceneKeys.has(key);
export function packEtmos(data: Record<string, unknown>) {
  const stored = { ...data };
  const scene: Record<string, unknown> = { ...(typeof data.scene === "object" ? data.scene : {}) };
  for (const key of Object.keys(data))
    if (isSceneField(key)) {
      scene[key] = data[key];
      delete stored[key];
    }
  return { ...stored, scene };
}
const additions = () => ({
  ...sceneFields(),
  exam: "",
  classReceived: false,
  meal: "",
  fed: false,
  healing: 0,
  braced: 0,
  ritual: false,
  familiar: "",
  bond: 1,
  gifts: [] as string[],
  petDamage: 0,
  petStress: 0,
  petDays: 0,
  calm: false,
  studying: "",
  evidence: [] as string[],
  specialty: "",
  items: [] as Enchantment[],
});
// Etmos, livro-base pp. 56–87, 118–120, 146–149, 181. Módulos pp. 40–46.
export const attributes = ["Corpo", "Mente", "Alma"] as const;
export type Attribute = (typeof attributes)[number];
export const grades = ["Trivial", "Regular", "Difícil", "Complexa", "Milagre"];
export const costs = [0, 1, 2, 4, 7];
export const thresholds = [0, 0, 2, 4, 6];
export const worlds = ["Mundano", "Fantástico"];
export const tracks = ["Físico", "Mental", "Emocional"] as const;
export const partitions = ["origins", "practice", "theory", "actions", "objects", "traits"] as const;
export type Partition = (typeof partitions)[number];
export type Phrase = { words: string; intent: string; grade: number; parts?: string[]; derived?: string };
export type Etmos = ReturnType<typeof additions> &
  Record<Attribute | (typeof tracks)[number] | "level" | "stress" | "effort" | "wounds", number> &
  Record<Partition, string[]> & {
    bonuses: string[];
    world: string;
    rudiments: string[];
    totem: string;
    notes: string;
    equipment: string;
    spells: Phrase[];
    partial: boolean;
    dead: boolean;
    exceeded: boolean;
    dedicated: boolean;
    lucky: boolean;
    extras: string[];
  };
export function guidedEtmos(): Etmos {
  return { ...initialEtmos(), Corpo: 0, Mente: 0, Alma: 0 };
}
export function attributeCeiling(d: Etmos, attribute: (typeof attributes)[number]) {
  const others = d.Corpo + d.Mente + d.Alma - d[attribute];
  return Math.max(0, Math.min(4, quotas(d).points - others));
}
export function initialEtmos(): Etmos {
  return {
    ...additions(),
    Corpo: 2,
    Mente: 2,
    Alma: 2,
    Físico: 0,
    Mental: 0,
    Emocional: 0,
    level: 1,
    stress: 0,
    effort: 0,
    wounds: 0,
    origins: [],
    practice: [],
    theory: [],
    actions: [],
    objects: [],
    traits: [],
    world: worlds[0],
    bonuses: [],
    rudiments: [],
    totem: "",
    notes: "",
    equipment: "",
    spells: [],
    partial: false,
    dead: false,
    exceeded: false,
    dedicated: false,
    lucky: false,
    extras: [],
  };
}
export function normalizeEtmos(input: unknown): Etmos {
  const result = initialEtmos();
  if (!input || typeof input !== "object") return result;
  const raw = input as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(result)) {
    const v =
      isSceneField(key) && raw.scene && typeof raw.scene === "object"
        ? ((raw.scene as Record<string, unknown>)[key] ?? raw[key])
        : raw[key];
    if (Array.isArray(fallback)) {
      if (Array.isArray(v))
        Object.assign(result, {
          [key]: v.filter((x) =>
            key === "items"
              ? validItem(x)
              : key === "spells"
                ? x &&
                  typeof x.words === "string" &&
                  typeof x.intent === "string" &&
                  Number.isInteger(x.grade) &&
                  grades[x.grade] &&
                  (x.parts === undefined ||
                    (Array.isArray(x.parts) && x.parts.every((p: unknown) => typeof p === "string"))) &&
                  (x.derived === undefined || typeof x.derived === "string")
                : typeof x === "string",
          ),
        });
    } else if (typeof fallback === "number") {
      if (Number.isSafeInteger(v))
        Object.assign(result, {
          [key]: Math.max(
            key === "level" ? 1 : 0,
            Math.min(
              v as number,
              [...attributes, "level"].includes(key)
                ? 6
                : tracks.some((t) => t === key)
                  ? 25
                  : Number.MAX_SAFE_INTEGER,
            ),
          ),
        });
    } else if (typeof fallback === typeof v) Object.assign(result, { [key]: v });
  }
  return result;
}
export function initiativeBonus(d: Etmos) {
  return d.Corpo + (d.practice.includes("Pronto para ação") ? 3 : 0);
}
export function limits(d: Etmos, proezas = false) {
  return {
    stress:
      (proezas ? 6 : 4) +
      Number(d.meal === "Estresse") +
      d.Alma +
      (d.origins.includes("Espírito forte") ? 2 : 0),
    wounds:
      4 +
      Number(d.meal === "Ferimentos") +
      Math.ceil(d.Corpo / 2) +
      Number(d.origins.includes("Atleta")),
  };
}
export function fatigue(d: Etmos, proezas = false) {
  const excess = d.stress - limits(d, proezas).stress;
  return excess >= 9
    ? "Esgotado"
    : excess >= 6
      ? "Exausto"
      : excess >= (proezas ? 1 : 5)
        ? "Cansado"
        : excess > 0
          ? "Acima do limite"
          : "";
}
export function quotas(d: Etmos) {
  // Livro 85. Fichas anteriores não têm histórico e mantêm a progressão integral.
  const q = {
    origins: 2,
    practice: 2,
    theory: 2,
    actions: 2,
    objects: 3,
    traits:
      4 +
      Number(d.origins.includes("Orador prodígio")) +
      d.theory.filter((t) => t === "Treinamento mágico").length,
    points: 6,
    rudiments: 2,
  };
  for (let year = 1; year <= Math.min(5, d.level); year++) {
    const has = (k: string) =>
      (year < d.level || d.bonuses.includes(k)) && !d.waived.includes(year + "-" + k);
    for (const k of ["Habilidades", "Partículas"]) {
      if (!has(k)) continue;
      if (d.exchanged.includes(year + "-" + k)) {
        q.rudiments++;
        continue;
      }
      if (k === "Habilidades") {
        if (year % 2) q.practice++;
        if (year % 2 === 0 || year === 5) q.theory++;
      } else {
        // A tabela de partículas da p. 69 prevalece sobre o resumo da p. 85 no nível 5.
        if (year % 2 || year === 4) {
          q.objects++;
          q.traits++;
        }
        if (year % 2 === 0 || year === 5) q.actions++;
      }
    }
    if (has("Atributo")) q.points++;
  }
  return q;
}
export function exchange(d: Etmos, title: string) {
  if (!["Partículas", "Habilidades"].includes(title) || !d.bonuses.includes(title) || d.level >= 6)
    throw Error("Escolha um bônus disponível.");
  const id = d.level + "-" + title;
  return {
    ...d,
    exchanged: d.exchanged.includes(id) ? d.exchanged.filter((x) => x !== id) : [...d.exchanged, id],
  };
}
export function creationErrors(d: Etmos, proezas = false) {
  const q = quotas(d);
  const problems: string[] = [];
  if (proezas && !tradeQuotas(d, true))
    problems.push("Escolha dois rudimentos e mais um por função ou par objeto + característica trocado.");
  if (attributes.some((k) => d[k] > 4) || attributes.reduce((sum, k) => sum + d[k], 0) !== 6)
    problems.push("Distribua 6 pontos, até 4 por atributo.");
  partitions.forEach((key, i) => {
    if (!(i >= 3 && tradeQuotas(d, proezas)) && d[key].length !== q[key])
      problems.push(
        "Escolha " +
          q[key] +
          " " +
          [
            "traços de origem",
            "habilidades práticas",
            "habilidades teóricas",
            "funções",
            "objetos",
            "características",
          ][i] +
          ".",
      );
    if (key !== "practice" && key !== "theory" && new Set(d[key]).size !== d[key].length)
      problems.push("Revise escolhas repetidas.");
  });
  return problems;
}
export function adjust(d: Etmos, key: "stress" | "effort" | "wounds", delta: number) {
  if (!Number.isSafeInteger(delta)) throw Error("Ajuste inválido.");
  return { ...d, [key]: Math.max(0, d[key] + delta) };
}
export function damage(d: Etmos, hits: number, proezas = false, reduction = 0) {
  if (hits < 1 || !Number.isInteger(hits)) throw Error("Indique os ferimentos.");
  const n = adjust(
    d,
    "wounds",
    Math.max(
      1,
      hits + Number(["Cansado", "Exausto", "Esgotado"].includes(fatigue(d, proezas))) - reduction,
    ),
  );
  const limit = limits(d).wounds;
  return { ...n, dead: d.dead || d.wounds > limit || n.wounds >= limit + 4 };
}
export function rest(d: Etmos, full: boolean, medical: boolean, home: boolean) {
  const impaired = !medical && d.wounds >= limits(d).wounds;
  const complete = full && home && !impaired;
  if (!complete && (d.partial || (!full && !home) || (impaired && (!full || !home))))
    throw Error("Sem recuperação. Verifique tratamento, mundo e descanso anterior.");
  const wounds = Math.max(0, d.wounds - (complete ? 2 : 1) - (medical ? 2 : 0) - Number(!!d.meal));
  const wakes = d.wounds > limits(d).wounds && wounds <= limits({ ...d, meal: "" }).wounds;
  return {
    ...d,
    partial: !complete,
    meal: "",
    braced: complete ? 0 : d.braced,
    healing: complete ? 0 : d.healing,
    stress: (complete ? 0 : Math.max(0, d.stress - 3)) + (wakes ? 3 : 0),
    wounds,
  };
}
export function casting(
  d: Etmos,
  grade: number,
  proezas = false,
  compound = false,
  whisper = false,
  physical = false,
) {
  if (!Number.isInteger(grade) || !grades[grade]) throw Error("Complexidade inválida.");
  const mind =
    physical && proezas && d.practice.includes("Proezas práticas") ? Math.max(d.Corpo, d.Mente) : d.Mente;
  const exceed = mind < thresholds[grade];
  const allowed =
    !exceed ||
    (d.practice.includes("Exceder os limites") && !d.exceeded && mind >= thresholds[grade - 1]);
  const state = fatigue(d, proezas);
  const check =
    grade || proezas
      ? state === "Exausto"
        ? d.Corpo + 4
        : state === "Esgotado"
          ? d.Corpo + 3
          : null
      : null;
  return {
    allowed,
    exceed,
    check,
    cost: costs[grade] + Number(proezas && compound) + Number(whisper) + (exceed && allowed ? 2 : 0),
  };
}
export function advance(d: Etmos) {
  if (d.recovered && d.bonuses.length !== tracks.filter((k) => d[k] === 25).length)
    throw Error("Escolha o bônus de cada categoria concluída.");
  if (d.level >= 6 || (!d.recovered && tracks.some((k) => d[k] < 25)))
    throw Error("Conclua as três categorias e o ano letivo.");
  const rank = d.level === 3 ? 4 : d.level === 5 ? 2 : 0;
  return {
    ...d,
    level: d.level + 1,
    waived: d.recovered
      ? [
          ...d.waived,
          ...["Partículas", "Atributo", "Habilidades"]
            .filter((k) => !d.bonuses.includes(k))
            .map((k) => d.level + "-" + k),
        ]
      : d.waived,
    rank: rank || d.rank,
    totem: d.totem || (rank ? "Totem de graduação" : ""),
    recovered: false,
    recoveryResult: "",
    marks: [],
    bonuses: [],
    Físico: 0,
    Mental: 0,
    Emocional: 0,
  };
}
export function etmosSummary(d: Etmos, proezas = false) {
  const max = limits(d, proezas);
  return (
    "Ferimentos " +
    d.wounds +
    "/" +
    max.wounds +
    " · Estresse " +
    d.stress +
    "/" +
    max.stress +
    " · Empenho " +
    d.effort
  );
}
// Módulos 46–47. Cada componente exige sua própria aptidão. O custo é único.
export function composedRule(
  d: Etmos,
  first: number,
  physical: boolean,
  second: number,
  otherPhysical: boolean,
) {
  const a = casting(d, first, true, false, false, physical);
  const b = casting(d, second, true, false, false, otherPhysical);
  const exceed = a.exceed || b.exceed;
  const allowed = a.allowed && b.allowed;
  return {
    ...a,
    allowed,
    exceed,
    cost: costs[Math.max(first, second)] + 1 + Number(exceed && allowed) * 2,
  };
}
export function cast(d: Etmos, rule: ReturnType<typeof casting>, roll: number | null) {
  if (!rule.allowed || d.dead || d.wounds > limits(d).wounds) throw Error("Conjuração indisponível.");
  if (rule.check !== null && (roll === null || roll < 2 || roll > 12))
    throw Error("Teste de fadiga necessário.");
  const failed = rule.check !== null && roll !== null && roll > rule.check;
  const lethal = failed && rule.check === d.Corpo + 3;
  return {
    effect: !failed || lethal,
    data: { ...d, dead: lethal, stress: d.stress + rule.cost, exceeded: d.exceeded || rule.exceed },
  };
}
export function tradeQuotas(d: Etmos, proezas: boolean) {
  const q = quotas(d);
  const actions = q.actions - d.actions.length,
    objects = q.objects - d.objects.length;
  return (
    proezas &&
    actions >= 0 &&
    actions <= 1 &&
    objects <= 1 &&
    objects >= 0 &&
    q.traits - d.traits.length === objects &&
    d.rudiments.length === 2 + actions + objects &&
    new Set(d.rudiments).size === d.rudiments.length
  );
}
