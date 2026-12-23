"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useCampaign } from "../providers/CampaignProvider";
import { NavigationGlyph, SystemSeal } from "./NavigationGlyph";

// Only sheets already opened in this workspace supply a title. Never persist names.
export const WorkspaceTitle = createContext<(id: string, name: string) => void>(() => {});

interface WorkspaceTabsBarProps {
  creating: boolean;
  children: ReactNode;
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
  campaignId, userId, pathname, splitOpen, canSplit, onToggleSplit, creating, children,
}: WorkspaceTabsBarProps) {
  const { campaign, isStoryteller } = useCampaign();
  const router = useRouter();
  const storageKey = `chronicle-tabs:${campaignId}:${userId}`;
  const base = `/c/${campaignId}`;
  const [tabs, setTabs] = useState<string[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const rail = useRef<HTMLDivElement>(null);
  const reportName = useCallback((id: string, name: string) => {
    const href = base + "/characters/" + id;
    setNames(prev => prev[href] === name ? prev : { ...prev, [href]: name });
  }, [base]);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) {
        const allowed = saved.map(tab => tab?.href).filter((href): href is string =>
          typeof href === "string" && (href === base || href.startsWith(base + "/")) &&
          !href.includes("..") && !href.includes("\\") && (isStoryteller || !href.startsWith(base + "/session")));
        setTabs([...new Set(allowed)].slice(-6));
      }
    } catch { /* Storage is optional. */ }
  }, [base, storageKey, isStoryteller]);

  useEffect(() => {
    if (creating || !(pathname === base || pathname.startsWith(base + "/"))) return;
    setTabs(prev => prev.includes(pathname) ? prev : [...prev, pathname].slice(-6));
  }, [base, creating, pathname]);

  useEffect(() => {
    if (!tabs.length) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(tabs.map(href => ({ href }))));
    } catch { /* Keep navigating in memory. */ }
    setNames(prev => Object.keys(prev).every(href => tabs.includes(href))
      ? prev : Object.fromEntries(Object.entries(prev).filter(([href]) => tabs.includes(href))));
  }, [storageKey, tabs]);

  useEffect(() => {
    const list = rail.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]')?.parentElement;
    if (!list || !current) return;
    const reveal = () => {
      const box = list.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      list.scrollLeft += Math.min(0, tab.left - box.left) || Math.max(0, tab.right - box.right);
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    observer.observe(current);
    reveal();
    return () => observer.disconnect();
  }, [tabs, pathname, canSplit, names]);

  function close(href: string) {
    const next = tabs.filter(tab => tab !== href);
    if (href === pathname) router.replace(next[Math.min(tabs.indexOf(href), next.length - 1)]);
    setTabs(next);
  }

  return (
    <WorkspaceTitle.Provider value={reportName}>
      {!creating && (tabs.length > 1 || canSplit) && (
        <nav className="no-print vvd-tabs-bar workspace hidden md:flex" aria-label="Páginas abertas">
          <SystemSeal system={campaign.system ?? "vtm_v5"} />
          <div ref={rail} className="workspace-list">
            {tabs.map(href => {
              const label = names[href] || resolveTabLabel(campaignId, href);
              return (
                <div key={href} className="workspace-tab" data-current={pathname === href || undefined}>
                  <Link href={href} aria-current={pathname === href ? "page" : undefined} title={label}>
                    <NavigationGlyph destination={href} />
                    <span>{label}</span>
                  </Link>
                  {tabs.length > 1 && (
                    <button type="button" aria-label={`Fechar aba ${label}`} onClick={() => close(href)}>
                      <X size={13} aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {canSplit && (
            <button type="button" className="workspace-split hidden xl:inline-flex" aria-pressed={splitOpen} onClick={onToggleSplit}>
              <NavigationGlyph destination="split" />{splitOpen ? "Fechar divisão" : "Dividir tela"}
            </button>
          )}
        </nav>
      )}
      {children}
    </WorkspaceTitle.Provider>
  );
}
