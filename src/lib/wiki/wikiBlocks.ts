import { readGrid } from "./narrative";
import { isAllowedAudioUrl } from "@/lib/audio/ambientEngine";
import type { CampaignSystem } from "@/lib/systems/types";
import type { SessionEntry } from "@/lib/v5/types";

export interface RadarAxis {
  label: string;
  value: number;
  max: number;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  timestamp?: string;
}

export interface RollableTableRow {
  min: number;
  max: number;
  text: string;
}

export interface RollableTableData {
  title: string;
  die: number;
  rows: RollableTableRow[];
}

export interface MediaEmbedData {
  kind: "audio" | "spotify";
  label: string;
  url: string;
}

export interface EntityTextVariant {
  id: string;
  name: string;
  content: string;
}

export type TextEffectKind =
  "sussurro" | "carimbo" | "corrompido" | "capitular" | "manuscrito";

const LIST_ITEM_RE = /^[-*]\s+/;
const QUOTE_PREFIX_RE = /^>\s?/;
const CALLOUT_PREFIX_RE = /^!>\s?/;
const IMAGE_LINE_RE = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/;
const DIRECTIVE_START_RE =
  /^:::(radar|dialogo|tabela|audio|spotify|spoiler|carta|documento|diario|abrir|nota|galeria|cronologia)(?:\s+(.*))?$/i;

export type EditorialBlock =
  | { kind: "grid"; rows: string[][] }
  | {
      kind:
        "carta" | "documento" | "diario" | "abrir" | "galeria" | "cronologia";
      title: string;
      lines: string[];
    }
  | { kind: "nota"; title: string; lines: string[] }
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "quote"; lines: string[] }
  | { kind: "callout"; lines: string[] }
  | { kind: "image"; alt: string; url: string }
  | { kind: "list"; items: string[] }
  | { kind: "paragraph"; lines: string[] }
  | { kind: "radar"; title: string; axes: RadarAxis[] }
  | { kind: "dialogue"; title: string; lines: DialogueLine[] }
  | { kind: "table"; table: RollableTableData }
  | { kind: "media"; media: MediaEmbedData }
  | { kind: "spoiler"; minSession: number; title: string; content: string };

export function parseEditorialBlocks(raw: string): EditorialBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: EditorialBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const dirMatch = trimmed.match(DIRECTIVE_START_RE);
    if (dirMatch) {
      const dirKind = dirMatch[1].toLowerCase();
      const header = (dirMatch[2] ?? "").trim();
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && (lines[i] ?? "").trim() !== ":::") {
        bodyLines.push(lines[i] ?? "");
        i++;
      }
      if (i < lines.length && (lines[i] ?? "").trim() === ":::") {
        i++;
      }

      if (
        dirKind === "carta" ||
        dirKind === "documento" ||
        dirKind === "diario" ||
        dirKind === "nota" ||
        dirKind === "galeria" ||
        dirKind === "cronologia" ||
        dirKind === "abrir"
      ) {
        blocks.push({ kind: dirKind, title: header, lines: bodyLines });
      } else if (dirKind === "radar") {
        const parsed = parseRadarBlock(header, bodyLines);
        blocks.push({ kind: "radar", ...parsed });
      } else if (dirKind === "dialogo") {
        const parsed = parseDialogueBlock(header, bodyLines);
        blocks.push({ kind: "dialogue", ...parsed });
      } else if (dirKind === "tabela") {
        blocks.push({
          kind: "table",
          table: parseRollableTableBlock(header, bodyLines),
        });
      } else if (dirKind === "audio" || dirKind === "spotify") {
        const media = parseMediaEmbedBlock(dirKind, header, bodyLines);
        if (media) blocks.push({ kind: "media", media });
      } else if (dirKind === "spoiler") {
        const { minSession, title } = parseSpoilerHeader(header);
        blocks.push({
          kind: "spoiler",
          minSession,
          title,
          content: bodyLines.join("\n").trim(),
        });
      }
      continue;
    }

    const grid = readGrid(lines, i);
    if (grid) {
      blocks.push({ kind: "grid", rows: grid.rows });
      i = grid.end;
      continue;
    }

    const imgMatch = trimmed.match(IMAGE_LINE_RE);
    if (imgMatch) {
      blocks.push({
        kind: "image",
        alt: imgMatch[1].trim(),
        url: imgMatch[2].trim(),
      });
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({ kind: "heading", level: 3, text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    if (trimmed.startsWith("# ") || trimmed.startsWith("## ")) {
      blocks.push({
        kind: "heading",
        level: 2,
        text: trimmed.replace(/^##? /, "").trim(),
      });
      i++;
      continue;
    }

    if (trimmed.startsWith("!>")) {
      const calloutLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("!>")) {
        calloutLines.push(
          (lines[i] ?? "").trim().replace(CALLOUT_PREFIX_RE, ""),
        );
        i++;
      }
      blocks.push({ kind: "callout", lines: calloutLines });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(QUOTE_PREFIX_RE, ""));
        i++;
      }
      blocks.push({ kind: "quote", lines: quoteLines });
      continue;
    }

    if (LIST_ITEM_RE.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && LIST_ITEM_RE.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(LIST_ITEM_RE, ""));
        i++;
      }
      blocks.push({ kind: "list", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? "").trim();
      if (
        !cur ||
        cur.startsWith("# ") ||
        readGrid(lines, i) ||
        cur.startsWith("## ") ||
        cur.startsWith("### ") ||
        cur.startsWith("!>") ||
        cur.startsWith(">") ||
        DIRECTIVE_START_RE.test(cur) ||
        IMAGE_LINE_RE.test(cur) ||
        LIST_ITEM_RE.test(cur)
      ) {
        break;
      }
      paraLines.push(lines[i] ?? "");
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: "paragraph", lines: paraLines });
    }
  }

  return blocks;
}

