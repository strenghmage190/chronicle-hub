import { pool, resolve, type Edition } from "./ordemRoll";
import { ORDEM_ATTRIBUTES } from "@/lib/systems/ordem";

export type TestKind = "injuries" | "traumas";
export type Effect = {
  name: string;
  note: string;
  kind: TestKind | "condition";
  scene?: boolean;
  rounds?: number;
  ticks?: number; collapsed?: boolean; poison?: string; stacks?: number;
  instant?: boolean;
  pv?: number;
  pd?: number;
  attribute?: string;
  fear?: string;
  wound?: string;
};

export const nextScene = (effects: Effect[]) => effects.filter(e => !e.scene);

const wounds: [number, string, string][] = [
  [4, "Morte súbita", "Desfecho fatal. Registre apenas na simulação."],
  [9, "Morte lenta", "Recupere 1 PV e desperte. A próxima rodada é sua última."],
  [10, "Laceração profunda", "−2 PV. Lesão permanente e cumulativa."],
  [11, "Sem olho", "−1 em Percepção e Pontaria."],
  [12, "Sem mão", "Uma mão disponível. Tarefas com duas mãos podem exigir um passo a menos."],
  [13, "Sem pé", "Movimento e perseguição a pé perdem dois passos."],
  [14, "Tendão comprometido", "−2 em Acrobacia."],
  [15, "Músculo comprometido", "−2 em Atletismo."],
  [16, "Órgão interno comprometido", "−2 em Vigor."],
  [17, "Órgão sensorial comprometido", "−2 em Percepção."],
  [18, "Cicatriz assustadora", "−2 em Persuasão e +1 em Intimidar."],
  [19, "Contusão", "Físico perde um passo nesta cena."],
  [23, "Surto de adrenalina", "Recupere 1 PV sem sequela."],
];
const traumas: [number, string, string][] = [
  [4, "Colapso total", "A mente sucumbiu. Encerre a participação do personagem."],
  [6, "Estresse pós-traumático", "Cada ocorrência de dano emocional causa 1 ponto a mais."],
  [8, "Degradação cognitiva", "−1 em Mente."],
  [10, "Mácula psíquica", "−1 em Emoção."],
  [12, "Chaga da alma", "−2 PD."],
  [14, "Retração defensiva", "−2 em Persuasão e Intuição."],
  [17, "Pânico", "Receba um dado de pavor."],
  [19, "Estupor catatônico", "Perca a ação da próxima rodada."],
  [23, "Injeção de ânimo", "Recupere 1 PD sem sequela."],
];
const visions = [
  "Busca pela dor", "Rostos monstruosos", "Vozes distorcidas", "Acusações internas",
  "Sangue fervente", "Olhares nas sombras", "Fome insaciável", "Gosto de ferro",
  "Luz insuportável", "Fala controlada", "Coceira nos olhos", "Memória nebulosa",
  "Emoções invertidas", "Narração grotesca", "Vermes sob a pele", "Ilusão de poder",
  "Mãos perfuradas", "Decisões ao acaso", "Fascínio pela dor", "Obsessão pelo fim",
];

export function drawEffect(edition: Edition, kind: TestKind, die: number, rank: number, active: Effect[]): Effect | null {
  if (edition !== "vigilia") {
    if (kind === "traumas") return { kind, name: visions[die - 1], note: "Efeito de insanidade enquanto estiver perturbado." };
    const attr = ORDEM_ATTRIBUTES[die - 1];
    return attr ? { kind, name: "Lesão · " + attr.label, attribute: attr.key, note: "−1 permanente em " + attr.label + "." }
      : { kind, name: "Sem sequela", note: "Nenhum atributo perdido.", instant: true };
  }
  const body = kind === "injuries";
  const [end, name, note] = (body ? wounds : traumas).find(([max]) => die + rank <= max)!;
  const unique = body ? end >= 11 && end <= 18 : end >= 6 && end <= 14;
  if (unique && active.some(e => e.name === name)) return null;
  return { kind, name, note, instant: end === 23, scene: end === 19,
    pv: body ? end === 10 ? -2 : end === 9 || end === 23 ? 1 : 0 : 0,
    pd: body ? 0 : end === 12 ? -2 : end === 23 ? 1 : 0 };
}

export function checkEffect(edition: Edition, kind: TestKind, previous: number, rolls: number[], low = false) {
  const beta = edition === "vigilia";
  const dt = beta ? 7 + previous * 3 : 10;
  const { total, outcome } = resolve(pool(edition, low ? 0 : rolls.length), rolls, dt);
  return {dt,total,outcome,...consequence(beta,kind,outcome)};
}

export function consequence(beta:boolean,kind:TestKind,outcome:string){
  const injury = beta && kind === "injuries";
  const recover = injury && outcome === "Sucesso crítico";
  let effect: Effect | undefined;
  if (injury && outcome === "Falha crítica") effect = drawEffect("vigilia", kind, 1, 0, [])!;
  if (injury && outcome === "Sucesso") effect = { kind, name: "Moribundo e inconsciente", note: "Teste de morte no fim das próximas rodadas." };
  return { recover, effect, draw: !effect && outcome.startsWith("Falha") };
}
