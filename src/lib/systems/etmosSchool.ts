import { limits, tracks, thresholds, type Etmos } from "./etmos";
import { skills } from "./etmosLexicon";
import { earn } from "./etmosModules";

// Livro-base 81–87 e 181–184. O armazenamento antigo usa 5 marcas por ponto e Mental para Intelectual.
export const trackName = (k: string) => (k === "Mental" ? "Intelectual" : k);
export const recoveryDT = (d: Etmos) => 11 + tracks.reduce((n, k) => n + 5 - Math.floor(d[k] / 5), 0);
export const examBonus = (d: Etmos) => Math.min(5, d.classes) + Math.min(5, d.studyBonus);
export function recordSegment(d: Etmos, kind: "Aula" | "Estudo") {
  if (d.examResult) throw Error("Abra outro período de exames.");
  if (kind === "Estudo") {
    if (d.studied) throw Error("Estudo já registrado hoje.");
    return { ...d, studied: true, studyBonus: Math.min(5, d.studyBonus + 1) };
  }
  if (d.todayClasses >= 2) throw Error("As duas aulas de hoje já foram contadas.");
  return {
    ...earn(d),
    todayClasses: d.todayClasses + 1,
    classes: Math.min(5, d.classes + Number(d.todayClasses === 1)),
  };
}
export function exam(d: Etmos, roll: number, recovery: boolean, pass = 11, top = 16) {
  if (
    !Number.isInteger(roll) ||
    roll < 2 ||
    roll > 12 ||
    !Number.isSafeInteger(pass) ||
    !Number.isSafeInteger(top) ||
    top <= pass
  )
    throw Error("Confira os dados e as dificuldades da prova.");
  if (recovery ? d.recovered || d.level >= 6 || recoveryDT(d) === 11 : !!d.examResult)
    throw Error("Prova já encerrada ou indisponível.");
  const total = roll + examBonus(d);
  const result = roll + " + " + examBonus(d) + " = " + total;
  if (recovery) {
    const dt = recoveryDT(d);
    return {
      ...d,
      recovered: total >= dt,
      recoveryResult: result + " · DT " + dt + (total >= dt ? " · aprovação" : " · recuperação pendente"),
    };
  }
  const grade = total >= top ? "Gabarito" : total >= pass ? "Aprovado" : "Reprovado";
  return {
    ...(grade === "Aprovado" ? earn(d, 1, false) : d),
    exam: grade,
    examResult: result + " · " + grade,
  };
}
export function mark(d: Etmos, key: (typeof tracks)[number], label: string) {
  const id = key + " · " + label.trim().replace(/\s+/g, " ");
  if (
    !label.trim() ||
    d.level >= 6 ||
    d[key] >= 25 ||
    d.marks.some((m) => m.toLocaleLowerCase("pt-BR") === id.toLocaleLowerCase("pt-BR"))
  )
    throw Error("Marco repetido, vazio ou categoria concluída.");
  return { ...d, [key]: d[key] + 1, marks: [...d.marks, id] };
}
export function reactTo(d: Etmos, trigger: "Magia" | "Ataque", grade: number) {
  if (
    d.dead ||
    d.wounds > limits(d).wounds ||
    d.reactions >= 1 + Number(skills(d).includes("Agilidade mental"))
  )
    throw Error("Sem reação disponível neste turno.");
  if (
    trigger === "Ataque" &&
    grade > 1 &&
    (!skills(d).includes("Reflexos mágicos") || d.Mente < thresholds[grade])
  )
    throw Error(
      "Defesa contra ataque não mágico requer Reflexos mágicos e Mente suficiente acima de Regular.",
    );
  return { ...d, reactions: d.reactions + 1, stress: d.stress + 3 * Number(d.reactions === 1) };
}
export function opposition(grade: number, rival: number) {
  return [Math.max(0, grade - rival), Math.max(0, rival - grade)];
}
export const activated = [
  "Audição sensível",
  "Visão no escuro",
  "Voo",
  "Metamorfo",
  "Charme fantástico",
  "Meio humano",
  "Memória fotográfica",
];
export function originAction(d: Etmos, k: string, proezas = false) {
  if (!activated.includes(k) || !d.origins.includes(k) || d.dead || d.wounds > limits(d).wounds)
    throw Error("Origem indisponível.");
  if (k === "Memória fotográfica") {
    if (d.memory) throw Error("Pergunta já utilizada nesta sessão.");
    return { ...d, memory: true };
  }
  if (k === "Meio humano")
    return { ...d, wounds: limits(d).wounds, stress: Math.max(d.stress, limits(d, proezas).stress) };
  return { ...d, stress: d.stress + (k === "Metamorfo" ? 2 : 1) };
}
