import type { EntityGalleryImage } from "@/lib/v5/types";

export function galleryFrame(frame?: EntityGalleryImage["desktop"]) {
  const limit = (value: unknown, fallback: number, min = 0, max = 100) =>
    typeof value === "number" && Number.isFinite(value)
      ? Math.max(min, Math.min(max, Math.round(value)))
      : fallback;
  return {
    x: limit(frame?.x, 50),
    y: limit(frame?.y, 50),
    zoom: limit(frame?.zoom, 100, 100, 200),
  };
}

export function galleryMetadata(
  item: EntityGalleryImage,
): Partial<EntityGalleryImage> {
  const { alt, category, bytes, portraitFor, desktop, mobile } = item;
  return {
    ...(typeof alt === "string" && alt.trim()
      ? { alt: alt.trim().slice(0, 300) }
      : {}),
    ...(typeof category === "string" && category.trim()
      ? { category: category.trim().slice(0, 60) }
      : {}),
    ...(typeof bytes === "number" && Number.isSafeInteger(bytes) && bytes > 0
      ? { bytes }
      : {}),
    ...(portraitFor &&
    ["alive", "dead", "missing", "torpor"].includes(portraitFor)
      ? { portraitFor }
      : {}),
    ...(desktop && typeof desktop === "object"
      ? { desktop: galleryFrame(desktop) }
      : {}),
    ...(mobile && typeof mobile === "object"
      ? { mobile: galleryFrame(mobile) }
      : {}),
  };
}
