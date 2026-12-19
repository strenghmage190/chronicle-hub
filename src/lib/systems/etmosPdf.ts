import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { conceptAxes, schoolYear, limits, type Etmos } from "./etmos";
import { codeOf, gifted, skillBonus, vocabulary } from "./etmosLexicon";

export const ETMOS_PDF_TEMPLATE_URL = "/assets/etmos/ficha-etmos.pdf";

export interface EtmosPdfInput {
  name: string;
  playerName?: string;
  concept?: string;
  data: Etmos;
  proezas?: boolean;
}

type Box = { x: number; y: number; w: number; h: number };

const INK_COLOR = rgb(52 / 255, 23 / 255, 47 / 255);
const PARTIAL_COLOR = rgb(140 / 255, 102 / 255, 134 / 255);

const WIN_ANSI_EXTRAS = new Set([
  0x20ac, // €
  0x201a, // ‚
  0x0192, // ƒ
  0x201e, // „
  0x2026, // …
  0x2020, // †
  0x2021, // ‡
  0x02c6, // ˆ
  0x2030, // ‰
  0x0160, // Š
  0x2039, // ‹
  0x0152, // Œ
  0x017d, // Ž
  0x2018, // ‘
  0x2019, // ’
  0x201c, // “
  0x201d, // ”
  0x2022, // •
  0x2013, // –
  0x2014, // —
  0x02dc, // ˜
  0x2122, // ™
  0x0161, // š
  0x203a, // ›
  0x0153, // œ
  0x017e, // ž
  0x0178, // Ÿ
]);

/** Normaliza texto para o conjunto WinAnsi suportado pelas fontes padrão do PDF. */
export function sanitizePdfText(text: string): string {
  const normalized = text.replace(/\r\n?/g, "\n").replace(/\u2212/g, "-");
  let out = "";
  for (const ch of normalized) {
    if (ch === "\n" || ch === "\t") {
      out += ch === "\t" ? " " : ch;
      continue;
    }
    const code = ch.codePointAt(0) ?? 0;
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRAS.has(code)) {
      out += ch;
    }
  }
  return out;
}

/** Gera um nome de arquivo seguro para a ficha exportada. */
export function etmosPdfFileName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug ? `ficha-etmos-${slug}.pdf` : "ficha-etmos.pdf";
}

function makeRowBoxes(xs: readonly number[], y: number, w: number, h: number): Box[] {
  return xs.map((x) => ({ x, y, w, h }));
}

const PAGE_1_BOXES = {
  playerName: { x: 202.4, y: 697.4, w: 341.4, h: 21.0 },
  characterName: { x: 226.4, y: 665.4, w: 317.9, h: 21.0 },
  schoolYear: { x: 155.4, y: 625.9, w: 30.0, h: 21.0 },
  age: { x: 245.5, y: 625.9, w: 30, h: 21 },
  level: { x: 337.4, y: 625.9, w: 30.0, h: 21.0 },
  effort: { x: 513.8, y: 625.9, w: 30.5, h: 21.0 },
  corpo: makeRowBoxes([82.0, 100.0, 118.5, 136.9, 155.4, 173.4], 557.4, 14.5, 13.5),
  alma: makeRowBoxes([82.0, 100.0, 118.5, 136.9, 155.4, 173.4], 524.4, 14.5, 13.0),
  mente: makeRowBoxes([82.0, 100.0, 118.0, 136.4, 154.4, 172.9], 493.4, 14.5, 12.5),
  fatigue: makeRowBoxes([284.9, 302.9, 321.4, 339.9, 358.4, 376.9, 396.4, 414.8, 432.3], 526.9, 14.5, 13.0),
  woundsCurrent: { x: 65.5, y: 418.4, w: 36.0, h: 21.0 },
  woundsMax: { x: 112.0, y: 418.4, w: 36.0, h: 21.0 },
  stressCurrent: { x: 65.5, y: 373.0, w: 36.0, h: 21.0 },
  stressMax: { x: 112.0, y: 373.0, w: 36.0, h: 21.0 },
  complexity: makeRowBoxes([292.9, 311.4, 329.9, 348.4, 366.9, 384.9], 410.4, 14.5, 13.0),
  growthPhysical: makeRowBoxes([82.5, 100.5, 119.0, 137.4, 155.9], 307.0, 14.5, 13.5),
  growthEmotional: makeRowBoxes([240.4, 258.9, 277.4, 295.9, 314.4], 307.0, 14.5, 13.5),
  growthMental: makeRowBoxes([403.8, 421.8, 440.3, 458.8, 476.8], 307.5, 14.5, 13.0),
  origins: { x: 65.5, y: 178.5, w: 229.4, h: 87.0 },
  practice: { x: 314.9, y: 178.5, w: 229.9, h: 87.5 },
  theory: { x: 65.5, y: 62.0, w: 229.4, h: 87.5 },
  inventory: { x: 314.9, y: 62.0, w: 229.9, h: 87.5 },
} as const;

