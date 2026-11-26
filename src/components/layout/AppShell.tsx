"use client";

import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  Copy,
  Crown,
  FileSearch,
  FileText,
  FolderArchive,
  LogOut,
  Map as MapIcon,
  MapPin,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError, logoutUser } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { CAMPAIGN_THEMES, getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignRole } from "@/lib/v5/types";

interface AppShellProps {
  campaign: Campaign;
  role: CampaignRole;
  children: ReactNode;
}

export function AppShell({ campaign, role, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { pushToast } = useToast();
  const [copied, setCopied] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editName, setEditName] = useState(campaign.name);
  const [editTheme, setEditTheme] = useState<CampaignTheme>(
    campaign.theme ?? "gothic_crimson"
  );
  const [editEcdiseUrl, setEditEcdiseUrl] = useState(campaign.ecdiseCaseUrl ?? "");
  const [savingSettings, setSavingSettings] = useState(false);

  const isStoryteller = role === "storyteller";
  const base = `/c/${campaign.id}`;
  const activeTheme: CampaignTheme = campaign.theme ?? "gothic_crimson";
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");

  const navItems = [
    ...(isStoryteller
      ? [
          {
            href: `${base}/session`,
            label: "Escudo do Mestre",
            mobileLabel: "Sessão",
            icon: Shield,
            phaseBadge: null,
          },
        ]
      : []),
    {
      href: `${base}/characters`,
      label: isStoryteller ? "Fichas da Mesa" : "Minha Ficha",
      mobileLabel: "Fichas",
      icon: FileText,
      phaseBadge: null,
    },
    {
      href: `${base}/documents`,
      label: "Documentos & Pistas",
      mobileLabel: "Docs",
      icon: FolderArchive,
      phaseBadge: null,
    },
    {
      href: `${base}/board`,
      label: "Quadro Ecdise",
      mobileLabel: "Quadro",
      icon: FileSearch,
      phaseBadge: null,
    },
    {
      href: `${base}/npcs`,
      label: "Acervo de NPCs",
      mobileLabel: "NPCs",
      icon: Users,
      phaseBadge: "Fase 2",
    },
    {
      href: `${base}/factions`,
      label: "Facções",
      mobileLabel: "Facções",
      icon: Building2,
      phaseBadge: "Fase 2",
    },
    {
      href: `${base}/locations`,
      label: "Locais Importantes",
      mobileLabel: "Locais",
      icon: MapPin,
      phaseBadge: "Fase 2",
    },
    {
      href: `${base}/diary`,
      label: "Diário de Sessões",
      mobileLabel: "Diário",
      icon: BookOpen,
      phaseBadge: "Fase 3",
    },
  ];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(campaign.inviteCode);
      setCopied(true);
      pushToast({
        title: "Código copiado!",
        description: `Compartilhe "${campaign.inviteCode}" com os jogadores.`,
        variant: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
    }
  };

  const handleOpenSettings = () => {
    setEditName(campaign.name);
    setEditTheme(campaign.theme ?? "gothic_crimson");
    setEditEcdiseUrl(campaign.ecdiseCaseUrl ?? "");
    setSettingsOpen(true);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (editEcdiseUrl.trim() && !isValidEcdiseUrl(editEcdiseUrl)) {
      pushToast({
        title: "URL inválida",
        description: "Informe uma URL http:// ou https:// válida para o Arquivo-Ecdise.",
        variant: "error",
      });
      return;
    }
    setSavingSettings(true);
    try {
      await updateCampaignSettings(campaign.id, {
        name: editName.trim() || campaign.name,
        theme: editTheme,
        ecdiseCaseUrl: editEcdiseUrl.trim() || null,
      });
      pushToast({ title: "Crônica atualizada!", variant: "success" });
      setSettingsOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar configurações",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/login");
  };

  return (
    <div
      data-theme={activeTheme}
      className="gothic-backdrop flex min-h-screen flex-col md:flex-row"
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col border-r border-[#2a2a2e] bg-[#121214]/95 md:flex">
        <div className="border-b border-[#2a2a2e] p-4">
          <div className="mb-3 flex items-center justify-between">
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Trocar Crônica
            </Link>
            {isStoryteller ? (
              <button
                type="button"
                onClick={handleOpenSettings}
                title="Configurar crônica, tema e link Ecdise"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="min-w-0">
            <p className="font-display truncate text-sm font-bold text-zinc-100">
              {campaign.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
              <span>{sysMeta.shortName}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {isStoryteller ? (
                  <>
                    <Crown className="h-3 w-3 text-amber-400" />
                    Mestre
                  </>
                ) : (
                  "Jogador"
                )}
              </span>
            </div>
          </div>

          {isStoryteller ? (
            <button
              type="button"
              onClick={handleCopyCode}
              className="mt-3 flex w-full items-center justify-between rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-300 transition hover:border-[var(--accent-primary)]"
            >
              <span className="text-zinc-500">Convite:</span>
              <span className="font-mono-num flex items-center gap-1.5 font-semibold text-zinc-100">
                {campaign.inviteCode}
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-zinc-500" />
                )}
              </span>
            </button>
          ) : null}
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navegação da crônica">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-white shadow-inner"
                    : "border border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-zinc-100" : "text-zinc-500"
                    )}
                  />
                  {item.label}
                </span>
                {item.phaseBadge ? (
                  <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-500">
                    {item.phaseBadge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <Link
            href={`${base}/map`}
            aria-disabled="true"
            className={cn(
              "mt-3 flex items-center justify-between rounded-xl border border-dashed border-[#2a2a2e] px-3 py-2.5 text-sm text-zinc-500 transition hover:border-zinc-700 hover:text-zinc-400",
              pathname === `${base}/map` && "border-zinc-600 bg-zinc-900/50 text-zinc-300"
            )}
          >
            <span className="flex items-center gap-2.5">
              <MapIcon className="h-4 w-4 text-zinc-600" />
              Mapa de Territórios
            </span>
            <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-500">
              Em Breve
            </span>
          </Link>
        </nav>

        <div className="border-t border-[#2a2a2e] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
          >
            <LogOut className="h-4 w-4 text-zinc-500" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#2a2a2e] bg-[#121214]/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/campaigns"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2a2a2e] bg-zinc-950 text-zinc-300"
            aria-label="Voltar para crônicas"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="font-display truncate text-sm font-bold text-zinc-100">
              {campaign.name}
            </p>
            <p className="text-[11px] text-zinc-400">
              {sysMeta.shortName} · {isStoryteller ? "Mestre" : "Jogador"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isStoryteller ? (
            <>
              <button
                type="button"
                onClick={handleCopyCode}
                className="font-mono-num inline-flex items-center gap-1 rounded-lg border border-[#2a2a2e] bg-zinc-950 px-2 py-1.5 text-[11px] text-zinc-200"
              >
                {campaign.inviteCode}
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              </button>
              <button
                type="button"
                onClick={handleOpenSettings}
                aria-label="Configurar crônica"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2a2e] bg-zinc-950 text-zinc-300"
              >
                <Settings className="h-4 w-4" />
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2a2e] bg-zinc-950 text-zinc-400"
            aria-label="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-24 md:pb-10">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Menu rápido mobile"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#2a2a2e] bg-[#121214]/95 px-1 py-1.5 backdrop-blur-md md:hidden"
      >
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-13 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition",
                active ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              )}
              style={active ? { color: "var(--accent-secondary)" } : undefined}
            >
              <Icon className="h-5 w-5" />
              <span>{item.mobileLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Storyteller Campaign Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Configurações da Crônica"
        subtitle="Ajuste o nome, tema visual e o vínculo com o Arquivo-Ecdise."
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Nome da Crônica</label>
            <input
              type="text"
              required
              maxLength={120}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Tema Visual</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {CAMPAIGN_THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setEditTheme(th.id)}
                  className={cn(
                    "rounded-xl border p-2.5 text-left text-xs",
                    editTheme === th.id
                      ? "border-zinc-200 bg-zinc-900 font-semibold text-white"
                      : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-400"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: th.swatchPrimary }}
                    />
                    {th.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              URL do Caso no Arquivo-Ecdise
            </label>
            <input
              type="url"
              value={editEcdiseUrl}
              onChange={(e) => setEditEcdiseUrl(e.target.value)}
              placeholder="https://.../case/seu-id"
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-xl bg-[#8a0303] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {savingSettings ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