export function parseRadarBlock(
  header: string,
  lines: string[],
): { title: string; axes: RadarAxis[] } {
  const title = header.trim() || "Perfil em Radar";
  const axes: RadarAxis[] = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx <= 0) continue;
    const label = trimmed.slice(0, colonIdx).trim().slice(0, 40);
    const valPart = trimmed.slice(colonIdx + 1).trim();
    const fracMatch = valPart.match(
      /^(\d+(?:[.,]\d+)?)\s*(?:\/\s*(\d+(?:[.,]\d+)?))?$/,
    );
    if (!label || !fracMatch) continue;
    const value = Number(fracMatch[1].replace(",", "."));
    const max = fracMatch[2] ? Number(fracMatch[2].replace(",", ".")) : 5;
    if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) continue;
    axes.push({
      label,
      value: Math.max(0, Math.min(max, value)),
      max,
    });
    if (axes.length >= 8) break;
  }

  return { title, axes };
}

export function parseDialogueBlock(
  header: string,
  lines: string[],
): { title: string; lines: DialogueLine[] } {
  const title = header.trim() || "Transcrição / Diálogo";
  const parsed: DialogueLine[] = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    let rest = trimmed;
    let timestamp: string | undefined;

    const tsMatch = rest.match(/^\[([^\]]{1,20})\]\s*(.+)$/);
    if (tsMatch) {
      timestamp = tsMatch[1].trim();
      rest = tsMatch[2].trim();
    }

    const speakerToken = rest.match(/^@\{npc:[^{}\s]+\}/)?.[0];
    const colonIdx = rest.indexOf(":", speakerToken?.length ?? 0);
    if (colonIdx <= 0) {
      parsed.push({
        speaker: "Narrador",
        text: rest,
        ...(timestamp ? { timestamp } : {}),
      });
      continue;
    }

    const speaker =
      speakerToken ||
      rest.slice(0, colonIdx).trim().slice(0, 60) ||
      "Desconhecido";
    const text = rest.slice(colonIdx + 1).trim();
    if (!text) continue;
    parsed.push({ speaker, text, ...(timestamp ? { timestamp } : {}) });
  }

  return { title, lines: parsed };
}

const VALID_DICE = new Set([4, 6, 8, 10, 12, 20, 100]);