const PAGE_2_BOXES = {
  basic: { x: 63.5, y: 659.9, w: 237.9, h: 37.0 },
  appearance: { x: 63.5, y: 596.4, w: 237.9, h: 37 },
  importantPoints: { x: 309.4, y: 596.4, w: 238.9, h: 101.5 },
  future: { x: 309.4, y: 515.4, w: 238.9, h: 55.0 },
} as const;

function makeColumnBoxes(x: number, w: number, h: number, entries: readonly [string, number][]): Record<string, Box> {
  const out: Record<string, Box> = {};
  for (const [code, y] of entries) out[code] = { x, y, w, h };
  return out;
}

export const GRIMOIRE_CHECKBOXES: Record<string, Box> = {
  // FUNÇÕES (17)
  ...makeColumnBoxes(64.5, 9.2, 9.0, [
    ["AL", 440.4],
    ["AR", 427.9],
    ["IM", 414.9],
    ["IR", 402.4],
    ["EN", 389.9],
    ["ET", 377.0],
    ["AS", 364.0],
    ["EM", 351.0],
    ["IN", 338.5],
    ["EV", 325.5],
    ["UN", 312.5],
    ["ES", 299.5],
    ["AM", 287.0],
    ["AN", 274.0],
    ["IL", 261.0],
    ["OR", 248.5],
    ["IT", 235.5],
  ]),
  // OBJETOS (19)
  ...makeColumnBoxes(182.4, 9.0, 9.0, [
    ["ALA", 440.4],
    ["ANI", 427.4],
    ["ALI", 414.9],
    ["IRO", 402.4],
    ["EVA", 389.4],
    ["AYU", 377.0],
    ["IBO", 364.0],
    ["OMU", 351.0],
    ["ELI", 338.5],
    ["EPI", 325.5],
    ["EXA", 312.5],
    ["AZI", 299.5],
    ["IMU", 287.0],
    ["IVI", 274.0],
    ["UNA", 261.0],
    ["INA", 248.5],
    ["ANU", 235.5],
    ["ERA", 222.5],
    ["ORA", 209.5],
  ]),
  // CARACTERÍSTICAS — Coluna 1 (19)
  ...makeColumnBoxes(322.4, 9.0, 9.0, [
    ["DUM", 440.4],
    ["QUAN", 427.4],
    ["AER", 414.9],
    ["IMPE", 402.4],
    ["KAR", 389.9],
    ["PHYS", 377.0],
    ["RAT", 364.0],
    ["TRIZ", 351.0],
    ["BHAS", 338.5],
    ["TEN", 325.5],
    ["IG", 312.5],
    ["VIB", 299.5],
    ["YM", 287.0],
    ["HIN", 274.0],
    ["ALUI", 261.0],
    ["MOK", 248.5],
    ["LUM", 235.5],
    ["MAG", 222.5],
    ["TUM", 209.5],
  ]),
  // CARACTERÍSTICAS — Coluna 2 (15)
  ...makeColumnBoxes(428.3, 9.0, 9.0, [
    ["SAG", 440.4],
    ["NECRO", 427.4],
    ["APU", 414.9],
    ["GUS", 401.9],
    ["ROC", 388.9],
    ["CAND", 376.0],
    ["KAN", 363.5],
    ["HEM", 350.5],
    ["MUL", 337.5],
    ["CYSG", 325.5],
    ["TUNI", 312.5],
    ["MUN", 300.0],
    ["AST", 287.0],
    ["TOX", 274.0],
    ["OCUL", 261.5],
  ]),
};

