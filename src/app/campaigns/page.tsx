"use client";

import {
  BookOpenCheck,
  Play,
  Crown,
  Dices,
  KeyRound,
  Library,
  LogOut,
  Plus,
  ScrollText,
  Search,
  Shield,
  House,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Cover, Poster, WorldPicker, worldStyle, worlds } from "@/components/worlds/Worlds";
import lobby from "./lobby.module.css";
import styles from "@/components/worlds/worlds.module.css";
import { ChronicleCrestSvg, CopyCode } from "@/components/rpg";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";

import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError, logoutUser } from "@/lib/firebase/auth";
import { createCampaign, joinCampaignByCode, subscribeCampaignMembership, subscribeUserCampaigns } from "@/lib/firebase/campaigns";
import { CAMPAIGN_SYSTEMS, campaignThemeChoices, getSystemMeta } from "@/lib/systems/catalog";
import { getCampaignCharacterCount } from "@/lib/firebase/characterCounts";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import { OrdemEditionPicker } from "./OrdemEditionPicker";
import { ordemEditions, ordemEdition, type Edition } from "@/lib/systems/ordemEdition";
import { LoadFailure } from "@/components/layout/SectionLoading";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

const UserProfileModal = dynamic(
  () => import("@/components/ui/UserProfileModal").then((m) => m.UserProfileModal),
  { ssr: false },
);

const ImageUpload = dynamic(
  () => import("@/components/ui/ImageUpload").then((m) => m.ImageUpload),
  {
    ssr: false,
    loading: () => <p role="status" className="min-h-11 text-xs text-[var(--text-secondary)]">Carregando opções de capa…</p>,
  },
);

const LAST_CAMPAIGN_KEY = "chronicle-hub:last-campaign";

function tsMs(value: unknown): number {
  const v = value as { toMillis?: () => number; seconds?: number } | null | undefined;
  if (v && typeof v.toMillis === "function") return v.toMillis();
  if (v && typeof v.seconds === "number") return v.seconds * 1000;
  return 0;
}

function CharCount({ campaignId, uid, master }: { campaignId: string; uid: string; master: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    const load = () => {
      if (!active) return;
      void getCampaignCharacterCount(campaignId, uid, master).then((value) => {
        if (active) setCount(value);
      });
    };
    let observer: IntersectionObserver | undefined;
    if (marker.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          load();
        },
        { rootMargin: "160px" },
      );
      observer.observe(marker.current);
    } else {
      load();
    }
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [campaignId, uid, master]);
  return (
    <span ref={marker} className="inline-flex items-center gap-1.5">
      <ScrollText className="h-3.5 w-3.5" strokeWidth={1.75} />
      {count ?? "–"} {count === 1 ? "ficha" : "fichas"}
    </span>
  );
}

function Flourish() {
  return (
    <svg aria-hidden="true" viewBox="0 0 140 16" preserveAspectRatio="none" className={lobby.flourish}>
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? "translate(140 0) scale(-1 1)" : undefined}>
          <path pathLength="1" d="M64 9H27Q16 9 8 3M38 9Q25 9 20 14" />
          <path className={lobby.leaf} d="M26 9Q20 2 12 4Q17 10 26 9M43 9Q36 15 29 13Q35 8 43 9" />
          <circle cx="6" cy="2" r="1.6" />
        </g>
      ))}
      <path className={lobby.star} d="M70 1Q71 8 78 9Q71 10 70 16Q69 10 62 9Q69 8 70 1" />
    </svg>
  );
}

function SystemBadge({ campaign }: { campaign: Campaign }) {
  const sys = getSystemMeta(campaign.system);
  const { Icon } = worlds[sys.id];
  return (
    <span className={lobby.badge}>
      <Icon size={15} aria-hidden />
      {sys.id === "ordem_paranormal" ? ordemEditions[ordemEdition(campaign.ordemEdition)] : sys.shortName}
    </span>
  );
}

