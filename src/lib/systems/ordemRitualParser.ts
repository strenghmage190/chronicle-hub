import type { RngFn } from "@/lib/dice/engine";
import type { OrdemRitual, OrdemRitualVersionKey } from "@/lib/systems/ordem";

export interface OrdemRitualDamageInfo {
  formula: string;
  kind: "dano" | "cura" | "bonus";
  label: string;
}

export interface OrdemRitualVersionView {
  key: OrdemRitualVersionKey;
  label: "Padrão" | "Discente" | "Verdadeiro";
  shortLabel: "Padrão" | "Disc" | "Verd";
  costPe: number;
  execution: string;
  range: string;
  target: string;
  duration: string;
  resistance: string;
  changedFields: Array<"execution" | "range" | "target" | "duration" | "resistance" | "damage">;
  requirement: string;
  changeText: string;
  damage: OrdemRitualDamageInfo | null;
}

export interface ParsedOrdemRitual {
  cleanBase: string;
  baseSummary: string;
  hasMoreBase: boolean;
  versions: OrdemRitualVersionView[];
}

export interface OrdemDiceFormulaResult {
  formula: string;
  dice: number[];
  modifier: number;
  total: number;
  summary: string;
}

const EXECUTION_LABELS: Record<string, string> = {
  padrao: "Padrão",
  padrão: "Padrão",
  completa: "Completa",
  movimento: "Movimento",
  reacao: "Reação",
  reação: "Reação",
  livre: "Livre",
  sustentada: "Sustentada",
};

export function formatOrdemExecution(raw?: string): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "Padrão";
  return EXECUTION_LABELS[trimmed.toLowerCase()] ?? trimmed;
}

function stripQuotes(value: string): string {
  return value.replace(/^[“"']+|[”"']+$/g, "").trim();
}

function cleanTrailingPageNumber(text: string): string {
  return text.replace(/\s+\b\d{2,3}\s*$/, "").trim();
}

const versionHeading = /^[ \t]*(?:\*\*)?(Discente|Verdadeir[oa])((?:[ \t]+(?:\([^\n)]*\)|·[^\n:]*))?)[ \t]*(?:\*\*)?:[ \t]*(?:\*\*)?/gim;

export function splitOrdemRitualDescription(text: string) {
  const headings = Array.from(text.matchAll(versionHeading));
  return {
    base: text.slice(0, headings[0]?.index ?? text.length).trim(),
    versions: headings.map((heading, index) => ({
      label: heading[1],
      suffix: heading[2],
      text: text.slice(heading.index + heading[0].length, headings[index + 1]?.index ?? text.length).trim(),
    })),
  };
}

function splitDescriptionSections(description: string): {
  baseRaw: string;
  discenteRaw: string | null;
  discenteHeader: string | null;
  verdadeiraRaw: string | null;
  verdadeiraHeader: string | null;
} {
  const normalized = description.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return {
      baseRaw: "",
      discenteRaw: null,
      discenteHeader: null,
      verdadeiraRaw: null,
      verdadeiraHeader: null,
    };
  }

  const discMatch = /(?:^|\n|\s)(Discente\b[^:\n]{0,45}:)/i.exec(normalized);
  const verdMatch = /(?:^|\n|\s)(Verdadeir[oa]\b[^:\n]{0,45}:)/i.exec(normalized);

  const points: Array<{ key: "discente" | "verdadeira"; idx: number; header: string; end: number }> = [];
  if (discMatch) {
    const startOffset = discMatch.index + (discMatch[0].startsWith("\n") || discMatch[0].startsWith(" ") ? 1 : 0);
    points.push({
      key: "discente",
      idx: startOffset,
      header: discMatch[1],
      end: discMatch.index + discMatch[0].length,
    });
  }
  if (verdMatch) {
    const startOffset = verdMatch.index + (verdMatch[0].startsWith("\n") || verdMatch[0].startsWith(" ") ? 1 : 0);
    points.push({
      key: "verdadeira",
      idx: startOffset,
      header: verdMatch[1],
      end: verdMatch.index + verdMatch[0].length,
    });
  }
  points.sort((a, b) => a.idx - b.idx);

  if (points.length === 0) {
    return {
      baseRaw: cleanTrailingPageNumber(normalized),
      discenteRaw: null,
      discenteHeader: null,
      verdadeiraRaw: null,
      verdadeiraHeader: null,
    };
  }

  const baseRaw = cleanTrailingPageNumber(normalized.slice(0, points[0].idx));
  let discenteRaw: string | null = null;
  let discenteHeader: string | null = null;
  let verdadeiraRaw: string | null = null;
  let verdadeiraHeader: string | null = null;

  for (let i = 0; i < points.length; i++) {
    const cur = points[i];
    const nextIdx = i + 1 < points.length ? points[i + 1].idx : normalized.length;
    const body = cleanTrailingPageNumber(normalized.slice(cur.end, nextIdx));
    if (cur.key === "discente") {
      discenteHeader = cur.header;
      discenteRaw = body;
    } else {
      verdadeiraHeader = cur.header;
      verdadeiraRaw = body;
    }
  }

  return { baseRaw, discenteRaw, discenteHeader, verdadeiraRaw, verdadeiraHeader };
}

