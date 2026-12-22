import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFImage,
  type PDFPage,
  type PDFFont,
} from "pdf-lib";
import {
  getDefaultJournalCover,
  type JournalPageItem,
} from "@/lib/diary/inkStrokeSimplify";
import type { SharedChronicle } from "@/lib/export/sharedChronicle";
import type { CampaignSystem } from "@/lib/systems/types";
import type { JournalCoverConfig, JournalInkStroke } from "@/lib/v5/types";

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

interface PdfPaperPalette {
  paper: { r: number; g: number; b: number };
  ink: { r: number; g: number; b: number };
  muted: { r: number; g: number; b: number };
  line: { r: number; g: number; b: number };
  foldShadow: { r: number; g: number; b: number };
  accent: { r: number; g: number; b: number };
}

export function getPdfPaperPalette(system?: CampaignSystem): PdfPaperPalette {
  switch (system) {
    case "vtm_v5":
      return {
        paper: { r: 0.87, g: 0.83, b: 0.76 },
        ink: { r: 0.08, g: 0.06, b: 0.07 },
        muted: { r: 0.34, g: 0.29, b: 0.26 },
        line: { r: 0.77, g: 0.72, b: 0.65 },
        foldShadow: { r: 0.74, g: 0.69, b: 0.62 },
        accent: { r: 0.62, g: 0.11, b: 0.2 },
      };
    case "vtm_v20":
      return {
        paper: { r: 0.91, g: 0.87, b: 0.78 },
        ink: { r: 0.12, g: 0.09, b: 0.08 },
        muted: { r: 0.38, g: 0.32, b: 0.26 },
        line: { r: 0.82, g: 0.77, b: 0.66 },
        foldShadow: { r: 0.78, g: 0.72, b: 0.61 },
        accent: { r: 0.72, g: 0.56, b: 0.16 },
      };
    case "ordem_paranormal":
      return {
        paper: { r: 0.93, g: 0.89, b: 0.8 },
        ink: { r: 0.11, g: 0.1, b: 0.08 },
        muted: { r: 0.38, g: 0.35, b: 0.3 },
        line: { r: 0.83, g: 0.78, b: 0.68 },
        foldShadow: { r: 0.78, g: 0.72, b: 0.61 },
        accent: { r: 0.76, g: 0.12, b: 0.15 },
      };
    case "assimilacao":
      return {
        paper: { r: 0.9, g: 0.88, b: 0.81 },
        ink: { r: 0.1, g: 0.12, b: 0.09 },
        muted: { r: 0.32, g: 0.36, b: 0.29 },
        line: { r: 0.79, g: 0.78, b: 0.69 },
        foldShadow: { r: 0.74, g: 0.72, b: 0.63 },
        accent: { r: 0.45, g: 0.55, b: 0.34 },
      };
    case "etmos":
      return {
        paper: { r: 0.96, g: 0.93, b: 0.86 },
        ink: { r: 0.05, g: 0.05, b: 0.06 },
        muted: { r: 0.32, g: 0.29, b: 0.24 },
        line: { r: 0.86, g: 0.81, b: 0.72 },
        foldShadow: { r: 0.8, g: 0.75, b: 0.66 },
        accent: { r: 0.82, g: 0.51, b: 0.06 },
      };
    default:
      return {
        paper: { r: 0.94, g: 0.91, b: 0.85 },
        ink: { r: 0.1, g: 0.09, b: 0.07 },
        muted: { r: 0.36, g: 0.32, b: 0.28 },
        line: { r: 0.84, g: 0.8, b: 0.72 },
        foldShadow: { r: 0.79, g: 0.74, b: 0.66 },
        accent: { r: 0.68, g: 0.48, b: 0.22 },
      };
  }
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

function isSafeEmbedImageUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || /[\s\r\n<>]/.test(trimmed)) return false;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/images/") ||
    trimmed.startsWith("/assets/")
  );
}

async function tryEmbedImage(pdf: PDFDocument, url?: string | null): Promise<PDFImage | null> {
  if (typeof window === "undefined" || !isSafeEmbedImageUrl(url)) return null;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(url, { mode: "cors", signal: controller.signal });
    window.clearTimeout(timer);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    if (blob.type === "image/png") {
      return await pdf.embedPng(await blob.arrayBuffer());
    }
    if (blob.type === "image/jpeg" || blob.type === "image/jpg") {
      return await pdf.embedJpg(await blob.arrayBuffer());
    }
    // Convert WebP or other raster images via offscreen canvas to JPEG
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(blob);
      const canvas = document.createElement("canvas");
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const jpegBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85)
      );
      if (!jpegBlob) return null;
      return await pdf.embedJpg(await jpegBlob.arrayBuffer());
    }
    return null;
  } catch {
    return null;
  }
}

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;
const CONTENT_W = PAGE_W - MARGIN * 2;

