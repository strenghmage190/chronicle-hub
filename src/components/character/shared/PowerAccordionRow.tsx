"use client";

import { ChevronDown, Dices, Edit3, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import type { ArcanaTheme } from "@/components/rpg/CollectibleArcanaCard";
import { cn } from "@/lib/utils";

interface PowerAccordionRowProps {
  editorial?:boolean;
  cardTheme?: ArcanaTheme;
  inscription?: string;
  actions?: ReactNode;
  level?: number;
  name: string;
  cost?: string;
  dicePool?: string;
  amalgam?: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  className?: string;
  canRoll?: boolean;
  onRoll?: () => void;
  isEditMode?: boolean;
  onRemove?: () => void;
  editForm?: ReactNode;
}

export function PowerAccordionRow({
  editorial, cardTheme, inscription, actions, level,
  name,
  cost,
  dicePool,
  amalgam,
  description,
  icon,
  badge,
  className,
  canRoll = false,
  onRoll,
  isEditMode = false,
  onRemove,
  editForm,
}: PowerAccordionRowProps) {
  const detailsId = useId();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  if (cardTheme && !isEditMode) {
    return <CollectibleArcanaCard theme={cardTheme} title={name || "Poder sem nome"}
      inscription={[inscription, level && "◆".repeat(Math.min(5, Math.max(0, level)))].filter(Boolean).join(" · ")}
      art={icon ?? "◇"} cost={cost} actions={<>
        {canRoll && onRoll && <button type="button" className="codex-filter" onClick={onRoll}><Dices size={14}/> Rolar</button>}
        {actions}
      </>}>
      {dicePool && <p>{dicePool}</p>}
      {amalgam && <strong>Amálgama · {amalgam}</strong>}
      <MarkdownContent content={description || "Sem descrição cadastrada."}/>
    </CollectibleArcanaCard>;
  }

  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)]/75 transition hover:border-[var(--border-strong)]",
        editorial && "v5-power-editorial",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1 px-1">
        <button type="button" aria-expanded={open} aria-controls={open ? detailsId : undefined}
          onClick={() => setOpen(v => !v)}
          className="btn-ghost-glass flex min-h-11 min-w-24 flex-1 items-center gap-2 px-2 text-left">
          <ChevronDown size={14} aria-hidden="true" className={cn("shrink-0", open && "rotate-180")} />
          {icon}
          <span className="min-w-0 flex-1 break-words text-xs">
            <strong className={editorial ? "font-display" : undefined}>{name || "Poder sem nome"}</strong>
            {badge}
            <span className="block text-[11px] text-[var(--text-secondary)]">
              {level !== undefined && <span className="font-mono-num">Nv {level}</span>}
              {level !== undefined && cost && " · "}
              {cost}
            </span>
          </span>
        </button>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {canRoll && onRoll ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRoll();
              }}
              aria-label={`Rolar ${name}`}
              className="btn-ghost-glass inline-flex min-h-11 min-w-11 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--accent)]/30"
            >
              <Dices className="h-3 w-3 text-[var(--accent-muted)]" />
              <span>Rolar</span>
            </button>
          ) : null}

          {isEditMode && editForm ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditing((v) => !v);
                setOpen(true);
              }}
              aria-label={`Editar ${name}`}
              className={cn(
                "btn-ghost-glass flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border text-[var(--text-muted)] transition",
                editing
                  ? "border-amber-500/60 bg-amber-950/40 text-amber-200"
                  : "border-transparent hover:bg-white/5 hover:text-[var(--text-primary)]"
              )}
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
          ) : null}

          {isEditMode && onRemove ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              aria-label={`Remover ${name}`}
              className="btn-ghost-glass flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-red-400 hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}

        </div>
      </div>

      {!open && <div className="hidden print:block">
        {dicePool && <p>Parada · {dicePool}</p>}
        {amalgam && <p>Amálgama · {amalgam}</p>}
        {description && <p className="whitespace-pre-wrap">{description}</p>}
      </div>}
      {/* Conteúdo expandido em leitura editorial limpa */}
      {open ? (
        <div id={detailsId} className="space-y-2 border-t border-[var(--border)] px-3 py-2.5 text-xs">
          {isEditMode && editing && editForm ? (
            editForm
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {dicePool ? (
                  <span className="rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-secondary)]">
                    Parada: {dicePool}
                  </span>
                ) : null}
                {amalgam ? (
                  <span className="rounded-[var(--radius-badge)] border border-[#b8863b]/45 bg-[#2a1f10]/55 px-2 py-0.5 text-[#f0d8a8]">
                    Amálgama: {amalgam}
                  </span>
                ) : null}
              </div>

              {description ? (
                <>
                  <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                    <span className="h-px flex-1 bg-[var(--border)]" />
                    <span>◆</span>
                    <span className="h-px flex-1 bg-[var(--border)]" />
                  </div>
                  <MarkdownContent content={description} />
                </>
              ) : (
                <p className="italic text-[var(--text-muted)]">Sem descrição cadastrada.</p>
              )}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
