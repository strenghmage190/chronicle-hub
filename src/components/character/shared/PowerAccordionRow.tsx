"use client";

import { ChevronDown, Dices, Edit3, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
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
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  if (editorial) return <article className="v5-power-editorial rounded-xl">
    <header>
      <small className="font-mono-num uppercase tracking-wider text-[var(--accent-muted)]">Nível {level}</small>
      <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{name || "Poder sem nome"}</h4>
    </header>
    <dl>
      <div><dt>Custo</dt><dd className="text-[var(--text-primary)]">{cost || "A definir"}</dd></div>
      <div><dt>Parada</dt><dd className="font-mono-num text-[var(--text-primary)]">{dicePool || "Sem parada indicada"}</dd></div>
    </dl>
    {amalgam && <p className="text-xs text-amber-300">Amálgama · {amalgam}</p>}
    <MarkdownContent content={description || "Efeito a definir."} />
    <div className="mt-2.5 flex flex-wrap gap-2">
      {canRoll && <button type="button" className="btn-accent inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold" onClick={onRoll}><Dices size={14} /> Rolar</button>}
      {isEditMode && <>
        <button className="btn-ghost-glass inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium" type="button" onClick={() => setEditing(!editing)}>
          <Edit3 size={13} /> {editing ? "Fechar edição" : "Editar poder"}
        </button>
        <button type="button" className="btn-danger inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium" onClick={onRemove}>
          <Trash2 size={13} /> Remover
        </button>
      </>}
    </div>
    {editing && isEditMode && <div className="mt-3 border-t border-[var(--border)] pt-3">{editForm}</div>}
  </article>;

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
        "rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/75 transition hover:border-[var(--border-strong)]",
        className
      )}
    >
      {/* Linha compacta fechada */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className="flex cursor-pointer items-center justify-between gap-2 px-2.5 py-2"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {icon}
          {level !== undefined ? (
            <span className="font-mono-num shrink-0 rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-muted)]">
              Nv {level}
            </span>
          ) : null}
          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {name || "Poder sem nome"}
          </span>
          {badge}
          {cost ? (
            <span className="hidden shrink-0 rounded-full border border-red-900/50 bg-red-950/40 px-2 py-0.5 text-[10px] text-red-200 sm:inline-block">
              {cost}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {canRoll && onRoll ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRoll();
              }}
              title="Rolar poder"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--accent)]/30"
            >
              <Dices className="h-3 w-3 text-[var(--accent-muted)]" />
              <span className="hidden sm:inline">Rolar</span>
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
                "flex h-7 w-7 items-center justify-center rounded-md border text-[var(--text-muted)] transition",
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
              className="flex h-7 w-7 items-center justify-center rounded-md text-red-400 hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}

          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150",
              open && "rotate-180"
            )}
          />
        </div>
      </div>

      {/* Conteúdo expandido em leitura editorial limpa */}
      {open ? (
        <div className="space-y-2 border-t border-[var(--border)] px-3 py-2.5 text-xs">
          {isEditMode && editing && editForm ? (
            editForm
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {cost ? (
                  <span className="rounded-full border border-red-900/50 bg-red-950/40 px-2 py-0.5 text-red-200">
                    Custo: {cost}
                  </span>
                ) : null}
                {dicePool ? (
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-secondary)]">
                    Parada: {dicePool}
                  </span>
                ) : null}
                {amalgam ? (
                  <span className="rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-amber-200">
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
                  <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                    {description}
                  </p>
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
