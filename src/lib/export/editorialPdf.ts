import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { SharedChronicle } from "@/lib/export/sharedChronicle";
import type { JournalCoverConfig } from "@/lib/v5/types";

export function sanitizePdfWinAnsi(text: string): string {
  return String(text ?? "")
    .replace(/[\u2014\u2013]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "*")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ");
}

export function parseHexToRgb(
  hex: string | undefined,
  fallback: { r: number; g: number; b: number }
): { r: number; g: number; b: number } {
  if (!hex) return fallback;
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizePdfWinAnsi(text);
  const paragraphs = safe.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

export async function buildEditorialPdfBytes(
  chronicle: SharedChronicle,
  cover?: JournalCoverConfig | null
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const titleFont = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const bodyFont = await pdf.embedFont(StandardFonts.Helvetica);
  const bodyBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;

  const coverBg = parseHexToRgb(cover?.color, { r: 0.11, g: 0.08, b: 0.1 });
  const trim = parseHexToRgb(cover?.trimColor, { r: 0.72, g: 0.54, b: 0.28 });

  // 1. Capa Editorial
  const coverPage = pdf.addPage([pageWidth, pageHeight]);
  coverPage.drawRectangle({
    x: 0,
    y: 0,
    width: pageWidth,
    height: pageHeight,
    color: rgb(coverBg.r, coverBg.g, coverBg.b),
  });
  coverPage.drawRectangle({
    x: 28,
    y: 28,
    width: pageWidth - 56,
    height: pageHeight - 56,
    borderColor: rgb(trim.r, trim.g, trim.b),
    borderWidth: 2,
  });

  const coverTitle = sanitizePdfWinAnsi(cover?.title || chronicle.campaign.name || "Crônica");
  const coverSub = sanitizePdfWinAnsi(
    cover?.subtitle || chronicle.campaign.description || "Registro Oficial da Campanha"
  );

  const titleLines = wrapLines(coverTitle, titleFont, 28, contentWidth - 40);
  let cy = pageHeight - 250;
  for (const line of titleLines.slice(0, 4)) {
    coverPage.drawText(line, {
      x: margin + 12,
      y: cy,
      size: 28,
      font: titleFont,
      color: rgb(0.96, 0.94, 0.9),
    });
    cy -= 36;
  }

  const subLines = wrapLines(coverSub, bodyFont, 12, contentWidth - 40);
  cy -= 14;
  for (const line of subLines.slice(0, 5)) {
    coverPage.drawText(line, {
      x: margin + 12,
      y: cy,
      size: 12,
      font: bodyFont,
      color: rgb(trim.r, trim.g, trim.b),
    });
    cy -= 18;
  }

  coverPage.drawText(
    sanitizePdfWinAnsi(`Exportado em ${chronicle.exportedAt.slice(0, 10)} · Chronicle Hub`),
    {
      x: margin + 12,
      y: 52,
      size: 9,
      font: bodyFont,
      color: rgb(0.82, 0.8, 0.76),
    }
  );

  // 2. Páginas de Conteúdo
  let page: PDFPage = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let pageNum = 2;

  const drawFooter = (p: PDFPage, num: number) => {
    p.drawText(sanitizePdfWinAnsi(`${chronicle.campaign.name} · Pág. ${num}`), {
      x: margin,
      y: 28,
      size: 9,
      font: bodyFont,
      color: rgb(0.42, 0.4, 0.38),
    });
  };
  drawFooter(page, pageNum);

  const ensureSpace = (needed: number) => {
    if (y - needed >= 58) return;
    page = pdf.addPage([pageWidth, pageHeight]);
    pageNum += 1;
    y = pageHeight - margin;
    drawFooter(page, pageNum);
  };

  const addSectionHeading = (label: string) => {
    ensureSpace(44);
    y -= 10;
    page.drawText(sanitizePdfWinAnsi(label), {
      x: margin,
      y,
      size: 16,
      font: titleFont,
      color: rgb(trim.r * 0.7, trim.g * 0.7, trim.b * 0.7),
    });
    y -= 8;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.75,
      color: rgb(0.75, 0.72, 0.68),
    });
    y -= 18;
  };

  const addEntry = (heading: string, body: string) => {
    ensureSpace(32);
    page.drawText(sanitizePdfWinAnsi(heading), {
      x: margin,
      y,
      size: 11.5,
      font: bodyBold,
      color: rgb(0.12, 0.1, 0.1),
    });
    y -= 15;
    const lines = wrapLines(body || "Sem detalhes registrados.", bodyFont, 10, contentWidth);
    for (const line of lines) {
      ensureSpace(15);
      if (line) {
        page.drawText(line, {
          x: margin,
          y,
          size: 10,
          font: bodyFont,
          color: rgb(0.2, 0.18, 0.17),
        });
      }
      y -= 13.5;
    }
    y -= 8;
  };

  if (chronicle.sessions.length > 0) {
    addSectionHeading("Sessões Registradas");
    for (const s of chronicle.sessions) {
      addEntry(`Sessão #${s.sessionNumber} - ${s.title}`, s.summary);
    }
  }

  if (chronicle.timelineEvents.length > 0) {
    addSectionHeading("Linha do Tempo & Marcos");
    for (const ev of chronicle.timelineEvents) {
      addEntry(`${ev.title} (${ev.era}${ev.inGameDate ? ` · ${ev.inGameDate}` : ""})`, ev.summary);
    }
  }

  if (chronicle.characters.length > 0 || chronicle.npcs.length > 0) {
    addSectionHeading("Personagens & Figuras Conhecidas");
    for (const ch of chronicle.characters) {
      addEntry(`${ch.name}${ch.clan ? ` (${ch.clan})` : ""}`, ch.concept || `Jogador: ${ch.playerName}`);
    }
    for (const npc of chronicle.npcs) {
      addEntry(npc.name, `Estado: ${npc.status} · Relação: ${npc.relationship}`);
    }
  }

  if (chronicle.factions.length > 0 || chronicle.locations.length > 0) {
    addSectionHeading("Facções & Locais");
    for (const fac of chronicle.factions) {
      addEntry(fac.name, fac.philosophy || fac.territories);
    }
    for (const loc of chronicle.locations) {
      addEntry(`${loc.name}${loc.district ? ` (${loc.district})` : ""}`, loc.description);
    }
  }

  if (chronicle.documents.length > 0) {
    addSectionHeading("Documentos Descobertos");
    for (const doc of chronicle.documents) {
      addEntry(doc.title, doc.description);
    }
  }

  return pdf.save();
}
