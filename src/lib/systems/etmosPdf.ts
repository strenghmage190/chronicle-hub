import { PDFDocument, PDFName, StandardFonts, TextAlignment, rgb, type PDFPage } from "pdf-lib";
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
const RULE_COLOR = rgb(0.56, 0.51, 0.62);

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

function widget({ x, y, w, h }: Box) {
  return {
    x, y, width: w, height: h,
    borderWidth: 0, borderColor: undefined, backgroundColor: undefined, textColor: INK_COLOR,
  };
}

async function editableFields(doc: PDFDocument) {
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  // Os leitores precisam da fonte no formulário para redesenhar o texto após a edição.
  form.acroForm.dict.set(PDFName.of("DR"), doc.context.obj({ Font: { [font.name]: font.ref } }));

  function text(page: PDFPage, name: string, box: Box, raw: string, multiline = false) {
    const field = form.createTextField(name);
    const value = sanitizePdfText(raw).trim();
    let size = multiline ? 8.5 : box.h < 16 ? 9 : 11;
    if (multiline) {
      field.enableMultiline();
      if (value.length > box.w * box.h / 55 || value.split("\n").length * 11 > box.h) size = 7;
    } else {
      if (box.w < 100) field.setAlignment(TextAlignment.Center);
      while (size > 7 && font.widthOfTextAtSize(value, size) > box.w - 4) size -= 0.5;
    }
    field.acroField.setDefaultAppearance(`/${font.name} ${size} Tf`);
    field.addToPage(page, { ...widget(box), font });
    if (value) field.setText(value);
  }

  function checkbox(page: PDFPage, name: string, box: Box, checked: boolean) {
    const field = form.createCheckBox(name);
    field.addToPage(page, { ...widget(box), borderWidth: 0.6, borderColor: RULE_COLOR });
    if (checked) field.check();
  }

  function track(name: keyof typeof PAGE_1_BOXES, count: number) {
    const boxes = PAGE_1_BOXES[name];
    if (!Array.isArray(boxes)) throw Error("Trilha de Etmos inválida.");
    boxes.forEach((box, i) => {
      const key = `${name}_${i + 1}`;
      if (name.startsWith("growth")) {
        // Uma casa vale cinco marcos. O número permite editar também pontos parciais.
        const marks = Math.max(0, Math.min(5, count - 5 * i));
        text(doc.getPage(0), key, box, marks ? String(marks) : "");
        form.getTextField(key).setMaxLength(1);
      } else {
        checkbox(doc.getPage(0), key, box, i < count);
      }
    });
  }
  return { form, font, text, checkbox, track };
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

  const { form, font, text, checkbox, track } = await editableFields(doc);
  const d = input.data;
  const proezas = !!input.proezas;
  const max = limits(d, proezas);

  // Página 1
  const p1 = pages[0];
  text(p1, "playerName", PAGE_1_BOXES.playerName, input.playerName ?? "");
  text(p1, "characterName", PAGE_1_BOXES.characterName, input.name);
  const { year } = schoolYear(d.level);
  text(p1, "age", PAGE_1_BOXES.age, d.age);
  text(p1, "schoolYear", PAGE_1_BOXES.schoolYear, year ? `${year}º` : "Form.");
  text(p1, "level", PAGE_1_BOXES.level, String(d.level));
  text(p1, "effort", PAGE_1_BOXES.effort, String(d.effort));

  // Ordem na folha: Corpo, Alma, Mente
  track("corpo", d.Corpo);
  track("alma", d.Alma);
  track("mente", d.Mente);

  // Estados de fadiga (excesso acima do limite de estresse, até 9 caixas)
  const excess = Math.min(9, Math.max(0, d.stress - max.stress));
  track("fatigue", excess);

  // Limite de Ferimentos e Estresse Acumulado
  text(p1, "woundsCurrent", PAGE_1_BOXES.woundsCurrent, String(d.wounds));
  text(p1, "woundsMax", PAGE_1_BOXES.woundsMax, String(max.wounds));
  text(p1, "stressCurrent", PAGE_1_BOXES.stressCurrent, String(d.stress));
  text(p1, "stressMax", PAGE_1_BOXES.stressMax, String(max.stress));

  // Complexidade máxima de magia (Mente 0..6)
  track("complexity", d.Mente);

  // Marcos de crescimento (ordem na folha: Físicos, Emocionais, Mentais)
  track("growthPhysical", d["Físico"]);
  track("growthEmotional", d.Emocional);
  track("growthMental", d.Mental);

  // Origens
  const originLines: string[] = [];
  if (d.world) originLines.push(`Mundo: ${d.world}`);
  d.origins.forEach((origin, i) => {
    const extra = d.extras[i]?.trim();
    originLines.push(extra ? `${origin} (${extra})` : origin);
  });
  text(p1, "origins", PAGE_1_BOXES.origins, originLines.join("\n"), true);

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
  text(p1, "practice", PAGE_1_BOXES.practice, practiceLines.join("\n"), true);

  const theoryLines = formatSkillList(d, theoryDisplay);
  const oralList = d.oral.map((x) => x.trim()).filter(Boolean);
  if (oralList.length > 0) theoryLines.push(`Expert em oratória: ${oralList.join(", ")}`);
  text(p1, "theory", PAGE_1_BOXES.theory, theoryLines.join("\n"), true);

  // Inventário
  const inventoryLines: string[] = [];
  if (d.totem.trim()) inventoryLines.push(`Totem: ${d.totem.trim()}`);
  if (d.equipment.trim()) inventoryLines.push(d.equipment.trim());
  for (const item of d.items) {
    const charges = item.charges ? ` (${item.charges} cargas)` : "";
    inventoryLines.push(`${item.name}${charges}`);
  }
  if (d.familiar.trim()) inventoryLines.push(`Familiar: ${d.familiar.trim()} (vínculo ${d.bond})`);
  text(p1, "inventory", PAGE_1_BOXES.inventory, inventoryLines.join("\n"), true);

  // Página 2
  const p2 = pages[1];
  text(p2, "basic", PAGE_2_BOXES.basic, input.concept ?? "", true);
  text(p2, "appearance", PAGE_2_BOXES.appearance, d.appearance, true);
  conceptAxes.forEach(([, left, right, position], index) => {
    const y = 550 - index * 17;
    text(p2, left, { x: 65, y: y - 5, w: 70, h: 14 }, d[left]);
    text(p2, right, { x: 230, y: y - 5, w: 69, h: 14 }, d[right]);
    const axis = form.createRadioGroup(position);
    axis.enableOffToggling();
    for (let i = 0; i < 5; i++) {
      axis.addOptionToPage(String(i), p2, {
        ...widget({ x: 142 + 18 * i, y: y - 5, w: 10, h: 10 }),
        borderWidth: 0.6, borderColor: RULE_COLOR,
      });
    }
    if (/^[0-4]$/.test(d[position])) axis.select(d[position]);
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
  text(p2, "importantPoints", PAGE_2_BOXES.importantPoints, importantLines.join("\n"), true);
  const future = d.future.trim() || (d.studying.trim() ? `Estudando: ${d.studying.trim()}` : "");
  text(p2, "future", PAGE_2_BOXES.future, future, true);

  const known = new Set([...d.actions, ...d.objects, ...d.traits].map(resolveParticleCode));
  for (const [code, box] of Object.entries(GRIMOIRE_CHECKBOXES)) {
    checkbox(p2, "grimorio_" + code, box, known.has(code));
  }

  form.updateFieldAppearances(font);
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