function cleanBasePrefix(
  baseRaw: string,
  initial: { execution: string; range: string; target: string; duration: string; resistance: string }
) {
  let text = baseRaw.trim();
  const meta = { ...initial };

  // Remove prefixo sujo de resistência no começo (ex: "à metade Espirais...", "anula ...")
  const resPrefixMatch = /^(à metade|anula|parcial|desacredita|nenhuma)\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/i.exec(text);
  if (resPrefixMatch) {
    if (!meta.resistance) {
      meta.resistance = resPrefixMatch[1].trim();
    }
    text = text.slice(resPrefixMatch[0].length).trim();
  }

  // Remove blocos iniciais como "Alvos: 1 ser Este ritual...", "Execução: ...", "Alcance: ...", "Duração: ...", "Resistência: ..."
  // Faz até 5 passagens caso venham encadeados
  for (let pass = 0; pass < 5; pass++) {
    const labelMatch = /^(Execu[çc][ãa]o|Alcance|Alvos?|Área|Dura[çc][ãa]o|Resist[êe]ncia)\s*:\s*/i.exec(text);
    if (!labelMatch) break;
    const field = labelMatch[1].toLowerCase();
    const rest = text.slice(labelMatch[0].length);

    // Procura fim da linha ou início da frase narrativa (palavra capitalizada após valor curto)
    const boundary =
      /^([^\n]{1,75}?)(?:\n+|(?<=\S)\s+(?=(?:Este|Esta|Você|O\s+alvo|Os\s+alvos|A\s+área|Um\s+|Uma\s+|Ao\s+|Quando\s+|Escolha\s+|Espirais\s+|Se\s+)))/.exec(
        rest
      ) ?? /^([^\n]{1,50})(?:\n+|$)/.exec(rest);

    if (!boundary) break;
    const captured = boundary[1].trim().replace(/[.;,]+$/, "");
    if (field.startsWith("execu") && !meta.execution) meta.execution = formatOrdemExecution(captured);
    else if (field.startsWith("alcance") && !meta.range) meta.range = captured;
    else if ((field.startsWith("alvo") || field.startsWith("área")) && !meta.target) meta.target = captured;
    else if (field.startsWith("dura") && !meta.duration) meta.duration = captured;
    else if (field.startsWith("resist") && !meta.resistance) meta.resistance = captured;

    text = rest.slice(boundary[0].length).trim();
  }

  // Fallback para resistência mencionada no texto se ainda estiver vazia
  if (!meta.resistance) {
    const resMatch = /\b((?:Fortitude|Reflexos|Vontade)\s+(?:anula|parcial|reduz à metade|metade)|(?:Fortitude|Reflexos|Vontade)\s+para\s+evitar)\b/i.exec(
      text
    );
    if (resMatch) {
      meta.resistance = resMatch[1];
    } else if (/\bteste de resist[êe]ncia\b/i.test(text) && /\bmetade do dano\b/i.test(text)) {
      meta.resistance = "Metade";
    }
  }

  // Fallback para alvo mencionado no início da frase (ex: "1 ser", "até cinco alvos")
  if (!meta.target) {
    const targetHint = /\b(até\s+(?:\d+|cinco|três|dois|quatro|sete)\s+(?:alvos?|seres)|1\s+ser(?:\s+ou\s+objeto)?|você\s+mesmo|pessoal)\b/i.exec(
      text
    );
    if (targetHint) {
      meta.target = targetHint[1];
    }
  }

  return { cleanBase: text, meta };
}