function drawBookCoverPage(
  pdf: PDFDocument,
  titleFont: PDFFont,
  bodyFont: PDFFont,
  cover: JournalCoverConfig,
  exportedDate: string
) {
  const page = pdf.addPage([PAGE_W, PAGE_H]);
  const bg = parseHexToRgb(cover.color, { r: 0.11, g: 0.08, b: 0.1 });
  const trim = parseHexToRgb(cover.trimColor, { r: 0.72, g: 0.54, b: 0.28 });

  // Fundo da capa
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_W,
    height: PAGE_H,
    color: rgb(bg.r, bg.g, bg.b),
  });

  // Lombada física sombreada à esquerda + nervuras
  page.drawRectangle({
    x: 0,
    y: 0,
    width: 34,
    height: PAGE_H,
    color: rgb(Math.max(0, bg.r * 0.68), Math.max(0, bg.g * 0.68), Math.max(0, bg.b * 0.68)),
  });
  page.drawLine({
    start: { x: 34, y: 0 },
    end: { x: 34, y: PAGE_H },
    thickness: 1.5,
    color: rgb(trim.r, trim.g, trim.b),
  });
  for (const ribY of [130, 290, 550, 710]) {
    page.drawRectangle({
      x: 4,
      y: ribY,
      width: 26,
      height: 5,
      color: rgb(trim.r, trim.g, trim.b),
      opacity: 0.55,
    });
  }

  // Textura procedural discreta conforme material
  const grainAlpha = cover.material === "zine" ? 0.12 : 0.06;
  for (let gx = 48; gx < PAGE_W - 24; gx += 32) {
    page.drawLine({
      start: { x: gx, y: 24 },
      end: { x: gx, y: PAGE_H - 24 },
      thickness: 0.4,
      color: rgb(1, 1, 1),
      opacity: grainAlpha,
    });
  }

  // Moldura dupla ornamental
  page.drawRectangle({
    x: 46,
    y: 34,
    width: PAGE_W - 76,
    height: PAGE_H - 68,
    borderColor: rgb(trim.r, trim.g, trim.b),
    borderWidth: 2,
  });
  page.drawRectangle({
    x: 54,
    y: 42,
    width: PAGE_W - 92,
    height: PAGE_H - 84,
    borderColor: rgb(trim.r, trim.g, trim.b),
    borderWidth: 0.75,
    opacity: 0.7,
  });

  // Fecho / Selo lateral direito
  if (cover.clasp === "wax") {
    page.drawCircle({
      x: PAGE_W - 46,
      y: PAGE_H / 2,
      size: 22,
      color: rgb(trim.r, trim.g, trim.b),
    });
    page.drawCircle({
      x: PAGE_W - 46,
      y: PAGE_H / 2,
      size: 15,
      borderColor: rgb(bg.r, bg.g, bg.b),
      borderWidth: 1.5,
    });
  } else if (cover.clasp === "brass") {
    page.drawRectangle({
      x: PAGE_W - 64,
      y: PAGE_H / 2 - 26,
      width: 34,
      height: 52,
      color: rgb(trim.r, trim.g, trim.b),
      borderColor: rgb(0.15, 0.1, 0.05),
      borderWidth: 1,
    });
  } else if (cover.clasp === "tape") {
    page.drawRectangle({
      x: PAGE_W - 58,
      y: PAGE_H / 2 - 48,
      width: 22,
      height: 96,
      color: rgb(trim.r, trim.g, trim.b),
      opacity: 0.85,
    });
  }

  // Etiqueta do material no topo
  page.drawText(sanitizePdfWinAnsi(`${cover.material.toUpperCase()} · ${cover.clasp.toUpperCase()}`), {
    x: 74,
    y: PAGE_H - 84,
    size: 9,
    font: bodyFont,
    color: rgb(trim.r, trim.g, trim.b),
  });

  // Título e Subtítulo
  const titleLines = wrapLines(cover.title || "Crônica", titleFont, 30, CONTENT_W - 52);
  let cy = PAGE_H - 255;
  for (const line of titleLines.slice(0, 4)) {
    page.drawText(line, {
      x: 74,
      y: cy,
      size: 30,
      font: titleFont,
      color: rgb(0.97, 0.94, 0.89),
    });
    cy -= 38;
  }

  page.drawLine({
    start: { x: 74, y: cy + 8 },
    end: { x: PAGE_W - 86, y: cy + 8 },
    thickness: 1,
    color: rgb(trim.r, trim.g, trim.b),
  });
  cy -= 18;

  const subLines = wrapLines(cover.subtitle || "Grimório da Campanha", bodyFont, 12, CONTENT_W - 52);
  for (const line of subLines.slice(0, 4)) {
    page.drawText(line, {
      x: 74,
      y: cy,
      size: 12,
      font: bodyFont,
      color: rgb(trim.r, trim.g, trim.b),
    });
    cy -= 18;
  }

  page.drawText(sanitizePdfWinAnsi(`Edição ilustrada · ${exportedDate} · Chronicle Hub`), {
    x: 74,
    y: 62,
    size: 9,
    font: bodyFont,
    color: rgb(0.84, 0.81, 0.76),
  });
}

