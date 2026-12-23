"use client";



import {
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  Dices,
  Feather,
  FileSearch,
  FileText,
  FolderArchive,
  Landmark,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  Network,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NightLinks, NightPin, useNightLinks } from "../v5/NightShortcuts";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import { TableSafety } from "@/components/v5/TableSafety";
import "@/components/v5/night.css";
import { DiceDrawer } from "@/components/dice/DiceDrawer";
import { SpotlightOverlay } from "@/components/live/SpotlightOverlay";
import { LiveWorldBar } from "@/components/live/LiveWorldBar";
import { CampaignAudioBar } from "@/components/audio/CampaignAudioBar";
import { WorkspaceTabsBar } from "@/components/layout/WorkspaceTabsBar";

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

type GroupKey = "mesa" | "mundo" | "investigacao";

interface NavLinkItem {
  type: "link";
  href: string;
  label: string;
  icon: typeof Shield;
  badge?: string;
}

interface NavActionItem {
  type: "action";
  id: string;
  label: string;
  icon: typeof Dices;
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [splitOpen, setSplitOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [preview, setPreview] = useState<AppearancePreview | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>(DEFAULT_OPEN_GROUPS);

  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);
  const base = `/c/${campaign.id}`;
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");
  const creating = pathname === base + "/characters/new";
  const isCharacterSheetRoute = !creating && /^\/c\/[^/]+\/characters\/[^/]+$/.test(pathname);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(isCharacterSheetRoute);

  useEffect(() => {
    setSidebarCollapsed(isCharacterSheetRoute);
  }, [isCharacterSheetRoute]);

  const effectiveTheme = preview?.theme ?? normalizeCampaignTheme(campaign.theme);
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

