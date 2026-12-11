"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronDown, RotateCcw, Sparkles } from "lucide-react";
import { AssimilationGlyph, AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { Specimen } from "@/components/rpg/MutationSpecimen";
import type { AssimilacaoMutationCatalogEntry } from "@/lib/compendium/assimilacao";
import {
  getAccumulatedMutationPressures,
  getAcquiredMutationLevels,
  type AssimilacaoMutationItem,
} from "@/lib/systems/assimilacao";
import {
  computeWalletAfterPicks,
  drawSymbiosisCards,
  hasAffordableOption,
  remainingSymbols,
  type SymbolBudget,
  type SymbiosisPick,
} from "@/lib/systems/assimilacaoManifestation";
import { cn } from "@/lib/utils";

const SUIT_META = {
  evolutiva: { label: "Evolutiva ♥", tone: "border-[var(--assim-moss)]/50 bg-[#101e14]" },
  adaptativa: { label: "Adaptativa ♦", tone: "border-amber-500/45 bg-amber-950/20" },
  inoportuna: { label: "Inoportuna ♠", tone: "border-rose-500/50 bg-rose-950/25" },
  singular: { label: "Singular ♣", tone: "border-lime-500/45 bg-[#122115]" },
} as const;

function renderCostGlyphs(cost: string) {
  return cost.split("").map((ch, idx) => {
    const kind = ch === "A" ? "sucesso" : ch === "B" ? "adaptacao" : "pressao";
    return <AssimilationGlyph key={`${ch}-${idx}`} kind={kind} />;
  });
}

export function SymbiosisStepThree({
  initialBudget,
  pendingSingular,
  assimilationLevel,
  ownedMutations,
  busy,
  onCommit,
}: {
  initialBudget: SymbolBudget;
  pendingSingular: number;
  assimilationLevel: number;
  ownedMutations: AssimilacaoMutationItem[];
  busy: boolean;
  onCommit: (picks: SymbiosisPick[], saveRemainingForRest: boolean) => Promise<void>;
}) {
  const [cards, setCards] = useState<AssimilacaoMutationCatalogEntry[]>(() =>
    drawSymbiosisCards(initialBudget, pendingSingular, ownedMutations)
  );
  const [picks, setPicks] = useState<SymbiosisPick[]>([]);
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});

  const { budget: remaining } = useMemo(
    () => computeWalletAfterPicks(initialBudget, picks),
    [initialBudget, picks]
  );

  const canStillSpend = useMemo(
    () => hasAffordableOption(cards, remaining, assimilationLevel, ownedMutations, picks),
    [cards, remaining, assimilationLevel, ownedMutations, picks]
  );

  const hasRemainder = remaining.A > 0 || remaining.B > 0 || remaining.C > 0;
  const antiDeadlockUnlocked = hasRemainder && !canStillSpend;

  const basePressures = getAccumulatedMutationPressures(ownedMutations);
  const addedPressures = useMemo(() => {
    let total = 0;
    for (const p of picks) {
      const card = cards.find((c) => c.cardCode === p.code);
      if (card?.category === "inoportuna") {
        total += card.levels?.[p.level - 1]?.cost.length ?? 0;
      }
    }
    return total;
  }, [picks, cards]);
  const projectedPressures = basePressures + addedPressures;

  const togglePick = (code: string, level: number) => {
    setPicks((prev) => {
      const exists = prev.some((p) => p.code === code && p.level === level);
      if (exists) {
        return prev.filter((p) => !(p.code === code && p.level === level));
      }
      return [...prev, { code, level }];
    });
  };

  const remainingSummary = [
    remaining.A > 0 ? `🐞 ${remaining.A}` : null,
    remaining.B > 0 ? `🦌 ${remaining.B}` : null,
    remaining.C > 0 ? `🦉 ${remaining.C}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-3 text-xs">
      {/* Carteira Sticky de Símbolos */}
      <div className="sticky top-0 z-20 space-y-2 rounded-xl border border-[var(--assim-moss)]/50 bg-[#0d1610]/95 p-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold tracking-wider text-[var(--text-primary)] uppercase">
            Carteira de Símbolos — Etapa 3
          </span>
          <button
            type="button"
            disabled={busy || picks.length > 0}
            title="Sortear novas cartas (disponível antes de selecionar)"
            onClick={() => setCards(drawSymbiosisCards(initialBudget, pendingSingular, ownedMutations))}
            className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" /> Sortear Mesa
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          <div className="rounded-lg border border-[var(--assim-moss)]/40 bg-[#101e14] px-2 py-1.5">
            <span className="flex items-center gap-1 font-semibold text-lime-200">
              <AssimilationGlyph kind="sucesso" /> Evolutivas ♥
            </span>
            <p className="font-mono-num mt-0.5 font-bold text-[var(--text-primary)]">
              {remaining.A} / {initialBudget.A} {remaining.A === 0 ? "✓" : "rest."}
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/40 bg-amber-950/25 px-2 py-1.5">
            <span className="flex items-center gap-1 font-semibold text-amber-200">
              <AssimilationGlyph kind="adaptacao" /> Adaptativas ♦
            </span>
            <p className="font-mono-num mt-0.5 font-bold text-[var(--text-primary)]">
              {remaining.B} / {initialBudget.B} {remaining.B === 0 ? "✓" : "rest."}
            </p>
          </div>
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/25 px-2 py-1.5">
            <span className="flex items-center gap-1 font-semibold text-rose-200">
              <AssimilationGlyph kind="pressao" /> Inoportunas ♠
            </span>
            <p className="font-mono-num mt-0.5 font-bold text-[var(--text-primary)]">
              {remaining.C} / {initialBudget.C} {remaining.C === 0 ? "✓" : "obrig."}
            </p>
          </div>
        </div>

        {/* Medidor de Pressões Inoportunas */}
        <div
          className={cn(
            "flex items-center justify-between rounded-lg border px-2.5 py-1 text-[11px] font-semibold",
            projectedPressures >= 10
              ? "border-rose-500 bg-rose-950/70 text-rose-100"
              : projectedPressures >= 7
                ? "border-amber-500/60 bg-amber-950/40 text-amber-200"
                : "border-[var(--border)] bg-black/30 text-[var(--text-secondary)]"
          )}
        >
          <span>Pressões Inoportunas</span>
          <span className="font-mono-num">
            {projectedPressures} / 10{projectedPressures >= 10 ? " · ⚠ Perda para o Assimilador" : ""}
          </span>
        </div>
      </div>

      {/* Cartas Botânicas Sorteadas */}
      {cards.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-black/30 p-4 text-center text-[var(--text-muted)]">
          Nenhum símbolo para gastar neste teste. Você já pode concluir a Simbiose.
        </div>
      ) : (
        <div className="grid items-start gap-3 sm:grid-cols-2">
          {cards.map((card) => {
            const meta = SUIT_META[card.category];
            const owned = ownedMutations.find(
              (m) => m.cardCode === card.cardCode && m.name === card.name
            );
            const ownedLevels = new Set(getAcquiredMutationLevels(owned));
            const cardPicks = picks.filter((p) => p.code === card.cardCode);
            const isExpanded = Boolean(expandedCodes[card.cardCode]);
            const levelsList = card.levels ?? [];

            return (
              <article
                key={card.cardCode}
                className={cn("flex min-w-0 flex-col rounded-xl border transition", meta.tone)}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedCodes((prev) => ({
                      ...prev,
                      [card.cardCode]: !prev[card.cardCode],
                    }))
                  }
                  className="flex w-full items-start justify-between gap-2.5 p-3 text-left transition hover:bg-white/5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black/35 text-[var(--text-primary)] [&_svg]:h-6 [&_svg]:w-6">
                    <Specimen code={card.cardCode} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-mono-num text-[10px] font-bold text-[var(--text-muted)]">
                        {card.cardCode} · {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                        {isExpanded ? "Ocultar" : `Ver ${levelsList.length} níveis`}
                        <ChevronDown className={cn("h-3 w-3 transition-transform", isExpanded && "rotate-180")} />
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold leading-tight text-[var(--text-primary)]">
                      {card.name}
                    </h4>
                    <p className="text-[11px] leading-snug text-[var(--text-muted)]">
                      <AssimilationRuleText text={card.description} />
                    </p>
                    {cardPicks.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {cardPicks.map((p) => (
                          <span
                            key={p.level}
                            className="inline-flex items-center gap-1 rounded-md border border-amber-400/60 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200"
                          >
                            <Check className="h-2.5 w-2.5" /> Nv. {p.level}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </button>

                {isExpanded ? (
                  <div className="space-y-1.5 border-t border-white/10 px-3 pb-3 pt-2.5">
                    {levelsList.map((lvl, idx) => {
                      const levelNum = idx + 1;
                      const isOwned = ownedLevels.has(levelNum);
                      const isPicked = picks.some((p) => p.code === card.cardCode && p.level === levelNum);
                      const meetsAssim = assimilationLevel >= lvl.minimum;
                      const canAfford = remainingSymbols(remaining, lvl.cost) !== null;

                      return (
                        <div
                          key={levelNum}
                          className={cn(
                            "rounded-lg border p-2 transition",
                            isPicked
                              ? "border-amber-400 bg-amber-500/20"
                              : isOwned
                                ? "border-[var(--assim-moss)]/40 bg-[var(--assim-moss)]/10 opacity-70"
                                : "border-white/10 bg-black/35"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-semibold text-[var(--text-primary)]">
                              Nv. {levelNum} · {lvl.name}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono-num text-[10px] text-[var(--text-secondary)]">
                              {renderCostGlyphs(lvl.cost)} · Assim. {lvl.minimum}+
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                            <AssimilationRuleText text={lvl.effect} />
                          </p>
                          <div className="mt-1.5 flex justify-end">
                            {isOwned ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-lime-300">
                                <Check className="h-3 w-3" /> Já adquirida
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={busy || (!isPicked && (!meetsAssim || !canAfford))}
                                onClick={() => togglePick(card.cardCode, levelNum)}
                                className={cn(
                                  "rounded-md border px-2.5 py-1 text-[10px] font-bold transition disabled:opacity-45",
                                  isPicked
                                    ? "border-amber-300 bg-amber-400/25 text-amber-100"
                                    : "border-[var(--assim-moss)]/60 bg-[var(--assim-moss)]/20 text-[var(--text-primary)] hover:bg-[var(--assim-moss)]/35"
                                )}
                              >
                                {isPicked
                                  ? "✓ Selecionado (Desfazer)"
                                  : !meetsAssim
                                    ? `Requer Assimilação ${lvl.minimum}`
                                    : !canAfford
                                      ? "Saldo insuficiente"
                                      : `Selecionar Nv. ${levelNum}`}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {/* Aviso Anti-Deadlock */}
      {antiDeadlockUnlocked ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/50 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Sobra de <strong>{remainingSummary}</strong> sem poderes compatíveis disponíveis na mesa. Conclusão liberada automaticamente.
          </span>
        </div>
      ) : null}

      {/* Botões Finais */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {hasRemainder ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void onCommit(picks, true)}
            className="btn-ghost-glass rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-40"
          >
            Guardar p/ Repouso
          </button>
        ) : null}
        <button
          type="button"
          disabled={busy || canStillSpend}
          onClick={() => void onCommit(picks, false)}
          className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-45"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {canStillSpend ? `Gaste os símbolos restantes (${remainingSummary})` : "✦ Concluir Simbiose"}
        </button>
      </div>
    </div>
  );
}
