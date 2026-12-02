"use client";

import { AlertTriangle, ChevronLeft, ChevronRight, Sparkles, Wand2, X, Zap } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";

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
  canSubmit?: boolean;
  submitting?: boolean;
  submitLabel?: string;
  onSubmit: () => void;
  children: ReactNode;
}

interface SystemSkin {
  badge: string;
  containerClass: string;
  headerClass: string;
  titleClass: string;
  activeStepClass: string;
  accentButtonClass: string;
  backgroundStyle?: React.CSSProperties;
}

const SYSTEM_SKINS: Record<CampaignSystem, SystemSkin> = {
  vtm_v5: {
    badge: "CÓDICE // RITUAL DO ABRAÇO",
    containerClass:
      "border-amber-500/30 bg-[#120b0e] shadow-[0_24px_70px_rgba(127,29,29,0.4)]",
    headerClass:
      "border-b border-amber-500/20 bg-gradient-to-r from-red-950/55 via-[#180c10] to-amber-950/30",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-400/70 bg-amber-500/15 text-amber-200",
    accentButtonClass: "btn-accent",
  },
  vtm_v20: {
    badge: "CÓDICE V20 // ABRAÇO CLÁSSICO",
    containerClass:
      "border-amber-500/30 bg-[#110b10] shadow-[0_24px_70px_rgba(120,25,45,0.4)]",
    headerClass:
      "border-b border-amber-500/20 bg-gradient-to-r from-rose-950/55 via-[#150c14] to-amber-950/25",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-400/70 bg-amber-500/15 text-amber-200",
    accentButtonClass: "btn-accent",
  },
  ordem_paranormal: {
    badge: "DOSSIÊ // RECRUTA",
    containerClass:
      "border-emerald-500/30 bg-[#0b100e] shadow-[0_24px_70px_rgba(6,78,59,0.35)]",
    headerClass:
      "border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/45 via-[#0d1411] to-zinc-950/70",
    titleClass: "font-mono tracking-wide text-emerald-100",
    activeStepClass: "border-emerald-400/70 bg-emerald-500/15 text-emerald-200",
    accentButtonClass:
      "bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.25)]",
  },
  assimilacao: {
    badge: "REGISTRO // INFECTADO",
    containerClass:
      "border-amber-600/35 bg-[#12110c] shadow-[0_24px_70px_rgba(120,80,20,0.35)]",
    headerClass:
      "border-b border-amber-600/25 bg-gradient-to-r from-stone-900 via-[#19160e] to-amber-950/35",
    titleClass: "font-display text-amber-100",
    activeStepClass: "border-amber-500/70 bg-amber-500/15 text-amber-200",
    accentButtonClass:
      "bg-amber-600 text-stone-950 font-bold hover:bg-amber-500 shadow-[0_0_20px_rgba(217,119,6,0.25)]",
  },
  generic: {
    badge: "BLUEPRINT // FORJA DE FICHA",
    containerClass:
      "border-sky-400/30 bg-[#0b111a] shadow-[0_24px_70px_rgba(14,116,144,0.3)]",
    headerClass:
      "border-b border-sky-400/20 bg-gradient-to-r from-sky-950/45 via-[#0d1520] to-slate-950/60",
    titleClass: "font-display text-sky-100",
    activeStepClass: "border-sky-400/70 bg-sky-500/15 text-sky-200",
    accentButtonClass:
      "bg-sky-600 text-white hover:bg-sky-500 shadow-[0_0_20px_rgba(14,165,233,0.25)]",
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
  canSubmit = true,
  submitting = false,
  submitLabel = "Criar Ficha",
  onSubmit,
  children,
}: WizardShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const skin = SYSTEM_SKINS[system] ?? SYSTEM_SKINS.generic;
  const isLastStep = stepIndex >= steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-0 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "flex h-[100dvh] w-full flex-col overflow-hidden border sm:h-auto sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl",
          skin.containerClass
        )}
      >
        {/* Header */}
        <div className={cn("shrink-0 px-4 py-3.5 sm:px-6", skin.headerClass)}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                <Sparkles className="h-3 w-3 text-amber-400" />
                {skin.badge}
              </div>
              <h2 className={cn("truncate text-lg font-bold sm:text-xl", skin.titleClass)}>
                {title}
              </h2>
              {subtitle ? (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar wizard"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/30 text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-white/15 bg-black/40 p-1">
              <button
                type="button"
                onClick={() => onModeChange("guided")}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition",
                  mode === "guided"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-white"
                )}
              >
                <Wand2 className="h-3.5 w-3.5" />
                Criação Guiada
              </button>
              <button
                type="button"
                onClick={() => onModeChange("quick")}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition",
                  mode === "quick"
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-white"
                )}
              >
                <Zap className="h-3.5 w-3.5" />
                Criação Rápida
              </button>
            </div>

            {mode === "guided" && steps.length > 0 ? (
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Etapa {stepIndex + 1} de {steps.length}
              </span>
            ) : null}
          </div>

          {/* Horizontal Scrollable Stepper */}
          {mode === "guided" && steps.length > 0 ? (
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
              {steps.map((step, idx) => {
                const active = idx === stepIndex;
                const passed = idx < stepIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onStepChange(idx)}
                    className={cn(
                      "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition",
                      active
                        ? skin.activeStepClass
                        : passed
                          ? "border-white/15 bg-white/[0.06] text-[var(--text-primary)]"
                          : "border-white/10 bg-black/25 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    )}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/35 text-[10px] font-bold">
                      {idx + 1}
                    </span>
                    <span className="whitespace-nowrap">{step.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Non-blocking informative warnings */}
        {warnings.length > 0 ? (
          <div className="shrink-0 border-b border-amber-500/20 bg-amber-950/35 px-4 py-2.5 sm:px-6">
            <div className="flex items-start gap-2 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div className="space-y-0.5">
                {warnings.map((w, idx) => (
                  <p key={idx}>{w}</p>
                ))}
                <p className="text-[11px] text-amber-300/80">
                  Aviso informativo: você ainda pode criar a ficha normalmente com regras da casa.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 shrink-0 border-t border-white/10 bg-black/75 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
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

            <div className="flex items-center gap-2">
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
                    "inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
                    skin.accentButtonClass
                  )}
                >
                  {submitting ? "Criando..." : submitLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