  // Global Ctrl+K / Cmd+K quick search & 'R' dice shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const nightDice = (campaign.system ?? "vtm_v5")==="vtm_v5" && e.key.toLowerCase()==="d";
      if (!nightDice && document.querySelector("[data-creation-scene]")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (nightDice && (e.repeat || e.isComposing || e.defaultPrevented || document.querySelector("dialog[open]"))) return;
      if ((e.key.toLowerCase() === "r" || nightDice) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        setDiceOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [campaign.system]);

  // Close mobile drawer and clear pending route indicator on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setPendingHref(null);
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
      onFocus: prepare,
      onMouseEnter: prepare,
      onTouchStart: prepare,
      onNavigate: () => {
        setPendingHref(href === pathname ? null : href);
        setMobileMenuOpen(false);
      },
      "aria-current": href === pathname ? "page" as const : undefined,
    };
  }

  const navGroups = useMemo<NavGroup[]>(() => {
    return [
      {
        key: "mesa",
        title: "Mesa",
        items: [
          ...(isStoryteller && (campaign.system ?? "vtm_v5")==="vtm_v5" ? [{type:"link" as const,href:base,label:"Painel da Crônica",icon:Shield}] : []),
          ...(isStoryteller
            ? [
                {
                  type: "link" as const,
                  href: `${base}/session`,
                  label: "Escudo do Mestre",
                  icon: Shield,
                },
              ]
            : [
                {
                  type: "link" as const,
                  href: base,
                  label: "Painel da Crônica",
                  icon: Shield,
                },
              ]),
          {
            type: "link",
            href: `${base}/characters`,
            label: "Fichas",
            icon: FileText,
          },
          {
            type: "link",
            href: `${base}/group`,
            label: sysMeta.groupSheetLabel,
            icon: Landmark,
          },
          {
            type: "link",
            href: `${base}/compendium`,
            label: "Compêndio & Homebrew",
            icon: BookOpen,
          },
          {
            type: "action",
            id: "dice-roller",
            label: "Rolador / Feed",
            icon: Dices,
            active: diceOpen,
            onClick: () => {
              setMobileMenuOpen(false);
              setDiceOpen(true);
            },
          },
        ],
      },
      {
        key: "mundo",
        title: "Mundo (Wiki)",
        items: [
          {
            type: "link",
            href: `${base}/npcs`,
            label: "NPCs",
            icon: Users,
          },
          {
            type: "link",
            href: `${base}/factions`,
            label: sysMeta.factionLabel,
            icon: Building2,
          },
          {
            type: "link",
            href: `${base}/locations`,
            label: "Locais",
            icon: MapPin,
          },
          {
            type: "link",
            href: `${base}/map`,
            label: "Mapa de Territórios",
            icon: MapIcon,
          },
          {
            type: "link",
            href: `${base}/relations`,
            label: campaign.system === "etmos" ? "Relações da campanha" : "Árvores & Linhagens",
            icon: Network,
          },
          {
            type: "link",
            href: `${base}/diary`,
            label: "Timeline & Sessões",
            icon: Clock,
          },
          {
            type: "link",
            href: `${base}/calendar`,
            label: "Calendário",
            icon: Calendar,
          },
          {
            type: "link",
            href: `${base}/book`,
            label: "Livro / Grimório",
            icon: BookOpen,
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
            icon: FolderArchive,
          },
          {
            type: "link",
            href: `${base}/quill`,
            label: "Estúdio Quill",
            icon: Feather,
          },
          {
            type: "link",
            href: `${base}/board`,
            label: hasEcdiseLinked ? "Quadro & Ecdise" : "Quadro / Moodboard",
            icon: FileSearch,
          },
        ],
      },
    ];
  }, [base, campaign.system, diceOpen, hasEcdiseLinked, isStoryteller, sysMeta.factionLabel]);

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

  const renderSidebarBody = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col">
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
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
          data-shell-search
          className="flex h-9 w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 text-xs text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Busca rápida...</span>
          </span>
          <kbd className="font-mono-num hidden rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] sm:inline-block">
            Ctrl+K
          </kbd>
        </button>
        <OrnamentDivider className="pt-1" />
      </div>

      {/* Collapsible Navigation Groups */}
      <nav
        className="flex-1 space-y-4 overflow-y-auto px-3 py-3.5"
        data-shell-links
        aria-label="Navegação da campanha"
      >
        {night && <NightPin shortcuts={shortcuts}/>}
        {navGroups.map((group) => {
          const expanded = openGroups[group.key];
          return (
            <div key={group.key} className="space-y-1">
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
                    const Icon = item.icon;
                    if (item.type === "action") {
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-shell-current={item.active || undefined}
                          onClick={item.onClick}
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-[var(--radius-control)] border px-2.5 py-2 text-[13px] font-medium transition",
                            item.active
                              ? "border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                              : "border-transparent text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              item.active
                                ? "text-[var(--accent-muted)]"
                                : "text-[var(--text-muted)]"
                            )}
                            strokeWidth={1.75}
                          />
                          <span className="truncate">{item.label}</span>
                          {night && item.id === "dice-roller" && <kbd className="ml-auto">D</kbd>}
                        </button>
                      );
                    }

                    const routeActive =
                      item.href === base
                        ? pathname === base
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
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
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active
                                ? "text-[var(--accent-muted)]"
                                : "text-[var(--text-muted)]",
                              isPending && "motion-safe:animate-pulse"
                            )}
                            strokeWidth={1.75}
                          />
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
      <div className="space-y-2 border-t border-[var(--border)] p-3">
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
          icon: Shield,
        },
        {
          key: "characters",
          type: "link" as const,
          href: `${base}/characters`,
          label: "Fichas",
          icon: FileText,
        },
        {
          key: "dice",
          type: "action" as const,
          label: "Dados",
          icon: Dices,
          active: diceOpen,
          onClick: () => setDiceOpen(true),
        },
        {
          key: "documents",
          type: "link" as const,
          href: `${base}/documents`,
          label: "Docs",
          icon: FolderArchive,
        },
      ]
    : [
        {
          key: "characters",
          type: "link" as const,
          href: `${base}/characters`,
          label: "Fichas",
          icon: FileText,
        },
        {
          key: "npcs",
          type: "link" as const,
          href: `${base}/npcs`,
          label: "NPCs",
          icon: Users,
        },
        {
          key: "dice",
          type: "action" as const,
          label: "Dados",
          icon: Dices,
          active: diceOpen,
          onClick: () => setDiceOpen(true),
        },
        {
          key: "documents",
          type: "link" as const,
          href: `${base}/documents`,
          label: "Docs",
          icon: FolderArchive,
        },
      ];

  return (
    <div
      data-theme={effectiveTheme}
      data-system={resolveHubSystemSkin(campaign.system)}
      data-campaign-shell=""
      data-night-shell={night || undefined}
      data-night-still={night && motionOff || undefined}
      data-assim-shell={campaign.system === "assimilacao" || undefined}
      data-etmos-shell={campaign.system === "etmos" || undefined}
      data-creating={creating || undefined}
      className="relative flex min-h-screen flex-col text-[var(--text-primary)] md:flex-row"
    >
      {pendingHref ? (
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed top-0 right-0 left-0 z-[var(--z-popover)] h-0.5 motion-safe:animate-pulse bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]"
        />
      ) : null}
      <CampaignBackdrop
        theme={effectiveTheme}
        wallpaperUrl={effectiveWallpaperUrl}
        wallpaperOpacity={effectiveWallpaperOpacity}
        wallpaperBlur={effectiveWallpaperBlur}
      />

      {/* Desktop Sidebar */}
      <aside data-shell-menu
        className={cn(
          "no-print hidden shrink-0 border-r border-[var(--border)] bg-[var(--bg-sidebar)] transition-[width] duration-200 md:sticky md:top-0 md:flex md:h-screen md:flex-col",
          // The fixed Assimilação scenery covers the viewport, including the icon rail.
          campaign.system === "assimilacao" && isCharacterSheetRoute && "md:z-[var(--z-sticky)]",
          sidebarCollapsed ? "w-16" : "w-[264px]"
        )}
      >
        {sidebarCollapsed ? (
          <div className={cn(
            "flex h-full flex-col items-center justify-between py-3",
            campaign.system === "assimilacao" && "chronicle-scroll overflow-y-auto [&>button]:shrink-0"
          )}>
            <div className="flex flex-col items-center gap-2">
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
                  const Icon = item.icon;
                  if (item.type === "action") {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-shell-current={item.active || undefined}
                        onClick={item.onClick}
                        title={item.label}
                        aria-label={item.label}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border transition",
                          item.active
                            ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                            : "border-transparent text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    );
                  }
                  const active =
                    item.href === base ? pathname === base : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-shell-current={active || undefined}
                      {...navigationProps(item.href)}
                      title={item.label}
                      aria-label={item.label}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border transition",
                        active
                          ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "border-transparent text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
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
          <div className="relative flex h-full flex-col">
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
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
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
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex bg-black/75 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside data-shell-menu className="h-full w-[290px] max-w-[85vw] border-r border-[var(--border)] bg-[var(--bg-sidebar)] shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <main
        data-field-page={campaign.system === "assimilacao" && !pathname.startsWith(base + "/characters") && pathname !== base + "/session" || undefined}
        className={cn(
          "min-w-0 flex-1",
          isMapPage
            ? "flex h-[calc(100dvh-124px)] flex-none flex-col overflow-hidden p-0 md:h-screen md:flex-1"
            : pathname === `${base}/compendium` || /^\/c\/[^/]+\/characters\/[^/]+$/.test(pathname)
              ? "pb-24 md:pb-10 lg:pb-0"
              : "pb-24 md:pb-10"
        )}
      >
        {!creating ? (
          <WorkspaceTabsBar
            campaignId={campaign.id}
            userId={member.uid}
            pathname={pathname}
            splitOpen={splitOpen}
            canSplit={!isMapPage}
            onToggleSplit={() => setSplitOpen((v) => !v)}
          />
        ) : null}
        <CampaignAudioBar campaignId={campaign.id} />
        {!creating && <LiveWorldBar
          key={JSON.stringify([campaign.id, member.uid, isStoryteller])}
          campaignId={campaign.id}
          showDawnCountdown={campaign.system === "vtm_v5" || campaign.system === "vtm_v20"}
          userId={member.uid}
          userName={member.displayName || user?.displayName || "Jogador"}
          isStoryteller={isStoryteller}
        />}
        {isMapPage ? <div className="relative min-h-0 flex-1">{children}</div> : <NightLinks.Provider value={shortcuts.links}>{children}</NightLinks.Provider>}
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
          const Icon = item.icon;
          if (item.type === "action") {
            return (
              <button
                key={item.key}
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
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{item.label}</span>
              </button>
            );
          }

          const routeActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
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
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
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

      {/* Quick Search Palette (Ctrl+K) — lazy mounted on open */}
      {searchOpen ? (
        <QuickSearchModal
          key={JSON.stringify([campaign.id, member.uid, isStoryteller])}
          open={searchOpen}
          onClose={handleCloseSearch}
          campaign={campaign}
          member={member}
          onOpenDice={handleOpenDice}
          onOpenAppearance={handleOpenAppearance}
        />
      ) : null}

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