function LobbyBackdrop({ scene, campaigns }: { scene: Campaign; campaigns: Campaign[] }) {
  const [active, setActive] = useState(scene.id);
  const [outgoing, setOutgoing] = useState<string | null>(null);
  if (scene.id !== active) {
    setOutgoing(active);
    setActive(scene.id);
  }

  // Resolve both layers from the current membership list, including during a fade.
  const previous = campaigns.find((c) => c.id === outgoing);
  return (
    <div aria-hidden className={lobby.backdrop}>
      {[previous, scene].map((c) => {
        if (!c) return null;
        const id = getSystemMeta(c.system).id;
        return (
          <div
            key={c.id}
            style={worldStyle(id)}
            className={lobby.layer}
            data-outgoing={c.id !== scene.id}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && c.id === outgoing) setOutgoing(null);
            }}
          >
            <div className={lobby.panorama}>
              <Cover id={id} url={c.wallpaperUrl} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CampaignsLobbyPage() {
  const { user } = useAuth();
  return (
    <Suspense>
      <CampaignsLobbyContent key={user?.uid} />
    </Suspense>
  );
}

function CampaignsLobbyContent() {
  const inviteParam = useSearchParams()?.get("invite")?.trim() || "";
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [previewId, setPreviewId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [memberships, setMemberships] = useState<Record<string, CampaignMember | null>>({});
  const [fetching, setFetching] = useState(true);

  const [picking, setPicking] = useState(true);
  const [systemFilter, setSystemFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [campaignDesc, setCampaignDesc] = useState("");
  const [edition, setEdition] = useState<Edition>("arquivo");
  const [campaignSystem, setCampaignSystem] = useState<CampaignSystem>("vtm_v5");
  const [campaignTheme, setCampaignTheme] = useState<CampaignTheme>("crimson-gothic");
  const [themeTouched, setThemeTouched] = useState(false);
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
  const [wallpaperOpacity, setWallpaperOpacity] = useState(35);
  const [ecdiseCaseUrl, setEcdiseCaseUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  const inviteAttempt = useRef<{ key: string; result: ReturnType<typeof joinCampaignByCode> } | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "gm" | "player" | "archived">("all");
  const [query, setQuery] = useState("");
  const [lastCampaignId, setLastCampaignId] = useState<string | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  useEffect(() => {
    try {
      setLastCampaignId(localStorage.getItem(LAST_CAMPAIGN_KEY));
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(inviteParam ? `/login?invite=${encodeURIComponent(inviteParam)}` : "/login");
      return;
    }

    if (!inviteParam) return;
    const code = inviteParam.toUpperCase();
    const key = JSON.stringify([user.uid, code]);
    if (inviteAttempt.current?.key !== key) {
      inviteAttempt.current = { key, result: joinCampaignByCode(user, code) };
    }
    let active = true;
    setJoining(true);
    setInviteCode(code);
    inviteAttempt.current.result.then(
      (campaign) => {
        if (active) router.replace(`/c/${campaign.id}/characters`);
      },
      (err) => {
        if (!active) return;
        setJoining(false);
        setJoinOpen(true);
        pushToast({
          title: "Erro ao entrar na campanha",
          description: formatFirebaseError(err),
          variant: "error",
        });
        router.replace("/campaigns");
        inviteAttempt.current = null;
      },
    );
    return () => {
      active = false;
    };
  }, [inviteParam, loading, user, router, pushToast]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    setFailed(false);
    function fail() {
      setCampaigns([]);
      setFailed(true);
      setFetching(false);
    }
    const unsub = subscribeUserCampaigns(user.uid, list => {
      setCampaigns(list);
      setFetching(false);
    }, fail);
    return unsub;
  }, [user, attempt]);

  // Only the member record knows about delegation. Reuse open campaign subscriptions.
  const guestIds = JSON.stringify(campaigns.filter(c => c.storytellerId !== user?.uid).map(c => c.id).sort());
  useEffect(() => {
    if (!user) return;
    setMemberships({});
    const ids: string[] = JSON.parse(guestIds);
    const stops = ids.map(id => subscribeCampaignMembership(id, user.uid,
      member => setMemberships(prev => ({ ...prev, [id]: member })),
      () => setFailed(true)));
    return () => stops.forEach(stop => stop());
  }, [guestIds, user, attempt]);

  const themeChoices = campaignThemeChoices(campaignSystem);
  const handleSystemChange = (nextSystem: CampaignSystem) => {
    setCampaignSystem(nextSystem);
    if (!themeTouched || (nextSystem === "vtm_v20" && campaignTheme === "crimson-gothic")) {
      setCampaignTheme(getSystemMeta(nextSystem).defaultTheme);
    }
  };

  const handleSelectTheme = (nextTheme: CampaignTheme) => {
    setThemeTouched(true);
    setCampaignTheme(nextTheme);
  };

  // The form autofocus runs before Modal can capture the opener.
  const opener = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (createOpen || joinOpen) return;
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }, [createOpen, joinOpen]);

  const openJoin = (event: React.MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    setJoinOpen(true);
  };

  const openCreate = (event: React.MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    resetCreateForm();
    setPicking(true);
    setCreateOpen(true);
  };

  const resetCreateForm = () => {
    setCampaignName("");
    setCampaignDesc("");
    setCampaignSystem("vtm_v5");
    setEdition("arquivo");
    setCampaignTheme("crimson-gothic");
    setThemeTouched(false);
    setUploading(false);
    setWallpaperUrl(null);
    setWallpaperOpacity(35);
    setEcdiseCaseUrl("");
  };

  const handleCreateCampaign = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || creating || uploading) return;
    if (ecdiseCaseUrl.trim() && !isValidEcdiseUrl(ecdiseCaseUrl)) {
      pushToast({
        title: "URL do Arquivo-Ecdise inválida",
        description: "Use um endereço http:// ou https:// válido ou deixe em branco.",
        variant: "error",
      });
      return;
    }

    setCreating(true);
    try {
      const created = await createCampaign(user, {
        name: campaignName,
        description: campaignDesc,
        system: campaignSystem,
        ordemEdition: campaignSystem === "ordem_paranormal" ? edition : undefined,
        theme: campaignTheme,
        wallpaperUrl,
        wallpaperOpacity,
        wallpaperBlur: 6,
        ecdiseCaseUrl: ecdiseCaseUrl.trim() || null,
      });
      pushToast({
        title: "Campanha criada!",
        description: `Código de convite: ${created.inviteCode}`,
        variant: "success",
      });
      setCreateOpen(false);
      resetCreateForm();
      router.push(`/c/${created.id}/session`);
    } catch (err) {
      pushToast({
        title: "Não foi possível criar a campanha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleJoinCampaign = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setJoining(true);
    try {
      const joined = await joinCampaignByCode(user, inviteCode);
      pushToast({
        title: `Você entrou em "${joined.name}"`,
        variant: "success",
      });
      setInviteCode("");
      setJoinOpen(false);
      router.push(`/c/${joined.id}/characters`);
    } catch (err) {
      pushToast({
        title: "Código inválido",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setJoining(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/login");
  };

  if (loading || !user) {
    return (
      <div data-theme="obsidian" className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  const firstName = (user.displayName || user.email?.split("@")[0] || "cronista").trim().split(/\s+/)[0];
  const userInitial = firstName.slice(0, 1).toUpperCase();
  const hour = new Date().getHours();
  const greeting = hour < 5 ? "Boa madrugada" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const master = (c: Campaign) => isCampaignStoryteller(c, memberships[c.id], user.uid);
  const active = campaigns.filter(c => !c.archived);
  const asStoryteller = active.filter(master);
  const ordered = [...active].sort((a, b) => tsMs(b.updatedAt) - tsMs(a.updatedAt));
  const pendingRoles = campaigns.some(c => c.storytellerId !== user.uid && !Object.hasOwn(memberships, c.id));
  const spotlight = failed || pendingRoles ? null : ordered.find(c => c.id === lastCampaignId) ?? ordered[0] ?? null;
  const isHost = !!spotlight && master(spotlight);
  const q = wikiSearchKey(query.trim());
  const shelf = tab === "archived"
    ? campaigns.filter(c => c.archived).sort((a, b) => tsMs(b.updatedAt) - tsMs(a.updatedAt))
    : ordered;
  const visible = shelf.filter(c => {
    if (tab === "gm" && !master(c)) return false;
    if (tab === "player" && master(c)) return false;
    if (systemFilter && getSystemMeta(c.system).id !== systemFilter) return false;
    return !q || [c.name, c.description, getSystemMeta(c.system).shortName,
      c.system === "ordem_paranormal" ? ordemEditions[ordemEdition(c.ordemEdition)] : ""]
      .some(text => wikiSearchKey(text ?? "").includes(q));
  });

  const scene = visible.find((c) => c.id === previewId) ?? spotlight;

  const rememberCampaign = (id: string) => {
    try {
      localStorage.setItem(LAST_CAMPAIGN_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };

  const TABS: { id: "all" | "gm" | "player" | "archived"; label: string; count: number }[] = [
    { id: "all", label: "Ativas", count: active.length },
    { id: "gm", label: "Mestrando", count: asStoryteller.length },
    { id: "player", label: "Jogando", count: active.length - asStoryteller.length },
    { id: "archived", label: "Arquivadas", count: campaigns.length - active.length },
  ];
  const roleBadge = (isGm: boolean, owner: boolean) => (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm",
        isGm
          ? "border-[var(--accent)]/60 bg-black/55 text-[var(--accent-muted)]"
          : "border-white/20 bg-black/55 text-zinc-200",
      )}
    >
      {isGm ? <Crown className="h-3 w-3" strokeWidth={2} /> : <Dices className="h-3 w-3" strokeWidth={2} />}
      {owner ? "Mestre" : isGm ? "Co-Mestre" : "Jogador"}
    </span>
  );

  return (
    <div
      data-theme="obsidian"
      className={lobby.page}
      style={scene ? worldStyle(getSystemMeta(scene.system).id) : undefined}
    >
      {scene && <LobbyBackdrop scene={scene} campaigns={campaigns} />}

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090D]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              title="Voltar para a página inicial"
              className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.svg" alt="Chronicle Hub" className="h-7 w-7 rounded-lg" />
              <span className="landing-heading text-base font-semibold tracking-tight">Chronicle Hub</span>
            </Link>
            <Link href="/" className={cn(lobby.navAction, "hidden sm:inline-flex")}>
              <House size={16} /> Início
              <Flourish />
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-label="Editar perfil do usuário"
              title="Editar perfil do usuário"
              className={lobby.navAction}
            >
              {user.photoURL ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Avatar"}
                  className="size-7 rounded-full object-cover"
                />
              ) : (
                <span className={lobby.avatar}>{userInitial}</span>
              )}
              <span className="hidden max-w-[160px] truncate text-xs font-medium sm:inline">
                {user.displayName || user.email}
              </span>
              <Flourish />
            </button>
            <button type="button" onClick={handleLogout} aria-label="Sair da conta" className={lobby.navAction}>
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Sair</span>
              <Flourish />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {!isConfigured ? <FirebaseSetupBanner /> : null}
        <section className={lobby.welcome}>
          <h1 className="font-display text-xl text-white">
            {greeting}, {firstName}
          </h1>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/tutorial" prefetch={false} className={lobby.navAction}><BookOpenCheck size={16}/> Tutorial</Link>
            <button type="button" onClick={openCreate} className={lobby.newButton}>
              <Plus className="h-4 w-4" strokeWidth={2} />
              Nova campanha
              <Flourish />
            </button>
            <button type="button" onClick={openJoin} className={lobby.join}>
              <KeyRound className="h-4 w-4" strokeWidth={1.75} />
              Entrar com código
              <Flourish />
            </button>
          </div>
        </section>

        {spotlight && (
          <section
            aria-label="Continuar sessão"
            className={lobby.hero}
            style={worldStyle(getSystemMeta(spotlight.system).id)}
          >
            <div className={lobby.meta}>
              <span>Continuar sessão</span>
              <SystemBadge campaign={spotlight} />
              {roleBadge(isHost, spotlight.storytellerId === user.uid)}
            </div>
            <h2 className="font-display">{spotlight.name}</h2>
            <p>{spotlight.description || getSystemMeta(spotlight.system).tagline}</p>
            <div className={lobby.actions}>
              <Link
                href={isHost ? `/c/${spotlight.id}/session` : `/c/${spotlight.id}`}
                onClick={() => rememberCampaign(spotlight.id)}
                data-action-signature=""
                data-signature-system={spotlight.system ?? "vtm_v5"}
                className={lobby.primary}
              >
                {isHost ? <Shield size={16} /> : <Play size={15} fill="currentColor" />}
                {isHost ? "Abrir escudo" : "Entrar na mesa"}
              </Link>
              <Link href={`/c/${spotlight.id}/characters`} onClick={() => rememberCampaign(spotlight.id)}>
                <ScrollText size={16} />
                Fichas
                <Flourish />
              </Link>
              <Link href={`/c/${spotlight.id}/npcs`} onClick={() => rememberCampaign(spotlight.id)}>
                <Library size={16} />
                Wiki
                <Flourish />
              </Link>
              {spotlight.storytellerId === user.uid && (
                <CopyCode key={spotlight.id} code={spotlight.inviteCode} label="Código de convite">
                  <Flourish />
                </CopyCode>
              )}
            </div>
          </section>
        )}

        {/* Campaign library */}
        <section aria-label="Suas crônicas" className={lobby.library}>
          <div className={lobby.toolbar}>
            <h2 className="landing-heading text-2xl font-semibold tracking-tight text-white">Suas crônicas</h2>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <div role="group" aria-label="Filtrar por papel" className={lobby.filters}>
                {TABS.map((t) => (
                  <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
                    {t.label}
                    <span className="font-mono-num text-[11px] opacity-70">{t.count}</span>
                  </button>
                ))}
              </div>
              <select
                aria-label="Filtrar por sistema"
                className="input-dark min-h-11 px-3 py-2.5 text-sm"
                value={systemFilter}
                onChange={(e) => setSystemFilter(e.target.value)}
              >
                <option value="">Todos os sistemas</option>
                {CAMPAIGN_SYSTEMS.map((sys) => (
                  <option key={sys.id} value={sys.id}>
                    {sys.shortName}
                  </option>
                ))}
              </select>
              <div className="relative sm:w-56">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar crônica"
                  aria-label="Buscar crônica"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#101016] pr-3 pl-9 text-sm text-white placeholder:text-zinc-500 focus:border-[#d4a359] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {failed ? <LoadFailure message="Não foi possível carregar suas campanhas." retry={() => retry(n => n + 1)} /> :
          fetching || pendingRoles ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]"
                />
              ))}
            </div>
          ) : tab === "archived" && !shelf.length ? (
            <p className="py-8 text-center text-sm">Você não tem campanhas arquivadas.</p>
          ) : campaigns.length === 0 || (!active.length && tab === "all") ? (
            <div className="rounded-[var(--radius-card)] border border-white/10 bg-[#101016] flex flex-col items-center px-6 py-14 text-center">
              <ChronicleCrestSvg variant="codex" size={60} className="mb-3 text-[var(--accent)]" />
              <p className="landing-heading text-2xl font-semibold text-white">{campaigns.length ? "Suas campanhas estão arquivadas" : "Sua estante está vazia"}</p>
              <p className="mt-1 max-w-md text-sm text-zinc-400">
                Comece uma crônica como Mestre ou entre na mesa de um amigo com o código de convite.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/tutorial" prefetch={false} className={lobby.navAction}><BookOpenCheck size={16}/> Tutorial</Link>
                <button type="button" onClick={openCreate} className={lobby.newButton}>
                  <Plus className="h-4 w-4" strokeWidth={2} /> Nova campanha
                  <Flourish />
                </button>
                <button type="button" onClick={openJoin} className={lobby.join}>
                  <KeyRound className="h-4 w-4" strokeWidth={1.75} /> Entrar com código
                  <Flourish />
                </button>
              </div>
            </div>
          ) : visible.length === 0 ? (
            <p className="rounded-[var(--radius-card)] border border-white/10 bg-[#101016] px-6 py-10 text-center text-sm text-zinc-400">
              Nenhuma crônica corresponde ao filtro. Ajuste os filtros ou limpe a busca.
            </p>
          ) : (
            <ul
              className={lobby.shelf}
              onMouseLeave={() => setPreviewId(null)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setPreviewId(null);
              }}
            >
              {visible.map((camp) => {
                const isGm = master(camp);
                const id = getSystemMeta(camp.system).id;
                const base = `/c/${camp.id}`;
                return (
                  <li
                    key={camp.id}
                    onMouseEnter={() => setPreviewId(camp.id)}
                    onFocus={() => setPreviewId(camp.id)}
                  >
                    <article style={worldStyle(id)} className={lobby.poster}>
                      <div className={lobby.picture}>
                        <Cover id={id} url={camp.wallpaperUrl} />
                      </div>
                      <div className={lobby.meta}>
                        <SystemBadge campaign={camp} />
                        {roleBadge(isGm, camp.storytellerId === user.uid)}
                      </div>
                      <h3 className="font-display">
                        {camp.name}
                        {camp.archived ? " · Arquivada" : ""}
                      </h3>
                      <div className={lobby.counts}>
                        <span>
                          <Users size={15} />
                          {camp.memberIds?.length ?? 1}
                        </span>
                        <CharCount key={String(isGm)} campaignId={camp.id} uid={user.uid} master={isGm} />
                      </div>
                      <div className={lobby.actions}>
                        <Link
                          className={lobby.open}
                          href={isGm ? `${base}/session` : base}
                          onClick={() => rememberCampaign(camp.id)}
                          aria-label={`${isGm ? "Abrir escudo" : "Entrar na mesa"}: ${camp.name}`}
                        >
                          {isGm ? <Shield size={15} /> : <Play size={13} fill="currentColor" />}
                          {isGm ? "Escudo" : "Entrar"}
                        </Link>
                        {isGm && (
                          <>
                            <Link
                              href={`${base}/characters`}
                              onClick={() => rememberCampaign(camp.id)}
                              aria-label={`Fichas: ${camp.name}`}
                              title="Fichas"
                            >
                              <ScrollText size={16} />
                            </Link>
                            {camp.storytellerId === user.uid && <CopyCode compact code={camp.inviteCode} label="Código de convite" />}
                          </>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
              <li onMouseEnter={() => setPreviewId(null)} onFocus={() => setPreviewId(null)}>
                <button type="button" className={lobby.add} onClick={openCreate}>
                  <Plus size={28} /> Nova crônica
                </button>
              </li>
            </ul>
          )}
        </section>
      </main>

      {/* Join modal (hero shortcut) */}
      <Modal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        title="Entrar com código"
        subtitle="Cole o código de convite que o Mestre compartilhou."
        maxWidthClass="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setJoinOpen(false)}
              className="btn-ghost-glass min-h-11 rounded-lg px-4 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="join-modal-form"
              disabled={joining || !inviteCode.trim()}
              className="btn-accent min-h-11 px-5 text-xs font-semibold"
            >
              {joining ? "Entrando..." : "Entrar na mesa"}
            </button>
          </div>
        }
      >
        <form id="join-modal-form" onSubmit={handleJoinCampaign}>
          <label htmlFor="join-code" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Código de convite
          </label>
          <input
            id="join-code"
            type="text"
            autoFocus
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            placeholder="Cole o código da mesa"
            className="font-mono-num h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 text-sm tracking-wider text-[var(--text-primary)] uppercase placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </form>
      </Modal>

      {/* Create Campaign Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          if (!creating && !uploading) setCreateOpen(false);
        }}
        eyebrow={picking ? "Nova campanha · 1 de 2" : "Nova campanha · 2 de 2"}
        title={picking ? "Escolha seu universo" : "Batize sua crônica"}
        maxWidthClass={picking ? "max-w-screen-2xl" : "max-w-4xl"}
        bodyClassName="chronicle-scroll"
        footer={
          !picking && (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={creating || uploading}
                onClick={() => setPicking(true)}
                className="btn-ghost-glass min-h-11 rounded-lg px-4 text-xs font-medium"
              >
                Trocar sistema
              </button>
              <button
                type="submit"
                form="create-campaign-form"
                disabled={creating || uploading || !campaignName.trim()}
                style={worldStyle(campaignSystem)}
                className={cn(styles.create, "min-h-11 px-5 text-xs font-semibold")}
              >
                {creating ? "Criando..." : "Criar campanha"}
              </button>
            </div>
          )
        }
      >
        {picking ? (
          <WorldPicker
            current={campaignSystem}
            choose={(id) => {
              handleSystemChange(id);
              setPicking(false);
            }}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-[1fr_2fr]">
            <div className={cn(styles.summary, "sm:sticky sm:top-0 sm:self-start")}>
              <Poster id={campaignSystem} name={campaignName} url={wallpaperUrl} />
            </div>
            <form
              id="create-campaign-form"
              onSubmit={handleCreateCampaign}
              className={cn(styles.fields, "min-w-0 space-y-5")}
            >
              <div className="space-y-1.5">
                <label htmlFor="camp-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Nome da campanha
                </label>
                <input
                  autoFocus
                  id="camp-name"
                  type="text"
                  required
                  maxLength={120}
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Ex.: Operação Tenebris / Crônicas de Valência"
                  className="input-dark w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {campaignSystem === "ordem_paranormal" && <OrdemEditionPicker value={edition} onChange={setEdition} />}

              <div className="space-y-1.5">
                <label htmlFor="camp-desc" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Sinopse (opcional)
                </label>
                <input
                  id="camp-desc"
                  type="text"
                  maxLength={2000}
                  value={campaignDesc}
                  onChange={(e) => setCampaignDesc(e.target.value)}
                  placeholder="Breve ambientação da campanha..."
                  className="input-dark w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              {/* Capa (Cloudinary) */}
              <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
                <ImageUpload
                  label="Capa (opcional)"
                  onUploadingChange={setUploading}
                  enableAssimilacaoLibrary={campaignSystem === "assimilacao"}
                  enableBeyondersLibrary={campaignSystem === "beyonders"}
                  value={wallpaperUrl}
                  onChange={setWallpaperUrl}
                  placeholder="Cole uma URL ou envie via Cloudinary"
                  showPreview
                  aspect={16 / 9}
                />
              </div>
              <details>
                <summary className="cursor-pointer py-3 text-sm">Configurações avançadas</summary>
                <div className="space-y-4">
                  {wallpaperUrl ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor="create-wallpaper-opacity" className="text-[var(--text-secondary)]">
                          Intensidade do fundo
                        </label>
                        <span className="font-mono-num text-[var(--text-primary)]">{wallpaperOpacity}%</span>
                      </div>
                      <input
                        id="create-wallpaper-opacity"
                        type="range"
                        min={10}
                        max={80}
                        step={5}
                        value={wallpaperOpacity}
                        onChange={(e) => setWallpaperOpacity(Number(e.target.value))}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  ) : null}
                  {/* Independent Visual Theme Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Tema visual (independente do sistema)
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {themeChoices.length} temas
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {themeChoices.map((th) => {
                        const selected = campaignTheme === th.id;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => handleSelectTheme(th.id)}
                            className={cn(
                              "rounded-xl border p-3 text-left transition",
                              selected
                                ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                                : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]",
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="h-3 w-3 rounded-full border border-white/15"
                                  style={{ backgroundColor: th.swatchBg }}
                                />
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: th.swatchPrimary }}
                                />
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: th.swatchSecondary }}
                                />
                              </div>
                              <span className="text-[10px] text-[var(--text-muted)]">{th.fontLabel}</span>
                            </div>
                            <p className="mt-2 text-xs font-semibold text-[var(--text-primary)]">{th.name}</p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)]">
                              {th.category}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="camp-ecdise"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Link Arquivo-Ecdise (opcional)
                    </label>
                    <input
                      onInvalid={(e) => e.currentTarget.closest("details")?.setAttribute("open", "")}
                      id="camp-ecdise"
                      type="url"
                      value={ecdiseCaseUrl}
                      onChange={(e) => setEcdiseCaseUrl(e.target.value)}
                      placeholder="https://seu-ecdise.../case/..."
                      className="input-dark w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </details>
            </form>
          </div>
        )}
      </Modal>

      {/* Modal de Perfil do Usuário */}
      {profileOpen && <UserProfileModal user={user} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