function drawTexturedBookPage(
  pdf: PDFDocument,
  bodyFont: PDFFont,
  pageNum: number,
  palette: PdfPaperPalette,
  headerLabel: string,
  campaignName: string
): PDFPage {
  const page = pdf.addPage([PAGE_W, PAGE_H]);

  // Papel base do sistema
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_W,
    height: PAGE_H,
    color: rgb(palette.paper.r, palette.paper.g, palette.paper.b),
  });

  // Sombra da dobra central do livro (alterna lado par/ímpar)
  const isOdd = pageNum % 2 === 1;
  page.drawRectangle({
    x: isOdd ? 0 : PAGE_W - 22,
    y: 0,
    width: 22,
    height: PAGE_H,
    color: rgb(palette.foldShadow.r, palette.foldShadow.g, palette.foldShadow.b),
    opacity: 0.45,
  });

  // Linhas de pauta sutis (estilo caderno / grimório)
  for (let ly = 86; ly <= PAGE_H - 86; ly += 24) {
    page.drawLine({
      start: { x: MARGIN - 8, y: ly },
      end: { x: PAGE_W - MARGIN + 8, y: ly },
      thickness: 0.35,
      color: rgb(palette.line.r, palette.line.g, palette.line.b),
      opacity: 0.65,
    });
  }

  // Moldura fina da página
  page.drawRectangle({
    x: 34,
    y: 34,
    width: PAGE_W - 68,
    height: PAGE_H - 68,
    borderColor: rgb(palette.line.r, palette.line.g, palette.line.b),
    borderWidth: 0.9,
  });

  // Cabeçalho e rodapé
  page.drawText(sanitizePdfWinAnsi(headerLabel.toUpperCase()), {
    x: MARGIN,
    y: PAGE_H - 48,
    size: 8.5,
    font: bodyFont,
    color: rgb(palette.muted.r, palette.muted.g, palette.muted.b),
  });

  page.drawText(sanitizePdfWinAnsi(`${campaignName} · Pág. ${pageNum}`), {
    x: MARGIN,
    y: 44,
    size: 9,
    font: bodyFont,
    color: rgb(palette.muted.r, palette.muted.g, palette.muted.b),
  });

  return page;
}

function drawInkStrokesOnPage(
  page: PDFPage,
  strokes: JournalInkStroke[] | undefined
) {
  if (!strokes || strokes.length === 0) return;
  const x0 = 38;
  const y0 = 42;
  const w = PAGE_W - 76;
  const h = PAGE_H - 84;

  for (const stroke of strokes) {
    if (!stroke.points || stroke.points.length < 2) continue;
    const strokeRgb = parseHexToRgb(stroke.color, { r: 0.1, g: 0.08, b: 0.08 });
    const thickness = stroke.tool === "highlighter" ? 7 : 1.6;
    const opacity = stroke.tool === "highlighter" ? 0.32 : 0.88;

    for (let i = 0; i < stroke.points.length - 1; i += 1) {
      const a = stroke.points[i];
      const b = stroke.points[i + 1];
      page.drawLine({
        start: {
          x: x0 + (a.x / 1000) * w,
          y: y0 + h - (a.y / 1000) * h,
        },
        end: {
          x: x0 + (b.x / 1000) * w,
          y: y0 + h - (b.y / 1000) * h,
        },
        thickness,
        color: rgb(strokeRgb.r, strokeRgb.g, strokeRgb.b),
        opacity,
      });
    }
  }
}