export function parseRollableTableBlock(
  header: string,
  lines: string[],
): RollableTableData {
  const dieMatch = header.match(/\bd(4|6|8|10|12|20|100)\b/i);
  const parsedDie = dieMatch ? Number(dieMatch[1]) : 6;
  const die = VALID_DICE.has(parsedDie) ? parsedDie : 6;
  const title =
    header.replace(/\bd(4|6|8|10|12|20|100)\b/i, "").trim() || "Tabela Rolável";

  const rows: RollableTableRow[] = [];
  let cursor = 1;

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const rangeMatch = trimmed.match(
      /^(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*\|\s*(.+)$/,
    );
    if (rangeMatch) {
      const min = Math.max(1, Number(rangeMatch[1]));
      const max = Math.max(min, Number(rangeMatch[2] ?? rangeMatch[1]));
      const text = rangeMatch[3].trim();
      if (text) {
        rows.push({ min, max, text });
        cursor = max + 1;
      }
      continue;
    }

    rows.push({ min: cursor, max: cursor, text: trimmed });
    cursor += 1;
  }

  const effectiveDie =
    dieMatch !== null
      ? die
      : rows.length > 0
        ? Math.max(...rows.map((r) => r.max))
        : die;

  return { title, die: effectiveDie, rows };
}

export function rollOnTable(
  table: RollableTableData,
  rollFn?: (die: number) => number,
): { roll: number; row: RollableTableRow | null } {
  const maxDie = Math.max(1, table.die);
  const rawRoll = rollFn
    ? rollFn(maxDie)
    : Math.floor(Math.random() * maxDie) + 1;
  const roll = Math.max(1, Math.min(maxDie, Math.trunc(rawRoll)));
  const row = table.rows.find((r) => roll >= r.min && roll <= r.max) ?? null;
  return { roll, row };
}

const SPOTIFY_PATH_RE =
  /^\/(?:embed\/)?(track|album|playlist|episode)\/([A-Za-z0-9]{10,40})\/?$/;