function truncateWithEllipsis(font: PDFFont, text: string, size: number, maxWidth: number): string {
  if (!text || maxWidth <= 0) return "";
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  const suffix = "...";
  const suffixWidth = font.widthOfTextAtSize(suffix, size);
  if (suffixWidth > maxWidth) return "";
  let end = text.length;
  while (end > 0 && font.widthOfTextAtSize(text.slice(0, end), size) + suffixWidth > maxWidth) {
    end--;
  }
  return text.slice(0, end).trimEnd() + suffix;
}

function drawCenteredValue(page: PDFPage, font: PDFFont, rawText: string, box: Box, maxSize = 11, minSize = 8) {
  const text = sanitizePdfText(rawText).trim();
  if (!text) return;
  const availW = Math.max(4, box.w - 4);
  let size = maxSize;
  while (size > minSize && font.widthOfTextAtSize(text, size) > availW) {
    size -= 0.5;
  }
  const fitted = truncateWithEllipsis(font, text, size, availW);
  if (!fitted) return;
  const textWidth = font.widthOfTextAtSize(fitted, size);
  const textHeight = font.heightAtSize(size, { descender: false });
  page.drawText(fitted, {
    x: box.x + (box.w - textWidth) / 2,
    y: box.y + (box.h - textHeight) / 2,
    size,
    font,
    color: INK_COLOR,
  });
}

function drawSingleLine(page: PDFPage, font: PDFFont, rawText: string, box: Box, maxSize = 11, minSize = 8) {
  const text = sanitizePdfText(rawText).replace(/\n+/g, " ").trim();
  if (!text) return;
  const padX = 6;
  const availW = Math.max(4, box.w - padX * 2);
  let size = maxSize;
  while (size > minSize && font.widthOfTextAtSize(text, size) > availW) {
    size -= 0.5;
  }
  const fitted = truncateWithEllipsis(font, text, size, availW);
  if (!fitted) return;
  const textHeight = font.heightAtSize(size, { descender: false });
  page.drawText(fitted, {
    x: box.x + padX,
    y: box.y + (box.h - textHeight) / 2,
    size,
    font,
    color: INK_COLOR,
  });
}

function wrapParagraphs(font: PDFFont, paragraphs: readonly string[], size: number, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of paragraphs) {
    const clean = sanitizePdfText(para).trim();
    if (!clean) continue;
    for (const rawLine of clean.split("\n")) {
      const line = rawLine.trim();
      if (!line) continue;
      const words = line.split(/\s+/);
      let current = "";
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
          current = candidate;
        } else {
          if (current) {
            out.push(current);
            current = "";
          }
          if (font.widthOfTextAtSize(word, size) <= maxWidth) {
            current = word;
          } else {
            let chunk = "";
            for (const ch of word) {
              if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
                chunk += ch;
              } else {
                if (chunk) out.push(chunk);
                chunk = ch;
              }
            }
            current = chunk;
          }
        }
      }
      if (current) out.push(current);
    }
  }
  return out;
}

