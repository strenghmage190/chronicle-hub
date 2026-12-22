"use client";

import { ArrowUpRight, BookOpen, Calendar, FileText, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import { subscribeTimelineEvents } from "@/lib/firebase/timeline";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  DiscoveredDocument,
  NpcComposite,
  TimelineEvent,
} from "@/lib/v5/types";

interface SplitPaneHostProps {
  campaignId: string;
  userId: string;
  isStoryteller: boolean;
  onClose: () => void;
}

export function SplitPaneHost({
  campaignId,
  userId,
  isStoryteller,
  onClose,
}: SplitPaneHostProps) {
  const [tab, setTab] = useState<"wiki" | "timeline" | "docs">("wiki");
  const [search, setSearch] = useState("");
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [docs, setDocs] = useState<DiscoveredDocument[]>([]);

  useEffect(() => {
    if (tab !== "wiki") return;
    const u1 = subscribeCampaignNpcs(campaignId, isStoryteller, setNpcs);
    const u2 = subscribeCampaignFactions(campaignId, isStoryteller, setFactions);
    const u3 = subscribeCampaignLocations(campaignId, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [tab, campaignId, isStoryteller]);

  useEffect(() => {
    if (tab !== "timeline") return;
    return subscribeTimelineEvents(campaignId, isStoryteller, setEvents);
  }, [tab, campaignId, isStoryteller]);

  useEffect(() => {
    if (tab !== "docs") return;
    return subscribeCampaignDocuments(campaignId, isStoryteller, userId, setDocs);
  }, [tab, campaignId, isStoryteller, userId]);

  const q = search.trim().toLowerCase();

  const wikiItems = useMemo(() => {
    const list = [
      ...npcs.map((n) => ({
        key: `npc-${n.id}`,
        name: n.name,
        sub: !isStoryteller && n.visibilityState === "partial" ? "Em investigação" : n.details?.roleTitle || "NPC",
        href: `/c/${campaignId}/npcs?selected=${encodeURIComponent(n.id)}`,
      })),
      ...factions.map((f) => ({
        key: `fac-${f.id}`,
        name: f.name,
        sub: f.leaderName || "Facção",
        href: `/c/${campaignId}/factions?selected=${encodeURIComponent(f.id)}`,
      })),
      ...locations.map((l) => ({
        key: `loc-${l.id}`,
        name: l.name,
        sub: l.district || "Local",
        href: `/c/${campaignId}/locations?selected=${encodeURIComponent(l.id)}`,
      })),
    ];
    return q ? list.filter((i) => i.name.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)) : list;
  }, [npcs, factions, locations, isStoryteller, campaignId, q]);

  const filteredEvents = useMemo(
    () => (q ? events.filter((e) => e.title.toLowerCase().includes(q) || e.era.toLowerCase().includes(q)) : events),
    [events, q]
  );

  const filteredDocs = useMemo(
    () => (q ? docs.filter((d) => d.title.toLowerCase().includes(q)) : docs),
    [docs, q]
  );

  return (
    <aside
      aria-label="Painel lateral de referência"
      className="no-print vvd-split-pane hidden h-screen w-[360px] shrink-0 flex-col xl:sticky xl:top-0 xl:flex"
    >
      <header className="flex items-center justify-between gap-2 border-b border-[var(--vvd-border-subtle)] px-3.5 py-2.5">
        <span className="font-display text-sm font-bold text-[var(--text-primary)]">
          Referência Lado a Lado
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar painel dividido"
          className="flex h-8 w-8 items-center justify-center rounded-[var(--vvd-radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="space-y-2 border-b border-[var(--vvd-border-subtle)] p-3">
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: "wiki", label: "Wiki", Icon: BookOpen },
              { id: "timeline", label: "Timeline", Icon: Calendar },
              { id: "docs", label: "Docs", Icon: FileText },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "inline-flex min-h-[36px] items-center justify-center gap-1 rounded-[var(--vvd-radius-sm)] border text-xs font-semibold transition",
                tab === id
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                  : "border-transparent bg-[var(--vvd-bg)]/60 text-[var(--text-secondary)]"
              )}
            >
              <Icon className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar referência..."
            className="input-dark w-full rounded-[var(--vvd-radius-sm)] py-1.5 pr-3 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="chronicle-scroll min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {tab === "wiki"
          ? wikiItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/55 px-3 py-2 text-xs hover:border-[var(--vvd-accent)]"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text-primary)]">{item.name}</p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">{item.sub}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--vvd-accent)]" />
              </Link>
            ))
          : null}

        {tab === "timeline"
          ? filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/55 p-2.5 text-xs"
              >
                <p className="text-[10px] font-semibold uppercase text-[var(--vvd-accent)]">
                  {ev.era} {ev.inGameDate ? `· ${ev.inGameDate}` : ""}
                </p>
                <p className="mt-0.5 font-semibold text-[var(--text-primary)]">{ev.title}</p>
                {ev.summary ? (
                  <p className="mt-1 line-clamp-3 text-[11px] text-[var(--text-secondary)]">
                    {ev.summary}
                  </p>
                ) : null}
              </div>
            ))
          : null}

        {tab === "docs"
          ? filteredDocs.map((doc) => (
              <Link
                key={doc.id}
                href={`/c/${campaignId}/documents`}
                className="block rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/55 p-2.5 text-xs hover:border-[var(--vvd-accent)]"
              >
                <p className="truncate font-semibold text-[var(--text-primary)]">{doc.title}</p>
                {doc.description ? (
                  <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                    {doc.description}
                  </p>
                ) : null}
              </Link>
            ))
          : null}
      </div>
    </aside>
  );
}
