import {
  attributes,
  initiativeBonus,
  casting,
  fatigue,
  type Attribute,
  type Etmos,
} from "@/lib/systems/etmos";
import { skillBonus } from "@/lib/systems/etmosLexicon";
import { examBonus } from "@/lib/systems/etmosSchool";

export function baseBonus(d: Etmos | null, kind: string) {
  if (!d) return 0;
  if (kind === "Prova" || kind === "Recuperação") return examBonus(d);
  if (kind === "Conjuração" || kind === "Rituais de adivinhação") return d.Alma;
  if (kind === "Iniciativa") return initiativeBonus(d);
  return attributes.some((k) => k === kind) ? d[kind as Attribute] : skillBonus(d, kind);
}
export function fatigueInfo(d: Etmos, proezas: boolean) {
  return { state: fatigue(d, proezas) || "Normal", limit: casting(d, 1, proezas).check };
}
// PDF 120, 139 e 185. Iniciativa e evento não possuem veredito de sucesso.
export function specialResult(kind: string, dice: number[], limit: number) {
  if (kind === "Evento aleatório") return dice[0] === dice[1] ? "Dupla" : "Sem dupla";
  if (kind === "Iniciativa") return "Ordem";
  if (kind === "Fadiga") return dice[0] + dice[1] <= limit ? "Passou" : "Excedeu";
}
