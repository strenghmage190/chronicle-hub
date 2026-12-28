import type { CompendiumItem } from "@/lib/compendium/schema";
import { ordemElement } from "@/lib/compendium/ordemElement";
import type { OrdemSystemData } from "@/lib/systems/ordem";
import type { Art } from "../devkit/ordemCasting";
import type { Item } from "../devkit/ordemInventory";
import type { Weapon } from "../devkit/ordemCombat";

export type Section = "grimoire" | "powers" | "inventory";
export type RecordEntry = {
  id: string; name: string; section: Section; kind: string; book: string; text: string;
  glyph?: string; branch?: string; element?: string; circle?: number; cost?: number; resource?: string; spaces?: number;
  category?: string; weapon?: Weapon;
};

export function sectionOf(item: CompendiumItem): Section | null {
  if (item.sistema !== "ordem_paranormal" || item.isVisibleToPlayers === false) return null;
  const kind = item.categoria;
  if (/ritual|rituais|runa/i.test(kind)) return "grimoire";
  if (/poder|habilidade|talento|pavor|relação/i.test(kind)) return "powers";
  if (item.arma || item.equipamento || /arma\b|armas\b|armadura|proteção|item|itens|equipamento|artefato|consumível|relíquia|munição|escudo|ferramenta|suprimento/i.test(kind)) return "inventory";
  return null;
}

export function simpleDamage(formula: string) {
  const hit = formula.match(/^(\d+)d(\d+)$/i);
  if (!hit || +hit[1] < 1 || +hit[1] > 50 || +hit[2] < 2 || +hit[2] > 100) return;
  return { count: +hit[1], sides: +hit[2] };
}

function weaponOf(item: CompendiumItem): Weapon | undefined {
  if (!item.arma) return;
  const damage = simpleDamage(item.arma.formula);
  const skill = item.rolagem.pericia;
  if (!damage || (skill !== "Luta" && skill !== "Pontaria")) return;
  return { name: item.nome, icon: skill === "Luta" ? "Espada" : "Pistola", skill, detail: item.arma.tipoDano,
    ...damage, threat: item.rolagem.margemCritico, multiplier: item.rolagem.multiplicadorCritico,
    addStrength: item.arma.somaForca };
}

export function fromCatalog(item: CompendiumItem): RecordEntry {
  const section = sectionOf(item);
  if (!section) throw new Error("Registro incompatível com esta ficha.");
  const element = ordemElement(item);
  const branch = item.subcategoria.trim();
  const kind = /poder paranormal/i.test(item.categoria) ? "Poder paranormal" : item.categoria;
  const circle = section === "grimoire" && Number(item.nivelOuCirculo.match(/[1-4]/)?.[0]);
  const fields = item.equipamento?.campos;
  const spaces = fields?.["Espaços"]?.trim();
  const weapon = weaponOf(item);
  const cost = item.custos.length === 1 && item.custos[0];
  const text = [item.prerequisitos, item.alcance, item.alvoOuArea, item.duracao,
    ...item.custos.map(c => c.quantidade + " " + c.recurso + " por " + c.porUsoOuTurno),
    item.arma?.formula, item.descricao].filter(Boolean).join("\n");
  return {
    id: item.origem + ":" + item.id, section, name: item.nome, book: item.livro_fonte,
    kind: item.arma ? "Arma" : kind, text,
    ...(branch && branch !== element && { branch }),
    ...(circle && { circle }), ...(element !== "Nenhum" && { element }),
    ...(cost && cost.porUsoOuTurno === "uso" && /^(PE|PD)$/i.test(cost.recurso) &&
      { cost: cost.quantidade, resource: cost.recurso.toUpperCase() }),
    ...(spaces && /^\d+$/.test(spaces) && { spaces: Number(spaces) }),
    ...(fields?.Categoria && { category: fields.Categoria }), ...(weapon && { weapon }),
  };
}

export function classicRecords(data: OrdemSystemData): RecordEntry[] {
  const book = "Ficha clássica";
  return [
    ...data.rituals.map(r => ({ id: "ritual:" + r.id, section: "grimoire" as const, name: r.name,
      kind: "Ritual", element: r.element, circle: r.circle, cost: r.costPe, book,
      text: [r.execution, r.range, r.duration, r.description].filter(Boolean).join("\n") })),
    ...data.abilities.map(a => ({ id: "ability:" + a.id, section: "powers" as const, name: a.name,
      kind: a.kind === "poder" ? "Poder" : "Habilidade", book, element: a.element,
      ...(/^\d+$/.test(a.costPe) && { cost: Number(a.costPe) }), text: [a.costPe, a.description].filter(Boolean).join("\n") })),
    ...data.ordemInventory.map(i => ({ id: "gear:" + i.id, section: "inventory" as const, name: i.name,
      kind: i.curseElement ? "Item amaldiçoado" : "Equipamento", book, spaces: i.spaces, category: i.prestigeCategory, text: i.notes })),
  ];
}

export function toArt(e: RecordEntry, determination: boolean): Art {
  return { name: e.name, kind: e.section === "grimoire" ? "Ritual" : /poder/i.test(e.kind) ? "Poder" : "Habilidade",
    detail: [e.element, e.kind, e.branch, e.book].filter(Boolean).join(" · "), circle: e.circle,
    group: e.kind, branch: e.branch, book: e.book, reference: e.cost == null || (e.resource === "PD" && !determination),
    forms: [{ label: "Base", cost: e.cost ?? 0, text: e.text }] };
}

// A chave da mochila entra em caminhos de atualização do Firestore. Nunca use o nome livre.
export const gearKey = (id: string) => "item_" + encodeURIComponent(id).replaceAll(".", "%2E");

export function toGear(e: RecordEntry): Item {
  const weapon = /^(arma|armas)\b/i.test(e.kind);
  const armor = /proteção|armadura|escudo/i.test(e.kind);
  return { name: e.name, key: gearKey(e.id), kind: weapon ? "Arma" : armor ? "Proteção" :
    /amaldiçoado|relíquia/i.test(e.kind) ? "Relíquia" : "Ferramenta",
    action: weapon ? "Empunhar" : armor ? "Vestir" : "Equipar", spaces: e.spaces ?? 1, category: e.category,
    description: [e.kind, e.branch, e.book, e.text].filter(Boolean).join("\n"), icon: "rune" };
}
