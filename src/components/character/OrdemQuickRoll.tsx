"use client";

import { AlertTriangle, Check, Dices, Lock, Minus, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { OrdemRollResult } from "@/lib/dice/engine";
import type { OrdemElement } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";

export interface OrdemRitualCastRollInfo {
  ritualName: string;
  versionLabel: string;
  element: OrdemElement;
  peSpent: number;
  dt: number;
  sanLossOnFail: number;
  usePd: boolean;
  passed: boolean;
  severeFail: boolean;
  damageOnly?: boolean;
  damageRoll?: {
    formula: string;
    kind: "dano" | "cura" | "bonus";
    label: string;
    dice: number[];
    modifier: number;
    total: number;
  } | null;
}

export interface OrdemDirectRollResult {
  id: string;
  label: string;
  subtitle: string;
  attrVal: number;
  bonus: number;
  extraDice: number;
  extraBonus: number;
  secret: boolean;
  res: OrdemRollResult;
  ritualCast?: OrdemRitualCastRollInfo;
}

export function OrdemDirectRollToast({
  roll,
  onReroll,
  onApplyParanormalLoss,
  onClose,
}: {
  roll: OrdemDirectRollResult | null;
  onReroll: (roll: OrdemDirectRollResult) => void;
  onApplyParanormalLoss?: (loss: number, reduceMax: boolean) => void;
  onClose: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [appliedLossId, setAppliedLossId] = useState<string | null>(null);

  const ritualCast = roll?.ritualCast;
  const applied = Boolean(roll && appliedLossId === roll.id);
  const needsLossPrompt = Boolean(ritualCast && !ritualCast.damageOnly && !ritualCast.passed && !applied);

  useEffect(() => {
    if (!roll || hovered) return;
    const timeoutMs = needsLossPrompt ? 12000 : 6500;
    const t = setTimeout(onClose, timeoutMs);
    return () => clearTimeout(t);
  }, [roll, hovered, needsLossPrompt, onClose]);

  if (!roll) return null;

  const isNat20 = roll.res.chosen === 20;
  const isCrit = roll.res.outcome === "critical";
  const isNat1 = roll.res.chosen === 1;
  const keptIdx = roll.res.dice.indexOf(roll.res.chosen);
  const totalBonus = roll.res.bonus;
  const bonusStr = totalBonus >= 0 ? `+ ${totalBonus}` : `− ${Math.abs(totalBonus)}`;

  return (
    <div
      key={roll.id}
      role="status"
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "no-print fixed right-4 bottom-4 z-[var(--z-toast)] w-[min(365px,calc(100vw-2rem))] rounded-xl border bg-[var(--ordem-surface-deep,#141418)]/98 p-3 shadow-2xl transition-[transform,opacity,border-color]",
        (isNat20 || isCrit) && !ritualCast?.damageOnly && "ordem-crit-shake",
        ritualCast?.damageOnly
          ? "border-[var(--ordem-brass,#b08d57)]/70"
          : isNat20
            ? "border-[var(--ordem-gold,#d4af37)] shadow-[0_0_24px_rgba(212,175,55,0.35)]"
            : isNat1 || (ritualCast && !ritualCast.passed)
              ? "border-rose-500/80 shadow-[0_0_22px_rgba(225,29,72,0.28)]"
              : "border-[var(--ordem-brass,#b08d57)]/70"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-bold text-[var(--ordem-ink-bright,#ece7de)]">{roll.label}</span>
            <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--ordem-ink-muted,#b8b0a2)]">
              {roll.subtitle}
            </span>
            {roll.secret ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-950/70 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                <Lock className="h-2.5 w-2.5" /> Secreta
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onReroll(roll)}
            title="Rolar novamente"
            className="flex h-8 w-8 max-sm:h-11 max-sm:w-11 items-center justify-center rounded-md border border-white/10 text-[var(--ordem-ink-muted,#b8b0a2)] hover:border-[var(--ordem-brass,#b08d57)] hover:text-[var(--ordem-ink-bright,#ece7de)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar resultado"
            className="flex h-8 w-8 max-sm:h-11 max-sm:w-11 items-center justify-center rounded-md text-[var(--ordem-ink-subtle,#938b7f)] hover:bg-white/5 hover:text-[var(--ordem-ink-bright,#ece7de)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!ritualCast?.damageOnly ? (
        <div className="mt-2">
          {ritualCast ? (
            <div className="mb-1 flex items-center justify-between text-[10px]">
              <span className="font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
                Ocultismo · DT {ritualCast.dt}
              </span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-bold uppercase",
                  ritualCast.passed
                    ? "bg-emerald-950/70 text-emerald-300"
                    : ritualCast.severeFail
                      ? "bg-rose-950/80 text-rose-200"
                      : "bg-amber-950/80 text-amber-200"
                )}
              >
                {ritualCast.passed ? "Passou" : ritualCast.severeFail ? "Falha ≥5" : "Falhou"}
              </span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {roll.res.dice.map((die, idx) => {
                const isChosen = idx === keptIdx;
                return (
                  <span
                    key={`${idx}-${die}`}
                    title={isChosen ? "Dado mantido" : "Dado descartado"}
                    className={cn(
                      "font-mono-num inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 text-xs font-bold",
                      isChosen && (isNat20 || isCrit)
                        ? "border-[var(--ordem-gold,#d4af37)] bg-[var(--ordem-gold,#d4af37)]/25 text-[var(--ordem-gold-bright,#f3d478)]"
                        : isChosen && isNat1
                          ? "border-rose-500 bg-rose-600/25 text-rose-200"
                          : isChosen
                            ? "border-[var(--ordem-brass,#b08d57)] bg-[var(--ordem-brass,#b08d57)]/20 text-[var(--ordem-ink-bright,#ece7de)]"
                            : "border-white/10 bg-black/30 text-[var(--ordem-ink-subtle,#938b7f)] opacity-55"
                    )}
                  >
                    {die}
                  </span>
                );
              })}
            </div>

            <div className="font-mono-num shrink-0 text-right">
              <span className="text-[11px] text-[var(--ordem-ink-muted,#b8b0a2)]">
                {roll.res.chosen} {bonusStr} ={" "}
              </span>
              <strong
                className={cn(
                  "text-lg font-extrabold",
                  isNat20 || isCrit ? "text-[var(--ordem-gold-bright,#f3d478)]" : isNat1 ? "text-rose-300" : "text-[var(--ordem-ink,#e6dfd3)]"
                )}
              >
                {roll.res.total}
              </strong>
            </div>
          </div>

          {roll.res.dice.length > 1 || isNat20 || isCrit || isNat1 ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {roll.res.dice.length > 1 ? (
                <span className="font-mono-num rounded-[2px] border border-white/10 bg-black/30 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase text-[var(--ordem-ink-muted,#b8b0a2)]">
                  {roll.res.disadvantage ? "Menor (Atrib. 0)" : "Maior mantido"}
                </span>
              ) : null}
              {isNat20 || isCrit ? (
                <span className="ordem-crit-stamp text-[var(--ordem-gold-bright,#f3d478)]">
                  <Sparkles className="h-3 w-3" /> {isNat20 ? "20 Natural!" : "Crítico!"}
                </span>
              ) : isNat1 ? (
                <span className="ordem-crit-stamp text-rose-300">
                  <AlertTriangle className="h-3 w-3" /> 1 Natural (Desastre)
                </span>
              ) : null}
            </div>
          ) : null}

          {ritualCast && !ritualCast.passed && ritualCast.sanLossOnFail > 0 && onApplyParanormalLoss ? (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-950/30 px-2.5 py-1.5">
              <span className="text-[11px] text-rose-200">
                Custo do Paranormal:{" "}
                <strong className="font-mono-num">
                  −{ritualCast.sanLossOnFail} {ritualCast.usePd ? "PD" : "SAN"}
                  {ritualCast.severeFail ? " e −1 Máx" : ""}
                </strong>
              </span>
              {applied ? (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-300">
                  <Check className="h-3 w-3" /> Aplicada
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onApplyParanormalLoss(ritualCast.sanLossOnFail, ritualCast.severeFail);
                    setAppliedLossId(roll.id);
                  }}
                  className="min-h-8 max-sm:min-h-11 rounded border border-rose-500/60 bg-rose-900/60 px-2 py-1 text-[10.5px] font-bold text-white hover:bg-rose-800/80"
                >
                  Aplicar perda
                </button>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {ritualCast?.damageRoll ? (
        <div className={cn("rounded-lg border border-white/10 bg-black/30 p-2", !ritualCast.damageOnly && "mt-2.5")}>
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
              {ritualCast.damageRoll.kind === "cura"
                ? "Cura"
                : ritualCast.damageRoll.kind === "bonus"
                  ? "Bônus de Dano"
                  : "Dano"}{" "}
              · {ritualCast.damageRoll.label}
            </span>
            <span className="font-mono-num text-[var(--ordem-gold,#d4af37)]">{ritualCast.damageRoll.formula}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {ritualCast.damageRoll.dice.map((d, idx) => (
                <span
                  key={`${idx}-${d}`}
                  className="font-mono-num inline-flex h-6 min-w-6 items-center justify-center rounded border border-white/12 bg-black/40 px-1.5 text-[11px] font-bold text-[var(--ordem-ink-bright,#ece7de)]"
                >
                  {d}
                </span>
              ))}
              {ritualCast.damageRoll.modifier !== 0 ? (
                <span className="font-mono-num text-[11px] text-[var(--ordem-ink-muted,#b8b0a2)]">
                  {ritualCast.damageRoll.modifier > 0
                    ? `+ ${ritualCast.damageRoll.modifier}`
                    : `− ${Math.abs(ritualCast.damageRoll.modifier)}`}
                </span>
              ) : null}
            </div>
            <strong
              className={cn(
                "font-mono-num text-lg font-extrabold",
                ritualCast.damageRoll.kind === "cura" ? "text-emerald-300" : "text-[var(--ordem-gold-bright,#f3d478)]"
              )}
            >
              {ritualCast.damageRoll.total}
            </strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function OrdemModifierPopover({
  target,
  isStoryteller,
  onRoll,
  onClose,
}: {
  target: { label: string; subtitle: string; attrVal: number; bonus: number } | null;
  isStoryteller: boolean;
  onRoll: (opts: { extraDice: number; extraBonus: number; secret: boolean }) => void;
  onClose: () => void;
}) {
  const [extraDice, setExtraDice] = useState(0);
  const [extraBonus, setExtraBonus] = useState(0);
  const [secret, setSecret] = useState(false);

  useEffect(() => {
    setExtraDice(0);
    setExtraBonus(0);
    setSecret(false);
  }, [target]);

  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!target) return;
    const trigger = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [target]);

  if (!target) return null;

  const baseDice = target.attrVal <= 0 ? 2 : target.attrVal;
  const effectiveDice = Math.max(1, baseDice + extraDice);
  const totalBonus = target.bonus + extraBonus;
  const diceLabel = target.attrVal <= 0 ? `${effectiveDice}d20↓` : `${effectiveDice}d20`;
  const bonusLabel = totalBonus >= 0 ? `+ ${totalBonus}` : `− ${Math.abs(totalBonus)}`;

  return (
    <div
      role="dialog"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
      aria-label={`Modificadores de ${target.label}`}
      className="ordem-modifier-popover no-print fixed right-4 bottom-20 z-[var(--z-popover)] w-72 max-w-[calc(100%-2rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--ordem-brass,#b08d57)]/75 bg-[var(--ordem-surface-deep,#141418)]/98 p-3 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[var(--ordem-ink-bright,#ece7de)]">{target.label}</p>
          <p className="text-[10px] text-[var(--ordem-ink-muted,#b8b0a2)]">{target.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          ref={closeButton}
          aria-label="Fechar modificadores"
          className="flex size-10 shrink-0 items-center justify-center rounded text-[var(--ordem-ink-subtle,#938b7f)] hover:bg-white/5 hover:text-[var(--ordem-ink-bright,#ece7de)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2.5 space-y-2.5 text-xs">
        <div className="space-y-1">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)]">
            Dados
          </span>
          <div className="grid grid-cols-3 gap-1">
            {[
              { val: -1, label: "−1d20" },
              { val: 0, label: "Normal" },
              { val: 1, label: "+1d20" },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                aria-pressed={extraDice === opt.val}
                onClick={() => setExtraDice(opt.val)}
                className={cn(
                  "min-h-10 rounded-lg border text-[11px] font-semibold transition",
                  extraDice === opt.val
                    ? "border-[var(--ordem-brass,#b08d57)] bg-[var(--ordem-brass,#b08d57)]/25 text-[var(--ordem-ink-bright,#ece7de)]"
                    : "border-white/12 bg-black/30 text-[var(--ordem-ink-subtle,#938b7f)] hover:text-[var(--ordem-ink-bright,#ece7de)]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)]">
            Bônus extra
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Diminuir bônus extra"
              onClick={() => setExtraBonus((b) => b - 1)}
              className="flex size-10 items-center justify-center rounded-md border border-white/12 bg-black/35 text-[var(--ordem-ink-bright,#ece7de)] hover:border-[var(--ordem-brass,#b08d57)]"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="font-mono-num min-w-[36px] text-center text-xs font-bold text-[var(--ordem-ink,#e6dfd3)]">
              {extraBonus >= 0 ? `+${extraBonus}` : extraBonus}
            </span>
            <button
              type="button"
              aria-label="Aumentar bônus extra"
              onClick={() => setExtraBonus((b) => b + 1)}
              className="flex size-10 items-center justify-center rounded-md border border-white/12 bg-black/35 text-[var(--ordem-ink-bright,#ece7de)] hover:border-[var(--ordem-brass,#b08d57)]"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {isStoryteller ? (
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[var(--ordem-ink-soft,#c9c1b4)]">
            <input
              type="checkbox"
              checked={secret}
              onChange={(e) => setSecret(e.target.checked)}
              className="accent-[var(--ordem-brass,#b08d57)]"
            />
            Rolagem Secreta (só Mestre)
          </label>
        ) : null}

        <button
          type="button"
          onClick={() => onRoll({ extraDice, extraBonus, secret })}
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--ordem-brass,#b08d57)] text-xs font-bold text-[var(--ordem-surface-ink,#111114)] transition hover:opacity-90"
        >
          <Dices className="h-3.5 w-3.5" />
          Rolar {diceLabel} {bonusLabel}
        </button>
      </div>
    </div>
  );
}
