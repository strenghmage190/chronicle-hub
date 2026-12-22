import type { CampaignSystem } from "@/lib/systems/types";
import type {
  CampaignFaction,
  CampaignLocation,
  JournalCoverConfig,
  JournalInkPoint,
  JournalInkStroke,
  NpcComposite,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";

export function clampInkPoint(pt: JournalInkPoint): JournalInkPoint {
  const x = Number.isFinite(pt.x) ? Math.max(0, Math.min(1000, pt.x)) : 0;
  const y = Number.isFinite(pt.y) ? Math.max(0, Math.min(1000, pt.y)) : 0;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

function perpendicularDistance(
  point: JournalInkPoint,
  lineStart: JournalInkPoint,
  lineEnd: JournalInkPoint
): number {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  if (dx === 0 && dy === 0) {
    return Math.hypot(point.x - lineStart.x, point.y - lineStart.y);
  }
  const num = Math.abs(
    dy * point.x - dx * point.y + lineEnd.x * lineStart.y - lineEnd.y * lineStart.x
  );
  const den = Math.hypot(dx, dy);
  return num / den;
}

function rdpSimplify(points: JournalInkPoint[], epsilon: number): JournalInkPoint[] {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let maxIdx = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i += 1) {
    const dist = perpendicularDistance(points[i], points[0], points[end]);
    if (dist > maxDist) {
      maxDist = dist;
      maxIdx = i;
    }
  }
  if (maxDist > epsilon) {
    const left = rdpSimplify(points.slice(0, maxIdx + 1), epsilon);
    const right = rdpSimplify(points.slice(maxIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [points[0], points[end]];
}

export function simplifyInkPoints(
  points: JournalInkPoint[],
  epsilon = 2.5
): JournalInkPoint[] {
  const clamped = points.map(clampInkPoint);
  if (clamped.length <= 2) return clamped;
  const simplified = rdpSimplify(clamped, Math.max(0.5, epsilon));
  if (simplified.length <= 180) return simplified;
  // Cap at 180 points preserving start/end
  const step = (simplified.length - 1) / 179;
  const capped: JournalInkPoint[] = [];
  for (let i = 0; i < 179; i += 1) {
    capped.push(simplified[Math.round(i * step)]);
  }
  capped.push(simplified[simplified.length - 1]);
  return capped;
}

export function strokePointsToSvgPath(points: JournalInkPoint[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = clampInkPoint(points[0]);
    return `M ${p.x} ${p.y} L ${(p.x + 0.5).toFixed(1)} ${(p.y + 0.5).toFixed(1)}`;
  }
  if (points.length === 2) {
    const a = clampInkPoint(points[0]);
    const b = clampInkPoint(points[1]);
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  const clean = points.map(clampInkPoint);
  let d = `M ${clean[0].x} ${clean[0].y}`;
  for (let i = 1; i < clean.length - 1; i += 1) {
    const midX = Math.round(((clean[i].x + clean[i + 1].x) / 2) * 10) / 10;
    const midY = Math.round(((clean[i].y + clean[i + 1].y) / 2) * 10) / 10;
    d += ` Q ${clean[i].x} ${clean[i].y} ${midX} ${midY}`;
  }
  const last = clean[clean.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export function sanitizeInkStrokes(strokes: JournalInkStroke[]): JournalInkStroke[] {
  return strokes
    .slice(-120)
    .map((stroke, idx) => {
      const points = simplifyInkPoints(Array.isArray(stroke.points) ? stroke.points : []);
      return {
        id: String(stroke.id || `stroke-${idx + 1}`).trim().slice(0, 64) || `stroke-${idx + 1}`,
        tool: stroke.tool === "highlighter" ? ("highlighter" as const) : ("pen" as const),
        color:
          typeof stroke.color === "string" && stroke.color.trim()
            ? stroke.color.trim().slice(0, 32)
            : "#1a1612",
        width: Number.isFinite(stroke.width)
          ? Math.max(1, Math.min(24, Math.round(stroke.width)))
          : stroke.tool === "highlighter"
            ? 14
            : 3,
        points,
        authorUid: String(stroke.authorUid || "").trim().slice(0, 128),
        authorName: String(stroke.authorName || "Membro").trim().slice(0, 80),
      };
    })
    .filter((s) => s.points.length >= 1);
}

export function getDefaultJournalCover(
  campaignName: string,
  system?: CampaignSystem
): JournalCoverConfig {
  const title = (campaignName || "Crônica").trim().slice(0, 120) || "Crônica";
  switch (system) {
    case "vtm_v5":
      return {
        material: "leather",
        color: "#180d12",
        trimColor: "#9e1b32",
        title,
        subtitle: "Crônica Noturna · Diário da Sangria",
        clasp: "wax",
      };
    case "vtm_v20":
      return {
        material: "leather",
        color: "#1f1713",
        trimColor: "#d4af37",
        title,
        subtitle: "Códice Clássico da Crônica",
        clasp: "brass",
      };
    case "ordem_paranormal":
      return {
        material: "manila",
        color: "#2c251c",
        trimColor: "#b08d57",
        title,
        subtitle: "Dossiê Confidencial · Ordo Realitas",
        clasp: "tape",
      };
    case "beyonders":
      return {
        material: "linen",
        color: "#161a24",
        trimColor: "#d4af37",
        title,
        subtitle: "Compêndio das Sequências",
        clasp: "brass",
      };
    case "assimilacao":
      return {
        material: "parchment",
        color: "#1a221c",
        trimColor: "#8ca86f",
        title,
        subtitle: "Caderno de Campo · Sobrevivência",
        clasp: "tape",
      };
    case "etmos":
      return {
        material: "zine",
        color: "#18181b",
        trimColor: "#f59e0b",
        title,
        subtitle: "Zine de Aventuras · Etmos",
        clasp: "tape",
      };
    default:
      return {
        material: "leather",
        color: "#2c241d",
        trimColor: "#d4a359",
        title,
        subtitle: "Diário de Campanha",
        clasp: "brass",
      };
  }
}

export type JournalPageSection = "cover" | "toc" | "sessions" | "events" | "npcs" | "world";

export interface JournalPageItem {
  pageKey: string;
  section: JournalPageSection;
  sectionLabel: string;
  title: string;
  subtitle?: string;
  body?: string;
  meta?: string[];
  badge?: string;
  imageUrl?: string | null;
  entityHref?: string;
  pageNumber: number;
}

export function buildJournalPages(input: {
  campaignId?: string;
  campaignName: string;
  sessions: SessionEntry[];
  events: TimelineEvent[];
  npcs: NpcComposite[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  isStoryteller: boolean;
}): JournalPageItem[] {
  const pages: JournalPageItem[] = [];
  const baseHref = input.campaignId ? `/c/${input.campaignId}` : "";

  pages.push({
    pageKey: "cover",
    section: "cover",
    sectionLabel: "Capa",
    title: input.campaignName || "Diário da Crônica",
    subtitle: "Registro Vivo da Campanha",
    pageNumber: 1,
  });

  pages.push({
    pageKey: "toc",
    section: "toc",
    sectionLabel: "Sumário",
    title: "Sumário & Índice",
    subtitle: "Navegue pelos capítulos registrados até aqui.",
    pageNumber: 2,
  });

  const visibleSessions = [...input.sessions]
    .filter((s) => input.isStoryteller || s.isPublished)
    .sort((a, b) => a.sessionNumber - b.sessionNumber);

  for (const session of visibleSessions) {
    const openQuests = (session.activeQuests ?? [])
      .filter((q) => !q.completed)
      .map((q) => `• ${q.text}`);
    const meta = [
      session.era ? `Era: ${session.era}` : null,
      session.inGameDate ? `Data In-Game: ${session.inGameDate}` : null,
      session.realDate ? `Sessão em ${session.realDate}` : null,
      ...openQuests,
    ].filter((m): m is string => Boolean(m));

    pages.push({
      pageKey: `session-${session.id}`,
      section: "sessions",
      sectionLabel: "Sessões",
      title: `Sessão #${session.sessionNumber} — ${session.title}`,
      subtitle: session.inGameDate || session.era || undefined,
      body: session.summary || "Sem resumo registrado ainda.",
      meta,
      badge: session.isPublished ? "Publicada" : "Rascunho do Mestre",
      pageNumber: pages.length + 1,
    });
  }

  const visibleEvents = [...input.events]
    .filter((e) => input.isStoryteller || e.isVisible)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  for (const ev of visibleEvents) {
    pages.push({
      pageKey: `event-${ev.id}`,
      section: "events",
      sectionLabel: "Marcos",
      title: ev.title,
      subtitle: [ev.era, ev.inGameDate].filter(Boolean).join(" · ") || undefined,
      body: ev.summary || "Sem detalhes registrados.",
      badge: ev.isVisible ? ev.eventType : `${ev.eventType} (Oculto)`,
      imageUrl: ev.coverUrl ?? null,
      pageNumber: pages.length + 1,
    });
  }

  const visibleNpcs = [...input.npcs]
    .filter((n) => input.isStoryteller || n.visibilityState !== "hidden")
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  for (const npc of visibleNpcs) {
    const canShowDetails = input.isStoryteller || npc.visibilityState === "revealed";
    const meta: string[] = [];
    if (canShowDetails && npc.details?.roleTitle) meta.push(`Papel: ${npc.details.roleTitle}`);
    if (canShowDetails && npc.details?.affiliation) meta.push(`Afiliação: ${npc.details.affiliation}`);
    if (canShowDetails && npc.details?.quote) meta.push(`“${npc.details.quote}”`);

    pages.push({
      pageKey: `npc-${npc.id}`,
      section: "npcs",
      sectionLabel: "Personagens",
      title: npc.name,
      subtitle: canShowDetails
        ? npc.details?.roleTitle || npc.relationship
        : "Identidade parcialmente conhecida",
      body: canShowDetails
        ? npc.details?.publicBio || "Sem biografia pública registrada."
        : "O Mestre revelou apenas a presença deste personagem.",
      meta,
      badge:
        npc.visibilityState === "hidden"
          ? "Oculto (Mestre)"
          : npc.visibilityState === "partial"
            ? "Parcial"
            : undefined,
      imageUrl: canShowDetails
        ? npc.details?.coverUrl || npc.avatarUrl || null
        : npc.avatarUrl || null,
      entityHref: baseHref ? `${baseHref}/wiki?tab=npcs&focus=${npc.id}` : undefined,
      pageNumber: pages.length + 1,
    });
  }

  const visibleFactions = [...input.factions]
    .filter((f) => input.isStoryteller || f.isVisible)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  for (const fac of visibleFactions) {
    pages.push({
      pageKey: `faction-${fac.id}`,
      section: "world",
      sectionLabel: "Mundo",
      title: fac.name,
      subtitle: fac.motto || (fac.leaderName ? `Liderança: ${fac.leaderName}` : "Facção"),
      body: fac.philosophy || "Sem filosofia registrada.",
      meta: fac.territories ? [`Territórios: ${fac.territories}`] : [],
      badge: fac.isVisible ? "Facção" : "Facção (Oculta)",
      imageUrl: fac.coverUrl || fac.crestUrl || null,
      entityHref: baseHref ? `${baseHref}/wiki?tab=factions&focus=${fac.id}` : undefined,
      pageNumber: pages.length + 1,
    });
  }

  const visibleLocations = [...input.locations]
    .filter((l) => input.isStoryteller || l.isVisible)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  for (const loc of visibleLocations) {
    pages.push({
      pageKey: `location-${loc.id}`,
      section: "world",
      sectionLabel: "Mundo",
      title: loc.name,
      subtitle: loc.district || "Localidade",
      body: loc.description || "Sem descrição registrada.",
      meta: loc.rules ? [`Regras / Notas: ${loc.rules}`] : [],
      badge: loc.isVisible ? "Local" : "Local (Oculto)",
      imageUrl: loc.imageUrl || null,
      entityHref: baseHref ? `${baseHref}/wiki?tab=locations&focus=${loc.id}` : undefined,
      pageNumber: pages.length + 1,
    });
  }

  return pages;
}