function buildBaseSummary(cleanBase: string): { summary: string; hasMore: boolean } {
  const flat = cleanBase.replace(/\s+/g, " ").trim();
  if (!flat) return { summary: "", hasMore: false };
  if (flat.length <= 165) return { summary: flat, hasMore: false };

  const sentences = flat.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    let acc = sentences[0].trim();
    if (sentences.length > 1 && acc.length < 95 && acc.length + sentences[1].trim().length + 1 <= 185) {
      acc = `${acc} ${sentences[1].trim()}`;
    }
    if (acc.length <= 190) {
      return { summary: acc, hasMore: acc.length < flat.length - 8 };
    }
  }

  const cut = flat.slice(0, 165).replace(/\s+\S*$/, "");
  return { summary: `${cut}…`, hasMore: true };
}

function parseVersionCost(header: string | null, body: string | null, baseCost: number): number | null {
  const combined = `${header ?? ""} ${body?.slice(0, 45) ?? ""}`;
  const totalMatch = /(\d+)\s*PE\s+no\s+total/i.exec(combined);
  if (totalMatch) return Number(totalMatch[1]);

  const plusMatch = /(\+)?\s*(\d+)\s*PE\b/i.exec(combined);
  if (plusMatch) {
    return Number(plusMatch[2]) + (plusMatch[1] ? baseCost : 0);
  }
  return null;
}

function extractRequirement(text: string): { requirement: string; cleaned: string } {
  const reqMatch = /(?:^|\s)(Requer\s+[^.\n]+\.?)\s*$/i.exec(text.trim());
  if (!reqMatch) return { requirement: "", cleaned: text.trim() };
  const requirement = reqMatch[1].trim().replace(/\.$/, "");
  const cleaned = text.trim().slice(0, reqMatch.index).trim();
  return { requirement, cleaned };
}

function extractVersionFieldChanges(
  text: string,
  base: { execution: string; range: string; target: string; duration: string; resistance: string }
) {
  const next = { ...base };
  const changed = new Set<"execution" | "range" | "target" | "duration" | "resistance" | "damage">();

  const patterns: Array<{
    field: "execution" | "range" | "target" | "duration" | "resistance";
    regex: RegExp;
  }> = [
    { field: "execution", regex: /(?:muda\s+)?(?:a\s+)?execu[çc][ãa]o\s+para\s+[“"']([^”"']+)[”"']/i },
    { field: "execution", regex: /execu[çc][ãa]o\s+para\s+([a-zà-ú0-9\s]+?)(?:[.,;]|(?:\s+e\s+o|\s+e\s+a))/i },
    { field: "range", regex: /(?:muda\s+)?(?:o\s+)?alcance\s+para\s+[“"']([^”"']+)[”"']/i },
    { field: "range", regex: /alcance\s+para\s+(pessoal|toque|curto|m[ée]dio|longo|extremo|ilimitado)/i },
    { field: "target", regex: /(?:muda\s+)?(?:o|a)?\s*(?:alvos?|área)\s+para\s+[“"']([^”"']+)[”"']/i },
    { field: "target", regex: /(?:muda\s+)?(?:o\s+)?alvos?\s+para\s+(até\s+\d+\s+(?:seres|alvos)|seres\s+escolhidos|1\s+ser)/i },
    { field: "duration", regex: /(?:muda\s+)?(?:a\s+)?dura[çc][ãa]o\s+para\s+[“"']([^”"']+)[”"']/i },
    { field: "duration", regex: /dura[çc][ãa]o\s+para\s+(instant[âa]nea|cena|sustentada|permanente|(?:\d+|uma?)\s+(?:rodadas?|turnos?|minutos?|horas?|dias?))/i },
    { field: "resistance", regex: /(?:muda\s+)?(?:a\s+)?resist[êe]ncia\s+para\s+[“"']([^”"']+)[”"']/i },
    { field: "resistance", regex: /resist[êe]ncia\s+para\s+(nenhuma|anula|parcial|metade)/i },
  ];

  for (const { field, regex } of patterns) {
    const m = regex.exec(text);
    if (m && m[1]) {
      const val = stripQuotes(m[1]);
      next[field] = field === "execution" ? formatOrdemExecution(val) : val;
      changed.add(field);
    }
  }

  return { next, changed };
}

