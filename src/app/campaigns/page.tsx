"use client";

import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Crown,
  Dices,
  KeyRound,
  Library,
  LogOut,
  Plus,
  ScrollText,
  Search,
  Shield,
  User as UserIcon,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { CopyCode, CoverArt } from "@/components/rpg";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError, logoutUser, updateUserProfile } from "@/lib/firebase/auth";
import {
  createCampaign,
  joinCampaignByCode,
  subscribeUserCampaigns,
} from "@/lib/firebase/campaigns";
import {
  CAMPAIGN_SYSTEMS,
  CAMPAIGN_THEMES,
  getSystemMeta,
  getThemeMeta,
  normalizeCampaignTheme,
} from "@/lib/systems/catalog";
import { getCampaignCharacterCount } from "@/lib/firebase/characters";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";

const LAST_CAMPAIGN_KEY = "chronicle-hub:last-campaign";

function tsMs(value: unknown): number {
  const v = value as { toMillis?: () => number; seconds?: number } | null | undefined;
  if (v && typeof v.toMillis === "function") return v.toMillis();
  if (v && typeof v.seconds === "number") return v.seconds * 1000;
  return 0;
}

function CharCount({ campaignId }: { campaignId: string }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    void getCampaignCharacterCount(campaignId).then((value) => {
      if (active) setCount(value);
    });
    return () => {
      active = false;
    };
  }, [campaignId]);
  return (
    <span className="inline-flex items-center gap-1.5">
      <ScrollText className="h-3.5 w-3.5" strokeWidth={1.75} />
      {count ?? "–"}
    </span>
  );
}

