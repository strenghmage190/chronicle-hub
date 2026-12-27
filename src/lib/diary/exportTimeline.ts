export type ChronicleRow = {
  tipo: string;
  titulo: string;
  era: string;
  resumo: string;
  data: string;
  ordem: number;
  visivel: boolean;
};

export function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Render text locally. No remote images, fonts or campaign data leave the browser.
function renderPage(rows: ChronicleRow[], offset: number, total: number, title: string) {
  const page = document.createElement("canvas");
  page.width = 1280;
  page.height = 216 + rows.length * 152;
  const ctx = page.getContext("2d");
  if (!ctx) throw Error("Canvas indisponível");
  ctx.fillStyle = "#15141b";
  ctx.fillRect(0, 0, page.width, page.height);
  const text = (value: string, x: number, y: number, font: string, color: string, width = 1090) => {
    ctx.font = font;
    ctx.fillStyle = color;
    let line = value.replace(/\s+/g, " ").slice(0, 240);
    if (ctx.measureText(line).width > width || value.length > 240) {
      while (line && ctx.measureText(line + "…").width > width) line = line.slice(0, -1);
      line += "…";
    }
    ctx.fillText(line, x, y);
  };
  text(
    "C R O N O L O G I A     /     " + (offset + 1) + " – " + (offset + rows.length) + " DE " + total,
    68,
    63,
    "bold 19px sans-serif",
    "#e4bd84",
  );
  text(title, 68, 128, "bold 46px Georgia,serif", "#fff6ea");
  ctx.fillStyle = "#76604b";
  ctx.fillRect(78, 181, 2, rows.length * 152 - 70);
  rows.forEach((row, i) => {
    const y = 201 + 152 * i;
    ctx.fillStyle = "#e4bd84";
    ctx.beginPath();
    ctx.arc(79, y - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    text(
      [row.visivel ? "" : "SÓ MESTRE", row.data || "#" + row.ordem, row.tipo, row.era]
        .filter(Boolean)
        .join("   ·   "),
      117,
      y,
      "bold 21px sans-serif",
      "#e4bd84",
    );
    text(row.titulo, 117, y + 47, "bold 34px Georgia,serif", "#fff6ea");
    text(row.resumo || "—", 117, y + 86, "23px sans-serif", "#cbc7ce");
  });
  return page;
}

export async function exportTimeline(rows: ChronicleRow[], format: "png" | "pdf", title: string) {
  if (!rows.length) return;
  if (format === "png") {
    if (rows.length > 70) throw Error("Selecione até 70 marcos para gerar uma imagem ou use PDF.");
    const page = renderPage(rows, 0, rows.length, title);
    const blob = await new Promise<Blob | null>((resolve) => page.toBlob(resolve, "image/png"));
    if (!blob) throw Error("Não foi possível gerar a imagem.");
    downloadFile(blob, "cronologia.png");
    return;
  }
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  for (let i = 0; i < rows.length; i += 10) {
    const canvas = renderPage(rows.slice(i, i + 10), i, rows.length, title);
    const image = await pdf.embedPng(canvas.toDataURL("image/png"));
    const page = pdf.addPage([640, canvas.height / 2]);
    page.drawImage(image, { x: 0, y: 0, width: 640, height: canvas.height / 2 });
  }
  downloadFile(new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }), "cronologia.pdf");
}
