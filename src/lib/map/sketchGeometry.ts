import type { CampaignMapPoint } from "@/lib/v5/types";

export function buildShapeSketchPoints(
  shape: "line" | "rect" | "circle" | "arrow",
  start: CampaignMapPoint,
  end: CampaignMapPoint
): CampaignMapPoint[] {
  if (shape === "line") {
    return [start, end];
  }
  if (shape === "rect") {
    return [
      { lat: start.lat, lng: start.lng },
      { lat: start.lat, lng: end.lng },
      { lat: end.lat, lng: end.lng },
      { lat: end.lat, lng: start.lng },
      { lat: start.lat, lng: start.lng },
    ];
  }
  if (shape === "circle") {
    const r = Math.hypot(end.lat - start.lat, end.lng - start.lng);
    if (r <= 0.0001) return [start, end];
    const steps = 28;
    const pts: CampaignMapPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push({
        lat: start.lat + Math.sin(a) * r,
        lng: start.lng + Math.cos(a) * r,
      });
    }
    return pts;
  }
  // arrow
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;
  const len = Math.hypot(dLat, dLng);
  if (len <= 0.0001) return [start, end];
  const headLen = Math.min(len * 0.28, Math.max(len * 0.14, 18));
  const angle = Math.atan2(dLat, dLng);
  const spread = Math.PI / 6;
  const h1: CampaignMapPoint = {
    lat: end.lat - Math.sin(angle - spread) * headLen,
    lng: end.lng - Math.cos(angle - spread) * headLen,
  };
  const h2: CampaignMapPoint = {
    lat: end.lat - Math.sin(angle + spread) * headLen,
    lng: end.lng - Math.cos(angle + spread) * headLen,
  };
  return [start, end, h1, end, h2];
}
