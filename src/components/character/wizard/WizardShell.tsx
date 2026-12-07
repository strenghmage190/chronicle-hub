"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { ORDEM_PAPERS } from "@/lib/systems/ordemAssets";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import { WOD_LOGOS } from "@/lib/v5/wodAssets";

export type WizardMode = "guided" | "quick";

export interface WizardStepDef {
  id: string;
  label: string;
}

interface WizardShellProps {
  open: boolean;
  onClose: () => void;
  system: CampaignSystem;
  title: string;
  subtitle?: string;
  mode: WizardMode;
  onModeChange: (mode: WizardMode) => void;
  steps: readonly WizardStepDef[];
  stepIndex: number;
  onStepChange: (index: number) => void;
  warnings?: string[];
  ruleErrors?: string[];
  stepErrors?: Record<string, string[]>;
  isStoryteller?: boolean;
  allowHouseRules?: boolean;
  onToggleHouseRules?: (next: boolean) => void;
  canSubmit?: boolean;
  submitting?: boolean;
  submitLabel?: string;
  secondaryAction?: ReactNode;
  onSubmit: () => void;
  backdropUrl?: string | null;
  watermarkSrc?: string | null;
  watermarkIsMask?: boolean;
  livePreview?: ReactNode;
  children: ReactNode;
}

interface SystemSkin {
  badge: string;
  defaultBackdrop: string;
  headerClass: string;
  titleClass: string;
  activeStepClass: string;
  accentButtonClass: string;
  previewBorderClass: string;
  vignetteClass: string;
}

const SYSTEM_SKINS: Record<Exclude<CampaignSystem, "beyonders">, SystemSkin> = {
  vtm_v5: {
    badge: "CÓDICE // RITUAL DO ABRAÇO",
    defaultBackdrop: "/images/themes/crimson-gothic.jpg",
    headerClass: "border-b border-amber-500/20 bg-gradient-to-r from-red-950/75 via-[#14090c]/90 to-amber-950/35",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-400/75 bg-amber-500/15 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.18)]",
    accentButtonClass: "btn-accent",
    previewBorderClass: "border-amber-500/30",
    vignetteClass: "from-[#0c0508]/85 via-[#12070b]/80 to-[#090406]/95",
  },
  vtm_v20: {
    badge: "CÓDICE V20 // ABRAÇO CLÁSSICO",
    defaultBackdrop: "/images/themes/crimson-gothic.jpg",
    headerClass: "border-b border-amber-500/20 bg-gradient-to-r from-rose-950/75 via-[#130911]/90 to-amber-950/35",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-400/75 bg-amber-500/15 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.18)]",
    accentButtonClass: "btn-accent",
    previewBorderClass: "border-amber-500/30",
    vignetteClass: "from-[#0c050a]/85 via-[#110710]/80 to-[#090409]/95",
  },
  ordem_paranormal: {
    badge: "CONFIDENCIAL // ORDO REALITAS",
    defaultBackdrop: "/images/themes/terminal-ecdise.jpg",
    headerClass: "border-b border-emerald-500/25 bg-gradient-to-r from-emerald-950/65 via-[#09110e]/90 to-zinc-950/85",
    titleClass: "font-mono tracking-wide text-emerald-100",
    activeStepClass: "border-emerald-400/75 bg-emerald-500/15 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.18)]",
    accentButtonClass:
      "bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.25)]",
    previewBorderClass: "border-emerald-500/30",
    vignetteClass: "from-[#060b09]/85 via-[#08100d]/82 to-[#050807]/95",
  },
  assimilacao: {
    badge: "REGISTRO // INFECTADO",
    defaultBackdrop: "/images/themes/assimilacao.jpg",
    headerClass: "border-b border-amber-600/25 bg-gradient-to-r from-stone-950/85 via-[#16140d]/90 to-amber-950/45",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-500/75 bg-amber-500/15 text-amber-100 shadow-[0_0_16px_rgba(217,119,6,0.18)]",
    accentButtonClass:
      "bg-amber-600 text-stone-950 font-bold hover:bg-amber-500 shadow-[0_0_20px_rgba(217,119,6,0.25)]",
    previewBorderClass: "border-amber-600/30",
    vignetteClass: "from-[#0d0d09]/85 via-[#13120c]/80 to-[#090906]/95",
  },
  generic: {
    badge: "BLUEPRINT // FORJA DE FICHA",
    defaultBackdrop: "/images/themes/chronicle-obsidian.jpg",
    headerClass: "border-b border-sky-400/20 bg-gradient-to-r from-sky-950/65 via-[#0b121b]/90 to-slate-950/85",
    titleClass: "font-display text-sky-100",
    activeStepClass: "border-sky-400/75 bg-sky-500/15 text-sky-100 shadow-[0_0_16px_rgba(14,165,233,0.18)]",
    accentButtonClass:
      "bg-sky-600 text-white hover:bg-sky-500 shadow-[0_0_20px_rgba(14,165,233,0.25)]",
    previewBorderClass: "border-sky-400/30",
    vignetteClass: "from-[#070b12]/85 via-[#0a1019]/82 to-[#06090f]/95",
  },
};