function drawMultiline(page: PDFPage, font: PDFFont, paragraphs: readonly string[], box: Box) {
  const cleaned = paragraphs.map((p) => sanitizePdfText(p).trim()).filter(Boolean);
  if (!cleaned.length) return;
  const padX = 5;
  const padY = 4;
  const availW = Math.max(10, box.w - padX * 2);
  const availH = Math.max(10, box.h - padY * 2);
  const presets: readonly [number, number][] = [
    [8.5, 10.5],
    [7.5, 9.2],
    [6.8, 8.2],
  ];

  let chosenSize = presets[presets.length - 1][0];
  let chosenLeading = presets[presets.length - 1][1];
  let wrapped: string[] = [];

  for (const [size, leading] of presets) {
    const lines = wrapParagraphs(font, cleaned, size, availW);
    const maxLines = Math.max(1, Math.floor(availH / leading));
    chosenSize = size;
    chosenLeading = leading;
    wrapped = lines;
    if (lines.length <= maxLines) break;
  }

  const maxLines = Math.max(1, Math.floor(availH / chosenLeading));
  if (wrapped.length > maxLines) {
    const kept = wrapped.slice(0, maxLines);
    const lastIdx = kept.length - 1;
    kept[lastIdx] = truncateWithEllipsis(font, kept[lastIdx], chosenSize, availW);
    wrapped = kept;
  }

  let cursorY = box.y + box.h - padY - chosenSize;
  for (const line of wrapped) {
    if (cursorY < box.y + padY - 1) break;
    page.drawText(line, {
      x: box.x + padX,
      y: cursorY,
      size: chosenSize,
      font,
      color: INK_COLOR,
    });
    cursorY -= chosenLeading;
  }
}

function fillSquare(page: PDFPage, box: Box, inset = 2.0) {
  const w = Math.max(1, box.w - inset * 2);
  const h = Math.max(1, box.h - inset * 2);
  page.drawRectangle({
    x: box.x + inset,
    y: box.y + inset,
    width: w,
    height: h,
    color: INK_COLOR,
  });
}

function fillCount(page: PDFPage, boxes: readonly Box[], count: number, inset = 2.0) {
  const clamped = Math.min(boxes.length, Math.max(0, Math.floor(count)));
  for (let i = 0; i < clamped; i++) {
    fillSquare(page, boxes[i], inset);
  }
}

function fillGrowthTrack(page: PDFPage, boxes: readonly Box[], rawValue: number) {
  const safe = Math.max(0, Math.floor(rawValue));
  const full = Math.min(5, Math.floor(safe / 5));
  const rem = safe % 5;
  for (let i = 0; i < full; i++) {
    fillSquare(page, boxes[i], 2.0);
  }
  if (full < 5 && rem > 0) {
    const box = boxes[full];
    const inset = 2.0;
    const innerW = Math.max(1, box.w - inset * 2);
    const innerH = Math.max(1, box.h - inset * 2);
    page.drawRectangle({
      x: box.x + inset,
      y: box.y + inset,
      width: innerW * (rem / 5),
      height: innerH,
      color: PARTIAL_COLOR,
    });
  }
}

