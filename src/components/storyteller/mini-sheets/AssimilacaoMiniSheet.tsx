"use client";

import { AlertOctagon, Flame, Heart, Minus, Plus, Shield } from "lucide-react";
import {
  ASSIMILACAO_HEALTH_LEVELS,
  ASSIMILACAO_INSTINCTS,
  getAccumulatedMutationPressures,
  getHealthPerLevel,
  getTotalHealthMax,
  getTotalPendingDraws,
  type AssimilacaoResourceField,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { MiniSheetCardShell, StatusBadge } from "./MiniSheetPrimitives";

export function AssimilacaoMiniSheet({
  char,
  campaignId,
  assim,
  onAdjustAssimilacao,
  onAdjustPressure,
  onAdjustXp,
  onWhisper,
  onSecret,
}: {
  char: CharacterData;
  campaignId: string;
  assim: AssimilacaoSheetData;
  onAdjustAssimilacao: (field: AssimilacaoResourceField, delta: number) => void;
  onAdjustPressure: (mutationId: string, delta: number) => void;
  onAdjustXp: (delta: number) => void;
  onWhisper: () => void;
  onSecret: () => void;
}) {
  const healthPerLevel = getHealthPerLevel(
    assim.instincts.potencia,
    assim.instincts.resolucao
  );
  const totalHealth = getTotalHealthMax(
    assim.instincts.potencia,
    assim.instincts.resolucao
  );
  const currentHealth = Math.max(0, totalHealth - assim.healthDamage);
  const currentLevelIndex = Math.min(
    5,
    Math.floor(assim.healthDamage / healthPerLevel)
  );
  const activeHealthLevel = ASSIMILACAO_HEALTH_LEVELS[currentLevelIndex];
  const totalPressures = getAccumulatedMutationPressures(assim.mutations);
  const totalPendingDraws = getTotalPendingDraws(assim.pendingAssimilationDraws);
  const isLost = assim.lostToAssimilation || totalPressures >= 10;
  const pressureMutations = assim.mutations.filter(
    (m) => m.category === "inoportuna" || (m.pressures ?? 0) > 0
  );

  const healthTone =
    currentLevelIndex >= 4 ? "danger" : currentLevelIndex >= 2 ? "warn" : "neutral";

  const hasPeek =
    Boolean(assim.geracao) ||
    assim.purposes.length > 0 ||
    assim.mutations.length > 0 ||
    Boolean(assim.eventoMarcante);

  return (
    <MiniSheetCardShell
      character={char}
      campaignId={campaignId}
      accentBarClass="from-amber-500/85 via-cyan-500/45 to-transparent"
      alertClassName={
        isLost || currentLevelIndex >= 5 ? "border-rose-500/65" : undefined
      }
      subtitle={
        <span className="truncate">
          {assim.ocupacao || "Infectado"}
          {assim.refugio ? ` · ${assim.refugio}` : ""} · {char.playerName || "Sem jogador"}
        </span>
      }
      badges={
        <>
          <StatusBadge tone={healthTone}>
            {activeHealthLevel.label}
          </StatusBadge>
          {isLost ? (
            <StatusBadge tone="danger" icon={<AlertOctagon className="h-2.5 w-2.5" />}>
              Perdido p/ Assimilação
            </StatusBadge>
          ) : null}
          {totalPendingDraws > 0 ? (
            <StatusBadge tone="warn">
              {totalPendingDraws} {totalPendingDraws === 1 ? "Carta" : "Cartas"} pendente
            </StatusBadge>
          ) : null}
        </>
      }
      statStrip={
        <div className="grid grid-cols-6 gap-1">
          {ASSIMILACAO_INSTINCTS.map((inst) => (
            <div
              key={inst.key}
              className="rounded-lg border border-white/[0.06] bg-black/40 py-1 text-center"
            >
              <p className="text-[9px] uppercase text-[var(--text-muted)]">
                {inst.label.slice(0, 3)}
              </p>
              <p className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                {assim.instincts[inst.key] ?? 0}
              </p>
            </div>
          ))}
        </div>
      }
      quickPeek={
        hasPeek ? (
          <>
            <div className="flex flex-wrap gap-2 text-[11px] text-[var(--text-secondary)]">
              <span>
                <span className="text-[var(--text-muted)]">Geração:</span> {assim.geracao}
              </span>
              {assim.ocupacao ? (
                <span>
                  <span className="text-[var(--text-muted)]">Ocupação:</span>{" "}
                  {assim.ocupacaoUsada ? "Usada" : "Disponível"}
                </span>
              ) : null}
              {assim.eventoMarcante ? (
                <span>
                  <span className="text-[var(--text-muted)]">Evento:</span>{" "}
                  {assim.eventoMarcanteUsado ? "Usado" : "Disponível"}
                </span>
              ) : null}
            </div>
            {assim.purposes.length > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Propósitos
                </p>
                <div className="space-y-1">
                  {assim.purposes.map((p) => (
                    <p key={p.id} className="truncate text-[11px] text-[var(--text-secondary)]">
                      <span className="uppercase text-[10px] text-amber-300">[{p.state}]</span>{" "}
                      {p.text}
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
            {assim.mutations.length > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Mutações ({assim.mutations.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {assim.mutations.map((m) => (
                    <span
                      key={m.id}
                      className="rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
                    >
                      {m.name} ({m.category.slice(0, 4)} · R{m.rank})
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : undefined
      }
      onWhisper={onWhisper}
      onSecret={onSecret}
      onAdjustXp={onAdjustXp}
    >
      {/* Saúde em 6 Níveis */}
      <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Saúde
          </p>
          <span className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
            {currentHealth}
            <span className="font-normal text-[var(--text-muted)]">/{totalHealth}</span>
          </span>
        </div>

        {/* 6 segmentos de nível de saúde (N6 -> N1) */}
        <div className="grid grid-cols-6 gap-1" aria-hidden="true">
          {ASSIMILACAO_HEALTH_LEVELS.map((lvl, idx) => {
            const levelDamage = Math.max(
              0,
              Math.min(healthPerLevel, assim.healthDamage - idx * healthPerLevel)
            );
            const remainingRatio = Math.max(
              0,
              Math.min(100, ((healthPerLevel - levelDamage) / healthPerLevel) * 100)
            );
            const isActive = idx === currentLevelIndex;
            const barColor =
              idx >= 4 ? "bg-rose-500" : idx >= 2 ? "bg-amber-500" : "bg-emerald-500";
            return (
              <div
                key={lvl.level}
                title={lvl.label}
                className={cn(
                  "h-2 overflow-hidden rounded-full bg-white/[0.08]",
                  isActive && "ring-1 ring-white/40"
                )}
              >
                <div
                  className={cn("h-full transition-all duration-200", barColor)}
                  style={{ width: `${remainingRatio}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="truncate text-[10px] text-[var(--text-muted)]">
            {activeHealthLevel.penalty}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("healthDamage", 5)}
              disabled={currentHealth <= 0}
              aria-label="Reduzir Saúde em 5"
              className="btn-ghost-glass font-mono-num flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-[11px] font-semibold active:scale-95 disabled:opacity-35"
            >
              -5
            </button>
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("healthDamage", 1)}
              disabled={currentHealth <= 0}
              aria-label="Reduzir Saúde"
              className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg active:scale-95 disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("healthDamage", -1)}
              disabled={currentHealth >= totalHealth}
              aria-label="Aumentar Saúde"
              className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-lg text-emerald-300 active:scale-95 disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("healthDamage", -5)}
              disabled={currentHealth >= totalHealth}
              aria-label="Aumentar Saúde em 5"
              className="btn-ghost-glass font-mono-num flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-[11px] font-semibold text-emerald-300 active:scale-95 disabled:opacity-35"
            >
              +5
            </button>
          </div>
        </div>
      </div>

      {/* Cabo de Guerra + Pontos (Unificado) */}
      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[var(--text-primary)]">
              Cabo de Guerra
            </p>
            <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
              <span className="text-cyan-300">Det {assim.determinationLevel}</span>
              {" ↔ "}
              <span className="text-amber-300">Assim {assim.assimilationLevel}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("determinationLevel", 1)}
              disabled={assim.determinationLevel >= 10}
              className="btn-ghost-glass flex h-7 items-center rounded-lg px-2 text-[11px] font-semibold text-cyan-300 disabled:opacity-35"
            >
              +Det
            </button>
            <button
              type="button"
              onClick={() => onAdjustAssimilacao("determinationLevel", -1)}
              disabled={assim.determinationLevel <= 0}
              className="btn-ghost-glass flex h-7 items-center rounded-lg px-2 text-[11px] font-semibold text-amber-300 disabled:opacity-35"
            >
              +Assim
            </button>
          </div>
        </div>

        {/* Barra de 10 segmentos */}
        <div className="grid grid-cols-10 gap-1" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => {
            const isDet = i < assim.determinationLevel;
            return (
              <span
                key={i}
                className={cn(
                  "h-2 rounded-sm transition-colors",
                  isDet ? "bg-cyan-400/85" : "bg-amber-500/85"
                )}
              />
            );
          })}
        </div>

        {/* Pontos de Determinação e Assimilação lado a lado */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="flex items-center justify-between gap-1 rounded-lg border border-cyan-500/20 bg-cyan-950/20 px-2 py-1.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-medium text-cyan-300">
                <Shield className="h-3 w-3 shrink-0" />
                Det.
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {assim.determinationPoints}/{assim.determinationLevel}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAdjustAssimilacao("determinationPoints", -1)}
                disabled={assim.determinationPoints <= 0}
                aria-label="Reduzir Pontos de Determinação"
                className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-35"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustAssimilacao("determinationPoints", 1)}
                disabled={assim.determinationPoints >= assim.determinationLevel}
                aria-label="Aumentar Pontos de Determinação"
                className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-md text-cyan-300 disabled:opacity-35"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1 rounded-lg border border-amber-500/20 bg-amber-950/20 px-2 py-1.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-medium text-amber-300">
                <Flame className="h-3 w-3 shrink-0" />
                Assim.
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {assim.assimilationPoints}/{assim.assimilationLevel}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAdjustAssimilacao("assimilationPoints", -1)}
                disabled={assim.assimilationPoints <= 0}
                aria-label="Reduzir Pontos de Assimilação"
                className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-35"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustAssimilacao("assimilationPoints", 1)}
                disabled={assim.assimilationPoints >= assim.assimilationLevel}
                aria-label="Aumentar Pontos de Assimilação"
                className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-md text-amber-300 disabled:opacity-35"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pressões Inoportunas */}
      {pressureMutations.length > 0 || totalPressures > 0 ? (
        <div className="space-y-1.5 rounded-xl border border-rose-500/25 bg-rose-950/20 p-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-rose-200">Pressões Inoportunas</span>
            <span className="font-mono-num text-rose-300">{totalPressures}/10</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-rose-500 transition-all duration-200"
              style={{ width: `${Math.min(100, (totalPressures / 10) * 100)}%` }}
            />
          </div>
          {pressureMutations.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate text-[var(--text-secondary)]">{m.name}</span>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onAdjustPressure(m.id, -1)}
                  disabled={(m.pressures ?? 0) <= 0}
                  aria-label={`Reduzir pressão de ${m.name}`}
                  className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-lg disabled:opacity-35"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="font-mono-num w-8 text-center font-semibold text-rose-200">
                  {m.pressures ?? 0}/10
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustPressure(m.id, 1)}
                  disabled={(m.pressures ?? 0) >= 10}
                  aria-label={`Aumentar pressão de ${m.name}`}
                  className="btn-ghost-glass flex h-7 w-7 items-center justify-center rounded-lg text-rose-300 disabled:opacity-35"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </MiniSheetCardShell>
  );
}