const DAMAGE_TYPES = [
  "Morte",
  "Sangue",
  "Energia",
  "Conhecimento",
  "Medo",
  "Eletricidade",
  "Fogo",
  "Frio",
  "Ácido",
  "Corte",
  "Impacto",
  "Perfuração",
  "Balístico",
  "Mental",
] as const;

function extractDamageInfo(
  text: string,
  fallbackElement: string,
  overrideFormula?: string,
  overrideType?: string
): OrdemRitualDamageInfo | null {
  if (overrideFormula?.trim()) {
    const formula = overrideFormula.trim().replace(/\s+/g, "");
    const lowerType = (overrideType ?? "").toLowerCase();
    const kind: OrdemRitualDamageInfo["kind"] = lowerType.includes("cura")
      ? "cura"
      : lowerType.includes("bônus") || lowerType.includes("bonus")
        ? "bonus"
        : "dano";
    return {
      formula,
      kind,
      label: overrideType?.trim() || (kind === "cura" ? "Cura" : fallbackElement),
    };
  }

  // Ignora menções de "1d4" se vierem em contextos claramente não-roláveis ou prioriza fórmulas de dano/cura/bônus
  const diceMatch = /(\+)?\s*(\d+d\d+(?:\s*[+-]\s*\d+)?)/i.exec(text);
  if (!diceMatch) return null;

  const hasPlusPrefix = Boolean(diceMatch[1]);
  const formula = diceMatch[2].replace(/\s+/g, "");
  const around = text.slice(Math.max(0, diceMatch.index - 40), Math.min(text.length, diceMatch.index + diceMatch[0].length + 55));

  const isHeal = /\b(recupera|cura|PV\s+temporários)\b/i.test(around) && !/\bdano\b/i.test(around);
  const isBonus = hasPlusPrefix || /\b(b[ôo]nus\s+de\s+dano|causa\s*\+\s*\d+d\d+|dano\s+adicional)\b/i.test(around);

  if (isHeal) {
    return { formula, kind: "cura", label: "Cura (PV)" };
  }

  const foundType = DAMAGE_TYPES.find((t) => new RegExp(`\\b${t}\\b`, "i").test(around));
  const label = foundType ?? (fallbackElement && fallbackElement !== "Nenhum" ? fallbackElement : "Dano");

  return {
    formula: isBonus ? `+${formula}` : formula,
    kind: isBonus ? "bonus" : "dano",
    label: isBonus ? `Bônus (${label})` : label,
  };
}

