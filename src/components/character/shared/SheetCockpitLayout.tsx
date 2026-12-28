"use client";
import { SheetVisibility } from "./SheetVisibility";

import { ArrowLeft, BookOpen, Dices, GitBranch, PersonStanding, Printer, Swords } from "lucide-react";
import Link from "next/link";
import { useSheetTab } from "./SheetTabs";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CockpitMobilePane = "vitals" | "center" | "skills";

interface SheetCockpitLayoutProps {
  backHref: string;
  arsenalAction?: ReactNode;
  weaponsHref?: string;
  backLabel?: string;
  onRetrySave?: () => void;
  saveStatusText?: string;
  saveDetail?: string;
  headerStatus?: ReactNode;
  visibilityAction?: ReactNode;
  canEdit?: boolean;
  isEditMode?: boolean;
  onToggleEditMode?: () => void;
  onOpenTree?: () => void;
  onOpenCompendium?: () => void;
  onOpenDice?: () => void;
  onPrint?: () => void;
  leftColumn: ReactNode;
  centerColumn: ReactNode;
  rightColumn: ReactNode;
  board?: ReactNode;
  treeLabel?: string;
  bodyMap?: boolean;
  toolbar?: ReactNode;
  mobileContent?: ReactNode;
  mobilePane?: CockpitMobilePane;
  mobileNavigation?: (pane: CockpitMobilePane, selectPane: (pane: CockpitMobilePane) => void) => ReactNode;
  lockDesktopViewport?: boolean;
  mobileLabels?: {
    vitals?: string;
    center?: string;
    skills?: string;
  };
  dialogs?: ReactNode;
}

