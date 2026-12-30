"use client";

import {
  CircleHelp, ChevronDown,
  ArrowUpRight, Tv, Eye, GraduationCap, NotebookTabs,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {defaultKeys,keyLabel,readKeys,shortcutCommand,type Keys} from "./searchPreferences";
import { NightLinks, NightPin, useNightLinks } from "../v5/NightShortcuts";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
const TableSafety = dynamic(() => import("@/components/v5/TableSafety").then(m => m.TableSafety));
import "@/components/v5/night.css";
import { DiceDrawer } from "@/components/dice/DiceDrawer";
const SpotlightOverlay = dynamic(() => import("@/components/live/SpotlightOverlay").then(m => m.SpotlightOverlay));
const LiveWorldBar = dynamic(() => import("@/components/live/LiveWorldBar").then(m => m.LiveWorldBar));
import { CampaignAudioBar } from "@/components/audio/CampaignAudioBar";
import { useCampaignTour } from "./useCampaignTour";
import { NavigationGlyph } from "./NavigationGlyph";
import { WorkspaceTabsBar, workspacePath } from "@/components/layout/WorkspaceTabsBar";

const PocketDialog = dynamic(() => import("@/components/character/PocketDialog"), {ssr:false});
const PlayerPerspective = dynamic(() => import("./PlayerPerspective"), {ssr:false});
const TvManager = dynamic(() => import("@/components/live/TvManager"), {ssr:false});
const SplitPaneHost = dynamic(
  () => import("@/components/layout/SplitPaneHost").then((m) => m.SplitPaneHost),
  { ssr: false }
);
import type { AppearancePreview } from "@/components/layout/CampaignAppearanceModal";
import { CampaignBackdrop } from "@/components/layout/CampaignBackdrop";
import { CampaignSwitcher } from "@/components/layout/CampaignSwitcher";
import { OrnamentDivider } from "@/components/rpg";

const UserProfileModal = dynamic(() => import("@/components/ui/UserProfileModal").then(m => m.UserProfileModal), { ssr: false });

const QuickSearchModal = dynamic(
  () => import("@/components/layout/QuickSearchModal").then((m) => m.QuickSearchModal),
  { ssr: false }
);
const CampaignAppearanceModal = dynamic(
  () =>
    import("@/components/layout/CampaignAppearanceModal").then(
      (m) => m.CampaignAppearanceModal
    ),
  { ssr: false }
);
import { useAuth } from "@/components/providers/AuthProvider";
import { logoutUser } from "@/lib/firebase/auth";
import { getSystemMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import { resolveHubSystemSkin } from "@/lib/systems/hubSkin";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

interface AppShellProps {
  campaign: Campaign;
  member: CampaignMember;
  children: ReactNode;
}

type GroupKey = "mesa" | "tools" | "mundo" | "investigacao";

interface NavLinkItem {
  type: "link";
  href: string;
  label: string;
  badge?: string;
}

const actionIcons = { tour: CircleHelp, tutorial: GraduationCap, preview: Eye, tv: Tv };

interface NavActionItem {
  type: "action";
  id: keyof typeof actionIcons | "dice-roller";
  label: string;
  onClick: () => void;
  active?: boolean;
}

type NavEntry = NavLinkItem | NavActionItem;

interface NavGroup {
  key: GroupKey;
  title: string;
  items: NavEntry[];
}

const DEFAULT_OPEN_GROUPS: Record<GroupKey, boolean> = {
  mesa: true,
  tools: true,
  mundo: true,
  investigacao: true,
};

const BeyondersChallengeListener = dynamic(() => import("@/components/storyteller/beyonders/BeyondersChallengeListener"), { ssr: false });

const GROUPS_STORAGE_KEY = "chronicle:sidebar-groups";

export function AppShell({ campaign, member, children }: AppShellProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { user } = useAuth();

  const [diceOpen, setDiceOpen] = useState(false);
  const [tool,setTool] = useState<"tv"|"preview"|"pocket"|null>(null);
  const [tvMounted,setTvMounted] = useState(false);
  const closeTool = useCallback(()=>setTool(null),[]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [splitOpen, setSplitOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [preview, setPreview] = useState<AppearancePreview | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>(DEFAULT_OPEN_GROUPS);

  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);
  const base = `/c/${campaign.id}`;
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");
  const creating = pathname === base + "/characters/new";
  const { running: tourRunning, setRunning: setTourRunning } = useCampaignTour(member.uid, campaign.id, isStoryteller, pathname, creating);
  const isCharacterSheetRoute = !creating && /^\/c\/[^/]+\/characters\/[^/]+$/.test(pathname);
  const hint = useRef<HTMLSpanElement>(null);
  function showHint(target: EventTarget) {
    const item = target instanceof Element && target.closest<HTMLElement>("[data-nav-hint]");
    if (!hint.current || !item) return;
    const box = item.getBoundingClientRect();
    hint.current.textContent = item.getAttribute("aria-label");
    hint.current.style.top = box.top + box.height / 2 + "px";
    hint.current.style.left = box.right + 12 + "px";
    hint.current.hidden = false;
  }
  function hideHint() {
    if (hint.current) hint.current.hidden = true;
  }
  const [sidebarCollapsed, setSidebarCollapsed] = useState(isCharacterSheetRoute);
  useEffect(hideHint, [pathname]);

  useEffect(() => {
    setSidebarCollapsed(isCharacterSheetRoute);
  }, [isCharacterSheetRoute]);

  const effectiveTheme = preview?.theme ?? normalizeCampaignTheme(campaign.theme, campaign.system);
  const effectiveWallpaperUrl =
    preview !== null ? preview.wallpaperUrl : (campaign.wallpaperUrl ?? null);
  const effectiveWallpaperOpacity =
    preview !== null ? preview.wallpaperOpacity : (campaign.wallpaperOpacity ?? 35);
  const effectiveWallpaperBlur =
    preview !== null ? preview.wallpaperBlur : (campaign.wallpaperBlur ?? 6);

  // Restore sidebar collapsible groups preference
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GROUPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<GroupKey, boolean>>;
        setOpenGroups((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const [keys, setKeys] = useState<Keys>(defaultKeys);
  useEffect(() => setKeys(readKeys(member.uid)), [member.uid]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.querySelector('.campaign-tour,[data-creation-scene],dialog[open],[aria-modal="true"]')) return;
      if(event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input,textarea,select,[role=textbox]"))) return;
      if (campaign.system === "ordem_paranormal" && isStoryteller && event.altKey && event.code === "KeyT"
        && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.repeat) {
        event.preventDefault();
        setMobileMenuOpen(false);
        setTvMounted(true);
        setTool("tv");
        return;
      }
      const command = shortcutCommand(event, keys, (campaign.system ?? "vtm_v5") === "vtm_v5");
      if (!command) return;
      event.preventDefault();
      if(command === "search") setSearchOpen(true);
      else setDiceOpen(prev => !prev);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [campaign.system, keys, isStoryteller]);

  useEffect(() => {
    const dialog = menuDialog.current;
    if (!mobileMenuOpen || !dialog) return;
    const opener = document.activeElement;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setMobileMenuOpen(false);
    desktop.addEventListener("change", close);
    dialog.showModal();
    return () => {
      desktop.removeEventListener("change", close);
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer and clear pending route indicator on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setPendingHref(null);
    setTool(null);
  }, [pathname]);

  useEffect(() => {
    setSplitOpen(false);
  }, [campaign.id]);

  const handlePreviewChange = useCallback((next: AppearancePreview | null) => {
    setPreview(next);
  }, []);

  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleOpenDice = useCallback(() => setDiceOpen(true), []);
  const handleOpenAppearance = useCallback(() => setAppearanceOpen(true), []);
  const handleCloseAppearance = useCallback(() => {
    setAppearanceOpen(false);
    setPreview(null);
  }, []);

  const hasEcdiseLinked = Boolean(campaign.ecdiseCaseUrl?.trim());
  const isMapPage = pathname === `${base}/map` || pathname.startsWith(`${base}/map/`);

  const activePath = workspacePath(base, pathname);

  function navigationProps(href: string) {
    function prepare() {
      if (href === pathname || !/\/(npcs|locations|factions|compendium|characters)$/.test(href)) return;
      router.prefetch(href);
      if (href === base + "/compendium") {
        // Only public, system-specific assets. The page handles errors and retries.
        void loadOfficialCompendiumItems(campaign.system ?? "vtm_v5").catch(() => {});
      }
    }
    return {
      "data-tour": href.slice(base.length + 1),
      onFocus: prepare,
      onMouseEnter: prepare,
      onTouchStart: prepare,
      onNavigate: () => {
        setPendingHref(href === pathname ? null : href);
        setMobileMenuOpen(false);
      },
      "aria-current": href === activePath ? "page" as const : undefined,
    };
  }

  const navGroups = useMemo<NavGroup[]>(() => {
    return [
      {
        key: "mesa",
        title: "Mesa",
        items: [
          ...(isStoryteller && (campaign.system ?? "vtm_v5")==="vtm_v5" ? [{type:"link" as const,href:base,label:"Painel da Crônica"}] : []),
          ...(isStoryteller
            ? [
                {
                  type: "link" as const,
                  href: `${base}/session`,
                  label: "Escudo do Mestre",
                },
              ]
            : [
                {
                  type: "link" as const,
                  href: base,
                  label: "Painel da Crônica",
                },
              ]),
          {
            type: "link",
            href: `${base}/characters`,
            label: "Fichas",
          },
          {
            type: "link",
            href: `${base}/group`,
            label: sysMeta.groupSheetLabel,
          },
          {
            type: "link",
            href: `${base}/compendium`,
            label: "Compêndio & Homebrew",
          },
          {
            type:"action",
            id: "dice-roller",
            label: "Rolador / Feed",
            active: diceOpen,
            onClick: () => {
              setMobileMenuOpen(false);
              setDiceOpen(true);
            },
          },
        ],
      },
      {
        key: "tools",
        title: "Ferramentas",
        items: [
          {
            type: "action",
            id: "tour",
            label: "Refazer tour",
            onClick: () => { setMobileMenuOpen(false); setTourRunning(true); },
          },
          {
            type: "action",
            id: "tutorial",
            label: "Tutorial interativo",
            onClick: () => setMobileMenuOpen(false),
          },
          ...(isStoryteller ? [
            {
              type: "action", id: "preview", label: "Visão do jogador",
              active: tool === "preview",
              onClick: () => { setMobileMenuOpen(false); setTool("preview"); },
            },
            {
              type: "action", id: "tv", label: "Tela para TV",
              active: tool === "tv",
              onClick: () => { setMobileMenuOpen(false); setTvMounted(true); setTool("tv"); },
            },
          ] satisfies NavActionItem[] : []),
        ],
      },
      {
        key: "mundo",
        title: "Mundo (Wiki)",
        items: [
          {
            type: "link",
            href: `${base}/npcs`,
            label: "Wiki",
          },
          {
            type: "link",
            href: `${base}/map`,
            label: "Mapa de Territórios",
          },
          {
            type: "link",
            href: `${base}/relations`,
            label: campaign.system === "etmos" ? "Relações da campanha" : "Árvores & Linhagens",
          },
          {
            type: "link",
            href: `${base}/diary`,
            label: "Diário",
          },
          {
            type: "link",
            href: `${base}/calendar`,
            label: "Calendário",
          },
          {
            type: "link",
            href: `${base}/quill`,
            label: "Quill",
          },
        ],
      },
      {
        key: "investigacao",
        title: "Investigação",
        items: [
          {
            type: "link",
            href: `${base}/documents`,
            label: "Documentos Descobertos",
          },
          {
            type: "link",
            href: `${base}/board`,
            label: hasEcdiseLinked ? "Quadro & Ecdise" : "Quadro / Moodboard",
          },
        ],
      },
    ];
  }, [base, campaign.system, diceOpen, hasEcdiseLinked, isStoryteller, sysMeta.groupSheetLabel, setTourRunning, tool]);

  const night = (campaign.system ?? "vtm_v5") === "vtm_v5";
  const [motionOff, setMotionOff] = useState(false);
  useEffect(() => {
    if (!night) return;
    const sync = (event: Event) => setMotionOff(!(event as CustomEvent<boolean>).detail);
    try { setMotionOff(localStorage.getItem("v5-beast-effects") === "off"); } catch {}
    window.addEventListener("v5-street", sync);
    return () => window.removeEventListener("v5-street", sync);
  }, [night]);
  const shortcuts = useNightLinks(
    night ? JSON.stringify([campaign.id, member.uid, isStoryteller]) : "",
    pathname,
    navGroups.flatMap(group => group.items.filter((item): item is NavLinkItem => item.type === "link" && item.href !== base)),
  );

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/login");
  };

  const displayName = user?.displayName || member.displayName || "Membro da Mesa";
  const userEmail = user?.email || "";
  const userInitial = displayName.trim().slice(0, 1).toUpperCase() || "U";

  function renderAction(item: NavActionItem, compact = false) {
    const Icon = item.id === "dice-roller" ? null : actionIcons[item.id];
    const props = {
      onClick: item.onClick,
      "data-tour": item.id === "dice-roller" ? "dice" : item.id,
      "data-nav-hint": compact ? "" : undefined,
      "data-shell-current": item.active || undefined,
      className: cn("shell-action", compact && "shell-action-compact"),
    };
    const content = (
      <>
        {Icon ? <Icon className="nav-glyph" size={18} aria-hidden /> : <NavigationGlyph destination="dice" />}
        {!compact && <span>{item.label}</span>}
      </>
    );

    if (item.id === "tutorial") {
      return (
        <a key={item.id} {...props} href="/tutorial" target="_blank" rel="noopener noreferrer"
          aria-label="Tutorial interativo (abre em nova aba)">
          {content}
          {!compact && <ArrowUpRight className="ml-auto shrink-0" size={15} aria-hidden />}
        </a>
      );
    }
    return (
      <button key={item.id} {...props} type="button" aria-label={compact ? item.label : undefined}
        aria-haspopup={item.id === "dice-roller" ? undefined : "dialog"}>
        {content}
        {!compact && item.id === "dice-roller" && keys.dice !== "off" && (
          <kbd className="ml-auto">{night && keys.dice === "r" ? "D" : keys.dice.toUpperCase()}</kbd>
        )}
      </button>
    );
  }

  const renderSidebarBody = (isMobileDrawer = false) => (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Top: Campaign Switcher */}
      <div data-shell-masthead className="space-y-2.5 border-b border-[var(--border)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CampaignSwitcher
              campaign={campaign}
              member={member}
              onNavigate={isMobileDrawer ? () => setMobileMenuOpen(false) : undefined}
            />
          </div>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fechar menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : null}
        </div>

        {/* Quick Search Trigger (Ctrl+K) */}
        <button
          type="button"
          onClick={() => {
            if (isMobileDrawer) setMobileMenuOpen(false);
            setSearchOpen(true);
          }}
          data-tour="search"
          data-shell-search
          className="flex h-9 w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 text-xs text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Busca rápida...</span>
          </span>
          <kbd className="font-mono-num hidden rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] sm:inline-block">
            {keyLabel(keys.search)}
          </kbd>
        </button>
        <OrnamentDivider className="pt-1" />
      </div>

      {/* Collapsible Navigation Groups */}
      <nav
        className="chronicle-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-3.5"
        data-shell-links
        aria-label="Navegação da campanha"
      >
        {night && <NightPin shortcuts={shortcuts}/>}
        {navGroups.map((group) => {
          const expanded = tourRunning || openGroups[group.key];
          return (
            <div key={group.key} data-nav-group={group.key} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                aria-expanded={expanded}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-[11px] font-semibold tracking-wide text-[var(--text-muted)] transition hover:text-[var(--text-secondary)]"
              >
                <span>{group.title}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    !expanded && "-rotate-90"
                  )}
                  strokeWidth={1.75}
                />
              </button>

              {expanded ? (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    if (item.type === "action") return renderAction(item);

                    const routeActive =
                      item.href === base
                        ? pathname === base
                        : activePath === item.href || activePath.startsWith(`${item.href}/`);
                    const isPending = pendingHref === item.href;
                    const active = pendingHref ? isPending : routeActive;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-shell-current={active || undefined}
                        {...navigationProps(item.href)}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[var(--radius-control)] border px-2.5 py-2 text-[13px] font-medium transition",
                          active
                            ? "border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                            : "border-transparent text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <NavigationGlyph destination={item.href} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge ? (
                          <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-base)]/80 px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      {/* Footer: Campaign Appearance (GM) + User Profile */}
      <div className="shrink-0 space-y-2 border-t border-[var(--border)] bg-[var(--bg-sidebar)] p-3">
        {isStoryteller ? (
          <button
            type="button"
            onClick={() => {
              if (isMobileDrawer) setMobileMenuOpen(false);
              setAppearanceOpen(true);
            }}
            data-shell-appearance
            className="flex h-9 w-full items-center gap-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]/80 px-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <Palette className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" strokeWidth={1.75} />
            <span className="truncate">Aparência da Campanha</span>
          </button>
        ) : null}

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 px-2.5 py-2">
          <button
            type="button"
            aria-label="Editar perfil"
            title="Editar perfil"
            onClick={() => {
              if (isMobileDrawer) setMobileMenuOpen(false);
              setProfileOpen(true);
            }}
            className="flex min-w-0 items-center gap-2.5 rounded-lg text-left"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-muted)]">
              {user?.photoURL ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={user.photoURL} alt="" className="h-full w-full rounded-lg object-cover" />
              ) : userInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                {displayName}
              </p>
              <p className="truncate text-[10px] text-[var(--text-muted)]">
                {userEmail || (isStoryteller ? "Mestre" : "Jogador")}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sair da conta"
            aria-label="Sair da conta"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );

  const mobileBottomItems = isStoryteller
    ? [
        {
          key: "session",
          type: "link" as const,
          href: `${base}/session`,
          label: "Escudo",
        },
        {
          key: "characters",
          type: "link" as const,
          href: `${base}/characters`,
          label: "Fichas",
        },
        {
          key: "dice",
          type: "action" as const,
          label: "Dados",
          active: diceOpen,
          onClick: () => setDiceOpen(true),
        },
        {
          key: "documents",
          type: "link" as const,
          href: `${base}/documents`,
          label: "Docs",
        },
      ]
    : [
        {
          key: "characters",
          type: "link" as const,
          href: `${base}/characters`,
          label: "Fichas",
        },
        {
          key: "npcs",
          type: "link" as const,
          href: `${base}/npcs`,
          label: "Wiki",
        },
        {
          key: "dice",
          type: "action" as const,
          label: "Dados",
          active: diceOpen,
          onClick: () => setDiceOpen(true),
        },
        {
          key: "documents",
          type: "link" as const,
          href: `${base}/documents`,
          label: "Docs",
        },
      ];

  return (
    <div
      data-theme={effectiveTheme}
      data-system={resolveHubSystemSkin(campaign.system)}
      data-campaign-shell=""
      data-ordem-edition={campaign.system === "ordem_paranormal" ? campaign.ordemEdition ?? "arquivo" : undefined}
      data-edition={campaign.system ?? "vtm_v5"}
      data-night-shell={night || undefined}
      data-night-still={night && motionOff || undefined}
      data-assim-shell={campaign.system === "assimilacao" || undefined}
      data-etmos-shell={campaign.system === "etmos" || undefined}
      data-creating={creating || undefined}
      className="relative flex min-h-dvh flex-col text-[var(--text-primary)] md:flex-row"
    >
      {pendingHref ? (
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed top-0 right-0 left-0 z-[var(--z-popover)] h-0.5 nav-progress bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]"
        />
      ) : null}
      <CampaignBackdrop
        theme={effectiveTheme}
        wallpaperUrl={effectiveWallpaperUrl}
        wallpaperOpacity={effectiveWallpaperOpacity}
        wallpaperBlur={effectiveWallpaperBlur}
      />

      {/* Outside the sticky sidebar so the sheet cannot cover the hint. */}
      {sidebarCollapsed && <span aria-hidden ref={hint} hidden className="nav-hint no-print" />}
      {/* Desktop Sidebar */}
      <aside data-shell-menu
        className={cn(
          "no-print hidden shrink-0 border-r border-[var(--border)] bg-[var(--bg-sidebar)] transition-[width] duration-200 md:sticky md:top-0 md:flex md:h-dvh md:flex-col",
          // The fixed Assimilação scenery covers the viewport, including the icon rail.
          campaign.system === "assimilacao" && isCharacterSheetRoute && "md:z-[var(--z-sticky)]",
          sidebarCollapsed ? "w-16" : "w-[264px]"
        )}
      >
        {sidebarCollapsed ? (
          <div className="flex h-full flex-col items-center justify-between py-3 [&>button]:shrink-0">
            <div onPointerOver={event => showHint(event.target)} onPointerOut={hideHint}
              onFocus={event => showHint(event.target)} onBlur={hideHint} onScroll={hideHint}
              onKeyDown={event => { if (event.key === "Escape") hideHint(); }}
              className="chronicle-scroll flex min-h-0 w-full flex-col items-center gap-2 overflow-y-auto overscroll-contain [scrollbar-width:thin] [&>*]:shrink-0">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Expandir menu lateral"
                aria-label="Expandir menu lateral"
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
              <div className="my-1 h-px w-8 bg-[var(--border)]" />
              {navGroups
                .flatMap((g) => g.items)
                .map((item) => {
                  if (item.type === "action") return renderAction(item, true);
                  const active =
                    item.href === base ? pathname === base : activePath.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-shell-current={active || undefined}
                      {...navigationProps(item.href)}
                      data-nav-hint=""
                      aria-label={item.label}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border transition",
                        active
                          ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "border-transparent text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <NavigationGlyph destination={item.href} />
                    </Link>
                  );
                })}
            </div>
            <button
              type="button"
              onClick={handleOpenAppearance}
              title="Aparência da Crônica"
              aria-label="Aparência da Crônica"
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
            >
              <Palette className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ) : (
          <div className="relative flex h-full min-h-0 flex-col overflow-hidden">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              title="Recolher menu lateral"
              aria-label="Recolher menu lateral"
              className="absolute right-2 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
            {renderSidebarBody(false)}
          </div>
        )}
      </aside>

      {/* Mobile Top Header */}
      <header className="no-print sticky top-0 z-[var(--z-nav)] flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-sidebar)] px-3 py-2.5 md:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu da campanha"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <div className="min-w-0">
            <p className="font-display truncate text-sm font-semibold text-[var(--text-primary)]">
              {campaign.name}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {sysMeta.shortName} · {isStoryteller ? "Mestre" : "Jogador"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isCharacterSheetRoute && <button className="btn-ghost-glass grid size-11 place-items-center" type="button" onClick={()=>setTool("pocket")} aria-label="Ficha de bolso" title="Modo compacto"><NotebookTabs size={18}/></button>}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            data-tour="search"
            aria-label="Busca rápida"
            className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>
          {isStoryteller ? (
            <button
              type="button"
              onClick={() => setAppearanceOpen(true)}
              aria-label="Aparência da campanha"
              className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--accent-muted)]"
            >
              <Palette className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : null}
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen ? (
        <dialog
          ref={menuDialog}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 text-inherit backdrop:bg-black/75"
          onCancel={() => setMobileMenuOpen(false)}
          aria-label="Menu de navegação"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside data-shell-menu className="h-full w-[290px] max-w-[85vw] border-r border-[var(--border)] bg-[var(--bg-sidebar)] shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </dialog>
      ) : null}

      {/* Main Content */}
      <main
        data-field-page={campaign.system === "assimilacao" && !pathname.startsWith(base + "/characters") && pathname !== base + "/session" || undefined}
        className={cn(
          "min-w-0 flex-1",
          isMapPage
            ? "flex h-[calc(100dvh-124px)] flex-none flex-col overflow-hidden p-0 md:h-dvh md:flex-1"
            : pathname === `${base}/compendium` || /^\/c\/[^/]+\/characters\/[^/]+$/.test(pathname)
              ? "pb-24 md:pb-10 lg:pb-0"
              : "pb-24 md:pb-10"
        )}
      >
        <WorkspaceTabsBar
          key={JSON.stringify([campaign.id, member.uid, isStoryteller])}
          creating={creating}
          campaignId={campaign.id}
          userId={member.uid}
          pathname={activePath}
          splitOpen={splitOpen}
          canSplit={!isMapPage}
          onToggleSplit={() => setSplitOpen((v) => !v)}
        >
          <CampaignAudioBar campaignId={campaign.id} />
          {!creating && <LiveWorldBar
            ordem={campaign.system === "ordem_paranormal"}
            key={JSON.stringify([campaign.id, member.uid, isStoryteller])}
            campaignId={campaign.id}
            showDawnCountdown={campaign.system === "vtm_v5" || campaign.system === "vtm_v20"}
            userId={member.uid}
            userName={member.displayName || user?.displayName || "Jogador"}
            isStoryteller={isStoryteller}
          />}
          {isMapPage ? <div className="relative min-h-0 flex-1">{children}</div> : <NightLinks.Provider value={shortcuts.links}>{children}</NightLinks.Provider>}
        </WorkspaceTabsBar>
      </main>
      {splitOpen && !isMapPage && !creating ? (
        <SplitPaneHost
          campaignId={campaign.id}
          userId={member.uid}
          isStoryteller={isStoryteller}
          onClose={() => setSplitOpen(false)}
        />
      ) : null}

      <div id="campaign-modal-root" className="contents" />

      {/* Global Multi-System Realtime Dice Roller & Feed */}
      {(campaign.system ?? "vtm_v5")==="vtm_v5" && <TableSafety key={campaign.id+member.uid}/>}
      <DiceDrawer key={JSON.stringify(["dice",campaign.id,member.uid,isStoryteller])}
        campaign={campaign}
        member={member}
        open={diceOpen}
        hideFloatingTrigger={creating || pathname === `${base}/session`}
        onOpenChange={setDiceOpen}
      />

      {/* Mobile Bottom Navigation (5 items, >=44px touch targets) */}
      <nav
        data-shell-bottom
        aria-label="Menu rápido mobile"
        className="no-print fixed inset-x-0 bottom-0 z-[var(--z-nav)] grid grid-cols-5 border-t border-[var(--border)] bg-[var(--bg-sidebar)] px-1 py-1 md:hidden"
      >
        {mobileBottomItems.map((item) => {
          if (item.type === "action") {
            return (
              <button
                key={item.key}
                data-tour="dice"
                type="button"
                data-shell-current={item.active || undefined}
                onClick={item.onClick}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-1 py-1 text-[10px] font-medium transition",
                  item.active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <NavigationGlyph destination="dice" />
                <span>{item.label}</span>
              </button>
            );
          }

          const routeActive = activePath === item.href || activePath.startsWith(`${item.href}/`);
          const active = pendingHref ? pendingHref === item.href : routeActive;
          return (
            <Link
              key={item.key}
              href={item.href}
              data-shell-current={active || undefined}
              {...navigationProps(item.href)}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-1 py-1 text-[10px] font-medium transition",
                active
                  ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <NavigationGlyph destination={item.href} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          data-tour="menu"
          onClick={() => setMobileMenuOpen(true)}
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-control)] px-1 py-1 text-[10px] font-medium transition",
            mobileMenuOpen
              ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          )}
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} />
          <span>Menu</span>
        </button>
      </nav>

      {isStoryteller && tool==="preview" && <PlayerPerspective key={JSON.stringify([campaign.id,member.uid])} onClose={closeTool}/>}
      {isStoryteller && tvMounted && <TvManager key={JSON.stringify([campaign.id,member.uid])} campaignId={campaign.id} open={tool==="tv"} onClose={closeTool}/>}
      {isCharacterSheetRoute && tool==="pocket" && <PocketDialog key={JSON.stringify([pathname, member.uid])} id={pathname.split("/").at(-1)!} close={closeTool} dice={handleOpenDice}/>}
      {/* A stable host lets React remove the lazy dialog and its backdrop together. */}
      <div className="contents">
        {searchOpen ? (
          <QuickSearchModal
            key={JSON.stringify([campaign.id, member.uid, isStoryteller])}
            keys={keys} onKeys={setKeys}
            open={searchOpen}
            onClose={handleCloseSearch}
            campaign={campaign}
            member={member}
            onOpenDice={handleOpenDice}
            onOpenAppearance={handleOpenAppearance}
          />
        ) : null}
      </div>

      {/* Storyteller Appearance & Settings Modal — lazy mounted on open */}
      {profileOpen && user && <UserProfileModal user={user} onClose={() => setProfileOpen(false)} />}
      {isStoryteller && appearanceOpen ? (
        <CampaignAppearanceModal
          open={appearanceOpen}
          onClose={handleCloseAppearance}
          campaign={campaign}
          onPreviewChange={handlePreviewChange}
        />
      ) : null}

      {/* Realtime Handout Spotlight */}
      {campaign.system === "beyonders" && !isStoryteller && <BeyondersChallengeListener key={campaign.id + member.uid} campaignId={campaign.id} uid={member.uid} />}
      {user && user.uid === member.uid && (
        <SpotlightOverlay
          key={JSON.stringify([campaign.id, user.uid, isStoryteller])}
          campaignId={campaign.id}
          isStoryteller={isStoryteller}
        />
      )}
    </div>
  );
}
