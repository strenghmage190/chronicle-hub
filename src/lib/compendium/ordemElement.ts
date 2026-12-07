import { ORDEM_ELEMENTS, type OrdemElement } from "@/lib/systems/ordem";
import type { CompendiumItem } from "./schema";

export function ordemElement(item: CompendiumItem): OrdemElement {
  const section = item.subcategoria.split(" — ").pop()?.trim().toLowerCase();
  const explicit = ORDEM_ELEMENTS.find(element => element.toLowerCase() === section);
  if (explicit) return explicit;
  return ORDEM_ELEMENTS.find(element => item.tags.some(tag =>
    tag.trim().toLowerCase() === element.toLowerCase())) ?? "Nenhum";
}