function formatSkillList(d: Etmos, list: readonly string[]): string[] {
  const counts = new Map<string, number>();
  for (const item of list) {
    const name = item.trim();
    if (!name) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const lines: string[] = [];
  for (const [name, count] of counts) {
    const bonus = skillBonus(d, name);
    const countTag = count > 1 ? ` x${count}` : "";
    const bonusTag = bonus > 0 ? ` (+${bonus})` : "";
    lines.push(`${name}${countTag}${bonusTag}`);
  }
  return lines;
}

function resolveParticleCode(term: string): string {
  const trimmed = term.trim();
  const paren = trimmed.match(/\(([A-Za-zÀ-ÿ]+)-?\)\s*$/);
  if (paren) return paren[1].toUpperCase();
  return codeOf(trimmed).replace(/[^A-Z0-9]/g, "");
}

/** Preenche o PDF oficial de 2 páginas de Etmos com os dados da ficha. */
export async function fillEtmosPdf(
  templateBytes: Uint8Array | ArrayBuffer,
  input: EtmosPdfInput,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(templateBytes);
  const pages = doc.getPages();
  if (pages.length < 2) {
    throw new Error("O PDF base de Etmos precisa ter 2 páginas.");
  }

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const d = input.data;
  const proezas = !!input.proezas;
  const max = limits(d, proezas);

  // Página 1
  const p1 = pages[0];
  drawSingleLine(p1, regular, input.playerName ?? "", PAGE_1_BOXES.playerName, 11, 8);
  drawSingleLine(p1, bold, input.name, PAGE_1_BOXES.characterName, 11, 8);
  const { year } = schoolYear(d.level);
  drawCenteredValue(p1, bold, d.age, PAGE_1_BOXES.age);
  drawCenteredValue(p1, bold, year ? `${year}º` : "Form.", PAGE_1_BOXES.schoolYear, 10, 7.5);
  drawCenteredValue(p1, bold, String(d.level), PAGE_1_BOXES.level, 11, 8);
  drawCenteredValue(p1, bold, String(d.effort), PAGE_1_BOXES.effort, 11, 8);

  // Ordem na folha: Corpo, Alma, Mente
  fillCount(p1, PAGE_1_BOXES.corpo, d.Corpo);
  fillCount(p1, PAGE_1_BOXES.alma, d.Alma);
  fillCount(p1, PAGE_1_BOXES.mente, d.Mente);

  // Estados de fadiga (excesso acima do limite de estresse, até 9 caixas)
  const excess = Math.min(9, Math.max(0, d.stress - max.stress));
  fillCount(p1, PAGE_1_BOXES.fatigue, excess);

  // Limite de Ferimentos e Estresse Acumulado
  drawCenteredValue(p1, bold, String(d.wounds), PAGE_1_BOXES.woundsCurrent, 11, 8);
  drawCenteredValue(p1, bold, String(max.wounds), PAGE_1_BOXES.woundsMax, 11, 8);
  drawCenteredValue(p1, bold, String(d.stress), PAGE_1_BOXES.stressCurrent, 11, 8);
  drawCenteredValue(p1, bold, String(max.stress), PAGE_1_BOXES.stressMax, 11, 8);

  // Complexidade máxima de magia (Mente 0..6)
  fillCount(p1, PAGE_1_BOXES.complexity, d.Mente);

  // Marcos de crescimento (ordem na folha: Físicos, Emocionais, Mentais)
  fillGrowthTrack(p1, PAGE_1_BOXES.growthPhysical, d["Físico"]);
  fillGrowthTrack(p1, PAGE_1_BOXES.growthEmotional, d.Emocional);
  fillGrowthTrack(p1, PAGE_1_BOXES.growthMental, d.Mental);

  // Origens
  const originLines: string[] = [];
  if (d.world) originLines.push(`Mundo: ${d.world}`);
  d.origins.forEach((origin, i) => {
    const extra = d.extras[i]?.trim();
    originLines.push(extra ? `${origin} (${extra})` : origin);
  });
  drawMultiline(p1, regular, originLines, PAGE_1_BOXES.origins);

  // Habilidades práticas vs teóricas (inclui extras e origens concedidas)
  const practiceSet = new Set(vocabulary.practice);
  const practiceDisplay: string[] = [...d.practice];
  const theoryDisplay: string[] = [...d.theory];
  d.origins.forEach((origin, i) => {
    const extra = d.extras[i]?.trim();
    if (extra && gifted[origin]?.includes(extra)) {
      if (practiceSet.has(extra)) practiceDisplay.push(extra);
      else theoryDisplay.push(extra);
    }
  });
  if (d.origins.includes("Piloto")) practiceDisplay.push("Direção e montaria");
  if (d.origins.includes("Mão na massa")) practiceDisplay.push("Artesão");
  if (
    d.origins.includes("Aluno modelo") &&
    !theoryDisplay.includes(d.extras[d.origins.indexOf("Aluno modelo")] || "")
  ) {
    const idx = d.origins.indexOf("Aluno modelo");
    if (!d.extras[idx]) theoryDisplay.push("Conhecimento em...");
  }

  const practiceLines = formatSkillList(d, practiceDisplay);
  if (d.specialty.trim()) practiceLines.push(`Especialização: ${d.specialty.trim()}`);
  if (proezas && d.rudiments.length > 0) practiceLines.push(`Rudimentos: ${d.rudiments.join(", ")}`);
  drawMultiline(p1, regular, practiceLines, PAGE_1_BOXES.practice);

  const theoryLines = formatSkillList(d, theoryDisplay);
  const oralList = d.oral.map((x) => x.trim()).filter(Boolean);
  if (oralList.length > 0) theoryLines.push(`Expert em oratória: ${oralList.join(", ")}`);
  drawMultiline(p1, regular, theoryLines, PAGE_1_BOXES.theory);

  // Inventário
  const inventoryLines: string[] = [];
  if (d.totem.trim()) inventoryLines.push(`Totem: ${d.totem.trim()}`);
  if (d.equipment.trim()) inventoryLines.push(d.equipment.trim());
  for (const item of d.items) {
    const charges = item.charges ? ` (${item.charges} cargas)` : "";
    inventoryLines.push(`${item.name}${charges}`);
  }
  if (d.familiar.trim()) inventoryLines.push(`Familiar: ${d.familiar.trim()} (vínculo ${d.bond})`);
  drawMultiline(p1, regular, inventoryLines, PAGE_1_BOXES.inventory);

  // Página 2
  const p2 = pages[1];
  drawMultiline(p2, regular, input.concept?.trim() ? [input.concept.trim()] : [], PAGE_2_BOXES.basic);

  drawMultiline(p2, regular, [d.appearance], PAGE_2_BOXES.appearance);
  conceptAxes.forEach(([, left, right, position], index) => {
    const y = 550 - index * 17;
    drawCenteredValue(p2, regular, d[left], { x: 65, y: y - 5, w: 70, h: 14 }, 9, 7);
    drawCenteredValue(p2, regular, d[right], { x: 230, y: y - 5, w: 69, h: 14 }, 9, 7);
    if (/^[0-4]$/.test(d[position])) {
      p2.drawCircle({ x: 147 + 18 * Number(d[position]), y, size: 3, color: INK_COLOR });
    }
  });

  const importantLines: string[] = [];
  if (d.importantPoints.trim()) importantLines.push(d.importantPoints.trim());
  if (d.notes.trim()) importantLines.push(d.notes.trim());
  if (d.spells.length > 0) {
    importantLines.push("Frases do Grimório:");
    for (const s of d.spells) {
      importantLines.push(s.intent.trim() ? `${s.words}: ${s.intent}` : s.words);
    }
  }
  drawMultiline(p2, regular, importantLines, PAGE_2_BOXES.importantPoints);

  drawMultiline(
    p2,
    regular,
    d.future.trim() ? [d.future] : d.studying.trim() ? [`Estudando: ${d.studying.trim()}`] : [],
    PAGE_2_BOXES.future,
  );

  // Grimório: 70 checkboxes (Funções, Objetos, Características)
  for (const term of [...d.actions, ...d.objects, ...d.traits]) {
    const code = resolveParticleCode(term);
    const box = GRIMOIRE_CHECKBOXES[code];
    if (box) fillSquare(p2, box, 1.6);
  }

  return doc.save();
}

/** Busca o template oficial, preenche com os dados da ficha e dispara o download do PDF. */
export async function exportEtmosPdf(input: EtmosPdfInput): Promise<void> {
  const response = await fetch(ETMOS_PDF_TEMPLATE_URL);
  if (!response.ok) {
    throw new Error(`Falha ao carregar o modelo de ficha (${response.status}).`);
  }
  const templateBytes = await response.arrayBuffer();
  const pdfBytes = await fillEtmosPdf(templateBytes, input);
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = etmosPdfFileName(input.name);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
