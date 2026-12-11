import { ORDEM_ELEMENTS, type OrdemElement, type OrdemRitual } from "@/lib/systems/ordem";
import { formatOrdemExecution, parseOrdemRitual } from "@/lib/systems/ordemRitualParser";
import type { CompendiumItem } from "./schema";

export function ordemElement(item: CompendiumItem): OrdemElement {
  const section = item.subcategoria.split(" — ").pop()?.trim().toLowerCase();
  const explicit = ORDEM_ELEMENTS.find(element => element.toLowerCase() === section);
  if (explicit) return explicit;
  return ORDEM_ELEMENTS.find(element => item.tags.some(tag =>
    tag.trim().toLowerCase() === element.toLowerCase())) ?? "Nenhum";
}


export function ordemRitualFromCompendium(item: CompendiumItem): OrdemRitual {
  const circle = Math.max(1, Math.min(4, Number(item.nivelOuCirculo.match(/\d+/)?.[0] ?? 1)));
  const base: OrdemRitual = {
    id: item.id,
    name: item.nome,
    element: ordemElement(item),
    circle,
    costPe: item.custos[0]?.quantidade ?? circle * (circle + 1) / 2,
    execution: item.acao && item.acao !== "passivo" ? formatOrdemExecution(item.acao) : "Padrão",
    range: item.alcance || "Curto",
    target: item.alvoOuArea || undefined,
    duration: item.duracao || undefined,
    description: item.descricao,
  };
  const parsed = parseOrdemRitual(base);
  const normal = parsed.versions[0];
  return {
    ...base,
    target: base.target || (normal?.target && normal.target !== "—" ? normal.target : undefined),
    duration: base.duration || (normal?.duration && normal.duration !== "—" ? normal.duration : undefined),
    resistance: normal?.resistance && normal.resistance !== "—" ? normal.resistance : undefined,
    damageFormula: normal?.damage?.formula,
    damageType: normal?.damage?.label,
  };
}
