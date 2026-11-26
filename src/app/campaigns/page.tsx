"use client";

import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Crown,
  KeyRound,
  LogOut,
  Plus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError, logoutUser } from "@/lib/firebase/auth";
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
} from "@/lib/systems/catalog";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";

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

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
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
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  const userInitial = (user.displayName || user.email || "U").slice(0, 1).toUpperCase();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg-base)] pb-16">
      <img
        src="/images/themes/obsidian.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-30 blur-[2px]"
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(94, 106, 210, 0.12), rgba(9, 9, 11, 0.82) 72%, #09090b 100%)",
        }}
        aria-hidden="true"
      />
      {/* Top Workspace Bar (Linear / Alchemy Minimal) */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[var(--bg-sidebar)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
              <BookOpenCheck className="h-4 w-4 text-[var(--accent-muted)]" strokeWidth={1.75} />
            </div>
            <div>
              <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Chronicle Hub
              </span>
              <p className="text-[11px] text-[var(--text-muted)]">
                Lobby de Campanhas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 sm:flex">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent-muted)]">
                {userInitial}
              </span>
              <span className="max-w-[160px] truncate text-xs font-medium text-[var(--text-secondary)]">
                {user.displayName || user.email}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-accent inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:px-4"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Nova campanha
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sair da conta"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pt-8 sm:px-6">
        {!isConfigured ? <FirebaseSetupBanner /> : null}

        {/* Subheader & Invite Code Bar */}
        <section className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Suas campanhas
            </h1>
            <p className="mt-1 max-w-xl text-sm text-[var(--text-secondary)]">
              Selecione uma mesa para abrir fichas, wiki e ferramentas em tempo real, ou entre com o código do Mestre.
            </p>
          </div>

          <form
            onSubmit={handleJoinCampaign}
            className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto"
          >
            <div className="relative flex-1 sm:w-56">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.75}
              />
              <input
                id="invite-code"
                type="text"
                aria-label="Código de convite da campanha"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Código (ex.: MESA-7K4M)"
                className="font-mono-num h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] pr-3 pl-9 text-xs tracking-wider text-[var(--text-primary)] uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={joining || !inviteCode.trim()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {joining ? "Entrando..." : "Entrar por código"}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </form>
        </section>

        {/* Campaigns Grid */}
        {fetching ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/50 px-6 py-14 text-center">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Nenhuma campanha ativa
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
              Crie uma nova mesa para escolher o sistema, definir a atmosfera visual e gerar seu código de convite, ou informe o código enviado pelo Mestre acima.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeira campanha
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((camp) => {
              const isStoryteller = camp.storytellerId === user.uid;
              const targetHref = isStoryteller
                ? `/c/${camp.id}/session`
                : `/c/${camp.id}/characters`;
              const sysMeta = getSystemMeta(camp.system ?? "vtm_v5");
              const themeMeta = getThemeMeta(camp.theme);

              return (
                <Link
                  key={camp.id}
                  href={targetHref}
                  className="surface-glass-interactive group flex flex-col overflow-hidden rounded-2xl"
                >
                  {/* Cover / Theme Strip */}
                  <div
                    className="relative h-32 w-full overflow-hidden border-b border-white/[0.08]"
                    style={{
                      backgroundColor: themeMeta.swatchBg,
                      backgroundImage: `radial-gradient(ellipse 90% 90% at 85% 15%, ${themeMeta.swatchPrimary}40, transparent 70%), linear-gradient(135deg, ${themeMeta.swatchSurface}, ${themeMeta.swatchBg})`,
                    }}
                  >
                    <img
                      src={camp.wallpaperUrl || themeMeta.defaultBackdrop}
                      alt={`Capa da campanha ${camp.name}`}
                      className="h-full w-full object-cover opacity-75 transition duration-300 group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.28) 65%, rgba(9,9,11,0.15) 100%)",
                      }}
                    />

                    <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/55 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: themeMeta.swatchPrimary }}
                        />
                        {sysMeta.shortName}
                      </span>

                      {isStoryteller ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-950/70 px-2 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-md">
                          <Crown className="h-3 w-3 text-amber-400" strokeWidth={1.75} />
                          Mestre
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-lg border border-white/10 bg-black/55 px-2 py-0.5 text-[11px] font-medium text-zinc-300 backdrop-blur-md">
                          Jogador
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="line-clamp-1 text-base font-semibold text-[var(--text-primary)] group-hover:text-white">
                          {camp.name}
                        </h2>
                        {camp.ecdiseCaseUrl ? (
                          <span className="shrink-0 rounded-md border border-cyan-500/30 bg-cyan-950/50 px-1.5 py-0.5 text-[10px] font-medium text-cyan-200">
                            Ecdise
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {camp.description || sysMeta.tagline}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {camp.memberIds?.length ?? 1} membro(s)
                      </span>
                      {isStoryteller ? (
                        <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                          {camp.inviteCode}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)] transition group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]">
                          Abrir mesa <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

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

          {/* 6 Independent Visual Theme Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Tema visual (independente do sistema)
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                6 presets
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
    </div>
  );
}