export function WizardShell({
  open,
  onClose,
  system,
  title,
  subtitle,
  mode,
  onModeChange,
  steps,
  stepIndex,
  onStepChange,
  warnings = [],
  ruleErrors = [],
  stepErrors,
  isStoryteller = false,
  allowHouseRules = false,
  onToggleHouseRules,
  canSubmit = true,
  submitting = false,
  secondaryAction,
  submitLabel = "Finalizar Ficha",
  onSubmit,
  backdropUrl,
  watermarkSrc,
  watermarkIsMask = false,
  livePreview,
  children,
}: WizardShellProps) {
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const activeIssues = ruleErrors.length > 0 ? ruleErrors : warnings;
  const hasBlockingIssues = mode === "guided" && !allowHouseRules && ruleErrors.length > 0;

  return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const skin = SYSTEM_SKINS[system === "beyonders" ? "generic" : system];
  const isLastStep = stepIndex >= steps.length - 1;
  const resolvedBackdrop = backdropUrl || skin.defaultBackdrop;
  const isVampire = system === "vtm_v5" || system === "vtm_v20";

  const activeIssues = ruleErrors.length > 0 ? ruleErrors : warnings;
  const hasBlockingIssues = mode === "guided" && !allowHouseRules && ruleErrors.length > 0;

  return (
    <div
      data-system={system==="vtm_v5"?"vtm":system==="ordem_paranormal"?"ordem":system}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)]"
    >
      {/* Atmospheric Backdrop Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedBackdrop}
          alt=""
          className="h-full w-full scale-105 object-cover opacity-35"
        />
        <div
          className={cn(
            "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,6,10,0.40)_0%,rgba(8,6,10,0.72)_65%,rgba(6,4,8,0.92)_100%)]"
          )}
        />

        {/* System-specific subtle overlays */}
        {isVampire ? (
          <>
            <div
              className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(245,158,11,0.35) 1px, transparent 1px), radial-gradient(rgba(185,28,28,0.3) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
                backgroundPosition: "0 0, 12px 12px",
              }}
            />
            <div className="absolute left-3 top-3 h-10 w-10 border-l-2 border-t-2 border-amber-500/45" />
            <div className="absolute right-3 top-3 h-10 w-10 border-r-2 border-t-2 border-amber-500/45" />
            <div className="absolute bottom-3 left-3 h-10 w-10 border-b-2 border-l-2 border-amber-500/45" />
            <div className="absolute bottom-3 right-3 h-10 w-10 border-b-2 border-r-2 border-amber-500/45" />
          </>
        ) : null}

        {system === "ordem_paranormal" ? (
          <>
            <div
              className="absolute inset-0 opacity-[0.14] mix-blend-soft-light"
              style={{
                backgroundImage: `url(${ORDEM_PAPERS[0]})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div className="absolute left-4 top-4 h-6 w-6 border-l-2 border-t-2 border-emerald-400/45" />
            <div className="absolute right-4 top-4 h-6 w-6 border-r-2 border-t-2 border-emerald-400/45" />
          </>
        ) : null}

        {system === "assimilacao" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="absolute -bottom-10 -left-10 h-72 w-72 text-amber-500/15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M10 190 C40 140, 70 120, 120 80 M40 160 C60 155, 85 165, 110 140 M70 120 C65 95, 80 70, 100 50" />
          </svg>
        ) : null}

        {system === "generic" ? (
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(56,189,248,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.45) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
        ) : null}
      </div>

      {/* Header */}
      <header className={cn("relative z-10 shrink-0 px-4 py-3 sm:px-6", skin.headerClass)}>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {isVampire ? (
              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-black/45 sm:flex">
                <WodSymbol src={WOD_LOGOS.vtmAnkhWhite} className="h-6 w-6 text-amber-300" />
              </div>
            ) : null}
            <div className="min-w-0">
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                <Sparkles className="h-3 w-3 text-amber-400" />
                {skin.badge}
              </div>
              <h2 className={cn("truncate text-lg font-bold sm:text-xl", skin.titleClass)}>
                {title}
              </h2>
              {subtitle ? (
                <p className="hidden truncate text-xs text-[var(--text-secondary)] sm:block">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/15 bg-black/45 p-1">
              <button
                type="button"
                onClick={() => onModeChange("guided")}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition",
                  mode === "guided"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-white"
                )}
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Criação</span> Guiada
              </button>
              <button
                type="button"
                onClick={() => onModeChange("quick")}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition",
                  mode === "quick"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-white"
                )}
              >
                <Zap className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Criação</span> Rápida
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar estúdio de criação"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Esc</span>
            </button>
          </div>
        </div>

        {/* Full-visibility Stepper (wrap on md+, scrollable on <md) */}
        {mode === "guided" && steps.length > 0 ? (
          <div className="mx-auto mt-3 flex max-w-[1440px] flex-nowrap gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            {steps.map((step, idx) => {
              const active = idx === stepIndex;
              const passed = idx < stepIndex;
              const hasStepError =
                mode === "guided" && !allowHouseRules && (stepErrors?.[step.id]?.length ?? 0) > 0;
              const activeIssues = ruleErrors.length > 0 ? ruleErrors : warnings;
  const hasBlockingIssues = mode === "guided" && !allowHouseRules && ruleErrors.length > 0;

  return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onStepChange(idx)}
                  className={cn(
                    "inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                    active
                      ? skin.activeStepClass
                      : passed
                        ? "border-white/20 bg-white/[0.07] text-[var(--text-primary)]"
                        : "border-white/10 bg-black/35 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  )}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/40 text-[10px] font-bold">
                    {system==="vtm_v5"?["I","II","III","IV","V","VI","VII","VIII"][idx]:idx+1}
                  </span>
                  <span className="whitespace-nowrap">{step.label}</span>
                  {hasStepError ? (
                    <span
                      title={stepErrors?.[step.id]?.[0]}
                      className="h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.85)]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* Mobile Collapsible Live Preview Bar */}
      {livePreview || activeIssues.length > 0 || mode === "guided" ? (
        <div className="relative z-10 shrink-0 border-b border-white/10 bg-black/55 px-4 py-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobilePreviewOpen((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold text-[var(--text-primary)]"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              {system === "vtm_v5" ? "Efígie do Sangue" : "Resumo Vivo da Ficha"}
              {activeIssues.length > 0 ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px]",
                    hasBlockingIssues
                      ? "border-red-500/45 bg-red-950/60 text-red-200"
                      : "border-amber-500/40 bg-amber-950/60 text-amber-200"
                  )}
                >
                  <AlertTriangle className="h-3 w-3" /> {activeIssues.length}
                </span>
              ) : mode === "guided" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[10px] text-emerald-200">
                  <CheckCircle2 className="h-3 w-3" /> OK
                </span>
              ) : null}
            </span>
            {mobilePreviewOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {mobilePreviewOpen ? (
            <div className="mt-2.5 max-h-64 space-y-2.5 overflow-y-auto pb-1">
              {livePreview}
              {activeIssues.length > 0 ? (
                <div
                  className={cn(
                    "rounded-xl border p-2.5 text-[11px] space-y-1",
                    hasBlockingIssues
                      ? "border-red-500/35 bg-red-950/40 text-red-200"
                      : "border-amber-500/30 bg-amber-950/40 text-amber-200"
                  )}
                >
                  {activeIssues.map((w, idx) => (
                    <p key={idx}>• {w}</p>
                  ))}
                </div>
              ) : null}
              {isStoryteller && mode === "guided" && onToggleHouseRules ? (
                <button
                  type="button"
                  onClick={() => onToggleHouseRules(!allowHouseRules)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-[11px] font-medium transition",
                    allowHouseRules
                      ? "border-amber-400/50 bg-amber-950/45 text-amber-200"
                      : "border-white/15 bg-black/40 text-[var(--text-secondary)]"
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Regras da Casa (Narrador)
                  </span>
                  <span>{allowHouseRules ? "Ativo" : "Desativado"}</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 2-Column Studio Body */}
      <div className="relative z-10 mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main Creation Area */}
        <main className="min-h-0 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
          {children}
        </main>

        {/* Right Live Preview Column (Desktop) */}
        <aside className="relative hidden min-h-0 flex-col gap-4 overflow-y-auto overflow-x-hidden border-l border-white/10 bg-black/35 p-5 backdrop-blur-[2px] lg:flex">
          {watermarkSrc ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.10]">
              {watermarkIsMask ? (
                <WodSymbol src={watermarkSrc} className="h-64 w-64 text-amber-200" />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={watermarkSrc} alt="" className="h-60 w-60 object-contain" />
              )}
            </div>
          ) : null}
          <div
            className={cn(
              "rpg-panel relative z-10 space-y-3 rounded-2xl border bg-black/45 p-4 backdrop-blur-[2px]",
              skin.previewBorderClass
            )}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {system === "vtm_v5" ? "Efígie do Sangue" : "Resumo Vivo da Ficha"}
              </span>
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            </div>
            {livePreview ?? (
              <p className="text-xs text-[var(--text-muted)]">
                Preencha os campos ao lado para visualizar a ficha em tempo real.
              </p>
            )}
          </div>

          {mode === "guided" ? (
            activeIssues.length > 0 ? (
              <div
                className={cn(
                  "rounded-2xl border p-3.5 text-xs space-y-1.5",
                  hasBlockingIssues
                    ? "border-red-500/35 bg-red-950/35 text-red-200"
                    : "border-amber-500/30 bg-amber-950/35 text-amber-200"
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-1.5 font-semibold",
                    hasBlockingIssues ? "text-red-300" : "text-amber-300"
                  )}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    {hasBlockingIssues ? "Regras do Sistema" : "Regras da Casa Ativas"}
                  </span>
                </div>
                {activeIssues.map((w, idx) => (
                  <p key={idx} className="text-[11px] leading-relaxed">
                    • {w}
                  </p>
                ))}
                <p
                  className={cn(
                    "pt-1 text-[10px]",
                    hasBlockingIssues ? "text-red-300/80" : "text-amber-300/75"
                  )}
                >
                  {hasBlockingIssues
                    ? "Corrija as pendências acima para finalizar a ficha."
                    : "Regras da Casa ativas — bloqueio desativado pelo Narrador."}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Ficha dentro das regras do sistema</span>
              </div>
            )
          ) : null}

          {isStoryteller && mode === "guided" && onToggleHouseRules ? (
            <button
              type="button"
              onClick={() => onToggleHouseRules(!allowHouseRules)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition",
                allowHouseRules
                  ? "border-amber-400/50 bg-amber-950/40 text-amber-200"
                  : "border-white/10 bg-black/35 text-[var(--text-secondary)] hover:border-white/25 hover:text-white"
              )}
            >
              <span className="inline-flex items-center gap-2">
                <ShieldAlert className="h-3.5 w-3.5" />
                Regras da Casa (Narrador)
              </span>
              <span className="text-[11px] font-semibold">
                {allowHouseRules ? "Liberado" : "Estrito"}
              </span>
            </button>
          ) : null}
        </aside>
      </div>

      {/* Fixed Studio Footer */}
      <footer className="relative z-10 shrink-0 border-t border-white/10 bg-black/80 py-3 pl-14 pr-4 backdrop-blur-md sm:pl-16 sm:pr-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div>
            {mode === "guided" && stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                className="btn-ghost-glass inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-medium"
              >
                <ChevronLeft className="h-4 w-4" />
                Voltar
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost-glass inline-flex min-h-[44px] items-center rounded-xl px-4 text-xs font-medium"
              >
                Cancelar
              </button>
            )}
          </div>

          {mode === "guided" && steps.length > 0 ? (
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Etapa {stepIndex + 1} de {steps.length} — {steps[stepIndex]?.label}
            </span>
          ) : (
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Modo Rápido
            </span>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            {secondaryAction}
            {mode === "guided" && !isLastStep ? (
              <button
                type="button"
                onClick={() => onStepChange(Math.min(steps.length - 1, stepIndex + 1))}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 text-xs font-semibold transition",
                  skin.accentButtonClass
                )}
              >
                Próximo
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSubmit || submitting}
                onClick={onSubmit}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:border disabled:border-white/25 disabled:bg-zinc-800/85 disabled:text-zinc-200 disabled:opacity-60 disabled:shadow-none",
                  skin.accentButtonClass
                )}
              >
                {submitting ? "Criando..." : submitLabel}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
