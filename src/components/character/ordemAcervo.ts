import type { Edition } from "@/lib/systems/ordemEdition";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { ordemElement } from "@/lib/compendium/ordemElement";
import { formatOrdemExecution, parseOrdemRitual, splitOrdemRitualDescription } from "@/lib/systems/ordemRitualParser";
import type { OrdemRitualVersionOverride, OrdemSystemData } from "@/lib/systems/ordem";
import type { Art, GrimoireForm, RitualFacts } from "../devkit/ordemCasting";
import type { Item } from "../devkit/ordemInventory";
import { normalizeSkill } from "../devkit/ordemRoll";
import type { Weapon } from "../devkit/ordemCombat";

export type Section = "grimoire" | "powers" | "inventory";
export type RecordEntry = {
  id: string; name: string; section: Section; kind: string; book: string; text: string;
  glyph?: string; branch?: string; element?: string; circle?: number; cost?: number; resource?: string; spaces?: number;
  category?: string; hands?: number; weapon?: Weapon;
};

export function sectionOf(item: CompendiumItem): Section | null {
  if (item.sistema !== "ordem_paranormal" || item.isVisibleToPlayers === false) return null;
  const kind = item.categoria;
  if (/ritual|rituais|runa/i.test(kind)) return "grimoire";
  if (/poder|habilidade|talento|pavor|relação/i.test(kind)) return "powers";
  if (item.arma || item.equipamento || /arma\b|armas\b|armadura|proteção|item|itens|equipamento|artefato|consumível|relíquia|munição|escudo|ferramenta|suprimento/i.test(kind)) return "inventory";
  return null;
}