export function SheetCockpitLayout({
  backHref,
  weaponsHref,
  arsenalAction,
  backLabel = "Fichas",
  onRetrySave,
  saveStatusText = "Salvo",
  saveDetail,
  headerStatus,
  visibilityAction = <SheetVisibility />,
  canEdit = false,
  isEditMode = false,
  onToggleEditMode,
  onOpenTree,
  onOpenCompendium,
  onOpenDice,
  onPrint,
  leftColumn,
  centerColumn,
  rightColumn,
  board,
  bodyMap = false,
  treeLabel = "Relações da campanha",
  toolbar,
  mobileContent,
  mobilePane: controlledPane,
  mobileNavigation,
  lockDesktopViewport = false,
  mobileLabels,
  dialogs,
}: SheetCockpitLayoutProps) {
  const [savedPane, setMobilePane] = useSheetTab<CockpitMobilePane>("painel", "center", [
    "vitals",
    "center",
    "skills",
  ]);

  const mobilePane = controlledPane ?? savedPane;
  const labels = {
    vitals: mobileLabels?.vitals ?? "Vitais & Atributos",
    center: mobileLabels?.center ?? "Poderes & Ficha",
    skills: mobileLabels?.skills ?? "Perícias",
  };

  const TreeIcon = bodyMap ? PersonStanding : GitBranch;

  return (
    <div
      className={cn(
        "sheet-cockpit mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-3 py-3 sm:px-5 lg:pb-6",
        lockDesktopViewport && "lg:h-full lg:max-h-dvh lg:overflow-hidden lg:pb-3",
      )}
    >
      <header className="no-print sticky top-0 z-[var(--z-sticky)] flex min-h-[48px] shrink-0 flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/98 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>
          <span className="h-3.5 w-px bg-[var(--border)]" aria-hidden="true" />
          <div
            role="status"
            className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                onRetrySave
                  ? "bg-red-400"
                  : /salvando|pendente/i.test(saveStatusText)
                    ? "animate-pulse bg-[var(--accent)]"
                    : "bg-[var(--accent-muted)]",
              )}
            />
            {saveDetail ? <details className="gx-sync"><summary>{saveStatusText}</summary><small>{saveDetail}</small></details> : saveStatusText}
          </div>
          {onRetrySave && (
            <button type="button" className="btn-ghost-glass min-h-11 px-2 text-xs" onClick={onRetrySave}>
              Tentar novamente
            </button>
          )}
          {visibilityAction}
          {headerStatus}
        </div>

        <div role="group" aria-label="Ferramentas da ficha" className={cn("sheet-tools flex flex-wrap items-center gap-1", mobileContent && "hidden lg:flex")}>
          {onOpenTree ? (
            <button
              type="button"
              aria-label={treeLabel} title={treeLabel}
              onClick={onOpenTree}
              className="sheet-tool"
            >
              <TreeIcon size={19} aria-hidden />
            </button>
          ) : null}

          {arsenalAction}
          {weaponsHref && (
            <Link
              className="sheet-tool"
              href={weaponsHref} title="Armas" aria-label="Armas"
            >
              <Swords size={19} aria-hidden />
            </Link>
          )}
          {onOpenCompendium ? (
            <button
              type="button"
              onClick={onOpenCompendium}
              aria-label="Compêndio" title="Compêndio"
              className="sheet-tool"
            >
              <BookOpen size={19} aria-hidden />
            </button>
          ) : null}

          {onPrint ? (
            <button
              type="button"
              onClick={onPrint}
              aria-label="Imprimir PDF" title="Imprimir ou salvar PDF"
              className="sheet-tool"
            >
              <Printer size={19} aria-hidden />
            </button>
          ) : null}

          {onOpenDice && (
            <button
              type="button"
              onClick={onOpenDice}
              className="btn-accent inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
            >
              <Dices className="h-3.5 w-3.5" />
              <span>Dados</span>
            </button>
          )}
        </div>
      </header>

      {toolbar && (
        <div className={cn("shrink-0 no-print", mobileContent && "hidden lg:block")}>{toolbar}</div>
      )}
      {mobileContent && <div className="lg:hidden no-print">{mobileContent}</div>}

      {board ?? (
        <>
          {mobileNavigation ? (
            <div className="no-print lg:hidden">{mobileNavigation(mobilePane, setMobilePane)}</div>
          ) : (
            <div
              className={cn(
                "no-print sheet-mobile-pages grid-cols-3 gap-1 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-1 lg:hidden",
                mobileContent ? "hidden" : "grid",
              )}
            >
              {(["vitals", "center", "skills"] as const).map((pane) => {
                const active = mobilePane === pane;
                return (
                  <button
                    key={pane}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMobilePane(pane)}
                    className={cn(
                      "min-h-[44px] rounded-[var(--radius-control)] px-2 text-xs font-semibold transition",
                      active
                        ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                    )}
                  >
                    {labels[pane]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Cockpit Desktop 3 Colunas / Mobile Alternado */}
          <div
            className={cn(
              "sheet-cockpit-columns grid grid-cols-1 items-start gap-4 lg:grid-cols-[296px_minmax(0,1fr)_316px] xl:grid-cols-[310px_minmax(0,1fr)_336px]",
              mobileContent && "hidden lg:grid print:grid",
              lockDesktopViewport && "lg:min-h-0 lg:flex-1 lg:items-stretch",
            )}
          >
            <aside
              className={cn(
                "min-w-0 space-y-3",
                lockDesktopViewport && "chronicle-scroll lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1",
                mobilePane !== "vitals" && "hidden lg:block print:block",
              )}
            >
              {leftColumn}
            </aside>

            <main
              className={cn(
                "min-w-0 space-y-3",
                lockDesktopViewport && "chronicle-scroll lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1",
                mobilePane !== "center" && "hidden lg:block print:block",
              )}
            >
              {centerColumn}
            </main>

            <aside
              className={cn(
                "min-w-0 space-y-3",
                lockDesktopViewport && "chronicle-scroll lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1",
                mobilePane !== "skills" && "hidden lg:block print:block",
              )}
            >
              {rightColumn}
            </aside>
          </div>
        </>
      )}
      {dialogs}
    </div>
  );
}
