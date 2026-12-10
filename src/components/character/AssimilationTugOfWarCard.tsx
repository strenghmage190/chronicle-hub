"use client";

import { AlertTriangle, Dices, Flame, RotateCcw, Sprout } from "lucide-react";
import { useEffect, useState } from "react";
import type { AssimilacaoSheetData } from "@/lib/systems/assimilacao";
import { cn } from "@/lib/utils";

interface AssimilationTugOfWarCardProps {
  data: AssimilacaoSheetData;
  canEdit: boolean;
  isEditMode: boolean;
  isStoryteller: boolean;
  accumulatedPressures: number;
  isLostToAssimilation: boolean;
  onChangeDeterminationLevel: (level: number) => void;
  onSetDeterminationPoints: (points: number) => void;
  onSetAssimilationPoints: (points: number) => void;
  onRollAssimilationTest: () => void;
  onAssimilate: () => void;
  onRevertLost: () => void;
}

function getBiologicalStage(assimilationLevel: number) {
  if (assimilationLevel <= 2) {
    return {
      badge: "Estágio I · Humano",
      symptom: "Pulso firme. A consciência humana ainda conduz o corpo.",
      tone: "border-amber-500/45 bg-amber-950/35 text-amber-200",
    };
  }
  if (assimilationLevel <= 5) {
    return {
      badge: "Estágio II · Infectado",
      symptom: "Raízes despertam sob a pele; reflexos divididos.",
      tone: "border-[var(--assim-moss)]/50 bg-[#122117] text-[#c8e6c9]",
    };
  }
  if (assimilationLevel <= 8) {
    return {
      badge: "Estágio III · Simbiose",
      symptom: "Micélio ativo. O parasita negocia cada decisão.",
      tone: "border-[#84cc16]/55 bg-[#152612] text-[#d9f99d]",
    };
  }
  if (assimilationLevel === 9) {
    return {
      badge: "Estágio IV · Limiar",
      symptom: "Quase tomado. Um passo em falso sela a metamorfose.",
      tone: "border-rose-500/60 bg-rose-950/45 text-rose-200",
    };
  }
  return {
    badge: "Colapso Total",
    symptom: "Núcleo orgânico completo. A forma original cedeu.",
    tone: "border-rose-500 bg-rose-950/70 text-rose-100",
  };
}

