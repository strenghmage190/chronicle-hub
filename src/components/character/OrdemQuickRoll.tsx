"use client";

import { AlertTriangle, Dices, Lock, Minus, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { OrdemRollResult } from "@/lib/dice/engine";
import { cn } from "@/lib/utils";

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
}

export function OrdemDirectRollToast({
  roll,
  onReroll,
  onClose,
}: {
  roll: OrdemDirectRollResult | null;
  onReroll: (roll: OrdemDirectRollResult) => void;
  onClose: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!roll || hovered) return;
    const t = setTimeout(onClose, 6500);
    return () => clearTimeout(t);
  }, [roll, hovered, onClose]);

  if (!roll) return null;

  const isNat20 = roll.res.chosen === 20;
  const isNat1 = roll.res.chosen === 1;
  const totalBonus = roll.res.bonus;
  const bonusStr = totalBonus >= 0 ? `+ ${totalBonus}` : `− ${Math.abs(totalBonus)}`;

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "no-print fixed right-4 bottom-4 z-[var(--z-toast)] w-[min(335px,calc(100vw-2rem))] rounded-xl border bg-[#141418]/95 p-3 shadow-2xl backdrop-blur-md transition-all",
        isNat20
          ? "border-[#d4af37] shadow-[0_0_24px_rgba(212,175,55,0.35)]"
          : isNat1
            ? "border-rose-500 shadow-[0_0_22px_rgba(225,29,72,0.3)]"
            : "border-[#b08d57]/70"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-bold text-[#ece7de]">{roll.label}</span>
            <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#b8b0a2]">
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
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#b8b0a2] hover:border-[#b08d57] hover:text-[#ece7de]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar resultado"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#938b7f] hover:bg-white/5 hover:text-[#ece7de]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {roll.res.dice.map((die, idx) => {
            const isChosen = die === roll.res.chosen;
            return (
              <span
                key={`${idx}-${die}`}
                className={cn(
                  "font-mono-num inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 text-xs font-bold",
                  isChosen && isNat20
                    ? "border-[#d4af37] bg-[#d4af37]/25 text-[#f3d478]"
                    : isChosen && isNat1
                      ? "border-rose-500 bg-rose-600/25 text-rose-200"
                      : isChosen
                        ? "border-[#b08d57] bg-[#b08d57]/20 text-[#ece7de]"
                        : "border-white/10 bg-black/30 text-[#938b7f] opacity-65"
                )}
              >
                {die}
              </span>
            );
          })}
        </div>

        <div className="font-mono-num shrink-0 text-right">
          <span className="text-[11px] text-[#b8b0a2]">
            {roll.res.chosen} {bonusStr} ={" "}
          </span>
          <strong
            className={cn(
              "text-lg font-extrabold",
              isNat20 ? "text-[#f3d478]" : isNat1 ? "text-rose-300" : "text-[#e6dfd3]"
            )}
          >
            {roll.res.total}
          </strong>
        </div>
      </div>

      {isNat20 || isNat1 ? (
        <p
          className={cn(
            "mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider",
            isNat20 ? "text-[#f3d478]" : "text-rose-300"
          )}
        >
          {isNat20 ? (
            <>
              <Sparkles className="h-3 w-3" /> 20 Natural!
            </>
          ) : (
            <>
              <AlertTriangle className="h-3 w-3" /> 1 Natural (Desastre)
            </>
          )}
        </p>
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

  if (!target) return null;

  const baseDice = target.attrVal <= 0 ? 2 : target.attrVal;
  const effectiveDice = Math.max(1, baseDice + extraDice);
  const totalBonus = target.bonus + extraBonus;
  const diceLabel = target.attrVal <= 0 ? `${effectiveDice}d20↓` : `${effectiveDice}d20`;
  const bonusLabel = totalBonus >= 0 ? `+ ${totalBonus}` : `− ${Math.abs(totalBonus)}`;

  return (
    <div
      role="dialog"
      aria-label={`Modificadores de ${target.label}`}
      className="no-print fixed right-4 bottom-20 z-[var(--z-popover)] w-[256px] rounded-xl border border-[#b08d57]/75 bg-[#141418]/98 p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[#ece7de]">{target.label}</p>
          <p className="text-[10px] text-[#b8b0a2]">{target.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modificadores"
          className="flex h-6 w-6 items-center justify-center rounded text-[#938b7f] hover:bg-white/5 hover:text-[#ece7de]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2.5 space-y-2.5 text-xs">
        <div className="space-y-1">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#b8b0a2]">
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
                onClick={() => setExtraDice(opt.val)}
                className={cn(
                  "h-8 rounded-lg border text-[11px] font-semibold transition",
                  extraDice === opt.val
                    ? "border-[#b08d57] bg-[#b08d57]/25 text-[#ece7de]"
                    : "border-white/12 bg-black/30 text-[#938b7f] hover:text-[#ece7de]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#b8b0a2]">
            Bônus extra
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExtraBonus((b) => b - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 bg-black/35 text-[#ece7de] hover:border-[#b08d57]"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="font-mono-num min-w-[36px] text-center text-xs font-bold text-[#e6dfd3]">
              {extraBonus >= 0 ? `+${extraBonus}` : extraBonus}
            </span>
            <button
              type="button"
              onClick={() => setExtraBonus((b) => b + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 bg-black/35 text-[#ece7de] hover:border-[#b08d57]"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {isStoryteller ? (
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[#c9c1b4]">
            <input
              type="checkbox"
              checked={secret}
              onChange={(e) => setSecret(e.target.checked)}
              className="accent-[#b08d57]"
            />
            Rolagem Secreta (só Mestre)
          </label>
        ) : null}

        <button
          type="button"
          onClick={() => onRoll({ extraDice, extraBonus, secret })}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#b08d57] text-xs font-bold text-[#111114] transition hover:opacity-90"
        >
          <Dices className="h-3.5 w-3.5" />
          Rolar {diceLabel} {bonusLabel}
        </button>
      </div>
    </div>
  );
}