export async function buildBookPdfBytes(input: {
  campaignName: string;
  system?: CampaignSystem;
  cover?: JournalCoverConfig | null;
  pages: JournalPageItem[];
  annotationsByPage?: Record<string, JournalInkStroke[]>;
  exportedAt?: string;
}): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const titleFont = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const bodyFont = await pdf.embedFont(StandardFonts.Helvetica);
  const bodyBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const palette = getPdfPaperPalette(input.system);
  const cover = input.cover ?? getDefaultJournalCover(input.campaignName, input.system);
  const exportedDate = (input.exportedAt ?? new Date().toISOString()).slice(0, 10);

  drawBookCoverPage(pdf, titleFont, bodyFont, cover, exportedDate);

  let pdfPageNum = 2;
  const contentPages = input.pages.filter((p) => p.section !== "cover");

  for (const item of contentPages) {
    let page = drawTexturedBookPage(
      pdf,
      bodyFont,
      pdfPageNum,
      palette,
      item.sectionLabel,
      input.campaignName
    );
    let y = PAGE_H - 84;

    if (item.badge) {
      page.drawText(sanitizePdfWinAnsi(`[${item.badge}]`), {
        x: MARGIN,
        y,
        size: 8.5,
        font: bodyBold,
        color: rgb(palette.accent.r, palette.accent.g, palette.accent.b),
      });
      y -= 16;
    }

    const titleLines = wrapLines(item.title, titleFont, 18, CONTENT_W);
    for (const line of titleLines.slice(0, 3)) {
      page.drawText(line, {
        x: MARGIN,
        y,
        size: 18,
        font: titleFont,
        color: rgb(palette.ink.r, palette.ink.g, palette.ink.b),
      });
      y -= 22;
    }

    if (item.subtitle) {
      page.drawText(sanitizePdfWinAnsi(item.subtitle), {
        x: MARGIN,
        y,
        size: 10,
        font: bodyFont,
        color: rgb(palette.muted.r, palette.muted.g, palette.muted.b),
      });
      y -= 16;
    }

    page.drawLine({
      start: { x: MARGIN, y },
      end: { x: PAGE_W - MARGIN, y },
      thickness: 0.8,
      color: rgb(palette.accent.r, palette.accent.g, palette.accent.b),
    });
    y -= 18;

    // Imagem ilustrada com moldura se disponível
    if (item.imageUrl) {
      const embedded = await tryEmbedImage(pdf, item.imageUrl);
      if (embedded) {
        const dims = embedded.scaleToFit(CONTENT_W, 210);
        if (y - dims.height >= 90) {
          page.drawRectangle({
            x: MARGIN - 3,
            y: y - dims.height - 3,
            width: dims.width + 6,
            height: dims.height + 6,
            borderColor: rgb(palette.accent.r, palette.accent.g, palette.accent.b),
            borderWidth: 1,
          });
          page.drawImage(embedded, {
            x: MARGIN,
            y: y - dims.height,
            width: dims.width,
            height: dims.height,
          });
          y -= dims.height + 18;
        }
      }
    }

    if (item.section === "toc") {
      for (const entry of contentPages.slice(1, 28)) {
        if (y < 84) break;
        page.drawText(
          sanitizePdfWinAnsi(`${entry.sectionLabel}: ${entry.title}`),
          {
            x: MARGIN,
            y,
            size: 10,
            font: bodyFont,
            color: rgb(palette.ink.r, palette.ink.g, palette.ink.b),
          }
        );
        page.drawText(String(entry.pageNumber), {
          x: PAGE_W - MARGIN - 16,
          y,
          size: 10,
          font: bodyBold,
          color: rgb(palette.muted.r, palette.muted.g, palette.muted.b),
        });
        y -= 18;
      }
    } else {
      const bodyLines = wrapLines(item.body || "", bodyFont, 10.5, CONTENT_W);
      for (const line of bodyLines) {
        if (y < 76) {
          drawInkStrokesOnPage(page, input.annotationsByPage?.[item.pageKey]);
          pdfPageNum += 1;
          page = drawTexturedBookPage(
            pdf,
            bodyFont,
            pdfPageNum,
            palette,
            `${item.sectionLabel} (cont.)`,
            input.campaignName
          );
          y = PAGE_H - 84;
        }
        if (line) {
          page.drawText(line, {
            x: MARGIN,
            y,
            size: 10.5,
            font: bodyFont,
            color: rgb(palette.ink.r, palette.ink.g, palette.ink.b),
          });
        }
        y -= 15;
      }

      if (item.meta && item.meta.length > 0) {
        y -= 8;
        for (const metaLine of item.meta) {
          const wrappedMeta = wrapLines(`• ${metaLine}`, bodyFont, 9.5, CONTENT_W - 12);
          for (const ml of wrappedMeta) {
            if (y < 76) break;
            page.drawText(ml, {
              x: MARGIN + 8,
              y,
              size: 9.5,
              font: bodyFont,
              color: rgb(palette.muted.r, palette.muted.g, palette.muted.b),
            });
            y -= 14;
          }
        }
      }
    }

    drawInkStrokesOnPage(page, input.annotationsByPage?.[item.pageKey]);
    pdfPageNum += 1;
  }

  return pdf.save();
}

