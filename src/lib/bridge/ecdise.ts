import type { DiscoveredDocument } from "@/lib/v5/types";

export interface SanitizedEcdiseDocument {
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "ecdise";
  sourceCardId: string | null;
}

export interface EcdiseExportCard {
  title: string;
  image_url: string | null;
  description_public: string;
  tags: string[];
  is_hidden: false;
  is_locked: false;
  metadata: {
    source: "chronicle-hub";
    documentId: string;
    submittedByName: string;
  };
}

export function isValidEcdiseUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function sanitizeImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1500 || trimmed.includes("\\")) return null;
  if (trimmed.startsWith("/images/") && new URL(trimmed, "https://local.invalid").pathname.startsWith("/images/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" && !parsed.username && !parsed.password) {
      return trimmed.slice(0, 1500);
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeCardObject(
  card: Record<string, unknown>,
  includeHidden: boolean
): SanitizedEcdiseDocument | null {
  if (!includeHidden && (card.is_hidden === true || card.is_locked === true)) {
    return null;
  }

  const rawTitle = typeof card.title === "string" ? card.title.trim() : "";
  if (!rawTitle) return null;

  // NEVER extract description_hidden, image_uv_url, lock_password, or audio_hidden_url!
  const rawPublicDesc =
    typeof card.description_public === "string" ? card.description_public.trim() : "";
  const imageUrl = sanitizeImageUrl(card.image_url);
  const rawTags = Array.isArray(card.tags)
    ? card.tags
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 40))
        .slice(0, 20)
    : [];
  const sourceCardId =
    typeof card.id === "string" && card.id.trim() ? card.id.trim().slice(0, 120) : null;

  return {
    title: rawTitle.slice(0, 160),
    description: rawPublicDesc.slice(0, 10000),
    imageUrl,
    tags: rawTags,
    source: "ecdise",
    sourceCardId,
  };
}

/**
 * Parses either a single InvestigationCard JSON or a CaseBackupPayload ({ cards: [...] })
 * from Arquivo-Ecdise, stripping all hidden/UV/password secrets by design.
 */
export function parseEcdiseImportPayload(
  input: string | Record<string, unknown>,
  options: { includeHidden?: boolean } = {}
): SanitizedEcdiseDocument[] {
  const includeHidden = options.includeHidden ?? false;
  let parsed: unknown;

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) {
      throw new Error("Cole o JSON da pista ou backup do Arquivo-Ecdise.");
    }
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error("JSON inválido. Verifique o conteúdo copiado do Arquivo-Ecdise.");
    }
  } else {
    parsed = input;
  }

  if (Array.isArray(parsed)) {
    return parsed
      .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
      .map((item) => sanitizeCardObject(item, includeHidden))
      .filter((item): item is SanitizedEcdiseDocument => item !== null);
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Formato não reconhecido do Arquivo-Ecdise.");
  }

  const obj = parsed as Record<string, unknown>;

  if (Array.isArray(obj.cards)) {
    return obj.cards
      .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
      .map((item) => sanitizeCardObject(item, includeHidden))
      .filter((item): item is SanitizedEcdiseDocument => item !== null);
  }

  const single = sanitizeCardObject(obj, includeHidden);
  return single ? [single] : [];
}

export function exportDocumentToEcdiseCard(doc: DiscoveredDocument): EcdiseExportCard {
  return {
    title: doc.title,
    image_url: doc.imageUrl,
    description_public: doc.description,
    tags: doc.tags,
    is_hidden: false,
    is_locked: false,
    metadata: {
      source: "chronicle-hub",
      documentId: doc.id,
      submittedByName: doc.submittedByName,
    },
  };
}
