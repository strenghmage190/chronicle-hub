import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import type { WikiStyle } from "@/lib/wiki/wikiStyle";
import type { Article, Kind } from "./worldData";

export function wikiCrop(design: WikiStyle | undefined, portrait = false) {
  if (!design) return;
  const { x, y, zoom, portraitX, portraitY, portraitZoom } = design;
  const position = portrait ? `${portraitX}% ${portraitY}%` : `${x}% ${y}%`;
  return {
    objectPosition: position,
    transformOrigin: position,
    transform: `scale(${(portrait ? portraitZoom : zoom) / 100})`,
  };
}

export function campaignImages(articles: Record<Kind, readonly Article[]>) {
  const library = new Map<string, string>();
  for (const kind of ["npc", "location", "faction"] as const) {
    for (const row of articles[kind]) {
      if (
        row.archived ||
        (kind === "npc"
          ? row.visibilityState !== "revealed"
          : row.isVisible !== true)
      )
        continue;
      const avatar =
        kind === "npc"
          ? row.avatarUrl
          : kind === "location"
            ? row.imageUrl
            : row.crestUrl;
      const images = (row.gallery ?? []).filter(
        (item) =>
          item && item.recipients === undefined && item.expiresAt === undefined,
      );
      for (const src of [row.coverUrl, avatar, ...images.map((i) => i.url)]) {
        const url = sanitizeImageUrl(src);
        if (url && !library.has(url)) library.set(url, row.name);
      }
    }
  }
  return Array.from(library, ([url, name]) => ({ url, name }));
}

export function localExpiry(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export async function uniqueUploads(files: File[], slots: number) {
  const picked: File[] = [];
  const seen: Uint8Array[] = [];
  for (const file of files.slice(0, 12)) {
    if (picked.length >= slots) break;
    if (!file.type.startsWith("image/") || file.size > 4 * 1024 * 1024)
      continue;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (
      seen.some(
        (prev) =>
          prev.length === bytes.length && prev.every((b, i) => b === bytes[i]),
      )
    )
      continue;
    seen.push(bytes);
    picked.push(file);
  }
  return picked;
}

// Bound simultaneous uploads on mobile and keep the user's selection order.
export async function uploadGalleryBatch(
  files: File[],
  send: (file: File) => Promise<string>,
  progress: (done: number) => boolean,
) {
  const urls: string[] = [];
  for (let start = 0; start < files.length; start += 3) {
    if (!progress(start)) break;
    const results = await Promise.allSettled(
      files
        .slice(start, start + 3)
        .map(async (file) => sanitizeImageUrl(await send(file))),
    );
    for (const result of results)
      if (
        result.status === "fulfilled" &&
        result.value &&
        !urls.includes(result.value)
      )
        urls.push(result.value);
  }
  return urls;
}

export function orderAlbums<T extends { album?: string }>(
  images: T[],
  order: string[],
) {
  const grouped = images
    .filter((i) => i.album?.trim())
    .sort(
      (a, b) => order.indexOf(a.album!.trim()) - order.indexOf(b.album!.trim()),
    );
  let next = 0;
  return images.map((i) => (i.album?.trim() ? grouped[next++] : i));
}

export function cropBounds(
  w: number,
  h: number,
  crop: {
    turn: number;
    ratio: number;
    width: number;
    height: number;
    x: number;
    y: number;
  },
) {
  const [sw, sh] = crop.turn % 2 ? [h, w] : [w, h];
  const width =
    ((crop.ratio ? Math.min(sw, sh * crop.ratio) : sw) * crop.width) / 100;
  const height = crop.ratio ? width / crop.ratio : (sh * crop.height) / 100;
  return {
    width,
    height,
    x: ((sw - width) * crop.x) / 100,
    y: ((sh - height) * crop.y) / 100,
  };
}
