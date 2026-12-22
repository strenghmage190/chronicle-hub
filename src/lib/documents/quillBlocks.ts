import { isAllowedAudioUrl } from "@/lib/audio/ambientEngine";

export function isAllowedModel3DUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /[\s\r\n<>]/.test(trimmed) || trimmed.includes("..")) return false;
  const lower = trimmed.toLowerCase();
  const hasModelExt = lower.endsWith(".glb") || lower.endsWith(".gltf") || lower.includes(".glb?") || lower.includes(".gltf?");
  if (!hasModelExt) return false;
  if (trimmed.startsWith("/models/") || trimmed.startsWith("/assets/")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export type QuillBlock =
  | { kind: "heading"; level: 1 | 2 | 3; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "audio"; url: string; label: string }
  | { kind: "sfx"; url: string; label: string }
  | { kind: "model3d"; url: string; label: string };

const TAG_REGEX = /^\[(audio|sfx|3d):\s*([^\]|]+?)(?:\s*\|\s*([^\]]+?))?\s*\]$/i;

export function parseQuillDocument(text: string): QuillBlock[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: QuillBlock[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const joined = paragraphBuffer.join(" ").trim();
    if (joined) {
      blocks.push({ kind: "paragraph", text: joined });
    }
    paragraphBuffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    const tagMatch = line.match(TAG_REGEX);
    if (tagMatch) {
      flushParagraph();
      const kind = tagMatch[1].toLowerCase();
      const url = tagMatch[2].trim();
      const label = (tagMatch[3] ?? "").trim();

      if (kind === "audio" && isAllowedAudioUrl(url)) {
        blocks.push({ kind: "audio", url, label: label || "Trilha de Cena" });
        continue;
      }
      if (kind === "sfx" && isAllowedAudioUrl(url)) {
        blocks.push({ kind: "sfx", url, label: label || "Efeito Sonoro" });
        continue;
      }
      if (kind === "3d" && isAllowedModel3DUrl(url)) {
        blocks.push({ kind: "model3d", url, label: label || "Artefato 3D" });
        continue;
      }
      blocks.push({ kind: "paragraph", text: line });
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({ kind: "heading", level, text: headingMatch[2].trim() });
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();
  return blocks;
}

export function buildQuillStats(text: string): {
  words: number;
  readingMinutes: number;
  audioTriggers: number;
  sfxTriggers: number;
  models3d: number;
} {
  const blocks = parseQuillDocument(text);
  let words = 0;
  let audioTriggers = 0;
  let sfxTriggers = 0;
  let models3d = 0;

  for (const b of blocks) {
    if (b.kind === "heading" || b.kind === "paragraph") {
      const tokens = b.text.split(/\s+/).filter(Boolean);
      words += tokens.length;
    } else if (b.kind === "audio") {
      audioTriggers += 1;
    } else if (b.kind === "sfx") {
      sfxTriggers += 1;
    } else if (b.kind === "model3d") {
      models3d += 1;
    }
  }

  return {
    words,
    readingMinutes: Math.max(1, Math.ceil(words / 190)),
    audioTriggers,
    sfxTriggers,
    models3d,
  };
}