export async function buildEditorialPdfBytes(
  chronicle: SharedChronicle,
  cover?: JournalCoverConfig | null
): Promise<Uint8Array> {
  const system = chronicle.campaign.system as CampaignSystem | undefined;
  const pages: JournalPageItem[] = [
    {
      pageKey: "cover",
      section: "cover",
      sectionLabel: "Capa",
      title: chronicle.campaign.name,
      pageNumber: 1,
    },
    {
      pageKey: "toc",
      section: "toc",
      sectionLabel: "Sumário",
      title: "Sumário da Crônica",
      pageNumber: 2,
    },
  ];

  for (const s of chronicle.sessions) {
    pages.push({
      pageKey: `session-${s.id}`,
      section: "sessions",
      sectionLabel: "Sessões",
      title: `Sessão #${s.sessionNumber} — ${s.title}`,
      subtitle: s.inGameDate || s.realDate,
      body: s.summary,
      badge: "Sessão",
      pageNumber: pages.length + 1,
    });
  }

  for (const ev of chronicle.timelineEvents) {
    pages.push({
      pageKey: `event-${ev.id}`,
      section: "events",
      sectionLabel: "Marcos",
      title: ev.title,
      subtitle: [ev.era, ev.inGameDate].filter(Boolean).join(" · ") || undefined,
      body: ev.summary,
      badge: "Linha do Tempo",
      pageNumber: pages.length + 1,
    });
  }

  for (const ch of chronicle.characters) {
    pages.push({
      pageKey: `char-${ch.id}`,
      section: "npcs",
      sectionLabel: "Personagens",
      title: ch.name,
      subtitle: [ch.clan, ch.playerName].filter(Boolean).join(" · ") || undefined,
      body: ch.concept || "Personagem da crônica.",
      badge: "Personagem",
      pageNumber: pages.length + 1,
    });
  }

  for (const npc of chronicle.npcs) {
    pages.push({
      pageKey: `npc-${npc.id}`,
      section: "npcs",
      sectionLabel: "Personagens",
      title: npc.name,
      subtitle: `${npc.status} · ${npc.relationship}`,
      body: "Figura conhecida na crônica.",
      badge: "NPC",
      pageNumber: pages.length + 1,
    });
  }

  for (const fac of chronicle.factions) {
    pages.push({
      pageKey: `fac-${fac.id}`,
      section: "world",
      sectionLabel: "Mundo",
      title: fac.name,
      subtitle: fac.leaderName ? `Liderança: ${fac.leaderName}` : undefined,
      body: fac.philosophy || fac.territories,
      badge: "Facção",
      pageNumber: pages.length + 1,
    });
  }

  for (const loc of chronicle.locations) {
    pages.push({
      pageKey: `loc-${loc.id}`,
      section: "world",
      sectionLabel: "Mundo",
      title: loc.name,
      subtitle: loc.district || undefined,
      body: loc.description,
      badge: "Local",
      pageNumber: pages.length + 1,
    });
  }

  for (const doc of chronicle.documents) {
    pages.push({
      pageKey: `doc-${doc.id}`,
      section: "world",
      sectionLabel: "Documentos",
      title: doc.title,
      body: doc.description,
      badge: "Documento",
      pageNumber: pages.length + 1,
    });
  }

  return buildBookPdfBytes({
    campaignName: chronicle.campaign.name,
    system,
    cover: cover ?? getDefaultJournalCover(chronicle.campaign.name, system),
    pages,
    exportedAt: chronicle.exportedAt,
  });
}
