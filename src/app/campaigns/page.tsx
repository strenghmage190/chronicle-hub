"use client";

import {
  ArrowRight,
  BookOpenCheck,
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
  const [campaignTheme, setCampaignTheme] = useState<CampaignTheme>("gothic_crimson");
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
          title: "Erro ao carregar crônicas",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [user, pushToast]);

  const handleSystemChange = (nextSystem: CampaignSystem) => {
    setCampaignSystem(nextSystem);
    setCampaignTheme(getSystemMeta(nextSystem).defaultTheme);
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
        ecdiseCaseUrl: ecdiseCaseUrl.trim() || null,
      });
      pushToast({
        title: "Crônica criada!",
        description: `Código de convite: ${created.inviteCode}`,
        variant: "success",
      });
      setCreateOpen(false);
      setCampaignName("");
      setCampaignDesc("");
      setEcdiseCaseUrl("");
      router.push(`/c/${created.id}/session`);
    } catch (err) {
      pushToast({
        title: "Não foi possível criar a crônica",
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
        title: `Bem-vindo à crônica "${joined.name}"`,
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
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-400 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-14">
      <div className="relative overflow-hidden border-b border-[#2a2a2e]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/images/campaign-banner.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0d0d0d]/50 via-[#0d0d0d]/75 to-[#0d0d0d]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-zinc-700/70 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-200">
              <BookOpenCheck className="h-3.5 w-3.5 text-zinc-300" />
              Chronicle Hub · Multi-Sistema
            </div>
            <h1 className="font-display text-3xl font-bold tracking-wide text-zinc-100 sm:text-4xl">
              Suas Crônicas e Mesas
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Conectado como{" "}
              <span className="font-semibold text-zinc-200">
                {user.displayName || user.email}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8a0303] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition hover:bg-red-800"
            >
              <Plus className="h-4 w-4" />
              Nova Crônica (Mestre)
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2a2a2e] bg-[#161618]/90 px-3.5 py-2.5 text-sm text-zinc-300 hover:border-zinc-500 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto mt-6 max-w-5xl space-y-6 px-4 sm:px-6">
        {!isConfigured ? <FirebaseSetupBanner /> : null}

        <section className="rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-5 shadow-xl">
          <form
            onSubmit={handleJoinCampaign}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="invite-code"
                className="flex items-center gap-2 text-xs font-semibold tracking-wider text-zinc-300 uppercase"
              >
                <KeyRound className="h-3.5 w-3.5 text-violet-400" />
                Entrar como Jogador com Código de Convite
              </label>
              <input
                id="invite-code"
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Ex.: NOITE-7K4M"
                className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3.5 py-2.5 text-sm tracking-wider text-zinc-100 uppercase placeholder:text-zinc-600 focus:border-violet-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={joining || !inviteCode.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-600/60 bg-violet-950/60 px-5 py-2.5 text-sm font-semibold text-violet-100 transition hover:bg-violet-900/70 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {joining ? "Entrando..." : "Entrar na Crônica"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </section>

        {fetching ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]"
              />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
            <p className="font-display text-lg text-zinc-200">
              Nenhuma crônica encontrada ainda
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
              Se você é o Mestre da mesa, clique em <strong className="text-zinc-200">Nova Crônica</strong>{" "}
              para escolher o sistema (Vampiro V5, Ordem Paranormal ou Sistema Livre) e gerar o código de convite.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {campaigns.map((camp) => {
              const isStoryteller = camp.storytellerId === user.uid;
              const targetHref = isStoryteller
                ? `/c/${camp.id}/session`
                : `/c/${camp.id}/characters`;
              const sysMeta = getSystemMeta(camp.system ?? "vtm_v5");
              const themeMeta = getThemeMeta(camp.theme ?? "gothic_crimson");

              return (
                <Link
                  key={camp.id}
                  href={targetHref}
                  className="group flex flex-col justify-between rounded-2xl border border-[#2a2a2e] bg-[#161618] p-5 transition hover:border-zinc-500 hover:bg-[#1a1a1d]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl font-semibold text-zinc-100 group-hover:text-white">
                          {camp.name}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: themeMeta.swatchPrimary }}
                            />
                            {sysMeta.shortName}
                          </span>
                          {camp.ecdiseCaseUrl ? (
                            <span className="rounded-full border border-cyan-800/60 bg-cyan-950/50 px-2 py-0.5 text-[10px] font-medium text-cyan-200">
                              Arquivo-Ecdise
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {isStoryteller ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-700/60 bg-amber-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                          <Crown className="h-3 w-3 text-amber-400" />
                          Mestre
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-violet-700/50 bg-violet-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
                          Jogador
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-sm text-zinc-400">
                      {camp.description || sysMeta.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#2a2a2e] pt-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-zinc-500" />
                      {camp.memberIds?.length ?? 1} participante(s)
                    </span>
                    {isStoryteller ? (
                      <span className="font-mono-num text-zinc-300">
                        Convite: <strong className="text-zinc-100">{camp.inviteCode}</strong>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-zinc-300 transition group-hover:translate-x-0.5">
                        Abrir mesa <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Criar Nova Crônica"
        subtitle="Escolha o sistema de regras, tema visual e vínculo opcional com o Arquivo-Ecdise."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="camp-name" className="text-xs font-medium text-zinc-300">
              Nome da Crônica
            </label>
            <input
              id="camp-name"
              type="text"
              required
              maxLength={120}
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="Ex.: Operação Tenebris / São Paulo à Noite"
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Sistema de RPG</span>
            <div className="grid gap-2">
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
                        ? "border-red-700/80 bg-[#8a0303]/15"
                        : "border-[#2a2a2e] bg-[#0d0d0d] hover:border-zinc-600"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-100">{sys.name}</span>
                      <span className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400">
                        {sys.accentLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{sys.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Tema Visual da Campanha</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {CAMPAIGN_THEMES.map((th) => {
                const selected = campaignTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setCampaignTheme(th.id)}
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition",
                      selected
                        ? "border-zinc-300 bg-zinc-900"
                        : "border-[#2a2a2e] bg-[#0d0d0d] hover:border-zinc-600"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: th.swatchPrimary }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: th.swatchSecondary }}
                      />
                      <span className="text-xs font-semibold text-zinc-100">{th.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="camp-ecdise" className="text-xs font-medium text-zinc-300">
              Link do Caso no Arquivo-Ecdise (opcional)
            </label>
            <input
              id="camp-ecdise"
              type="url"
              value={ecdiseCaseUrl}
              onChange={(e) => setEcdiseCaseUrl(e.target.value)}
              placeholder="https://seu-arquivo-ecdise.../case/..."
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="camp-desc" className="text-xs font-medium text-zinc-300">
              Sinopse / Ambientação (opcional)
            </label>
            <textarea
              id="camp-desc"
              rows={2}
              maxLength={2000}
              value={campaignDesc}
              onChange={(e) => setCampaignDesc(e.target.value)}
              placeholder="Breve descrição da campanha..."
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating || !campaignName.trim()}
              className="rounded-xl bg-[#8a0303] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {creating ? "Criando..." : "Criar Crônica"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