export function AssimilationTugOfWarCard({
  data,
  canEdit,
  isEditMode,
  isStoryteller,
  accumulatedPressures,
  isLostToAssimilation,
  onChangeDeterminationLevel,
  onSetDeterminationPoints,
  onSetAssimilationPoints,
  onRollAssimilationTest,
  onAssimilate,
  onRevertLost,
}: AssimilationTugOfWarCardProps) {
  const [pulseBurst, setPulseBurst] = useState(false);

  useEffect(() => {
    if (!pulseBurst) return;
    const t = setTimeout(() => setPulseBurst(false), 750);
    return () => clearTimeout(t);
  }, [pulseBurst]);

  const stage = getBiologicalStage(data.assimilationLevel);
  const detLow = data.determinationPoints > 0 && data.determinationPoints <= 2;
  const detZero = data.determinationPoints === 0;

  const handleAssimilateClick = () => {
    setPulseBurst(true);
    onAssimilate();
  };

  return (
    <section
      data-det-low={detLow ? "true" : undefined}
      data-det-zero={detZero ? "true" : undefined}
      className={cn(
        "assim-paper-surface rounded-2xl border border-[var(--border)] p-3.5 transition-shadow duration-500",
        detLow && "assim-det-low-card",
        detZero && "border-[var(--assim-moss)]/55",
        pulseBurst && "assim-pulse-burst"
      )}
    >
      {/* Cabeçalho com Estágio Biológico Vivo */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
          Cabo de Guerra
        </h2>
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide",
            stage.tone
          )}
        >
          {stage.badge}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
        {stage.symptom}
      </p>

      {/* Barra Física Unificada de 10 Segmentos + Nó Central de Tensão */}
      <div className="relative my-3">
        <div
          className="grid grid-cols-10 gap-1"
          role="group"
          aria-label="Cabo de Guerra — Determinação vs Assimilação"
        >
          {Array.from({ length: 10 }, (_, index) => {
            const isHumanSide = index < data.determinationLevel;
            if (isHumanSide) {
              const isAvailable = index < data.determinationPoints;
              return (
                <button
                  key={index}
                  type="button"
                  disabled={!canEdit}
                  title={`Determinação: ${isAvailable ? "Disponível" : "Gasto"} (${index + 1}/${data.determinationLevel})`}
                  aria-label={`Determinação ponto ${index + 1} (${isAvailable ? "disponível" : "gasto"})`}
                  onClick={() =>
                    onSetDeterminationPoints(
                      index + 1 === data.determinationPoints ? index : index + 1
                    )
                  }
                  className={cn(
                    "h-6 rounded-[4px] border transition-all duration-300",
                    isAvailable
                      ? "border-[#f3c874] bg-[#d99b26] shadow-[0_0_8px_rgba(217,155,38,0.45)]"
                      : "border-dashed border-amber-500/45 bg-amber-950/25 hover:border-amber-400/70"
                  )}
                />
              );
            }

            const assimIdx = index - data.determinationLevel;
            const isSceneAvailable = assimIdx < data.assimilationPoints;
            return (
              <button
                key={index}
                type="button"
                disabled={!canEdit}
                title={`Assimilação d12 #${assimIdx + 1} (${isSceneAvailable ? "disponível na cena" : "usado na cena"})`}
                aria-label={`Assimilação ponto ${assimIdx + 1} (${isSceneAvailable ? "disponível" : "usado"})`}
                onClick={() =>
                  onSetAssimilationPoints(
                    assimIdx + 1 === data.assimilationPoints ? assimIdx : assimIdx + 1
                  )
                }
                className={cn(
                  "h-6 rounded-[4px] border transition-all duration-300",
                  isSceneAvailable
                    ? "border-[#84cc16] bg-[#52b788] shadow-[0_0_8px_rgba(132,204,22,0.4)]"
                    : "border-[#52b788]/30 bg-[#0f1d14] hover:border-[#84cc16]/60"
                )}
              />
            );
          })}
        </div>

        {/* Nó Central de Tensão deslizante */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500 ease-out"
          style={{ left: `${(data.determinationLevel / 10) * 100}%` }}
        >
          <div className="h-8 w-1.5 rounded-full bg-[#e6dfcc] shadow-[0_0_10px_rgba(230,223,204,0.85)] ring-2 ring-[#090e0b]" />
        </div>
      </div>

      {/* Blocos de Controle: Determinação (Âmbar) & Assimilação (Verde Esporo) */}
      <div className="grid gap-2">
        {/* Determinação */}
        <div className="assim-resource p-2.5" data-resource="determination">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-300 uppercase">
              Determinação
            </span>
            <div className="flex items-center gap-1">
              {isEditMode && canEdit ? (
                <button
                  type="button"
                  disabled={data.determinationLevel <= 0}
                  onClick={() => onChangeDeterminationLevel(data.determinationLevel - 1)}
                  className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold disabled:opacity-40"
                >
                  -
                </button>
              ) : null}
              <span className="font-mono-num text-xs font-bold text-amber-200">
                Teto {data.determinationLevel}
              </span>
              {isEditMode && canEdit ? (
                <button
                  type="button"
                  disabled={data.determinationLevel >= 10}
                  onClick={() => onChangeDeterminationLevel(data.determinationLevel + 1)}
                  className="h-5 w-5 rounded border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold disabled:opacity-40"
                >
                  +
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canEdit || data.determinationPoints <= 0}
                onClick={() =>
                  onSetDeterminationPoints(Math.max(0, data.determinationPoints - 1))
                }
                className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
              >
                -1
              </button>
              <span className="font-mono-num font-bold text-[var(--text-primary)]">
                {data.determinationPoints}/{data.determinationLevel}
              </span>
              <button
                type="button"
                disabled={
                  !canEdit || data.determinationPoints >= data.determinationLevel
                }
                onClick={() =>
                  onSetDeterminationPoints(
                    Math.min(data.determinationLevel, data.determinationPoints + 1)
                  )
                }
                className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-xs font-bold disabled:opacity-40"
              >
                +1
              </button>
            </div>

            <button
              type="button"
              disabled={!canEdit || data.determinationPoints >= data.determinationLevel}
              onClick={() =>
                onSetDeterminationPoints(
                  Math.min(data.determinationLevel, data.determinationPoints + 1)
                )
              }
              title="Recupera +1 ponto de Determinação ao agir pelo Propósito"
              className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-950/35 px-2 py-0.5 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-950/55 disabled:opacity-35"
            >
              <Flame className="h-3 w-3 text-amber-400" />
              Propósito (+Recup.)
            </button>
          </div>
        </div>

        {/* Assimilação */}
        <div className="assim-resource p-2.5" data-resource="assimilation">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase" style={{ color: "var(--assim-spore)" }}>
              Assimilação · Nível {data.assimilationLevel} ({data.assimilationLevel}d12)
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-secondary)]">Cena:</span>
              <span className="font-mono-num font-bold text-[var(--text-primary)]">
                {data.assimilationPoints}/{data.assimilationLevel}
              </span>
              <button
                type="button"
                disabled={!canEdit || data.assimilationPoints >= data.assimilationLevel}
                title="Recupera todos os pontos ao fim da cena"
                onClick={() => onSetAssimilationPoints(data.assimilationLevel)}
                className="rounded border border-[var(--border)] bg-[var(--bg-base)] p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={onRollAssimilationTest}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--assim-moss)]/50 bg-[var(--assim-moss)]/15 px-2 py-0.5 text-[10px] font-semibold text-[#e6dfcc] transition hover:bg-[var(--assim-moss)]/25"
            >
              <Dices className="h-3 w-3 text-[#84cc16]" />
              Teste de Assimilação
            </button>
          </div>
        </div>
      </div>

      {/* Gatilho Cinematográfico quando Determinação Atual zera */}
      {detZero && data.determinationLevel > 0 ? (
        <div className="mt-2.5 rounded-xl border border-[#84cc16]/55 bg-[#0f1d14] p-2.5 text-[11px] text-[var(--text-primary)] space-y-2">
          <div className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong>Determinação esgotada!</strong> O parasita exige avanço no Cabo de Guerra e um Teste de Assimilação.
            </span>
          </div>
          {canEdit ? (
            <button
              type="button"
              onClick={handleAssimilateClick}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#84cc16]/70 bg-[#52b788]/25 px-3 py-1.5 text-xs font-bold text-[#e6dfcc] shadow-[0_0_16px_rgba(132,204,22,0.22)] transition hover:bg-[#52b788]/35"
            >
              <Sprout className="h-4 w-4 text-[#84cc16]" />
              ASSIMILAR (-1 Teto Det. · +1 Assimilação)
            </button>
          ) : null}
        </div>
      ) : null}

      {isLostToAssimilation ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500 bg-rose-950/70 px-3 py-2 text-[11px] text-rose-100">
          <span className="font-bold">
            ⚠ Perda Definitiva: Pressões em Assimilações Inoportunas atingiram {accumulatedPressures}/10. O personagem foi consumido pela Assimilação (NPC).
          </span>
          {isStoryteller && data.lostToAssimilation && accumulatedPressures < 10 ? (
            <button
              type="button"
              onClick={onRevertLost}
              className="rounded border border-rose-300/40 px-2 py-0.5 text-[10px] hover:bg-rose-900/60"
            >
              Reverter (Mestre)
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
