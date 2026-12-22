"use client";

import { Columns2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface WorkspaceTab {
  href: string;
  label: string;
}

interface WorkspaceTabsBarProps {
  campaignId: string;
  userId: string;
  pathname: string;
  splitOpen: boolean;
  canSplit: boolean;
  onToggleSplit: () => void;
}

function resolveTabLabel(campaignId: string, pathname: string): string {
  const base = `/c/${campaignId}`;
  if (pathname === base) return "Painel";
  const rest = pathname.slice(base.length).split("/").filter(Boolean);
  const section = rest[0] ?? "";
  const map: Record<string, string> = {
    session: "Escudo",
    characters: rest[1] === "new" ? "Nova Ficha" : rest[1] ? "Ficha" : "Fichas",
    group: "Grupo",
    compendium: "Compêndio",
    npcs: "NPCs",
    factions: "Facções",
    locations: "Locais",
    map: "Mapa",
    relations: "Relações",
    diary: "Timeline & Sessões",
    calendar: "Calendário",
    book: "Livro / Grimório",
    documents: "Documentos",
    quill: "Estúdio Quill",
    board: "Quadro",
  };
  return map[section] || "Crônica";
}

export function WorkspaceTabsBar({
  campaignId,
  userId,
  pathname,
  splitOpen,
  canSplit,
  onToggleSplit,
}: WorkspaceTabsBarProps) {
  const storageKey = `chronicle-tabs:${campaignId}:${userId}`;
  const [tabs, setTabs] = useState<WorkspaceTab[]>([]);

  // Reset & reload tabs when campaign or user changes
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as WorkspaceTab[]) : [];
      setTabs(Array.isArray(parsed) ? parsed.slice(0, 6) : []);
    } catch {
      setTabs([]);
    }
  }, [storageKey]);

  // Register current route into tabs
  useEffect(() => {
    if (!pathname.startsWith(`/c/${campaignId}`)) return;
    const label = resolveTabLabel(campaignId, pathname);
    setTabs((prev) => {
      const exists = prev.some((t) => t.href === pathname);
      const next = exists
        ? prev.map((t) => (t.href === pathname ? { ...t, label } : t))
        : [...prev, { href: pathname, label }].slice(-6);
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [campaignId, pathname, storageKey]);

  const closeTab = (href: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.href !== href);
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  if (tabs.length <= 1 && !canSplit) return null;

  return (
    <div className="no-print vvd-tabs-bar hidden items-center justify-between gap-2 px-3 py-1.5 md:flex">
      <div className="chronicle-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <div
              key={tab.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-[var(--vvd-radius-sm)] border px-2 py-1 text-xs transition",
                active
                  ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] font-semibold text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:border-[var(--vvd-border-subtle)] hover:text-[var(--text-primary)]"
              )}
            >
              <Link href={tab.href} className="truncate">
                {tab.label}
              </Link>
              {tabs.length > 1 ? (
                <button
                  type="button"
                  onClick={() => closeTab(tab.href)}
                  aria-label={`Fechar aba ${tab.label}`}
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      {canSplit ? (
        <button
          type="button"
          aria-pressed={splitOpen}
          onClick={onToggleSplit}
          className={cn(
            "hidden shrink-0 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-2.5 py-1 text-xs font-semibold transition xl:inline-flex",
            splitOpen
              ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
              : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
          )}
        >
          <Columns2 className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
          Dividir tela
        </button>
      ) : null}
    </div>
  );
}
