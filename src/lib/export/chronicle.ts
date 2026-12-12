import { normalizeEtmos } from "@/lib/systems/etmos";
import type { SharedChronicle } from "./sharedChronicle";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMapConfig,
  CampaignMapLabel,
  CampaignMapPin,
  CampaignMapRoute,
  CampaignMapZone,
  CharacterData,
  DiscoveredDocument,
  FamilyTreeRecord,
  NpcPublic,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";

export interface CampaignExportPayload {
  exportedAt: string;
  storytellerArchive?: Record<string, unknown>;
  campaign: Omit<Campaign, "inviteCode"> & {inviteCode?: string};
  characters: CharacterData[];
  npcs: NpcPublic[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  sessions: SessionEntry[];
  timelineEvents: TimelineEvent[];
  documents: DiscoveredDocument[];
  mapPins: CampaignMapPin[];
  mapZones: CampaignMapZone[];
  mapConfigs?: Array<CampaignMapConfig & { id: string }>;
  mapTerritories?: CampaignMapZone[];
  mapRoutes?: CampaignMapRoute[];
  mapLabels?: CampaignMapLabel[];
  homebrewItems?: CompendiumItem[];
  familyTrees?: FamilyTreeRecord[];
}

export function buildChronicleMarkdown(payload: CampaignExportPayload | SharedChronicle): string {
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
      const etmos = (("system" in c && c.system) || payload.campaign.system) === "etmos";
      const orator = etmos && "systemData" in c ? normalizeEtmos(c.systemData) : null;
      const detail = orator ? `${orator.world} · Nível ${orator.level}` : etmos ? "Orador" : c.clan;
      lines.push(`- **${c.name}** (${detail} · Jogador: ${c.playerName || "—"})`);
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

  if ((payload.familyTrees ?? []).length > 0) {
    lines.push("## Árvores de Família & Linhagens");
    const modeLabel: Record<string, string> = {
      family: "Família",
      bloodline: "Linhagem",
      hierarchy: "Hierarquia",
    };
    for (const tree of payload.familyTrees ?? []) {
      lines.push(`### ${tree.name} (${modeLabel[tree.mode] ?? tree.mode})`);
      if (tree.description) lines.push(tree.description);
      const memberById = new Map(tree.members.map((m) => [m.id, m]));
      const unionById = new Map(tree.unions.map((u) => [u.id, u]));

      if (tree.unions.length > 0) {
        lines.push("**Uniões / Casamentos:**");
        for (const u of tree.unions) {
          const partners = u.partnerIds.map((pid) => memberById.get(pid)?.name ?? pid).join(" + ");
          lines.push(`- ${partners} (${u.status}${u.label ? ` · ${u.label}` : ""})`);
        }
      }

      const childrenByParent = new Map<string, Array<(typeof tree.members)[number]>>();
      const roots: Array<(typeof tree.members)[number]> = [];
      for (const m of tree.members) {
        const parentKey = m.parentMemberId
          ? `m:${m.parentMemberId}`
          : m.parentUnionId
            ? `u:${m.parentUnionId}`
            : null;
        if (!parentKey) {
          roots.push(m);
        } else {
          const list = childrenByParent.get(parentKey) ?? [];
          list.push(m);
          childrenByParent.set(parentKey, list);
        }
      }

      const visited = new Set<string>();
      const renderNode = (m: (typeof tree.members)[number], depth: number) => {
        if (visited.has(m.id)) return;
        visited.add(m.id);
        const indent = "  ".repeat(depth);
        const gen = m.generation ? ` · ${m.generation}ª Ger.` : "";
        const role = m.roleLabel ? ` (${m.roleLabel})` : "";
        const tag = m.relationTag ? ` [${m.relationTag}]` : "";
        lines.push(`${indent}- **${m.name}**${role}${gen}${tag} — ${m.status}`);

        for (const child of childrenByParent.get(`m:${m.id}`) ?? []) {
          renderNode(child, depth + 1);
        }
        for (const u of tree.unions) {
          if (u.partnerIds.includes(m.id)) {
            for (const child of childrenByParent.get(`u:${u.id}`) ?? []) {
              renderNode(child, depth + 1);
            }
          }
        }
      };

      for (const r of roots) renderNode(r, 0);
      for (const m of tree.members) {
        if (!visited.has(m.id)) {
          const union = m.parentUnionId ? unionById.get(m.parentUnionId) : undefined;
          const prefix = union ? `(união ${union.partnerIds.map((id) => memberById.get(id)?.name ?? id).join(" + ")}) ` : "";
          lines.push(`- ${prefix}**${m.name}** — ${m.status}`);
        }
      }
      lines.push("");
    }
  }

  const subMaps = (payload.mapConfigs ?? []).filter((c) => c.id.startsWith("sub_"));
  if (subMaps.length > 0) {
    lines.push("## Sub-mapas");
    for (const sm of subMaps) {
      lines.push(`- **${sm.id}** (${sm.mode}, ${sm.imageWidth}x${sm.imageHeight})`);
    }
    lines.push("");
  }

  if ((payload.mapRoutes ?? []).length > 0) {
    lines.push("## Rotas do Mapa");
    for (const r of payload.mapRoutes ?? []) {
      lines.push(`- **${r.name || "Rota"}** (${r.style}, ${r.points.length} pontos)`);
    }
    lines.push("");
  }

  if ((payload.mapLabels ?? []).length > 0) {
    lines.push("## Rótulos do Mapa");
    for (const l of payload.mapLabels ?? []) {
      lines.push(`- **${l.text}** (${l.lat.toFixed(4)}, ${l.lng.toFixed(4)})`);
    }
    lines.push("");
  }

  if ((payload.homebrewItems ?? []).length > 0) {
    lines.push("## Compêndio Homebrew");
    for (const item of payload.homebrewItems ?? []) {
      lines.push(`- **${item.nome}** (${item.categoria}) — ${item.descricao.slice(0, 140)}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