export default function CampaignsLobbyPage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [fetching, setFetching] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [campaignDesc, setCampaignDesc] = useState("");
  const [campaignSystem, setCampaignSystem] = useState<CampaignSystem>("vtm_v5");
  const [campaignTheme, setCampaignTheme] = useState<CampaignTheme>("crimson-gothic");
  const [themeTouched, setThemeTouched] = useState(false);
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
  const [wallpaperOpacity, setWallpaperOpacity] = useState(35);
  const [ecdiseCaseUrl, setEcdiseCaseUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const [inviteCode, setInviteCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "gm" | "player">("all");
  const [query, setQuery] = useState("");
  const [lastCampaignId, setLastCampaignId] = useState<string | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    try {
      setLastCampaignId(localStorage.getItem(LAST_CAMPAIGN_KEY));
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    const inviteParam =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("invite")?.trim() ?? ""
        : "";

    if (!user) {
      router.replace(
        inviteParam ? `/login?invite=${encodeURIComponent(inviteParam)}` : "/login"
      );
      return;
    }

    if (inviteParam) {
      setInviteCode(inviteParam.toUpperCase());
      setJoinOpen(true);
      window.history.replaceState({}, "", "/campaigns");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    const unsub = subscribeUserCampaigns(
      user.uid,
      (list) => {
        setCampaigns(list);
        setFetching(false);
      },
      (err) => {
        setFetching(false);
        pushToast({
          title: "Erro ao carregar campanhas",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [user, pushToast]);

  const handleSystemChange = (nextSystem: CampaignSystem) => {
    setCampaignSystem(nextSystem);
    if (!themeTouched) {
      setCampaignTheme(getSystemMeta(nextSystem).defaultTheme);
    }
  };

  const handleSelectTheme = (nextTheme: CampaignTheme) => {
    setThemeTouched(true);
    setCampaignTheme(nextTheme);
  };

  const openCreate = (preset?: { system: CampaignSystem; theme: CampaignTheme }) => {
    resetCreateForm();
    if (preset) {
      setCampaignSystem(preset.system);
      setCampaignTheme(preset.theme);
      setThemeTouched(true);
    }
    setCreateOpen(true);
  };

  const resetCreateForm = () => {
    setCampaignName("");
    setCampaignDesc("");
    setCampaignSystem("vtm_v5");
    setCampaignTheme("crimson-gothic");
    setThemeTouched(false);
    setWallpaperUrl(null);
    setWallpaperOpacity(35);
    setEcdiseCaseUrl("");
  };

  const handleCreateCampaign = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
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

  const openProfileModal = () => {
    if (!user) return;
    setProfileName(user.displayName || user.email?.split("@")[0] || "");
    setProfileAvatar(user.photoURL || null);
    setProfileOpen(true);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateUserProfile(user, {
        displayName: profileName,
        avatarUrl: profileAvatar,
      });
      pushToast({ title: "Perfil atualizado!", variant: "success" });
      setProfileOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao atualizar perfil",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingProfile(false);
    }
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

  const asStoryteller = campaigns.filter((c) => c.storytellerId === user.uid);
  const asPlayer = campaigns.filter((c) => c.storytellerId !== user.uid);

  const ordered = [...campaigns].sort((a, b) => tsMs(b.updatedAt) - tsMs(a.updatedAt));
  const spotlight = campaigns.find((c) => c.id === lastCampaignId) ?? ordered[0] ?? null;

  const q = query.trim().toLowerCase();
  const visible = ordered.filter((c) => {
    if (tab === "gm" && c.storytellerId !== user.uid) return false;
    if (tab === "player" && c.storytellerId === user.uid) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.description ?? "").toLowerCase().includes(q) ||
      getSystemMeta(c.system).shortName.toLowerCase().includes(q)
    );
  });

  const rememberCampaign = (id: string) => {
    try {
      localStorage.setItem(LAST_CAMPAIGN_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };

  const TABS: { id: "all" | "gm" | "player"; label: string; count: number }[] = [
    { id: "all", label: "Todas", count: campaigns.length },
    { id: "gm", label: "Mestrando", count: asStoryteller.length },
    { id: "player", label: "Jogando", count: asPlayer.length },
  ];

  const QUICK_STARTS: { system: CampaignSystem; theme: CampaignTheme; title: string; text: string }[] = [
    {
      system: "ordem_paranormal",
      theme: "terminal-ecdise",
      title: "Ordem Paranormal",
      text: "Dossiês, perícias e rituais. Tema de arquivo confidencial.",
    },
    {
      system: "vtm_v5",
      theme: "crimson-gothic",
      title: "Vampiro: A Máscara",
      text: "Fome, Humanidade e intriga de Elysium. Tema de códice gótico.",
    },
    {
      system: "assimilacao",
      theme: "assimilacao-overgrown",
      title: "Assimilação RPG",
      text: "Instintos, Práticas, Cabo de Guerra e Mutações pós-Colapso.",
    },
    {
      system: "generic",
      theme: "victorian-occult",
      title: "Oculto e sistema livre",
      text: "Monte suas próprias fichas para um mistério vitoriano ou qualquer outro mundo.",
    },
  ];

  const roleBadge = (isGm: boolean) => (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm",
        isGm
          ? "border-[var(--accent)]/60 bg-black/55 text-[var(--accent-muted)]"
          : "border-white/20 bg-black/55 text-zinc-200"
      )}
    >
      {isGm ? <Crown className="h-3 w-3" strokeWidth={2} /> : <Dices className="h-3 w-3" strokeWidth={2} />}
      {isGm ? "Mestre" : "Jogador"}
    </span>
  );

  return (
    <div data-theme="obsidian" className="landing-dot-grid relative min-h-screen overflow-x-clip pb-20 text-zinc-100">
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 40% at 50% 0%, rgba(212, 163, 89, 0.08), transparent 70%)",
          }}
        />
      </div>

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
            <Link
              href="/"
              className="hidden text-xs font-medium text-zinc-400 transition hover:text-white sm:inline-flex"
            >
              Início
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openProfileModal}
              title="Editar perfil do usuário"
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 transition hover:border-white/25 hover:bg-white/[0.08]"
            >
              {user.photoURL ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Avatar"}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4a359]/20 text-[11px] font-semibold text-[#e6c488]">
                  {userInitial}
                </span>
              )}
              <span className="hidden max-w-[160px] truncate text-xs font-medium text-zinc-300 sm:inline">
                {user.displayName || user.email}
              </span>
              <UserIcon className="h-3.5 w-3.5 text-zinc-400 sm:hidden" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sair da conta"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-10 px-4 pt-8 sm:px-6 sm:pt-10">
        {!isConfigured ? <FirebaseSetupBanner /> : null}

        {/* Banner de boas-vindas limpo alinhado à Landing Page */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#101016]/80 p-6 backdrop-blur-xl sm:p-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4a359]/25 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#d4a359]">
              <BookOpenCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
              Lobby de Crônicas
            </div>
            <h1 className="landing-heading text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {greeting}, {firstName}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Sua mesa está posta. Abra uma crônica, retome a sessão ou comece um mundo novo.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-zinc-400">
              <span className="inline-flex items-baseline gap-1.5">
                <span className="font-mono-num text-sm font-semibold text-white">{asStoryteller.length}</span>
                mestrando
              </span>
              <span className="inline-flex items-baseline gap-1.5">
                <span className="font-mono-num text-sm font-semibold text-white">{asPlayer.length}</span>
                jogando
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openCreate()}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#09090D] transition hover:bg-[#d4a359]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Nova crônica
            </button>
            <button
              type="button"
              onClick={() => setJoinOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-zinc-200 transition hover:border-[#d4a359]/40 hover:bg-white/[0.08]"
            >
              <KeyRound className="h-4 w-4" strokeWidth={1.75} />
              Entrar com código
            </button>
          </div>
        </section>

        {/* Spotlight: continue session */}
        {spotlight ? (
          <section aria-label="Continuar sessão" className="space-y-3.5">
            <h2 className="landing-heading text-xl font-semibold tracking-tight text-white">Continuar de onde parou</h2>
            {(() => {
              const isGm = spotlight.storytellerId === user.uid;
              const sys = getSystemMeta(spotlight.system);
              const base = `/c/${spotlight.id}`;
              const themeId = normalizeCampaignTheme(spotlight.theme);
              return (
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#101016]">
                  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spotlight.wallpaperUrl || getThemeMeta(themeId).defaultBackdrop}
                      alt=""
                      className="h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-[#09090D]/75 to-transparent" />
                  </div>
                  <div className="relative flex min-h-[220px] flex-col justify-end gap-4 p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200 backdrop-blur-sm">
                        {sys.shortName}
                      </span>
                      {roleBadge(isGm)}
                    </div>
                    <div className="max-w-2xl">
                      <h3 className="landing-heading text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                        {spotlight.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-300/90 sm:text-base">
                        {spotlight.description || sys.tagline}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {isGm ? (
                        <Link
                          href={`${base}/session`}
                          onClick={() => rememberCampaign(spotlight.id)}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#09090D] transition hover:bg-[#d4a359]"
                        >
                          <Shield className="h-4 w-4" strokeWidth={1.75} />
                          Abrir escudo
                        </Link>
                      ) : null}
                      <Link
                        href={`${base}/characters`}
                        onClick={() => rememberCampaign(spotlight.id)}
                        className={cn(
                          "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition",
                          isGm
                            ? "border border-white/15 bg-white/[0.06] text-zinc-200 hover:border-white/30 hover:bg-white/[0.1]"
                            : "bg-white font-semibold text-[#09090D] hover:bg-[#d4a359]"
                        )}
                      >
                        <ScrollText className="h-4 w-4" strokeWidth={1.75} />
                        Fichas
                      </Link>
                      <Link
                        href={`${base}/npcs`}
                        onClick={() => rememberCampaign(spotlight.id)}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-sm font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.1]"
                      >
                        <Library className="h-4 w-4" strokeWidth={1.75} />
                        Wiki
                      </Link>
                      {isGm ? <CopyCode code={spotlight.inviteCode} label="Código de convite" className="ml-auto h-10" /> : null}
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>
        ) : null}

        {/* Campaign library */}
        <section aria-label="Suas crônicas" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="landing-heading text-2xl font-semibold tracking-tight text-white">Suas crônicas</h2>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div role="tablist" aria-label="Filtrar por papel" className="flex rounded-xl border border-white/10 bg-[#101016] p-1">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition sm:flex-none",
                      tab === t.id
                        ? "bg-[#d4a359]/15 text-[#e6c488]"
                        : "text-zinc-400 hover:text-white"
                    )}
                  >
                    {t.label}
                    <span className="font-mono-num text-[11px] opacity-70">{t.count}</span>
                  </button>
                ))}
              </div>
              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" strokeWidth={1.75} />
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

          {fetching ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]" />
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101016] flex flex-col items-center px-6 py-14 text-center">
              <BookOpenCheck className="mb-3 h-10 w-10 text-[#d4a359]" strokeWidth={1.5} />
              <p className="landing-heading text-2xl font-semibold text-white">Sua estante está vazia</p>
              <p className="mt-1 max-w-md text-sm text-zinc-400">
                Comece uma crônica como Mestre ou entre na mesa de um amigo com o código de convite.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => openCreate()} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#09090D] transition hover:bg-[#d4a359]">
                  <Plus className="h-4 w-4" strokeWidth={2} /> Nova crônica
                </button>
                <button type="button" onClick={() => setJoinOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-medium text-zinc-200 transition hover:border-white/30">
                  <KeyRound className="h-4 w-4" strokeWidth={1.75} /> Entrar com código
                </button>
              </div>
            </div>
          ) : visible.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-[#101016] px-6 py-10 text-center text-sm text-zinc-400">
              Nenhuma crônica corresponde ao filtro. Troque a aba ou limpe a busca.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((camp) => {
                const isGm = camp.storytellerId === user.uid;
                const sys = getSystemMeta(camp.system);
                const themeId = normalizeCampaignTheme(camp.theme);
                return (
                  <li key={camp.id}>
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101016] transition hover:border-[#d4a359]/35">
                      <CoverArt url={camp.wallpaperUrl} theme={themeId} seed={camp.id}>
                        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-100 backdrop-blur-sm">
                            {sys.shortName}
                          </span>
                          {roleBadge(isGm)}
                        </div>
                      </CoverArt>
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <div>
                          <h3 className="landing-heading text-balance text-xl leading-tight font-semibold text-white">
                            <Link
                              href={isGm ? `/c/${camp.id}/session` : `/c/${camp.id}`}
                              onClick={() => rememberCampaign(camp.id)}
                              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-[-3px]"
                            >
                              {camp.name}
                            </Link>
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                            {camp.description || sys.tagline}
                          </p>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                              {camp.memberIds?.length ?? 1}
                            </span>
                            <CharCount campaignId={camp.id} />
                          </span>
                          {isGm ? (
                            <CopyCode code={camp.inviteCode} label="Código de convite" className="relative z-10 h-8" />
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-300 transition group-hover:text-[#d4a359]">
                              Abrir mesa <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Quick start */}
        <section aria-label="Iniciar nova crônica por sistema" className="space-y-4">
          <div>
            <h2 className="landing-heading text-2xl font-semibold tracking-tight text-white">
              Iniciar nova crônica por sistema
            </h2>
            <p className="mt-0.5 text-sm text-zinc-400">
              O sistema e o tema já vêm combinados. Você ajusta tudo antes de criar.
            </p>
          </div>
          <ul className="grid gap-5 md:grid-cols-3">
            {QUICK_STARTS.map((qs) => (
              <li key={qs.title}>
                <button
                  type="button"
                  onClick={() => openCreate({ system: qs.system, theme: qs.theme })}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#101016] text-left transition hover:border-[#d4a359]/35"
                >
                  <CoverArt theme={qs.theme} seed={qs.title} className="aspect-[16/8]">
                    <div className="absolute right-4 bottom-3 left-4">
                      <h3 className="landing-heading text-xl font-semibold text-white">{qs.title}</h3>
                    </div>
                  </CoverArt>
                  <div className="flex items-start justify-between gap-3 p-4">
                    <p className="text-sm leading-relaxed text-zinc-400">{qs.text}</p>
                    <Plus className="mt-0.5 h-5 w-5 shrink-0 text-[#d4a359] transition group-hover:rotate-90" strokeWidth={1.75} />
                  </div>
                </button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={handleJoinCampaign}
            className="rpg-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex items-center gap-3">
              <KeyRound className="h-6 w-6 shrink-0 text-[var(--accent-muted)]" strokeWidth={1.5} />
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">Entrar em uma mesa por código</h3>
                <p className="text-sm text-[var(--text-secondary)]">Peça o código ao Mestre. Ele aparece no cabeçalho da crônica.</p>
              </div>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <input
                type="text"
                aria-label="Código de convite da campanha"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="MESA-7K4M"
                className="font-mono-num h-11 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 text-sm tracking-wider text-[var(--text-primary)] uppercase placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-48"
              />
              <button
                type="submit"
                disabled={joining || !inviteCode.trim()}
                className="btn-accent inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {joining ? "Entrando..." : "Entrar"}
              </button>
            </div>
          </form>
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
            <button type="button" onClick={() => setJoinOpen(false)} className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium">
              Cancelar
            </button>
            <button
              type="submit"
              form="join-modal-form"
              disabled={joining || !inviteCode.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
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
            placeholder="MESA-7K4M"
            className="font-mono-num h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 text-sm tracking-wider text-[var(--text-primary)] uppercase placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </form>
      </Modal>

      {/* Create Campaign Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nova campanha"
        subtitle="Configure o sistema de regras, tema visual e capa opcional da mesa."
        maxWidthClass="max-w-2xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="create-campaign-form"
              disabled={creating || !campaignName.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Criando..." : "Criar campanha"}
            </button>
          </div>
        }
      >
        <form id="create-campaign-form" onSubmit={handleCreateCampaign} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="camp-name" className="block text-xs font-medium text-[var(--text-secondary)]">
              Nome da campanha
            </label>
            <input
              id="camp-name"
              type="text"
              required
              maxLength={120}
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="Ex.: Operação Tenebris / Crônicas de Valência"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              Sistema de regras
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {CAMPAIGN_SYSTEMS.map((sys) => {
                const selected = campaignSystem === sys.id;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => handleSystemChange(sys.id)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {sys.shortName}
                      </span>
                      {selected ? (
                        <Check className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)]">
                      {sys.accentLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Independent Visual Theme Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Tema visual (independente do sistema)
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                {CAMPAIGN_THEMES.length} temas
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {CAMPAIGN_THEMES.map((th) => {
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
                        : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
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
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {th.fontLabel}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[var(--text-primary)]">
                      {th.name}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)]">
                      {th.category}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wallpaper / Capa de Fundo (Cloudinary) */}
          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
            <ImageUpload
              label="Wallpaper / Capa de Fundo (opcional)"
              value={wallpaperUrl}
              onChange={setWallpaperUrl}
              placeholder="Cole uma URL ou envie via Cloudinary"
              showPreview
              aspect={16 / 9}
            />

            {wallpaperUrl ? (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="create-wallpaper-opacity" className="text-[var(--text-secondary)]">
                    Intensidade do fundo
                  </label>
                  <span className="font-mono-num text-[var(--text-primary)]">
                    {wallpaperOpacity}%
                  </span>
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="camp-ecdise" className="block text-xs font-medium text-[var(--text-secondary)]">
                Link Arquivo-Ecdise (opcional)
              </label>
              <input
                id="camp-ecdise"
                type="url"
                value={ecdiseCaseUrl}
                onChange={(e) => setEcdiseCaseUrl(e.target.value)}
                placeholder="https://seu-ecdise.../case/..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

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
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal de Perfil do Usuário */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Seu Perfil"
        subtitle="Atualize seu nome de exibição e avatar nas mesas."
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="profile-form"
              disabled={savingProfile || !profileName.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {savingProfile ? "Salvando..." : "Salvar perfil"}
            </button>
          </div>
        }
      >
        <form id="profile-form" onSubmit={handleSaveProfile} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-medium text-[var(--text-secondary)]">
              Nome de Exibição *
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <ImageUpload
            label="Avatar do Usuário"
            value={profileAvatar}
            onChange={setProfileAvatar}
            placeholder="Cole uma URL ou envie via Cloudinary"
            showPreview
            aspect={1}
          />
        </form>
      </Modal>
    </div>
  );
}
