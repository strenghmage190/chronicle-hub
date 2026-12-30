"use client";

import { Check, Copy, Crown, Download, ExternalLink, Globe, Image as ImageIcon, Palette, RefreshCw, Sliders, Trash2, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { BeyondersPermissionsPanel } from "./BeyondersPermissionsPanel";
import { BookCover3DMockup } from "@/components/shared/BookCover3DMockup";
import {
  publishPublicChronicle,
  slugifyShareSlug,
  unpublishPublicChronicle,
} from "@/lib/firebase/publicChronicle";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { runOptimisticWrite } from "@/lib/firebase/optimisticWrite";
import {
  exportCampaignSnapshot,
  regenerateCampaignInviteCode,
  removeCampaignMember,
  subscribeCampaignMembers,
  updateCampaignMemberRole,
  updateCampaignSettings,
} from "@/lib/firebase/campaigns";
import {
  campaignThemeChoices,
  getSystemMeta,
  normalizeCampaignTheme,
} from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";
import { CAMPAIGN_INVITE_PATTERN } from "@/lib/v5/rules";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

export interface AppearancePreview {
  theme: CampaignTheme;
  wallpaperUrl: string | null;
  wallpaperOpacity: number;
  wallpaperBlur: number;
}

interface CampaignAppearanceModalProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  onPreviewChange: (preview: AppearancePreview | null) => void;
}