export function pathReference(item: CompendiumItem): RecordEntry | undefined {
  if (item.sistema !== "ordem_paranormal" || item.categoria !== "Trilha" || item.isVisibleToPlayers === false) return;
  return { id: item.origem + ":" + item.id, kind: item.categoria, name: item.nome, book: item.livro_fonte,
    section: "powers", branch: item.subcategoria, text: item.descricao };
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

function ritualFields(ritual: OrdemRitualVersionOverride) {
  return [
    ritual.execution && `Execução: ${formatOrdemExecution(ritual.execution)}`,
    ritual.range && `Alcance: ${ritual.range}`,
    ritual.target && `Alvo / Área: ${ritual.target}`,
    ritual.duration && `Duração: ${ritual.duration}`,
    ritual.resistance && `Resistência: ${ritual.resistance}`,
    ritual.damageFormula && `${ritual.damageType || "Dano / Cura"}: ${ritual.damageFormula}`,
  ].filter(Boolean);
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
  const resistance = item.rolagem.resistencia;
  const text = [
    ...ritualFields({
      execution: section !== "inventory" && item.acao !== "passivo" ? item.acao : undefined,
      range: item.alcance,
      target: item.alvoOuArea,
      duration: item.duracao,
      resistance: resistance?.habilitado ? resistance.atributoOuPericia : undefined,
    }),
    resistance?.habilitado && resistance.dtValorOuFormula && `DT: ${resistance.dtValorOuFormula}`,
    item.prerequisitos && `Pré-requisitos: ${item.prerequisitos}`,
    ...item.custos.map(c => `Custo: ${c.quantidade} ${c.recurso} por ${c.porUsoOuTurno}`),
    ...item.instanciasDanoCura.map(effect =>
      `${effect.tipoInstancia === "cura" ? "Cura" : "Dano"}: ${effect.formula} · ${effect.tipoDano}`),
    ...item.modificadores.map(({ alvoTipo, alvo, valorOuCondicao, ativoQuando }) => {
      if (section !== "inventory" && ativoQuando !== "ativo") return;
      if (alvoTipo === "resistencia_dano") return `RD: ${valorOuCondicao} · ${alvo}`;
      if (section === "inventory" || alvoTipo === "condicao") return;
      return `${alvoTipo === "defesa" ? "Defesa" : alvo}: ${valorOuCondicao}`;
    }),
    item.arma?.formula,
    item.descricao,
  ].filter(Boolean).join("\n");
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

export function classicRecords(data: Pick<OrdemSystemData, "rituals" | "abilities" | "ordemInventory">): RecordEntry[] {
  const book = "Ficha clássica";
  return [
    ...data.rituals.map(r => ({ id: "ritual:" + r.id, section: "grimoire" as const, name: r.name,
      kind: "Ritual", element: r.element, circle: r.circle, cost: r.costPe, book,
      text: [
        ...ritualFields({ ...r, ...r.versions?.Normal }),
        r.description,
        ...(["Discente", "Verdadeira"] as const).flatMap(key => {
          const version = r.versions?.[key];
          if (!version) return [];
          const details = [
            version.costPe != null && `Custo: ${version.costPe} PE`,
            ...ritualFields(version),
          ].filter(Boolean);
          return details.length ? ["", key === "Verdadeira" ? "Verdadeiro:" : "Discente:", ...details] : [];
        }),
      ].join("\n") })),
    ...data.abilities.map(a => ({ id: "ability:" + a.id, section: "powers" as const, name: a.name,
      kind: a.kind === "poder" ? "Poder" : "Habilidade", book, element: a.element,
      ...(/^\d+$/.test(a.costPe) && { cost: Number(a.costPe) }), text: [a.costPe, a.description].filter(Boolean).join("\n") })),
    ...data.ordemInventory.map(i => ({ id: "gear:" + i.id, section: "inventory" as const, name: i.name,
      kind: i.curseElement ? "Item amaldiçoado" : "Equipamento", book, spaces: i.spaces, category: i.prestigeCategory, text: i.notes })),
  ];
}

const ritualFactLabels = {
  "execução": "execution", alcance: "range", "alvo / área": "target", alvo: "target", área: "target",
  duração: "duration", resistência: "resistance", dano: "damage", cura: "healing", "cura (pv)": "healing", rd: "reduction",
} satisfies Record<string, keyof RitualFacts>;

function readRitualFacts(text: string) {
  const facts: RitualFacts = {};
  const lines = text.split("\n").filter(line => {
    const field = /^([\p{L} ()/]+):[ \t]*(\S.*)$/u.exec(line);
    if (!field) return true;
    const label = field[1].trim().toLowerCase();
    if (/^(sangue|morte|energia|conhecimento|medo|físico|eletricidade|impacto|corte|perfuração)$/i.test(label)) {
      facts.damage = field[2].trim() + " de " + field[1];
      return false;
    }
    if (!Object.hasOwn(ritualFactLabels, label)) return true;
    const key = ritualFactLabels[label as keyof typeof ritualFactLabels];
    facts[key] = field[2].trim();
    return false;
  });
  const body = lines.join("\n").trim();
  const formula = /\b(\d+d\d+(?:\s*\+\s*\d+d\d+)*(?:\s*[+−-]\s*\d+)?)\s+(?:pon\s*tos? de )?dano(?: de (\p{L}+))?/iu.exec(body);
  if (!facts.damage && formula) facts.damage = [formula[1], formula[2]].filter(Boolean).join(" de ");
  const recovery = /(?:recupera(?:m)?|cura para)\s+(\d+d\d+(?:\s*\+\s*\d+d\d+)*(?:\s*[+−-]\s*\d+)?\s+(?:PV|SAN|PE|PD))\b/i.exec(body);
  if (!facts.healing && recovery) facts.healing = recovery[1];
  if (!/metade/i.test(facts.resistance ?? "") && /resistência.{0,40}me\s*tade|^à metade/i.test(body))
    facts.resistance = (facts.resistance ?? "Sucesso") + " reduz à metade";
  return { facts, text: body };
}

function ritualForms(entry: RecordEntry): GrimoireForm[] {
  const { base, versions } = splitOrdemRitualDescription(entry.text);
  const summary = readRitualFacts(base);
  const baseForm = {
    label: "Base", cost: entry.cost ?? 0, ...summary,
    costLabel: entry.cost == null ? base.match(/^Custo:\s*(.+)$/m)?.[1] : undefined,
  };
  if (!versions.length) return [baseForm];

  const parsed = parseOrdemRitual({
    ...summary.facts, id: entry.id, name: entry.name, element: "Nenhum", circle: entry.circle ?? 1,
    costPe: baseForm.cost, execution: summary.facts.execution ?? "", range: summary.facts.range ?? "",
    description: entry.text,
  });
  const alternateForms = new Map<string, GrimoireForm>();
  for (const version of versions) {
    const key = version.label.toLowerCase() === "discente" ? "Discente" : "Verdadeira";
    const previous = alternateForms.get(key);
    const details = readRitualFacts(version.text);
    const changes = parsed.versions.find(item => item.key === key);
    const facts = { ...summary.facts, ...previous?.facts };
    for (const field of changes?.changedFields ?? []) {
      if (field !== "damage" && changes) facts[field] = changes[field];
    }
    if (changes?.changedFields.includes("damage") && changes.damage) {
      const field = changes.damage.kind === "cura" ? "healing" : "damage";
      facts[field] = changes.damage.formula;
    }
    const explicitCost = version.text.match(/^Custo:\s*(.+)$/m)?.[1];
    const costMatch = (explicitCost || version.suffix).match(/([+−-]?)(\d+)\s*(PE|PD)\b/i);
    const hasCost = costMatch && (costMatch[1] === "" || (costMatch[1] === "+" && entry.cost != null));
    const cost = hasCost ? Number(costMatch[2]) + (costMatch[1] === "+" ? baseForm.cost : 0) : previous?.cost ?? baseForm.cost;
    const costLabel = hasCost ? `${cost} ${costMatch[3].toUpperCase()}`
      : previous?.costLabel ?? explicitCost ?? (costMatch?.[0] || "Consulte o efeito");
    alternateForms.set(key, {
      label: key === "Discente" ? "Discente" : "Verdadeiro", cost, costLabel, reference: true,
      facts: { ...facts, ...details.facts }, text: [previous?.text, details.text].filter(Boolean).join("\n\n"),
    });
  }
  return [baseForm, ...alternateForms.values()];
}

function catalogRitualForRecord(entry: RecordEntry, items: readonly CompendiumItem[]) {
  const officialId = entry.id.startsWith("oficial:") ? entry.id.slice("oficial:".length) : undefined;
  if (!officialId && !entry.id.startsWith("ritual:")) return undefined;
  const name = normalizeSkill(entry.name);
  return items.find(item => {
    if (item.origem !== "oficial" || sectionOf(item) !== "grimoire") return false;
    if (officialId) return item.id === officialId;
    return /^(Livro de Regras|Ordem Paranormal Livro Básico)/i.test(item.livro_fonte) &&
      normalizeSkill(item.nome) === name && ordemElement(item) === entry.element &&
      Number(item.nivelOuCirculo.match(/[1-4]/)?.[0]) === entry.circle &&
      splitOrdemRitualDescription(item.descricao).versions.length > 0;
  });
}

export function toArt(e: RecordEntry, determination: boolean, catalogItems: readonly CompendiumItem[] = []): Art {
  const ritual = e.section === "grimoire";
  // Alguns poderes do livro trazem o custo só na descrição. Não infira custos variáveis nem os de ataques adicionais.
  const fixedPower = !ritual && e.id.startsWith("oficial:") && e.book === "Livro de Regras" &&
    ["Surto Temporal", "Campo Protetor", "Manipular Entropia"].includes(e.name);
  const amount = fixedPower ? e.text.match(/pode gastar (\d+) PE para/i)?.[1] : undefined;
  const cost = e.cost ?? (amount ? Number(amount) : undefined);
  const forms: GrimoireForm[] = ritual ? ritualForms(e) : [{ label: "Base", cost: cost ?? 0, text: e.text }];
  if (ritual && (!forms.some(form => form.label === "Discente") || !forms.some(form => form.label === "Verdadeiro"))) {
    const source = catalogRitualForRecord(e, catalogItems);
    if (source) {
      const [, ...alternates] = ritualForms(fromCatalog(source));
      for (const variant of alternates) {
        if (forms.some(form => form.label === variant.label)) continue;
        const index = forms.findIndex(form => form.label === "Verdadeiro");
        if (variant.label === "Discente" && index >= 0) forms.splice(index, 0, variant);
        else forms.push(variant);
      }
    }
  }
  return { name: e.name, kind: ritual ? "Ritual" : /poder/i.test(e.kind) ? "Poder" : "Habilidade",
    detail: [e.element, e.kind, e.branch, e.book].filter(Boolean).join(" · "), circle: e.circle,
    group: e.kind, branch: e.branch, book: e.book, reference: cost == null || (e.resource === "PD" && !determination),
    forms };
}

// A chave da mochila entra em caminhos de atualização do Firestore. Nunca use o nome livre.
export const gearKey = (id: string) => "item_" + encodeURIComponent(id).replaceAll(".", "%2E");

export function toGear(e: RecordEntry): Item {
  const weapon = /^(arma|armas)\b/i.test(e.kind);
  const armor = /proteção|armadura|escudo/i.test(e.kind);
  return { name: e.name, key: gearKey(e.id), kind: weapon ? "Arma" : armor ? "Proteção" :
    /amaldiçoado|relíquia/i.test(e.kind) ? "Relíquia" : "Ferramenta",
    ...(e.hands && { hands: e.hands }),
    action: weapon ? "Empunhar" : armor ? "Vestir" : "Equipar", spaces: e.spaces ?? 1, category: e.category,
    description: [e.kind, e.branch, e.book, e.text].filter(Boolean).join("\n"), icon: "rune" };
}

// Legado reformula trilhas e origens. Os rituais e poderes paranormais do
// Livro Básico continuam disponíveis quando a edição não os substitui.
export function recordAllowed(edition: Edition, entry: RecordEntry) {
  if (edition === "vigilia" || entry.section === "inventory") return true;
  const renascido = /^Renascimento(?: Legado)?$/i.test(entry.book);
  const official = entry.id.startsWith("oficial:") || renascido || entry.book === "Livro de Regras" || entry.book === "Sobrevivendo ao Horror";
  if (!official) return true;
  if (edition === "arquivo") return !renascido;
  if (renascido || entry.section === "grimoire" || /^poder paranormal$/i.test(entry.kind)) return true;
  return !/trilha|origem|combatente|especialista|ocultista|sobrevivente/i.test(entry.kind);
}

export function reachedTrailPowers(
  edition: Edition,
  trail: string,
  nex: number,
  items: readonly CompendiumItem[],
) {
  if (edition === "vigilia" || !trail) return [];
  const reached = items.flatMap(item => {
    if (sectionOf(item) !== "powers" || item.categoria !== "Habilidade de trilha" ||
        normalizeSkill(item.subcategoria) !== normalizeSkill(trail)) return [];
    const threshold = /^NEX\s+(\d{1,3})%\s*[-–—]/i.exec(item.nome);
    if (!threshold || Number(threshold[1]) > nex) return [];
    const power = fromCatalog(item);
    if (!recordAllowed(edition, power) || /[-–—]\s*(Aumento de Atributo|Grau de Treinamento)\b/i.test(power.name)) return [];
    return [power];
  });
  return [...new Map(reached.map(entry => [normalizeSkill(entry.name), entry])).values()];
}
