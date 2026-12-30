"use client";

import { Plus, X } from "lucide-react";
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

export function workspacePath(base: string, href: string) {
  if (href === base + "/book") return base + "/quill";
  if (href === base + "/factions" || href === base + "/locations") return base + "/npcs";
  return href;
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
    npcs: "Wiki",
    map: "Mapa",
    relations: "Relações",
    diary: "Diário",
    calendar: "Calendário",
    documents: "Documentos",
    quill: "Quill",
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
  const [launcherOpen, setLauncherOpen] = useState(false);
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
        const routes = allowed.map(href => workspacePath(base, href));
        setTabs([...new Set(routes)].slice(-6));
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

  useEffect(() => {
    if (creating) return;
    const quickRoutes = [base, `${base}/quill`, `${base}/diary`, `${base}/map`];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('dialog[open],[aria-modal="true"]')) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < quickRoutes.length) {
        e.preventDefault();
        router.push(quickRoutes[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [base, creating, router]);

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
          <div
            className="relative shrink-0"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setLauncherOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && launcherOpen) {
                e.stopPropagation();
                setLauncherOpen(false);
              }
            }}
          >
            <button
              type="button"
              aria-expanded={launcherOpen}
              aria-haspopup="menu"
              aria-label="Nova aba"
              title="Nova aba (Ctrl+1..4 para atalhos)"
              onClick={() => setLauncherOpen((v) => !v)}
              className="workspace-split"
            >
              <Plus size={14} aria-hidden />
            </button>
            {launcherOpen ? (
              <div
                role="menu"
                aria-label="Abrir módulo em nova aba"
                className="vvd-popover-card absolute top-full right-0 z-[var(--z-popover)] mt-1.5 grid w-52 gap-0.5 p-1.5"
              >
                {[
                  { href: base, label: "Painel", shortcut: "Ctrl+1" },
                  { href: `${base}/quill`, label: "Quill", shortcut: "Ctrl+2" },
                  { href: `${base}/diary`, label: "Diário", shortcut: "Ctrl+3" },
                  { href: `${base}/map`, label: "Mapa", shortcut: "Ctrl+4" },
                  { href: `${base}/board`, label: "Quadro" },
                  { href: `${base}/documents`, label: "Documentos" },
                  { href: `${base}/npcs`, label: "Wiki" },
                  { href: `${base}/relations`, label: "Relações" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setLauncherOpen(false)}
                    className="flex min-h-9 items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <NavigationGlyph destination={item.href} />
                      {item.label}
                    </span>
                    {item.shortcut ? (
                      <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                        {item.shortcut}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            ) : null}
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