export function CampaignAppearanceModal({
  open,
  onClose,
  campaign,
  onPreviewChange,
}: CampaignAppearanceModalProps) {
  const { pushToast } = useToast();
  const { user } = useAuth();
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");
  const inviteActive = CAMPAIGN_INVITE_PATTERN.test(campaign.inviteCode);
  const inviteLabel = inviteActive ? campaign.inviteCode : "Convite antigo. O titular pode renová-lo em Membros & Backup.";
  const isOwner = user?.uid === campaign.storytellerId;

  const [tab, setTab] = useState<"appearance" | "general" | "members">("appearance");
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [regeneratingCode, setRegeneratingCode] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [slugEdit, setSlugEdit] = useState<{ base: string | null; value: string } | null>(null);
  const activeSlug = campaign.publicShareSlug ?? null;
  const shareSlugDraft = slugEdit?.base === activeSlug
    ? slugEdit.value
    : activeSlug ?? slugifyShareSlug(campaign.name, campaign.id);
  const [publishingPortal, setPublishingPortal] = useState(false);
  const [theme, setTheme] = useState<CampaignTheme>(
    normalizeCampaignTheme(campaign.theme, campaign.system)
  );
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(
    campaign.wallpaperUrl ?? null
  );
  const [wallpaperOpacity, setWallpaperOpacity] = useState<number>(
    campaign.wallpaperOpacity ?? 35
  );
  const [wallpaperBlur, setWallpaperBlur] = useState<number>(
    campaign.wallpaperBlur ?? 6
  );

  const [name, setName] = useState(campaign.name);
  const [description, setDescription] = useState(campaign.description ?? "");
  const [ecdiseCaseUrl, setEcdiseCaseUrl] = useState(campaign.ecdiseCaseUrl ?? "");
  const [allowPlayerHomebrew, setAllowPlayerHomebrew] = useState<boolean>(
    campaign.allowPlayerHomebrew !== false
  );
  const [copied, setCopied] = useState(false);

  // Sync draft state when modal opens
  useEffect(() => {
    if (!open) {
      onPreviewChange(null);
      return;
    }
    const nextTheme = normalizeCampaignTheme(campaign.theme, campaign.system);
    const nextUrl = campaign.wallpaperUrl ?? null;
    const nextOpacity = campaign.wallpaperOpacity ?? 35;
    const nextBlur = campaign.wallpaperBlur ?? 6;

    setTab("appearance");
    setTheme(nextTheme);
    setWallpaperUrl(nextUrl);
    setWallpaperOpacity(nextOpacity);
    setWallpaperBlur(nextBlur);
    setName(campaign.name);
    setDescription(campaign.description ?? "");
    setEcdiseCaseUrl(campaign.ecdiseCaseUrl ?? "");
    setAllowPlayerHomebrew(campaign.allowPlayerHomebrew !== false);

    onPreviewChange({
      theme: nextTheme,
      wallpaperUrl: nextUrl,
      wallpaperOpacity: nextOpacity,
      wallpaperBlur: nextBlur,
    });
  }, [
    open,
    campaign.name,
    campaign.description,
    campaign.theme,
    campaign.system,
    campaign.wallpaperUrl,
    campaign.wallpaperOpacity,
    campaign.wallpaperBlur,
    campaign.ecdiseCaseUrl,
    campaign.allowPlayerHomebrew,
    onPreviewChange,
  ]);

  // Broadcast live preview whenever appearance controls change
  useEffect(() => {
    if (!open) return;
    onPreviewChange({
      theme,
      wallpaperUrl,
      wallpaperOpacity,
      wallpaperBlur,
    });
  }, [open, theme, wallpaperUrl, wallpaperOpacity, wallpaperBlur, onPreviewChange]);

  useEffect(() => {
    if (!open) return;
    return subscribeCampaignMembers(campaign.id, setMembers);
  }, [open, campaign.id]);

  const downloadTextFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRegenerateCode = async () => {
    if (!isOwner) return;
    if (!window.confirm("Gerar um novo código de convite? O código atual deixará de funcionar.")) {
      return;
    }
    setRegeneratingCode(true);
    try {
      const nextCode = await regenerateCampaignInviteCode(campaign);
      pushToast({ title: "Novo código gerado!", description: nextCode, variant: "success" });
    } catch (err) {
      pushToast({ title: "Erro ao gerar código", description: formatFirebaseError(err), variant: "error" });
    } finally {
      setRegeneratingCode(false);
    }
  };

  const handleExport = async (format: "json" | "md") => {
    setExporting(true);
    try {
      const { json, markdown } = await exportCampaignSnapshot(campaign, isOwner && format === "json");
      const slug = campaign.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "cronica";
      if (format === "json") {
        downloadTextFile(`${slug}-backup.json`, JSON.stringify(json, null, 2), "application/json");
      } else {
        downloadTextFile(`${slug}-cronica.md`, markdown, "text/markdown");
      }
      pushToast({ title: `Backup ${format.toUpperCase()} baixado!`, variant: "success" });
    } catch (err) {
      pushToast({ title: "Erro ao exportar crônica", description: formatFirebaseError(err), variant: "error" });
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const { json } = await exportCampaignSnapshot(campaign, false);
      const { buildEditorialPdfBytes } = await import("@/lib/export/editorialPdf");
      const bytes = await buildEditorialPdfBytes(
        json as import("@/lib/export/sharedChronicle").SharedChronicle,
        campaign.journalCover
      );
      const slug = slugifyShareSlug(campaign.name, campaign.id);
      const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}-editorial.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ title: "PDF Editorial gerado!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao gerar PDF Editorial",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setExporting(false);
    }
  };

  const handlePublishPortal = async () => {
    if (!user?.uid || !isOwner) return;
    setPublishingPortal(true);
    try {
      const nextSlug = await publishPublicChronicle(campaign, user.uid, shareSlugDraft);
      setSlugEdit(null);
      pushToast({
        title: "Portal Público publicado!",
        description: `/share/${nextSlug}`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao publicar portal",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setPublishingPortal(false);
    }
  };

  const handleUnpublishPortal = async () => {
    if (!isOwner || !campaign.publicShareSlug) return;
    setPublishingPortal(true);
    try {
      await unpublishPublicChronicle(campaign.id, campaign.publicShareSlug);
      pushToast({ title: "Portal público revogado", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao revogar portal",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setPublishingPortal(false);
    }
  };

  const handleClose = () => {
    onPreviewChange(null);
    onClose();
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(campaign.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (ecdiseCaseUrl.trim() && !isValidEcdiseUrl(ecdiseCaseUrl)) {
      pushToast({
        title: "URL do Arquivo-Ecdise inválida",
        description: "Informe um endereço http:// ou https:// válido ou deixe em branco.",
        variant: "error",
      });
      setTab("general");
      return;
    }

    runOptimisticWrite(
      updateCampaignSettings(campaign.id, {
        name: name.trim() || campaign.name,
        description: description.trim(),
        theme,
        wallpaperUrl: wallpaperUrl?.trim() || null,
        wallpaperOpacity,
        wallpaperBlur,
        ecdiseCaseUrl: ecdiseCaseUrl.trim() || null,
        allowPlayerHomebrew,
      }),
      (err) => {
        pushToast({
          title: "Erro ao salvar alterações",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    pushToast({
      title: "Aparência e configurações salvas!",
      variant: "success",
    });
    onPreviewChange(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Aparência & Configurações"
      subtitle={`Personalize a atmosfera visual e as integrações de "${campaign.name}".`}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="appearance-settings-form"
            className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold"
          >
            Salvar aparência
          </button>
        </div>
      }
    >
      <form id="appearance-settings-form" onSubmit={handleSave} className="space-y-5">
        {/* Clean Tabs */}
        <div className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-1">
          <button
            type="button"
            onClick={() => setTab("appearance")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition",
              tab === "appearance"
                ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <Palette className="h-3.5 w-3.5" strokeWidth={1.75} />
            Aparência & Atmosfera
          </button>
          <button
            type="button"
            onClick={() => setTab("general")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition",
              tab === "general"
                ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <Sliders className="h-3.5 w-3.5" strokeWidth={1.75} />
            Geral & Integrações
          </button>
          <button
            type="button"
            onClick={() => setTab("members")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition",
              tab === "members"
                ? "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            )}
          >
            <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
            Membros & Backup
          </button>
        </div>

        {tab === "appearance" ? (
          <div className="space-y-5">
            {/* 6 Theme Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Tema da Campanha
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Pré-visualização ao vivo
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {campaignThemeChoices(campaign.system).map((preset) => {
                  const selected = theme === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setTheme(preset.id)}
                      className={cn(
                        "flex flex-col justify-between rounded-xl border p-3 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/15"
                            style={{ backgroundColor: preset.swatchBg }}
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: preset.swatchPrimary }}
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: preset.swatchSecondary }}
                          />
                        </div>
                        <span className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                          {preset.fontLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {preset.name}
                        </span>
                        {selected ? (
                          <Check className="h-3.5 w-3.5 text-[var(--accent-muted)]" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Wallpaper / Backdrop */}
            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[var(--accent-muted)]" strokeWidth={1.75} />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Wallpaper / Capa de Fundo Personalizada
                </span>
              </div>

              <ImageUpload
                label=""
                value={wallpaperUrl}
                onChange={setWallpaperUrl}
                placeholder="Cole uma URL de imagem ou envie via Cloudinary"
                showPreview
                aspect={16 / 9}
              />

              <div className="grid gap-4 pt-1 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="wallpaper-opacity" className="text-[var(--text-secondary)]">
                      Intensidade do fundo
                    </label>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {wallpaperOpacity}%
                    </span>
                  </div>
                  <input
                    id="wallpaper-opacity"
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    disabled={!wallpaperUrl}
                    value={wallpaperOpacity}
                    onChange={(e) => setWallpaperOpacity(Number(e.target.value))}
                    className="w-full accent-[var(--accent)] disabled:opacity-40"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="wallpaper-blur" className="text-[var(--text-secondary)]">
                      Desfoque (blur)
                    </label>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {wallpaperBlur}px
                    </span>
                  </div>
                  <input
                    id="wallpaper-blur"
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    disabled={!wallpaperUrl}
                    value={wallpaperBlur}
                    onChange={(e) => setWallpaperBlur(Number(e.target.value))}
                    className="w-full accent-[var(--accent)] disabled:opacity-40"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : tab === "general" ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="settings-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome da {sysMeta.campaignNoun}
              </label>
              <input
                id="settings-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-desc" className="block text-xs font-medium text-[var(--text-secondary)]">
                Sinopse / Ambientação
              </label>
              <textarea
                id="settings-desc"
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição exibida no lobby de campanhas..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--text-secondary)]">
                Código de convite
              </span>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2.5">
                <span className="font-mono-num text-sm font-semibold text-[var(--text-primary)]">
                  {inviteLabel}
                </span>
                <button
                  type="button"
                  disabled={!inviteActive}
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-ecdise" className="block text-xs font-medium text-[var(--text-secondary)]">
                URL do Caso no Arquivo-Ecdise
              </label>
              <input
                id="settings-ecdise"
                type="url"
                value={ecdiseCaseUrl}
                onChange={(e) => setEcdiseCaseUrl(e.target.value)}
                placeholder="https://seu-arquivo-ecdise.../case/seu-id"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <p className="text-[11px] text-[var(--text-muted)]">
                Quando preenchido, exibe o atalho &ldquo;Quadro Ecdise&rdquo; na seção Investigação do menu.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3.5 text-xs">
              <input
                type="checkbox"
                checked={allowPlayerHomebrew}
                onChange={(e) => setAllowPlayerHomebrew(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <div>
                <span className="font-semibold text-[var(--text-primary)]">
                  Permitir que jogadores puxem itens Homebrew no Wizard de criação
                </span>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Quando desmarcado, apenas o Mestre vê itens Homebrew ao criar novas fichas.
                </p>
              </div>
            </label>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Código de convite
                  </p>
                  <p className="font-mono-num text-sm font-bold text-[var(--accent-muted)]">
                    {inviteLabel}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!inviteActive}
                    onClick={handleCopyInvite}
                    className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copiar
                  </button>
                  {isOwner ? (
                    <button
                      type="button"
                      disabled={regeneratingCode}
                      onClick={() => void handleRegenerateCode()}
                      className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-amber-200 disabled:opacity-50"
                    >
                      <RefreshCw className={cn("h-3.5 w-3.5", regeneratingCode && "animate-spin")} />
                      Regenerar código
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Participantes da mesa ({members.length})
              </p>
              <div className="space-y-1.5">
                {members.map((m) => {
                  const isPrimaryOwner = m.uid === campaign.storytellerId;
                  return (
                    <div
                      key={m.uid}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                          {m.role === "storyteller" ? (
                            <Crown className="h-3.5 w-3.5 text-amber-400" />
                          ) : null}
                          <span className="truncate">{m.displayName}</span>
                          {isPrimaryOwner ? (
                            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] text-[var(--accent-muted)]">
                              Criador
                            </span>
                          ) : null}
                        </p>
                      </div>

                      {isOwner && !isPrimaryOwner ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextRole = m.role === "storyteller" ? "player" : "storyteller";
                              try {
                                await updateCampaignMemberRole(campaign.id, m.uid, nextRole);
                                pushToast({
                                  title: `${m.displayName} agora é ${nextRole === "storyteller" ? "Co-Mestre" : "Jogador"}`,
                                  variant: "success",
                                });
                              } catch (err) {
                                pushToast({ title: "Erro ao alterar papel", description: formatFirebaseError(err), variant: "error" });
                              }
                            }}
                            className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px]"
                          >
                            {m.role === "storyteller" ? "Rebaixar p/ Jogador" : "Promover a Co-Mestre"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Remover "${m.displayName}" desta campanha e trocar o código de convite?`)) return;
                              try {
                                await removeCampaignMember(campaign.id, m.uid);
                                pushToast({ title: "Membro removido e convite renovado", variant: "info" });
                              } catch (err) {
                                pushToast({ title: "Erro ao remover membro", description: formatFirebaseError(err), variant: "error" });
                              }
                            }}
                            aria-label={`Remover ${m.displayName}`}
                            className="rounded-lg border border-rose-500/35 bg-rose-950/40 p-1.5 text-rose-300 hover:bg-rose-950"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : null}
                      {isOwner && campaign.system === "beyonders" && m.role === "player" && (
                        <BeyondersPermissionsPanel campaignId={campaign.id} member={m} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Exportar & Backup da Crônica
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isOwner ? "O JSON inclui notas e rolagens secretas do mestre. Guarde o arquivo em local privado." : "Exporte os registros compartilhados da crônica."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExport("json")}
                  className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar Backup JSON
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExport("md")}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar Crônica em Markdown
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExportPdf()}
                  className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar PDF Editorial
                </button>
              </div>
            </div>

            {isOwner ? (
              <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="shrink-0">
                    <BookCover3DMockup
                      campaignName={campaign.name}
                      system={campaign.system}
                      cover={campaign.journalCover}
                      compact
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                      <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Portal público da crônica
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      A crônica é publicada para leitura, sem segredos ou NPCs ocultos. Trocar o endereço desativa o link anterior.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={shareSlugDraft}
                        disabled={publishingPortal}
                        onChange={(e) => setSlugEdit({ base: activeSlug, value: e.target.value })}
                        aria-label="Endereço do portal" placeholder="nome-da-cronica"
                        className="min-w-[180px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        disabled={publishingPortal}
                        onClick={() => void handlePublishPortal()}
                        className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                      >
                        {publishingPortal
                          ? "Publicando..."
                          : campaign.publicShareSlug
                            ? "Atualizar Portal"
                            : "Publicar Portal"}
                      </button>
                    </div>
                    {campaign.publicShareSlug ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={`/share/${campaign.publicShareSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Abrir /share/{campaign.publicShareSlug}
                        </a>
                        <button
                          type="button"
                          disabled={publishingPortal}
                          onClick={() => void handleUnpublishPortal()}
                          className="rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1 text-[11px] text-rose-300"
                        >
                          Revogar
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </form>
    </Modal>
  );
}