export function parseOrdemRitual(ritual: OrdemRitual): ParsedOrdemRitual {
  const { baseRaw, discenteRaw, discenteHeader, verdadeiraRaw, verdadeiraHeader } =
    splitDescriptionSections(ritual.description ?? "");

  const { cleanBase, meta } = cleanBasePrefix(baseRaw, {
    execution: formatOrdemExecution(ritual.execution),
    range: (ritual.range ?? "").trim() || "Curto",
    target: (ritual.target ?? "").trim(),
    duration: (ritual.duration ?? "").trim(),
    resistance: (ritual.resistance ?? "").trim(),
  });

  const { summary: baseSummary, hasMore: hasMoreBase } = buildBaseSummary(cleanBase);
  const baseDamage = extractDamageInfo(cleanBase, ritual.element, ritual.damageFormula, ritual.damageType);

  const baseCost = ritual.costPe ?? [1, 3, 6, 10][ritual.circle - 1] ?? 1;
  const normalOverride = ritual.versions?.Normal;
  const normalDamage = normalOverride?.damageFormula
    ? extractDamageInfo(cleanBase, ritual.element, normalOverride.damageFormula, normalOverride.damageType)
    : baseDamage;

  const normalVersion: OrdemRitualVersionView = {
    key: "Normal",
    label: "Padrão",
    shortLabel: "Padrão",
    costPe: normalOverride?.costPe ?? baseCost,
    execution: normalOverride?.execution ? formatOrdemExecution(normalOverride.execution) : meta.execution,
    range: normalOverride?.range ?? meta.range,
    target: normalOverride?.target ?? (meta.target || "—"),
    duration: normalOverride?.duration ?? (meta.duration || "—"),
    resistance: normalOverride?.resistance ?? (meta.resistance || "—"),
    changedFields: [],
    requirement: "",
    changeText: cleanBase,
    damage: normalDamage,
  };

  const versions: OrdemRitualVersionView[] = [normalVersion];

  const extraSpecs: Array<{
    key: "Discente" | "Verdadeira";
    label: "Discente" | "Verdadeiro";
    shortLabel: "Disc" | "Verd";
    header: string | null;
    raw: string | null;
  }> = [
    { key: "Discente", label: "Discente", shortLabel: "Disc", header: discenteHeader, raw: discenteRaw },
    { key: "Verdadeira", label: "Verdadeiro", shortLabel: "Verd", header: verdadeiraHeader, raw: verdadeiraRaw },
  ];

  for (const spec of extraSpecs) {
    const override = ritual.versions?.[spec.key];
    if (!spec.raw && !override) continue;

    const rawText = (spec.raw ?? "").trim();
    const parsedCost = parseVersionCost(spec.header, rawText, baseCost);
    const costPe = override?.costPe ?? parsedCost ?? baseCost;

    // Remove prefixo tipo "3 PE no total, " se veio dentro do corpo
    const withoutTotalPrefix = rawText.replace(/^\d+\s*PE\s+no\s+total[,:\s-]*/i, "").trim();
    const { requirement, cleaned } = extractRequirement(withoutTotalPrefix);
    const { next, changed } = extractVersionFieldChanges(cleaned, {
      execution: normalVersion.execution,
      range: normalVersion.range,
      target: normalVersion.target === "—" ? "" : normalVersion.target,
      duration: normalVersion.duration === "—" ? "" : normalVersion.duration,
      resistance: normalVersion.resistance === "—" ? "" : normalVersion.resistance,
    });

    const explicitDamage = extractDamageInfo(
      cleaned,
      ritual.element,
      override?.damageFormula,
      override?.damageType
    );
    const damage = explicitDamage ?? normalDamage;
    if (explicitDamage && explicitDamage.formula !== normalDamage?.formula) {
      changed.add("damage");
    }

    if (override?.execution && override.execution !== normalVersion.execution) changed.add("execution");
    if (override?.range && override.range !== normalVersion.range) changed.add("range");
    if (override?.target && override.target !== normalVersion.target) changed.add("target");
    if (override?.duration && override.duration !== normalVersion.duration) changed.add("duration");
    if (override?.resistance && override.resistance !== normalVersion.resistance) changed.add("resistance");

    versions.push({
      key: spec.key,
      label: spec.label,
      shortLabel: spec.shortLabel,
      costPe,
      execution: override?.execution ? formatOrdemExecution(override.execution) : next.execution,
      range: override?.range ?? next.range,
      target: override?.target ?? (next.target || "—"),
      duration: override?.duration ?? (next.duration || "—"),
      resistance: override?.resistance ?? (next.resistance || "—"),
      changedFields: Array.from(changed),
      requirement,
      changeText: cleaned || rawText,
      damage,
    });
  }

  return {
    cleanBase,
    baseSummary,
    hasMoreBase,
    versions,
  };
}

export function rollOrdemDiceFormula(formula: string, rng: RngFn = Math.random): OrdemDiceFormulaResult {
  const normalized = formula.replace(/\s+/g, "").replace(/^\+/, "");
  const tokens = normalized.match(/[+-]?(?:\d*d\d+|\d+)/gi) ?? [];
  const dice: number[] = [];
  let modifier = 0;

  for (const token of tokens) {
    const sign = token.startsWith("-") ? -1 : 1;
    const body = token.replace(/^[+-]/, "");
    const diceMatch = /^(\d*)d(\d+)$/i.exec(body);
    if (diceMatch) {
      const count = Math.max(1, Math.min(30, Number(diceMatch[1] || 1)));
      const sides = Math.max(2, Math.min(1000, Number(diceMatch[2])));
      for (let i = 0; i < count; i++) {
        dice.push((Math.floor(rng() * sides) + 1) * sign);
      }
    } else {
      const num = Number(body);
      if (Number.isFinite(num)) modifier += num * sign;
    }
  }

  const diceSum = dice.reduce((acc, n) => acc + n, 0);
  const total = diceSum + modifier;
  const modText = modifier === 0 ? "" : modifier > 0 ? ` + ${modifier}` : ` - ${Math.abs(modifier)}`;
  const summary = `${formula}: [${dice.join(", ")}]${modText} = ${total}`;

  return { formula, dice, modifier, total, summary };
}
