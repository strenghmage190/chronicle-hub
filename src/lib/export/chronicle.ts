import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  CampaignMapZone,
  CharacterData,
  DiscoveredDocument,
  NpcPublic,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";

export interface CampaignExportPayload {
  exportedAt: string;
  campaign: Campaign;
  characters: CharacterData[];
  npcs: NpcPublic[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  sessions: SessionEntry[];
  timelineEvents: TimelineEvent[];
  documents: DiscoveredDocument[];
  mapPins: CampaignMapPin[];
  mapZones: CampaignMapZone[];
}

export function buildChronicleMarkdown(payload: CampaignExportPayload): string {
  const lines: string[] = [];
  lines.push(`# ${payload.campaign.name}`);
  lines.push("");
  if (payload.campaign.description) {
    lines.push(payload.campaign.description);
    lines.push("");
  }
  lines.push(`- **Sistema:** ${payload.campaign.system ?? "vtm_v5"}`);
  lines.push(`- **Tema:** ${payload.campaign.theme ?? "obsidian"}`);
  lines.push(`- **Exportado em:** ${payload.exportedAt}`);
  lines.push("");

  if (payload.characters.length > 0) {
    lines.push("## Personagens");
    for (const c of payload.characters) {
      lines.push(`- **${c.name}** (${c.clan} · Jogador: ${c.playerName || "—"})`);
      if (c.concept) lines.push(`  - Conceito: ${c.concept}`);
    }
    lines.push("");
  }

  if (payload.factions.length > 0) {
    lines.push("## Organizações & Facções");
    for (const f of payload.factions) {
      lines.push(`### ${f.name}`);
      if (f.leaderName) lines.push(`- **Líder:** ${f.leaderName}`);
      if (f.territories) lines.push(`- **Territórios:** ${f.territories}`);
      if (f.philosophy) lines.push(`\n${f.philosophy}`);
      lines.push("");
    }
  }

  if (payload.npcs.length > 0) {
    lines.push("## NPCs");
    for (const n of payload.npcs) {
      lines.push(`- **${n.name}** — ${n.status} / ${n.relationship} (${n.visibilityState})`);
    }
    lines.push("");
  }

  if (payload.locations.length > 0) {
    lines.push("## Locais");
    for (const l of payload.locations) {
      lines.push(`### ${l.name}${l.district ? ` (${l.district})` : ""}`);
      if (l.description) lines.push(l.description);
      if (l.rules) lines.push(`\n> Regras: ${l.rules}`);
      lines.push("");
    }
  }

  if (payload.sessions.length > 0) {
    lines.push("## Sessões");
    const sorted = [...payload.sessions].sort((a, b) => a.sessionNumber - b.sessionNumber);
    for (const s of sorted) {
      lines.push(`### Sessão #${s.sessionNumber}: ${s.title}`);
      if (s.inGameDate || s.realDate) {
        lines.push(`*In-game: ${s.inGameDate || "—"} | Real: ${s.realDate || "—"}*`);
      }
      if (s.summary) lines.push(`\n${s.summary}`);
      if ((s.activeQuests ?? []).length > 0) {
        lines.push("\n**Pistas e Objetivos:**");
        for (const q of s.activeQuests) {
          lines.push(`- [${q.completed ? "x" : " "}] ${q.text}`);
        }
      }
      lines.push("");
    }
  }

  if (payload.timelineEvents.length > 0) {
    lines.push("## Eventos da Timeline");
    for (const ev of payload.timelineEvents) {
      lines.push(`- **${ev.inGameDate || ev.era} — ${ev.title}:** ${ev.summary}`);
    }
    lines.push("");
  }

  if (payload.mapPins.length > 0) {
    lines.push("## Marcadores do Mapa");
    for (const p of payload.mapPins) {
      lines.push(`- **${p.label}** (${p.category}) — ${p.subtitle || `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
