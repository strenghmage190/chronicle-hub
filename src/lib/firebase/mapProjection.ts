import type { CampaignMapFog } from "@/lib/v5/types";

// Paint only pixels the GM has revealed into a new raster. The shared document
// contains this raster and the map dimensions, never the original asset URL.
export async function renderPlayerMap(url: string, width: number, height: number, fog: CampaignMapFog) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = url;
  try { await image.decode(); }
  catch { throw new Error("Envie a imagem pelo upload da mesa para permitir a projeção do mapa."); }
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1400 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("O navegador não conseguiu preparar o mapa.");
  if (fog.enabled) {
    ctx.scale(canvas.width / width, canvas.height / height);
    for (const stroke of fog.strokes) {
      ctx.globalCompositeOperation = stroke.mode === "reveal" ? "source-over" : "destination-out";
      ctx.beginPath();
      ctx.arc(stroke.lng, height - stroke.lat, stroke.radius, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.resetTransform();
    ctx.globalCompositeOperation = "source-in";
  }
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#06060a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const quality of [0.8, 0.6, 0.4, 0.2]) {
    const result = canvas.toDataURL("image/webp", quality);
    if (result.startsWith("data:image/webp;base64,") && result.length < 800000) return result;
  }
  throw new Error("Reduza a resolução da imagem para publicar o mapa na mesa.");
}
