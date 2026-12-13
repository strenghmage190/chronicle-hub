"use client";

import { Check, ChevronsUpDown, Copy, Crown, Grid2X2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { subscribeUserCampaigns } from "@/lib/firebase/campaigns";
import { getSystemMeta, getThemeMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";

interface CampaignSwitcherProps {
  campaign: Campaign;
  member: CampaignMember;
  onNavigate?: () => void;
}

export function CampaignSwitcher({
  campaign,
  member,
  onNavigate,
}: CampaignSwitcherProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [open, setOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");
  const themeMeta = getThemeMeta(campaign.system === "assimilacao" ? "assimilacao-overgrown" : campaign.theme);
  const initial = campaign.name.trim().slice(0, 2).toUpperCase() || "CH";

  useEffect(() => {
    if (!open || !user) return;
    const unsub = subscribeUserCampaigns(
      user.uid,
      (list) => setCampaigns(list),
      () => {}
    );
    return () => unsub();
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(campaign.inviteCode);
      setCopied(true);
      pushToast({
        title: "Código copiado!",
        description: `Convite "${campaign.inviteCode}" pronto para enviar aos jogadores.`,
        variant: "success",
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
    }
  };

  const handleSwitchCampaign = (target: Campaign) => {
    setOpen(false);
    onNavigate?.();
    if (target.id === campaign.id) return;
    const isTargetGm = target.storytellerId === user?.uid;
    router.push(isTargetGm ? `/c/${target.id}/session` : `/c/${target.id}/characters`);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex w-full items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/90 p-2 text-left transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]"
      >
        <div
          className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)]"
          style={{
            backgroundColor: themeMeta.swatchBg,
            backgroundImage: `linear-gradient(135deg, ${themeMeta.swatchPrimary}55, ${themeMeta.swatchBg})`,
          }}
        >
          {campaign.wallpaperUrl ? (
            <img
              src={campaign.wallpaperUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display text-xs font-semibold text-white">
              {initial}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-display truncate text-[13px] font-semibold leading-tight text-[var(--text-primary)]">
            {campaign.name}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] leading-none text-[var(--text-muted)]">
            <span className="truncate">{sysMeta.shortName}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[var(--text-secondary)]">
              {isStoryteller ? (
                <>
                  <Crown className="h-3 w-3 text-amber-400" strokeWidth={1.75} />
                  Mestre
                </>
              ) : (
                "Jogador"
              )}
            </span>
          </div>
        </div>

        <ChevronsUpDown
          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
          strokeWidth={1.75}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Selecionar campanha"
          className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]/95 p-1.5 shadow-2xl backdrop-blur-xl"
        >
          <div className="max-h-60 space-y-0.5 overflow-y-auto">
            {(campaigns.length > 0 ? campaigns : [campaign]).map((item) => {
              const active = item.id === campaign.id;
              const itemTheme = getThemeMeta(item.theme);
              const itemSys = getSystemMeta(item.system ?? "vtm_v5");
              const itemInitial = item.name.trim().slice(0, 2).toUpperCase() || "CH";

              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSwitchCampaign(item)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                  )}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--border)]"
                    style={{
                      backgroundColor: itemTheme.swatchBg,
                      backgroundImage: `linear-gradient(135deg, ${itemTheme.swatchPrimary}55, ${itemTheme.swatchBg})`,
                    }}
                  >
                    {item.wallpaperUrl ? (
                      <img src={item.wallpaperUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-semibold text-white">{itemInitial}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{item.name}</p>
                    <p className="truncate text-[10px] text-[var(--text-muted)]">
                      {itemSys.shortName}
                    </p>
                  </div>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 space-y-1 border-t border-[var(--border)] pt-1.5">
            {isStoryteller ? (
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
              >
                <span>Código de convite</span>
                <span className="font-mono-num inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                  {campaign.inviteCode}
                  {copied ? (
                    <Check className="copy-confirmed h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  )}
                </span>
              </button>
            ) : null}

            <Link
              href="/campaigns"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
            >
              <Grid2X2 className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              Ver todas as campanhas
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