export function normalizeSpotifyEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /[\s\r\n<>]/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== "open.spotify.com"
    ) {
      return null;
    }
    const match = parsed.pathname.match(SPOTIFY_PATH_RE);
    if (!match) return null;
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}`;
  } catch {
    return null;
  }
}

export function parseMediaEmbedBlock(
  kind: "audio" | "spotify",
  header: string,
  lines: string[],
): MediaEmbedData | null {
  const rawUrl = lines.find((l) => l.trim().length > 0)?.trim() ?? "";
  if (!rawUrl) return null;

  if (kind === "audio") {
    if (!isAllowedAudioUrl(rawUrl)) return null;
    return {
      kind: "audio",
      label: header.trim() || "Trilha da Cena",
      url: rawUrl,
    };
  }

  const embedUrl = normalizeSpotifyEmbedUrl(rawUrl);
  if (!embedUrl) return null;
  return {
    kind: "spotify",
    label: header.trim() || "Trilha Spotify",
    url: embedUrl,
  };
}

export function parseSpoilerHeader(header: string): {
  minSession: number;
  title: string;
} {
  const sessionMatch = header.match(/sess(?:a|ã)o\s*=\s*(\d{1,4})/i);
  const minSession = sessionMatch
    ? Math.max(1, Math.min(9999, Number(sessionMatch[1])))
    : 1;
  const title =
    header.replace(/sess(?:a|ã)o\s*=\s*\d{1,4}/i, "").trim() ||
    "Revelação de Sessão";
  return { minSession, title };
}

export function getLatestPublishedSessionNumber(
  sessions: Pick<SessionEntry, "sessionNumber" | "isPublished">[],
): number {
  let max = 0;
  for (const s of sessions) {
    if (s.isPublished && s.sessionNumber > max) {
      max = s.sessionNumber;
    }
  }
  return max;
}

export function canViewSpoiler(
  minSession: number,
  latestPublishedSession: number,
  isStoryteller: boolean,
  screenShareMode = false,
): boolean {
  if (latestPublishedSession >= minSession) return true;
  if (isStoryteller && !screenShareMode) return true;
  return false;
}

export function extractVariantsFromText(raw: string): {
  baseText: string;
  variants: EntityTextVariant[];
} {
  if (!/:::variante/i.test(raw)) {
    return { baseText: raw, variants: [] };
  }

  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const baseLines: string[] = [];
  const variants: EntityTextVariant[] = [];
  let innerBlocks = 0;
  let currentVariant: { name: string; lines: string[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!currentVariant && /^:::variante\b/i.test(trimmed)) {
      const name =
        trimmed.replace(/^:::variante\b/i, "").trim() ||
        `Variante ${variants.length + 1}`;
      currentVariant = { name, lines: [] };
      continue;
    }
    if (currentVariant) {
      if (DIRECTIVE_START_RE.test(trimmed)) innerBlocks++;
      if (trimmed === ":::" && innerBlocks === 0) {
        variants.push({
          id: `var-${variants.length + 1}`,
          name: currentVariant.name,
          content: currentVariant.lines.join("\n").trim(),
        });
        currentVariant = null;
      } else {
        if (trimmed === ":::") innerBlocks--;
        currentVariant.lines.push(line);
      }
      continue;
    }
    baseLines.push(line);
  }

  if (currentVariant) {
    variants.push({
      id: `var-${variants.length + 1}`,
      name: currentVariant.name,
      content: currentVariant.lines.join("\n").trim(),
    });
  }

  return {
    baseText: baseLines.join("\n").trim(),
    variants,
  };
}

export function getRadarPresetSnippet(system?: CampaignSystem): string {
  if (system === "vtm_v5" || system === "vtm_v20") {
    return [
      ":::radar Influência & Domínio",
      "Política: 4/5",
      "Submundo: 3/5",
      "Máscara: 5/5",
      "Força: 2/5",
      "Oculto: 3/5",
      ":::",
    ].join("\n");
  }
  if (system === "ordem_paranormal") {
    return [
      ":::radar Ressonância Paranormal",
      "Sangue: 3/5",
      "Morte: 2/5",
      "Conhecimento: 4/5",
      "Energia: 1/5",
      "Investigação: 5/5",
      ":::",
    ].join("\n");
  }
  if (system === "assimilacao") {
    return [
      ":::radar Instintos & Campo",
      "Reação: 4/5",
      "Percepção: 3/5",
      "Sobrevivência: 5/5",
      "Contágio: 2/5",
      "Coesão: 3/5",
      ":::",
    ].join("\n");
  }
  if (system === "beyonders") {
    return [
      ":::radar Equilíbrio Arcano",
      "Espiritualidade: 4/5",
      "Divinação: 5/5",
      "Combate: 2/5",
      "Influência: 3/5",
      "Corrupção: 1/5",
      ":::",
    ].join("\n");
  }
  if (system === "etmos") {
    return [
      ":::radar Presença no Muro",
      "Expressão: 5/5",
      "Corpo: 3/5",
      "Mente: 4/5",
      "Vínculo: 4/5",
      "Ruína: 2/5",
      ":::",
    ].join("\n");
  }
  return [
    ":::radar Perfil da Entidade",
    "Combate: 3/5",
    "Social: 4/5",
    "Exploração: 3/5",
    "Influência: 2/5",
    "Mistério: 4/5",
    ":::",
  ].join("\n");
}

export interface TerminalEntryRef {
  kind: "npc" | "faction" | "location";
  id: string;
  name: string;
  subtitle?: string;
  summary?: string;
  restricted?: boolean;
}

export interface TerminalCommandOutput {
  lines: string[];
  matchedEntry?: TerminalEntryRef;
  openTarget?: TerminalEntryRef;
  clear?: boolean;
}

export function runWikiTerminalCommand(
  rawCommand: string,
  entries: TerminalEntryRef[],
): TerminalCommandOutput {
  const trimmed = rawCommand.trim();
  if (!trimmed) return { lines: [] };

  const [cmdRaw, ...restParts] = trimmed.split(/\s+/);
  const cmd = (cmdRaw ?? "").toLowerCase();
  const arg = restParts.join(" ").trim();
  const argLower = arg.toLowerCase();

  if (cmd === "clear" || cmd === "cls") {
    return { lines: [], clear: true };
  }

  if (cmd === "help" || cmd === "?") {
    return {
      lines: [
        "COMANDOS DISPONÍVEIS:",
        "  ls [npcs|factions|locations]  Lista registros autorizados",
        "  cat <nome>                    Exibe resumo do registro",
        "  search <termo>                Busca por nome ou descrição",
        "  open <nome>                   Abre o registro no Estúdio",
        "  clear                         Limpa o terminal",
      ],
    };
  }

  if (cmd === "ls" || cmd === "dir") {
    const kindMap: Record<string, TerminalEntryRef["kind"]> = {
      npc: "npc",
      npcs: "npc",
      faction: "faction",
      factions: "faction",
      faccoes: "faction",
      location: "location",
      locations: "location",
      locais: "location",
    };
    const filterKind = kindMap[argLower];
    const filtered = filterKind
      ? entries.filter((e) => e.kind === filterKind)
      : entries;
    if (filtered.length === 0) {
      return { lines: ["Nenhum registro encontrado neste diretório."] };
    }
    return {
      lines: filtered.slice(0, 40).map((e) => {
        const prefix =
          e.kind === "npc" ? "NPC" : e.kind === "faction" ? "FAC" : "LOC";
        return `[${prefix}] ${e.name}${e.subtitle ? ` — ${e.subtitle}` : ""}`;
      }),
    };
  }

  if (cmd === "cat" || cmd === "open") {
    if (!argLower) {
      return { lines: [`Uso: ${cmd} <nome do registro>`] };
    }
    const found =
      entries.find((e) => e.name.toLowerCase() === argLower) ??
      entries.find((e) => e.name.toLowerCase().includes(argLower));
    if (!found) {
      return { lines: [`Registro "${arg}" não encontrado ou ainda na Névoa.`] };
    }
    if (cmd === "open") {
      return {
        lines: [`Abrindo ${found.name} no Estúdio...`],
        openTarget: found,
      };
    }
    if (found.restricted) {
      return {
        lines: [
          `> ${found.name}`,
          "[ACESSO RESTRITO · Registro parcial em investigação]",
        ],
        matchedEntry: found,
      };
    }
    const snippet = (found.summary ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 420);
    return {
      lines: [
        `> ${found.name}${found.subtitle ? ` (${found.subtitle})` : ""}`,
        snippet || "Sem narrativa pública registrada.",
      ],
      matchedEntry: found,
    };
  }

  if (cmd === "search" || cmd === "grep") {
    if (!argLower) {
      return { lines: ["Uso: search <termo>"] };
    }
    const matches = entries.filter(
      (e) =>
        e.name.toLowerCase().includes(argLower) ||
        (e.subtitle ?? "").toLowerCase().includes(argLower) ||
        (!e.restricted && (e.summary ?? "").toLowerCase().includes(argLower)),
    );
    if (matches.length === 0) {
      return { lines: [`Nenhuma correspondência para "${arg}".`] };
    }
    return {
      lines: matches.slice(0, 20).map((e) => `• ${e.name} [${e.kind}]`),
      matchedEntry: matches[0],
    };
  }

  return {
    lines: [
      `Comando desconhecido: "${cmd}". Digite "help" para ver as opções.`,
    ],
  };
}

// Keep the reading index and print copy out of closed passages and media URLs.
export function narrativeLines(
  blocks: EditorialBlock[],
  privateCopy = false,
): string[] {
  let note = 0;
  return blocks.flatMap((block) => {
    switch (block.kind) {
      case "heading":
        return [block.text];
      case "paragraph":
      case "quote":
      case "callout":
        return block.lines;
      case "list":
        return block.items;
      case "grid":
        return block.rows.map((row) => row.join(" · "));
      case "carta":
      case "diario":
        return [block.title, ...block.lines];
      case "documento":
        return [
          block.title,
          ...block.lines.map((line) =>
            !privateCopy && /^\s*Censura:/i.test(line) ? "[censurado]" : line,
          ),
        ];
      case "nota":
        return [
          `[${++note}] ${[block.title, ...block.lines].join(" ").trim()}`,
        ];
      case "dialogue":
        return [
          block.title,
          ...block.lines.map((line) => line.speaker + ": " + line.text),
        ];
      case "abrir":
        return privateCopy ? [block.title, ...block.lines] : [];
      case "spoiler":
        return privateCopy ? [block.title, block.content] : [];
      case "table":
        return [block.table.title, ...block.table.rows.map((row) => row.text)];
      default:
        return [];
    }
  });
}
